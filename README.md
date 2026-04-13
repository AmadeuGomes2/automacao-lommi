# Automacao Lommi - Kasa Live

Projeto de automação de testes end-to-end para a plataforma [kasa.live](https://www.kasa.live), desenvolvido com Playwright e JavaScript.

---

## Tecnologias

- Node.js
- Playwright Test
- JavaScript (CommonJS)

---

## Estrutura do projeto

```
Automacao Lommi/
├── fixtures/
│   └── dados.js            # Massas de dados (usuarios, times, favoritos)
├── mcp-server/
│   ├── server.js           # Entrypoint do servidor MCP (stdio)
│   ├── prompts/
│   │   └── executarTeste.js    # Prompt: lista testes e guia execucao
│   ├── tools/
│   │   ├── runTestCase.js      # Tool: run_test_case
│   │   ├── runAllTests.js      # Tool: run_all_tests
│   │   ├── listTests.js        # Tool: list_tests
│   │   └── getElementStatus.js # Tool: get_element_status
│   ├── utils/
│   │   ├── playwrightRunner.js # Executa testes via CLI e parseia JSON report
│   │   ├── testMapper.js       # Mapeamento de nomes de teste para arquivos
│   │   └── logger.js           # Logger para stderr
│   └── package.json        # type: module (ESM)
├── pages/
│   ├── KasaPage.js         # Acesso, busca por time e validação de resultados
│   ├── LoginPage.js        # Fluxo de login e validação de sessão
│   └── FavoritosPage.js    # Gerenciamento de times favoritos
├── tests/
│   ├── kasa.spec.js        # Acesso à página inicial
│   ├── busca-time.spec.js  # Busca por time e validação de resultados
│   ├── login.spec.js       # Login e validação de sessão ativa
│   └── favoritos.spec.js   # Adicionar e remover time dos favoritos
├── playwright.config.js    # Configuração global do Playwright
└── package.json
```

---

## Padrões adotados

**Page Object Model (POM)**
Cada página ou fluxo possui sua própria classe em `pages/`. Os seletores ficam declarados dentro de cada método, facilitando leitura e manutenção pontual.

**Fixtures de dados**
Todas as massas de teste estão centralizadas em `fixtures/dados.js`, desacoplando os dados dos cenários.

---

## Instalação

```bash
npm install
npx playwright install
```

---

## Execução dos testes

| Comando                         | Descricao                              |
|---------------------------------|----------------------------------------|
| `npm test`                      | Todos os testes (Chromium, Firefox, WebKit) |
| `npm run test:chromium`         | Apenas Chromium                        |
| `npm run test:headed`           | Browser visivel                        |
| `npm run test:report`           | Abre o relatorio HTML                  |

Executar um arquivo especifico:

```bash
npx playwright test tests/favoritos.spec.js --project=chromium
```

---

## Cenários implementados

### Acesso
- Verifica que a URL `kasa.live` carrega corretamente.

### Busca por time
- Para cada time definido em `fixtures/dados.js`, realiza a busca, seleciona o resultado exato no dropdown e valida que a URL e os cards de resultado correspondem ao time buscado.

### Login
- Abre o modal de login, preenche credenciais e valida que os elementos "Favoritos" e "Calendario" estao visiveis apos o login.

### Times Favoritos
- Faz login, acessa a secao de favoritos, adiciona um time via pesquisa, clica em "Add" e "Concluir", depois acessa o modo de edicao, remove o time pelo botao X, salva e valida que o time nao aparece mais na listagem.

---

## MCP Server

O Model Context Protocol (MCP) permite que LLMs como Claude chamem ferramentas externas de forma padronizada. Este servidor expoe a suite Playwright como tools que qualquer cliente MCP pode invocar diretamente.

### Como funciona

```
LLM (Claude, Cursor, etc.)
        |
        | chama tool via MCP
        v
  mcp-server/server.js   (stdio transport)
        |
        | executa via CLI
        v
  npx playwright test    (Chromium)
        |
        | retorna JSON report
        v
  tool response -> LLM
```

### Pré-requisitos

As dependências do projeto principal ja cobrem tudo. Nao é necessario instalar nada adicional dentro de `mcp-server/`.

### Iniciar o servidor manualmente

```bash
cd mcp-server
node server.js
```

O processo fica aguardando mensagens JSON no **stdin** e responde no **stdout**, seguindo o protocolo MCP sobre stdio.

---

### Integração com Claude Desktop

Adicione ao arquivo de configuracao do Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "playwright-kasa": {
      "command": "node",
      "args": ["C:/Users/amadw/OneDrive/Desktop/Prova Lommi/Automacao Lommi/mcp-server/server.js"]
    }
  }
}
```

Apos reiniciar o Claude Desktop, as tools aparecem automaticamente no chat.

---

### Integração com VS Code (Copilot / extensoes MCP)

Adicione ao `.vscode/mcp.json` na raiz do workspace:

```json
{
  "servers": {
    "playwright-kasa": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/mcp-server/server.js"]
    }
  }
}
```

---

### Prompt guiado: executar_teste

Alem das tools, o servidor expoe um **prompt** — um fluxo de conversa pre-definido. Ao invés de o usuario saber de cabeça qual tool chamar, ele invoca o prompt e o proprio servidor conduz a interação.

**Como usar no Claude Desktop:**

No chat, clique no botao `+` > "Use a prompt" > selecione `executar_teste`.

O servidor responde automaticamente com:

```
Os testes disponíveis são:

  1. acesso
  2. login
  3. buscar_time
  4. favoritar_time

