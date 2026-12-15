# Design — organização por funcionalidades

## Context

Ver [proposta](proposal.md). `src/app/locacoes/` já agrupa a tela, os editores, os demonstrativos e o cliente de Aluguéis. As demais telas e seus arquivos estão principalmente na raiz de `src/app/`. O `CadastrosService` já atende paginação, leitura e escritas com versão; hoje também expõe operações de foto e funções de formatação.

## Goals / Non-Goals

**Objetivos:** dar a cada funcionalidade um ponto de entrada localizável e manter perto dele os arquivos com o mesmo ciclo de mudança. Preservar as verificações automatizadas existentes e a capacidade de comparar os resultados antes e depois de cada lote.

**Fora do escopo:** redesign, mudança de regra, contrato ou API, migração de banco, store global, novos frameworks e reprodução das camadas .NET na SPA. A publicação não integra esta preparação.

## Decisions

### Estrutura de destino

```text
app/
  frontend/src/
    main.ts, index.html, styles.css
    app/
      app.ts, app.html, app.spec.ts, app.config.ts, app.routes.ts
      modulos/
        acesso/     Login e Registro: componentes, templates, estilos e specs
        painel/     Início: componente, template e estilo
        frota/      tela, grupos, planos, veículos, fotos, miniaturas e specs
        pessoas/    tela, clientes, condutores, vínculos e specs
        precos/     tela, taxas, seguros, combustível, vigências e specs
        locacoes/   tela, editores, demonstrativos, cliente, contratos e specs
      layout/      layout autenticado e spec transversal de navegação
      sessao/      sessão em memória, guard, interceptor, saída e specs
      compartilhado/
        http/      configuração da API e transporte de cadastros versionados
        navegacao/ catálogo e ícone de módulos já reutilizados
        funções puras de formulário e apresentação; CSS operacional compartilhado
  e2e/             roteiros Playwright existentes
```

As pastas nomeiam funcionalidades, não `NgModule`s ou novas camadas. Arquivos propostos só são criados quando ganham uma responsabilidade real; preservam-se a composição e as URLs de `app.routes.ts`, a descoberta em `src/**/*.spec.ts`, os ativos em `public/` e o CSS global de `src/styles.css`.

### Limites dos componentes e do cliente HTTP

| Área | Responsabilidade e revisão prevista |
| --- | --- |
| Acesso | Cada tela mantém Signal Forms, mensagens, foco e navegação. Encapsular os envios de login/registro quando a extração reduzir o acoplamento HTTP; preservar a entrega dos tokens à sessão e o registro sem login automático. |
| Painel e Layout | Painel mantém cartões e reautenticação; Layout mantém navegação, diálogo e retorno de foco. Ambos consomem o catálogo de navegação já compartilhado. Painel não precisa de serviço HTTP. |
| Sessão | Manter uma única sessão em memória, os limites do interceptor, as responsabilidades do guard e o protocolo de saída DT-22. Mudança de pasta não muda providers, instâncias ou ordenação. |
| Frota | A tela mantém lista, filtros e paginação; a extração prioritária é o editor de veículo com cadastro → foto e recuperação parcial. A fila de miniaturas permanece no escopo da lista. Grupos e planos só ganham componentes próprios quando a independência do fluxo justificar. |
| Pessoas | A tela mantém alternância e resultados. Extrair vínculos, cliente e condutor em lotes, mantendo validações, identificação do rascunho e ETag atualizado a cada mutação de vínculos. |
| Preços | Separar transporte de taxas, seguros e combustível onde os contratos ganharem clareza. O histórico é candidato a recorte próprio; preservar ausência versus zero e recarga sem regravar. |
| Locações | Mover a estrutura existente como unidade. Preservar separação entre página, editores e demonstrativos; tirar os contratos e rótulos do serviço apenas onde já têm consumidores distintos. Cálculo e histórico continuam na API. |
| Compartilhados | Reaproveitar primeiro paginação, ETag e tratamento de erros do `CadastrosService`. Levar foto à fronteira de Frota se isso separar responsabilidade concreta. Compartilhar formatação e validação de entrada puras quando usadas por mais de um módulo. |

Modelos de formulário ficam no editor. Campos canônicos, datas, enums e respostas tipadas vivem no limite HTTP, no mesmo arquivo do cliente se forem pequenos ou em `contratos-<funcionalidade>.ts` se tiverem consumidores próprios. A alternativa de um serviço ou um tipo por tela foi descartada: evita-se duplicar transporte, criar DTOs equivalentes ou expor operações sem necessidade.

### Testes e critérios de preservação

- **Unidade:** mover horário, moeda e normalização junto às funções, preservando casos de fuso, precisão, ausência e zero.
- **Componente e integração Angular:** manter `TestBed`, `RouterTestingHarness` e `HttpTestingController`. Separar `acesso.spec.ts` por tela e sessão apenas quando não perder a composição que o cenário exerce; manter navegação de Painel e Layout integrada. Preservar roteiros de fotos, saídas e histórico. As verificações de contrato de `AlugueisService`, vínculos e fotos complementam as verificações dos editores, sem substituí-las.
- **Navegador:** preservar todos os roteiros e suas asserções, com evidências separadas para HTTP controlado e para API/SQL isolados. Conferir teclado, foco, rótulos, contraste amostral, zoom/reflow e paridade visual usando as referências já aprovadas. DI, estado e contrato são complementares aos testes de navegador; simulação não prova efeito persistido nem foco nativo.
- **Sequência:** mover apenas arquivos e imports primeiro, depois extrair responsabilidades por fluxo. Uma lacuna crítica deve ser coberta antes da extração. Cada lote compara as verificações com a [linha de base](evidencias.md). Um resultado vermelho permanece explícito e não autoriza mudança adicional nem passagem de etapa.

## Risks / Trade-offs

| Risco | Controle |
| --- | --- |
| Imports, estilos ou ativos mudarem no movimento | Conferir rotas diretas, `templateUrl`/`styleUrls`, escopo CSS, builds e visual em cada lote. |
| Alterar contratos, perder precondições ou reexecutar uma gravação | Exercitar `If-Match`, `ETag`, idempotência, ProblemDetails e sessão no transporte e nas jornadas pertinentes. |
| Perder rascunho, foco ou cancelamento ao extrair um editor | Verificar teclado e estados intermediários; preservar a coordenação DT-22 e os limites de destruição/limpeza. |
| Duplicar cadastro, upload ou consultas de miniaturas | Manter a sequência após `201`, reaproveitar o ID/ETag e conservar uma fila por lista com cancelamento e descarte de URLs. |
| Confundir falha preexistente com regressão ou enfraquecer assertivas | Registrar cada tentativa e seus limites; tratar qualquer divergência com autorização separada. Sem meta percentual de cobertura. |

## Migration Plan

Não há migração nem alteração de configuração de publicação. Os lotes futuros devem ser pequenos e verificáveis na branch exclusiva, com reversão de commits específicos se necessário. O PR para `main` só será preparado depois das verificações finais, sem merge automático.
