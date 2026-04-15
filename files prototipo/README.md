# 🧠 Lembrei - Seu Segundo Cérebro

Progressive Web App (PWA) para armazenar e recuperar memórias contextuais do dia a dia.

## 📱 Sobre o App

O **Lembrei** resolve o problema de pequenas informações que esquecemos no dia a dia:
- Onde guardou um objeto
- Onde estacionou o carro
- Quem era uma pessoa que conheceu
- Senhas temporárias
- Combinações informais

**Diferencial:** Busca natural e contextual - você pergunta como falaria com outra pessoa.

## 🎨 Design e Tecnologias

### Frontend
- **HTML5** semântico
- **Bootstrap 5.3.2** para componentes UI
- **Bootstrap Icons** para ícones
- **CSS3** customizado com variáveis CSS
- **jQuery 3.7.1** (JavaScript será implementado)

### PWA Features
- ✅ Manifest.json configurado
- ✅ Service Worker para funcionalidade offline
- ✅ Instalável em dispositivos móveis
- ✅ Ícones e splash screens
- ✅ Atalhos de app

## 📁 Estrutura de Arquivos

```
lembrei-app/
│
├── index.html              # Página principal com 3 telas
├── styles.css              # Estilos customizados
├── app.js                  # Lógica do app (TODO: implementar com jQuery)
├── manifest.json           # Configuração do PWA
├── service-worker.js       # Cache e funcionalidade offline
├── sw-register.js          # Registro do Service Worker
├── icon-192.png            # Ícone 192x192 (TODO: criar)
├── icon-512.png            # Ícone 512x512 (TODO: criar)
└── README.md               # Este arquivo
```

## 🖥️ Telas Implementadas

### 1. Home Screen
- Header com logo
- Barra de busca
- Botões de ação rápida (Registrar, Voz, Câmera)
- Lista de memórias recentes
- Empty state quando não há memórias

### 2. Add Memory Screen
- Campo de texto para nova memória
- Exemplos clicáveis para facilitar entrada
- Botões de contexto (Voz, Foto, Local)
- Botão para salvar

### 3. Search Screen
- Barra de busca natural
- Sugestões de perguntas
- Resultado destacado quando encontrado
- Estado "não encontrado"

## ⚙️ Como Usar

### Desenvolvimento Local

1. Clone ou baixe os arquivos
2. Abra `index.html` em um navegador moderno
3. Para PWA completo, use um servidor local:

```bash
# Opção 1: Python
python -m http.server 8000

# Opção 2: Node.js com http-server
npx http-server -p 8000

# Acesse: http://localhost:8000
```

### Instalação como PWA

No Chrome/Edge (Desktop):
1. Acesse o app
2. Clique no ícone de instalação na barra de endereços
3. Confirme instalação

No Chrome/Safari (Mobile):
1. Acesse o app
2. Menu → "Adicionar à tela inicial"
3. Confirme

## 🚧 Status de Desenvolvimento

### ✅ Concluído
- [x] Estrutura HTML completa
- [x] Design UI/UX com Bootstrap
- [x] CSS customizado e responsivo
- [x] Configuração do PWA (manifest.json)
- [x] Service Worker básico
- [x] 3 telas navegáveis (estrutura)

### ⏳ Pendente (app.js com jQuery)
- [ ] Gerenciamento de estado
- [ ] Persistência com LocalStorage/IndexedDB
- [ ] Navegação entre telas
- [ ] CRUD de memórias
- [ ] Busca semântica
- [ ] Formatação de datas relativas
- [ ] Event listeners
- [ ] Validações de formulário
- [ ] Feedback visual (toasts/alerts)
- [ ] Animações de transição

### 🎨 Pendente (Assets)
- [ ] Criar icon-192.png
- [ ] Criar icon-512.png
- [ ] Splash screens para iOS
- [ ] Screenshots para store

## 💡 Próximos Passos

### Fase 1: Funcionalidade Básica (app.js)
```javascript
// TODO: Implementar
- Inicialização do app
- Navegação entre telas
- Adicionar memória
- Listar memórias
- Deletar memória
- Persistência local
```

### Fase 2: Busca
```javascript
// TODO: Implementar
- Algoritmo de busca semântica
- Mapeamento de sinônimos
- Score de relevância
- Filtros por data/localização
```

### Fase 3: Features Avançadas
- Captura por voz (Web Speech API)
- Upload de fotos
- Geolocalização
- Exportar/importar dados
- Backup em nuvem
- Criptografia local

### Fase 4: UX Refinada
- Animações suaves
- Gestos touch
- Haptic feedback
- Dark mode
- Temas customizáveis

## 🎯 Conceito de Produto

**Problema:** Pessoas esquecem micro-informações que não cabem em apps tradicionais de notas/tarefas.

**Solução:** App de "memória contextual" que você alimenta naturalmente e busca conversando.

**Diferencial:** 
- Zero fricção no registro
- Busca natural (não por tags/categorias)
- 100% privado
- Funciona offline

## 📝 Notas de Design

### Cores
- Primary: `#6366f1` (Indigo)
- Secondary: `#a855f7` (Purple)
- Success: `#10b981` (Green)
- Danger: `#ef4444` (Red)

### Tipografia
- Font: -apple-system, SF Pro, Roboto
- Tamanhos: 12px (small) → 28px (heading)

### Espaçamento
- Containers: max-width 430px (mobile-first)
- Padding: 1rem - 1.5rem
- Gap: 0.5rem - 1rem

## 🐛 Issues Conhecidos

1. `app.js` está vazio - precisa implementar toda a lógica
2. Ícones do PWA não existem - criar imagens
3. Service Worker precisa testar em produção
4. Busca semântica precisa ser muito bem otimizada

## 📄 Licença

Este é um projeto conceitual/protótipo para demonstração.

---

**Desenvolvido com 💙 para resolver pequenos esquecimentos do dia a dia**