Qual deles você quer executar?
Responda com o nome exato (por exemplo: login) e eu chamarei
a tool run_test_case automaticamente.
```

O usuario responde com o nome (ex: `login`) e o Claude chama `run_test_case` com esse nome, retornando o resultado completo.

---

### Tools disponíveis

#### `list_tests`

Lista todos os nomes de teste que podem ser passados para `run_test_case`.

```
Entrada: nenhuma
```

```json
{
  "total": 4,
  "tests": [
    { "name": "acesso",          "file": "tests/kasa.spec.js" },
    { "name": "login",           "file": "tests/login.spec.js" },
    { "name": "buscar_time",     "file": "tests/busca-time.spec.js" },
    { "name": "favoritar_time",  "file": "tests/favoritos.spec.js" }
  ]
}
```

---

#### `run_test_case`

Executa um teste especifico pelo nome e retorna o resultado estruturado.

```
Entrada: { "testName": "nome_do_teste" }
```

Exemplo — teste passou:

```json
{
  "status": "passed",
  "testName": "login",
  "duration": "16.80s",
  "message": "Test \"login\" passed successfully."
}
```

Exemplo — teste falhou (inclui screenshot e stack trace):

```json
{
  "status": "failed",
  "testName": "login",
  "duration": "12.34s",
  "message": "Test \"login\" failed. Error: Timeout waiting for element...",
  "screenshot": "test-results/login-chromium/test-failed-1.png",
  "stackTrace": "Error: Timeout 60000ms exceeded.\n    at LoginPage.validarLogado ..."
}
```

---

#### `run_all_tests`

Executa a suite completa e retorna um resumo com o resultado de cada teste.

```
Entrada: nenhuma
```

```json
{
  "status": "passed",
  "total": 7,
  "passed": 7,
  "failed": 0,
  "duration": "33.10s",
  "tests": [
    { "name": "deve acessar a página inicial com sucesso",         "status": "passed", "duration": "14.50s" },
    { "name": "deve realizar login e validar que está logado",     "status": "passed", "duration": "16.80s" },
    { "name": "deve buscar e validar resultados para \"Flamengo\"","status": "passed", "duration": "21.70s" },
    { "name": "deve adicionar e remover um time dos favoritos",    "status": "passed", "duration": "30.60s" }
  ]
}
```

---

#### `get_element_status`

Abre o browser em modo headless, navega ate a URL informada e inspeciona o elemento pelo seletor. Util para validar a saude de elementos sem rodar um teste completo.

```
Entrada: { "selector": "seletor CSS", "url": "https://..." (opcional) }
```

Exemplo — verificar se o campo de busca esta disponivel:

```json
// Entrada
{ "selector": "#filter-team" }

// Saída
{
  "selector": "#filter-team",
  "url": "https://www.kasa.live",
  "exists": true,
  "visible": true,
  "enabled": true,
  "text": ""
}
```

Exemplo — elemento inexistente:

```json
{
  "selector": "#botao-inexistente",
  "url": "https://www.kasa.live",
  "exists": false,
  "visible": false,
  "enabled": false,
  "text": null
}
```

---

### Adicionar novos testes ao MCP

Para expor um novo cenario, basta adicionar uma entrada em `mcp-server/utils/testMapper.js`:

```js
export const testMap = {
  acesso:         { file: 'tests/kasa.spec.js',       grep: null },
  login:          { file: 'tests/login.spec.js',       grep: null },
  buscar_time:    { file: 'tests/busca-time.spec.js',  grep: null },
  favoritar_time: { file: 'tests/favoritos.spec.js',   grep: null },
  // novo cenario:
  calendario:     { file: 'tests/calendario.spec.js',  grep: null },
};
```

Nenhuma outra alteracao e necessaria — a tool `run_test_case` detecta automaticamente.

---

### Variáveis de ambiente

| Variável      | Padrao    | Descricao                                 |
|---------------|-----------|-------------------------------------------|
| `MCP_TIMEOUT` | `120000`  | Timeout em ms para execucao de cada teste |

