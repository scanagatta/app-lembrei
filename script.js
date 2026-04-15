const app = {
    memories: [],
    currentLocation: null,
    recognition: null,
    isRecording: false,
    activeInputTarget: null, 
    mapModal: null,

    // Stopwords: Palavras que serão REMOVIDAS da busca
    stopWords: [
        "onde", "cade", "cadê", "quem", "qual", "quais", "quando", "quanto", "como",
        "o", "a", "os", "as", "um", "uma", "uns", "umas",
        "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
        "eu", "meu", "minha", "meus", "minhas", "seu", "sua",
        "está", "estava", "foi", "ficaram", "deixei", "guardei", "botei", "pus",
        "para", "por", "com", "sem", "que", "é", "foi"
    ],

    synonyms: {
        "documento": ["passaporte", "rg", "cnh", "cpf", "carteira", "identidade"],
        "chave": ["chaves", "chaveiro", "chave do carro", "controle", "tag"],
        "carro": ["veículo", "automóvel", "moto", "fusca", "uber", "transporte"],
        "estacionamento": ["vaga", "piso", "garagem", "setor", "fila", "subsolo", "estacionei", "parei", "deixei o carro"],
        "dinheiro": ["grana", "valor", "pagamento", "preço", "reais", "dólar", "pix"],
        "cartão": ["crédito", "débito", "nubank", "visa", "mastercard"],
        "trabalho": ["empresa", "emprego", "firma", "escritório", "chefe", "trampo"],
        "reunião": ["call", "meeting", "chamada", "conversa", "entrevista"],
        "casa": ["apartamento", "ap", "lar", "residência", "condomínio", "sala", "quarto"],
        "saúde": ["médico", "consulta", "exame", "remédio", "dentista", "hospital"],
        "wifi": ["internet", "senha", "rede", "modem", "roteador"],
        "comida": ["restaurante", "almoço", "jantar", "lanche", "mercado", "compras"]
    },

    init: function() {
        this.memories = JSON.parse(localStorage.getItem('lembrei_db_v3')) || [];
        this.initLocation();
        this.initSpeech();
        this.renderList();
        
        // Inicializa Modal do Mapa (Bootstrap)
        const modalElement = document.getElementById('mapModal');
        if(modalElement) {
            this.mapModal = new bootstrap.Modal(modalElement);
        }

        $('#inputCapture').on('input', function() {
            $(this).parent().find('.btn-clear').toggle($(this).val().length > 0);
        });

        $('#inputSearch').on('input', function() {
            $('.search-clear').toggle($(this).val().length > 0);
            app.doSearch();
        });
    },

    // --- NOVA FUNÇÃO: ABRIR MAPA NO MODAL ---
    openMap: function(lat, lng) {
        // Usa a URL de Embed do Google Maps (Gratuita e leve)
        const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
        
        // Atualiza o iframe
        $('#mapFrame').attr('src', embedUrl);
        
        // Abre o modal
        this.mapModal.show();
    },

    // --- FUNÇÕES DE LÓGICA DE BUSCA (AQUI ESTÁ A CORREÇÃO) ---
    
    getExpandedTerms: function(keywords) {
        let allTerms = [...keywords];
        keywords.forEach(keyword => {
            for (let key in this.synonyms) {
                const group = [key, ...this.synonyms[key]];
                // Só expande se a palavra for EXATAMENTE igual a alguma do grupo
                if (group.includes(keyword)) {
                    allTerms = [...allTerms, ...group];
                }
            }
        });
        return [...new Set(allTerms)]; // Remove duplicatas
    },

    renderList: function(filterText = '') {
        const target = filterText ? $('#searchResults') : $('#recentList');
        target.empty();
        
        let data = this.memories;

        if (filterText) {
            // 1. Limpa palavras comuns ("onde", "deixei")
            let cleanKeywords = this.filterStopWords(filterText);
            
            // 2. FILTRO DE SEGURANÇA: Remove qualquer palavra com menos de 3 letras
            // Isso impede que "o", "a", "em" passem e busquem letras soltas
            cleanKeywords = cleanKeywords.filter(w => w.length > 2);

            // 3. Expande sinônimos
            const searchTerms = this.getExpandedTerms(cleanKeywords);
            
            console.log("Buscando por:", searchTerms); // Para debug no console

            // 4. Filtra as memórias
            data = data.filter(mem => {
                const memText = mem.text.toLowerCase();
                // Verifica se ALGUM termo da busca existe na memória
                return searchTerms.some(term => memText.includes(term));
            });
        } else {
            data = data.slice(0, 10);
        }

        if (data.length === 0) {
            target.html('<div class="text-center p-4 text-muted small">Nada encontrado.</div>');
            return;
        }

        data.forEach(mem => {
            const timeLabel = this.timeAgo(mem.timestamp);
            let locHtml = '';
            
            if (mem.location) {
                locHtml = `
                    <button onclick="app.openMap(${mem.location.lat}, ${mem.location.lng})" 
                            class="btn btn-sm btn-light text-primary border-0 d-flex align-items-center gap-1" 
                            style="font-size:0.85rem; padding: 2px 8px;">
                        <i class="bi bi-geo-alt-fill"></i> Ver Local
                    </button>`;
            }

            target.append(`
                <div class="memory-card">
                    <div class="fs-5 text-dark mb-2">${mem.text}</div>
                    <div class="meta-info d-flex justify-content-between align-items-center">
                        <span class="text-muted"><i class="bi bi-clock"></i> ${timeLabel}</span>
                        ${locHtml}
                    </div>
                </div>
            `);
        });
    },

    // --- UTILITÁRIOS ---
    filterStopWords: function(text) {
        let cleanText = text.toLowerCase().replace(/[?!.,;:]/g, ""); // Remove pontuação
        let words = cleanText.split(/\s+/); // Separa por espaço
        // Remove palavras que estão na lista negra
        let filtered = words.filter(w => !this.stopWords.includes(w));
        // Se sobrou algo, retorna. Se não sobrou nada (ex: digitou só "onde"), retorna tudo pra não quebrar.
        return filtered.length > 0 ? filtered : words;
    },

    processTimeReferences: function(text) {
        const now = new Date();
        const fmt = (d) => d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
        
        const hoje = fmt(now);
        const ontem = fmt(new Date(new Date().setDate(now.getDate() - 1)));
        const anteontem = fmt(new Date(new Date().setDate(now.getDate() - 2)));
        const amanha = fmt(new Date(new Date().setDate(now.getDate() + 1)));
        const depoisAmanha = fmt(new Date(new Date().setDate(now.getDate() + 2)));

        let newText = text;
        newText = newText.replace(/(depois\s+de\s+amanh[aã])(?!\s*\()/gi, `$1 (${depoisAmanha})`);
        newText = newText.replace(/(^|\s)(amanh[aã])(?=$|[\s.,?!])(?!\s*\()/gi, `$1$2 (${amanha})`);
        newText = newText.replace(/(^|\s)(anteontem)(?=$|[\s.,?!])(?!\s*\()/gi, `$1$2 (${anteontem})`);
        newText = newText.replace(/(^|\s)(ontem)(?=$|[\s.,?!])(?!\s*\()/gi, `$1$2 (${ontem})`);
        newText = newText.replace(/(^|\s)(hoje)(?=$|[\s.,?!])(?!\s*\()/gi, `$1$2 (${hoje})`);
        return newText;
    },

    saveMemory: function() {
        let text = $('#inputCapture').val().trim();
        if (!text) return;

        text = this.processTimeReferences(text);

        this.memories.unshift({
            id: Date.now(),
            text: text,
            timestamp: new Date().toISOString(),
            location: this.currentLocation
        });

        localStorage.setItem('lembrei_db_v3', JSON.stringify(this.memories));
        
        $('#inputCapture').val('');
        $('.btn-clear').hide();
        this.renderList();
        
        const $btn = $('.btn-primary');
        const txt = $btn.text();
        $btn.text("Salvo!").removeClass('btn-primary').addClass('btn-success');
        setTimeout(() => $btn.text(txt).addClass('btn-primary').removeClass('btn-success'), 1000);
    },

    timeAgo: function(dateString) {
        const past = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - past) / 1000);
        if (diffInSeconds < 60) return 'Agora mesmo';
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes} min atrás`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} horas atrás`;
        if (diffInHours < 48) return 'Ontem';
        return past.toLocaleDateString('pt-BR');
    },

    setView: function(viewName) {
        $('.nav-item, .nav-item-mobile').removeClass('active');
        $(`[onclick="app.setView('${viewName}')"]`).addClass('active');
        $('.view-section').addClass('d-none').removeClass('d-flex');
        $(`#view-${viewName}`).removeClass('d-none').addClass('d-flex');
        
        if (viewName === 'home') {
            $('#pageTitle').text('Salvar Memória');
            this.renderList();
        } else {
            $('#pageTitle').text('Busca Inteligente');
            setTimeout(() => $('#inputSearch').focus(), 100);
        }
    },

    clearInput: function(target) {
        if(target === 'capture') {
            $('#inputCapture').val('').focus();
            $('#inputCapture').parent().find('.btn-clear').hide();
        } else {
            $('#inputSearch').val('').focus();
            $('.search-clear').hide();
            this.doSearch(); 
        }
    },

    doSearch: function() {
        const term = $('#inputSearch').val();
        if(!term) $('#searchResults').html('<div class="text-center mt-5 text-muted">Digite para buscar...</div>');
        else this.renderList(term);
    },

    initLocation: function() {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    this.currentLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    $('#statusIndicator').removeClass('bg-light text-secondary').addClass('bg-success bg-opacity-10 text-success').html(`<i class="bi bi-geo-alt-fill"></i> GPS Ativo`);
                },
                (err) => { $('#statusIndicator').html(`<i class="bi bi-geo-alt-slash"></i> Sem GPS`); }
            );
        } else { $('#statusIndicator').html(`<i class="bi bi-x-circle"></i> Não suportado`); }
    },
    
    forceLocationUpdate: function() {
        $('#statusIndicator').html(`<div class="spinner-border spinner-border-sm"></div> Buscando...`);
        this.initLocation();
    },

    initSpeech: function() {
        if (!('webkitSpeechRecognition' in window)) return;
        this.recognition = new webkitSpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.lang = 'pt-BR';
        this.recognition.interimResults = true;

        this.recognition.onstart = () => {
            this.isRecording = true;
            if (this.activeInputTarget === 'capture') {
                $('#badge-capture').css('display', 'flex');
                $('#btnMicCapture').addClass('recording');
            } else {
                $('#badge-search').css('display', 'flex');
                $('#btnMicSearch').addClass('text-danger');
            }
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            $('.recording-badge').hide();
            $('#btnMicCapture').removeClass('recording');
            $('#btnMicSearch').removeClass('text-danger');
            this.activeInputTarget = null;
        };

        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
            }
            if (finalTranscript) {
                if (this.activeInputTarget === 'capture') {
                    const $in = $('#inputCapture');
                    const prev = $in.val();
                    const separator = (prev.length > 0 && !prev.endsWith(' ')) ? ' ' : '';
                    $in.val(prev + separator + finalTranscript);
                    $in.trigger('input'); 
                } else {
                    $('#inputSearch').val(finalTranscript).trigger('input');
                }
            }
        };

        $('#btnMicCapture').click(() => this.toggleSpeech('capture'));
        $('#btnMicSearch').click(() => this.toggleSpeech('search'));
    },

    toggleSpeech: function(target) {
        if (this.isRecording) this.recognition.stop();
        else { this.activeInputTarget = target; this.recognition.start(); }
    },

    exportData: function() {
        const dataStr = JSON.stringify(this.memories, null, 2);
        const url = URL.createObjectURL(new Blob([dataStr], {type: "application/json"}));
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-lembrei-${Date.now()}.json`;
        a.click();
    }
};

$(document).ready(() => app.init());