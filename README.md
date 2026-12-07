# Gestão de Tarefas — IJE

Aplicação web desenvolvida no âmbito do **Desafio Técnico da IJE** para acompanhar as tarefas dos membros por departamento, responsável, prazo e estado.

---

## Como correr o projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior recomendada)
- `npm` (incluído com o Node.js)

### Passos
1. Clonar o repositório e entrar na pasta do projeto:
   ```bash
   git clone https://github.com/Vip3r05/DesafioTecnicoIJE.git
   cd DesafioTecnicoIJE
   ```

2. Instalar as dependências:
   ```bash
   npm install
   ```

3. Iniciar o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

4. Abrir o endereço apresentado no terminal (por norma `http://localhost:5173`).

### Outros comandos disponíveis
- `npm run build` — gera a versão de produção na pasta `dist/`.
- `npm run preview` — pré-visualiza localmente a build de produção.

---

## O que foi feito

### Requisitos base do desafio
- **Lista de tarefas** com título, departamento, responsável, prazo e estado (`a fazer`, `em curso`, `feito`), acompanhada por uma legenda visual de estados e contador de tarefas filtradas/totais.
- **Filtros por departamento e por estado**, com seleção múltipla.
- **Criação e edição de tarefas**, incluindo alteração de estado e edição dos restantes campos através de modal.
- **Persistência de dados** com dados iniciais em JSON (`src/data/tasks.json`) guardados automaticamente no `localStorage`.

### Funcionalidades adicionais implementadas
- **Eliminação de tarefas** a partir do modal de edição, com modal de confirmação para evitar exclusões acidentais.
- **Ordenação da lista de tarefas** através de dropdown personalizado por **Criação**, **Prazo**, **Responsável**, **Departamento** ou **Estado**, com botão para alternar entre ordem **Crescente** e **Decrescente**.
- **Sinalização de tarefas atrasadas**, distinguindo dois casos:
  - **Em atraso:** tarefa ainda não concluída cujo prazo já passou.
  - **Feita em atraso:** tarefa concluída (`feito`) com data de conclusão (`completedAt`) posterior ao prazo.
- **Filtro por responsável com pesquisa**, ignorando acentos, destacando os selecionados no topo e mantendo a lista de departamentos ordenada alfabeticamente.
- **Sugestões de responsável e validação no formulário**, com sugestão de autocomplete personalizado dos membros existentes e validação de numéricos.
- **Paginação configurável**, permitindo escolher o número de tarefas apresentadas por página (5 por omissão).
- **Botão "Repor Página"** no cabeçalho (com confirmação) para restaurar rapidamente os dados iniciais definidos no JSON.
- **Seletor de data personalizado (`DatePicker`)**, com calendário mensal em português e atalhos rápidos contextuais (ex.: *Hoje*, *Amanhã*, *Daqui a 7 dias* para prazos; *Hoje*, *Ontem*, *Há 3 dias* para datas de conclusão).
- **Design responsivo para telemóvel**, com painel de filtros recolhível, adaptação dos modais e botão flutuante para criação rápida de tarefas em ecrãs pequenos.

---

## Decisões técnicas e de design

- **React + Vite + SCSS sem bibliotecas externas de UI:** escolha por preferência pessoal, permitindo manter o projeto leve, com controlo total sobre o comportamento dos componentes e dos estilos sem depender de frameworks de UI externas.
- **Paleta de cores inspirada no site da IJE:** foram usados tons de bordô/vermelho (`#830e0b`) com fundo claro quente (`#fcf3f1`) para alinhar a interface com a identidade visual da IJE, mantendo contraste claro para os estados das tarefas e alertas de atraso.
- **Filtros colapsáveis com pré-visualização limitada:** em vez de mostrar todas as opções expandidas de uma só vez, cada secção de filtros pode ser recolhida e listas com várias opções mostram apenas uma pré-visualização inicial (*Ver tudo* / *Ver menos*). Isto mantém a interface mais organizada e evita ocupar espaço excessivo no ecrã.
- **Persistência em `localStorage` com validação (`src/services/taskStorage.js`):** o carregamento dos dados valida a estrutura de cada tarefa (`isValidTask`) e normaliza o campo `createdAt` (`normalizeCreatedAt`) antes de usar os dados. Caso o `localStorage` esteja corrompido ou inválido, a aplicação descarta entradas inválidas ou repõe os dados iniciais de `tasks.json` automaticamente, evitando erros em runtime. O botão **Repor Página** complementa esta escolha facilitando testes e demonstrações.
- **Modais reutilizáveis com acessibilidade (`Modal.jsx`, `ConfirmModal.jsx` e `focusUtils.js`):** o componente base `Modal` é partilhado pelo formulário de tarefas e pelos diálogos de confirmação. Implementa *focus trap* (mantém a navegação por `Tab` dentro do modal), restauro de foco ao elemento anterior quando fecha, fecho via tecla `Escape` ou clique no fundo, e bloqueio do scroll da página enquanto está aberto.
- **Hooks customizados (`src/hooks/`):** a lógica reutilizável foi isolada em hooks próprios para manter os componentes focados na apresentação:
  - **`useTasks.js`:** centraliza o estado das tarefas, filtragem múltipla, ordenação, paginação e sincronização com o `localStorage` (`services/taskStorage.js`).
  - **`useClosingTransition.js`:** como o React remove elementos condicionais do DOM de imediato ao fechar, este hook atrasa a desmontagem em `400ms` e aplica a classe `.is-closing` para permitir animações de saída em SCSS (`0.4s`) sem manter portais ou diálogos ocultos no DOM — reutilizado em `DatePicker`, `SortDropdown` e `AssigneeInput`.

---

## Estrutura do projeto

```text
src/
├── components/
│   ├── layout/
│   │   ├── ConfirmModal.jsx   # Modal de confirmação reutilizável (apagar / repor)
│   │   ├── DatePicker.jsx     # Calendário personalizado com atalhos de data
│   │   ├── Header.jsx         # Cabeçalho com marca IJE e ação de repor dados
│   │   ├── Icons.jsx          # Ícones SVG reutilizáveis da interface
│   │   └── Modal.jsx          # Modal base acessível com focus trap
│   └── tasks/
│       ├── AssigneeInput.jsx  # Campo de responsável com sugestões (autocomplete)
│       ├── SortDropdown.jsx   # Dropdown personalizado para critério de ordenação
│       ├── TaskCard.jsx       # Cartão individual de tarefa e badges de atraso
│       ├── TaskFilters.jsx    # Painel lateral de filtros colapsáveis e paginação
│       ├── TaskForm.jsx       # Formulário de criação/edição com validação
│       └── TaskList.jsx       # Listagem, ordenação, legenda de estados e paginação
├── data/
│   ├── constants.js           # Departamentos, estados, ordenação e constantes da app
│   └── tasks.json             # Conjunto inicial de tarefas
├── hooks/
│   ├── useClosingTransition.js # Controlo de abertura/fecho com atraso para animações de saída
│   └── useTasks.js            # Gestão de estado, filtros, ordenação, paginação e CRUD
├── services/
│   └── taskStorage.js         # Leitura, escrita, validação e reset no localStorage
├── styles/                    # Ficheiros SCSS modulares (variáveis, mixins e componentes)
└── utils/
    ├── focusUtils.js          # Utilitários para focus trap em modais e popovers
    └── taskUtils.js           # Formatação de datas, normalização de texto e atrasos
```

---

## O que ficou por fazer

- **Publicação online** *(extra opcional)* — não será efetuada; a aplicação destina-se a ser executada localmente através dos comandos acima.
