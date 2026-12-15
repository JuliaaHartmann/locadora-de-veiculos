# TDD — Sistema Web para Gestão de Locadoras de Veículos

**Status:** Base de design técnico da v1

**Atualização da F1 — 22/11/2026:** a branch `feat/fase-1-fundacao-infraestrutura` contém a implementação local em revisão. As frases de ausência de implementação/testes da revisão de 19/11 abaixo descrevem aquela baseline, não o estado desta branch. Resultados atuais serão registrados na evidência da change, sem presumir homologação, publicação, aprovação independente ou conclusão da v1. O solicitante autorizou alinhar o registro ao RF-01 (sem nome empresarial e sem login automático), corrigir a SDD para Signal Forms, isolar o SQL dos testes e detalhar o limite de refresh.

**Data:** 19/11/2026 (reorganização documental; versão anterior de 09/11/2026)

**Revisão documental:** baseline de 19/11/2026, atualizada para a F1 em 22/11/2026. A baseline adotou as decisões de sessão, publicação, testes, Compose, segredos e workflow sem implementação naquela data. A atualização atual não altera os requisitos das fases posteriores.

**Contexto documental:** este TDD é a base de design da v1. O estado da F1 nesta branch está registrado nas atualizações de 22/11 e na evidência da change; não confundir com a baseline documental de 19/11 nem com a situação da `main` antes da integração. O [PRD](prd.md) permanece fonte de escopo; a revisão autorizada de J-01 explicita a tela pública e preserva o RF-01 sem dados empresariais adicionais. A frase histórica do PRD sobre preparação sem Git não descreve o estado atual.

**Escopo:** v1 administrativa do PRD. Documento de design técnico, não plano de desenvolvimento orientado a testes e não descrição de sistema já construído.

**Decisor técnico:** solicitante, na revisão que originou este texto. Responsáveis nominais de engenharia, segurança, produto e operação não foram designados. Não houve revisão técnica independente.

**Fontes:** [docs/prd.md](prd.md), datado de 09/11/2026, status `Validado para TDD`. RF-01 a RF-19, RNF-01 a RNF-07, RN-01 a RN-09, J-01 a J-05 e CA-01 a CA-12 permanecem a referência funcional. As decisões de plataforma desta revisão estão escritas por completo neste arquivo. O domínio da locação não foi substituído pelo de outro produto.

**Condições de execução:** a verificação de versões, os parâmetros do registro e os testes aplicáveis da F1 têm resultados na evidência de 22/11. F2 a F5 têm evidências nas respectivas changes; a oferta gratuita e a qualificação no Azure continuam pendentes na F6. Implementação local não autoriza produção, provisão externa ou aprovação automática da SDD.

**Atualização da F2 — execução local em 22–23/11/2026:** change [fase-2-cadastros](../openspec/changes/fase-2-cadastros/proposal.md), SDD revisada explicitamente validada e schema `prototype-first` configurado/consultado pela CLI. Contratos concretos (decimais, limites, ETag, paginação, lock e auditoria) estão no [design aprovado](../openspec/changes/fase-2-cadastros/design.md) e em [contratos HTTP](../app/backend/docs/contratos-f2.md). Resultados e limitações pertencem à [evidência da F2](../openspec/changes/fase-2-cadastros/evidencias.md), não constituem homologação. Jornada no navegador realizada em duas origens/empresas; a inspeção do agente usou CSS 200%. Na preparação do PR, o solicitante confirmou via `question` a inspeção complementar com zoom nativo nas telas Frota, Pessoas e Preços, sem problemas de legibilidade, acesso às ações, rolagem, teclado e foco; navegador/versão e percentual não informados. Gate 7.3 concluído por esse relato, sem certificação de acessibilidade. A solicitação atual autoriza commits, push e PR, substituindo a restrição anterior; revisão e integração continuam etapas distintas.

**Atualização da F4 — verificação local em 23/11/2026:** a [change arquivada](../openspec/changes/archive/2026-11-23-fase-4-devolucao-operacao-local/design.md) acrescenta prévia sem escrita, fechamento atômico e idempotente, final imutável e ocultação. O histórico desabilita apenas o filtro nomeado de ocultação do aluguel, sem desabilitar o escopo por empresa. O detalhamento está nos [contratos HTTP/OpenAPI](../app/backend/docs/contratos-f4.md) e nas [evidências](../openspec/changes/archive/2026-11-23-fase-4-devolucao-operacao-local/evidencias.md), que distinguem a validação automatizada da inspeção manual aprovada pelo solicitante. A [especificação de Aluguéis](../openspec/specs/alugueis/spec.md) foi sincronizada na branch do PR; isso não constitui integração à `main` nem homologação.

**Atualização da F5 — 24/11/2026:** o [design arquivado](../openspec/changes/archive/2026-11-24-fase-5-fotos-veiculos/design.md) mantém o `POST` cadastral sem arquivo; a SPA envia a foto opcional só depois de confirmar o veículo e, em falha parcial, permite repetir apenas o upload. Os [contratos F5](../app/backend/docs/contratos-f5.md) e as [evidências](../openspec/changes/archive/2026-11-24-fase-5-fotos-veiculos/evidencias.md) distinguem os testes locais (incluindo SkiaSharp em Ubuntu/.NET 10), o ensaio real no R2 e a aprovação manual da interface pelo solicitante. As especificações de [Fotos](../openspec/specs/fotos-veiculos/spec.md) e [Frota](../openspec/specs/grupos-planos-veiculos/spec.md) foram sincronizadas na branch do [PR #5](https://github.com/JuliaaHartmann/locadora-de-veiculos/pull/5). Sync e Archive não constituem integração à `main`, homologação ou publicação. A validação no App Service Linux real permanece obrigatória e pendente em [F6-06](#qualificação-de-fotos-no-app-service-linux-f6-06).

## 1. Resumo, objetivos e limites

Construir uma SPA administrativa Angular e uma API .NET para operar empresas isoladas, frota, clientes, condutores, preços, contratação e devolução. O desenho prioriza isolamento entre empresas, consistência sob concorrência e demonstrativos históricos verificáveis. A publicação gratuita da seção 6.1 é a arquitetura-alvo da última fase e ainda não foi provisionada.

Todo o escopo obrigatório do PRD integra a v1. Nenhuma fase anterior à F5 é uma v1 pronta. A F5 entrega as fotos obrigatórias dos veículos; não é uma versão futura. Incrementos intermediários não reduzem a v1.

### 1.1 Restrições de desenho

- Angular 22, TypeScript, componentes standalone, zoneless, Signals e Signal Forms. A validação de negócio continua no servidor.
- Tailwind CSS, Lucide e componentes próprios, sem Angular Material.
- .NET 10, solução `.slnx`, Clean Architecture, Entity Framework Core, SQL Server e ASP.NET Core Identity para senha e bloqueio.
- Português, BRL, fuso `America/Sao_Paulo`, conta administrativa única por empresa. Clientes e condutores não têm login.
- Código, testes e configurações da aplicação ficam em `app/`. Documentos, governança e ferramentas do repositório permanecem na raiz. O `compose.yml` da raiz é infraestrutura local, não código da aplicação.
- Desenvolvimento local primeiro: SQL Server Developer só no Compose de infraestrutura; API e Angular no host, em duas origens.
- Fotos privadas do veículo, com a API como proxy e bucket R2 privado, são obrigatórias na v1 e só entram na F5.
- A combinação Angular 22 e .NET 10 é o alvo. Patch, Node e lockfiles não são fixados neste documento.

### 1.2 Limites

Não desenhar funcionários, múltiplas contas ou perfis por empresa, reservas, cancelamento, reabertura, pagamentos, movimentação de caução, emissão fiscal, portal do cliente, manutenção ou integrações documentais e com seguradoras. Recuperação de senha e administração da plataforma continuam fora dos fluxos da v1, conforme a seção 5.2 do PRD. A perda da credencial única permanece risco operacional na seção 9; não é entrega de fase nem funcionalidade acrescentada.

Não existem metas aprovadas de carga, latência, disponibilidade, cobertura percentual, retenção, RPO ou RTO. Este documento não preenche esses itens com números de outro produto e não afirma conformidade legal, autenticidade de documentos nem prontidão operacional.

## 2. Registro central de decisões

Os identificadores DT-01 a DT-21 foram preservados. A tabela registra decisões de desenho; não substitui evidência de instalação ou testes. As atualizações da F1 estão datadas; não há recurso Azure criado.

**Origem:** “PRD” é requisito do documento de produto; “entrevista anterior” é decisão já registrada no desenho de 09/11/2026 e mantida; “revisão de 19/11/2026” é a adoção, como alvo, das decisões de plataforma desta reorganização.

| ID | Tema | Decisão e estado | Origem/decisor | Justificativa, alternativas e consequências |
| --- | --- | --- | --- | --- |
| DT-01 | Frontend | **Definida como alvo, sem implementação:** Angular 22, TypeScript, componentes standalone, zoneless, Signals e Signal Forms. A validação de negócio permanece no servidor. | Revisão de 19/11/2026; a entrevista anterior já escolhia Angular 22, standalone, zoneless e Signals | Estado de tela com Signals e entrada com Signal Forms. Não usar Zone.js. Patches e Node ficam para a seção 2.1. |
| DT-02 | UI | **Definida como alvo:** Tailwind CSS, Lucide e componentes próprios acessíveis, sem Angular Material. | Revisão de 19/11/2026; entrevista anterior para Tailwind e componentes próprios | Menos dependência de kit visual. A equipe cobre teclado, foco, contraste, rótulos e erros associados ao campo. Versões exatas na seção 2.1. |
| DT-03 | Backend | **Mantida como alvo:** C# e .NET 10, ASP.NET Core com controllers REST, solução `.slnx` e monólito em Clean Architecture. | Entrevista anterior | Domain e Application independentes de transporte e infraestrutura. Uma unidade de deploy da API. Módulos internos são de locação, não deploys separados. |
| DT-04 | Persistência | SQL Server, EF Core e migrations versionadas. Local: SQL Server 2022, edição Developer, apenas no Compose. Publicação: Azure SQL na oferta gratuita da DT-16, com preparação inicial em DT-25. | Entrevista anterior, ajustada na revisão de 19/11/2026 | Transações e migrations no mesmo banco. Developer não é licença de publicação. A tag da imagem é fixada na F1. Sem SQLite e sem EF InMemory. |
| DT-05 | Sessão | **Definida como alvo:** Identity para senha e bloqueio. JWT próprio HS256, chave aleatória de 32 bytes por versão, `kid`, acesso de 15 minutos, tolerância de relógio de 30 segundos e rotação de assinatura a cada 90 dias como procedimento, não como job. Sessão SQL absoluta de 8 horas. Refresh opaco somente em memória na SPA e como hash no SQL. | Revisão de 19/11/2026 | A consulta de sessão em cada requisição atende o logout imediato de CA-01. A tolerância de 30 segundos é só do relógio do JWT e não altera a RN-08. Detalhe na seção 6.2. |
| DT-06 | CORS e cliente da sessão | **Definida como alvo:** SPA e API em origens distintas, no host durante o desenvolvimento, sem proxy de mesma origem. CORS pela origem exata, sem `AllowAnyOrigin` e sem `AllowCredentials`. Access token e refresh só em memória. Sem cookie, sem antiforgery, sem `localStorage`, `sessionStorage`, IndexedDB ou sessão entre abas. Recarga exige novo login. Reúso do refresh revoga a família. | Revisão de 19/11/2026 | Duas origens locais exercitam o mesmo tipo de chamada da publicação. CORS não autentica. XSS continua ameaça ao bearer em memória. |
| DT-07 | Multitenancy | **Mantida:** isolamento por `EmpresaId`, filtros de leitura, guarda de escrita e FKs compostas. A claim `empresaId` é resolvida no servidor a partir da conta e da sessão. O identificador enviado pelo cliente não escolhe a empresa. Uma conta administrativa por empresa. Clientes e condutores não autenticam. | Entrevista anterior e PRD | Banco ou schema por empresa teria outro custo operacional e não é o desenho. SQL direto e histórico precisam manter o tenant. |
| DT-08 | Histórico e unicidade | **Mantida** a preservação por snapshots, exclusão lógica e preço de combustível versionado por vigência. **Definida nesta revisão:** CPF de cliente PF, CNPJ de cliente PJ, CPF de condutor e placa são únicos apenas entre registros ativos da mesma empresa. | Entrevista anterior; unicidade ajustada na revisão de 19/11/2026 | A exclusão lógica libera o identificador para um registro novo, que é outra identidade. Contratos, snapshots e demonstrativos continuam ligados ao registro original. O mesmo CPF pode ser cliente e condutor quando o PRD já permite. |
| DT-09 | Tempo e dinheiro | **Mantida:** dinheiro em `decimal`; transporte decimal em strings; instantes em UTC; fuso `America/Sao_Paulo`. O servidor é a autoridade do cálculo, inclusive RN-01 a RN-09. | Entrevista anterior e PRD | Evita ponto flutuante e dia civil como duração. O navegador não fecha valor. |
| DT-10 | Consistência | **Mantida:** transação SQL, bloqueio das escritas da empresa, índice único de um aluguel aberto por veículo, `rowversion`/ETag e idempotência dos comandos de contrato. | Entrevista anterior e RNF-03 | O índice sozinho não protege alterações simultâneas de cadastro. Menor paralelismo por empresa é aceito no início local e não é promessa de capacidade. |
| DT-11 | Fotos na v1 | **Definida:** fotos privadas do veículo são obrigatórias na v1 e implementadas somente na F5. A F2 grava e edita os dados do veículo, sem upload nem gerenciamento de foto. A F5 integra a foto ao cadastro pelo desenho já existente: API como proxy, bucket R2 privado e sem URL pública. Um veículo pode ser gravado sem foto anexada, porque RF-06 e CA-03 o permitem. | PRD; revisão de 19/11/2026 para a fase | Essa permissão de gravar o veículo sem arquivo não torna a funcionalidade opcional nem a empurra para versão futura. Nenhuma fase anterior à F5 é v1 pronta. |
| DT-12 | Limites da imagem | **Mantida:** JPEG e PNG, 5 MiB e 16 megapixels. SkiaSharp decodifica e reencoda sem metadados. No desenvolvimento, o adaptador local de armazenamento usa volume privado. | Entrevista anterior | WebP, 20 megapixels, cinco imagens por registro e cotas de 70% e 80% não fazem parte deste desenho. SQL e armazenamento de objeto não compartilham uma transação. |
| DT-13 | Contratos HTTP | **Mantida:** DTOs, validação explícita, mapeamento manual, OpenAPI, prefixo `/api/v1` e ProblemDetails. Sem MediatR, AutoMapper ou FluentValidation. | Entrevista anterior | Mais código explícito e menos dependências. Invariantes continuam no domínio. |
| DT-14 | Testes | **Definida como alvo, sem execução:** MSTest para unidade e integração, `WebApplicationFactory` e SQL Server real. Vitest e Playwright permanecem. A matriz de UI inclui Signal Forms. | Revisão de 19/11/2026 | Sem SQLite, EF InMemory ou Testcontainers. SQL real verifica locks, índices e `rowversion`. Nenhum teste deste documento está marcado como executado. |
| DT-15 | Observabilidade | **Definida como alvo:** logs estruturados pelo `ILogger` nativo, sem Serilog. Health de processo, sem consulta contínua ao SQL. Auditoria de negócio no SQL, na mesma transação da mudança crítica. CI é mudança própria; não há workflow presumido. | Entrevista anterior, ajustada na revisão de 19/11/2026 | A seção 6.1 proíbe keep-alive artificial diante do AutoPause. Destino de logs, retenção e metas numéricas continuam sem aprovação do PRD. |
| DT-16 | Publicação | **Arquitetura-alvo da F6:** Angular no Static Web Apps Free; API no App Service Linux F1, com preferência por East US e chamada HTTPS direta; Azure SQL na oferta gratuita com `useFreeLimit=true` e `freeLimitExhaustionBehavior=AutoPause`, nunca `BillOverUsage`. | Revisão de 19/11/2026; acesso SQL revisado em DT-25 | Sem BFF, sem proxy pago do Static Web Apps e sem plano pago automático. Se a oferta gratuita não couber, parar e revisar. Autenticação SQL com credenciais separadas e runtime em App Settings. O PRD não aprova RPO, RTO nem quantidade de cópias. |
| DT-17 | Segredos | Parâmetros não sensíveis em `appsettings`; JWT e connection string em User Secrets no Development; senha SQL para Compose em `.env` local da raiz, ignorado pelo Git; App Settings na publicação. Somente `.env.example` sem valores reais é versionado. | Revisão de 19/11/2026; organização local refinada e autorizada pelo solicitante em 22/11/2026 | A API no host não lê `.env`; não adicionar dotenv nem criar fallback de JWT. User Secrets e `.env` não são mecanismos de publicação ou cofres cifrados. |
| DT-18 | Compose e migrations | `compose.yml` na raiz, somente infraestrutura, com SQL Server Developer, healthcheck e volume nomeado. API e Angular no host. A API só aplica migrations na inicialização em Development. Em produção, migrations pelo GitHub Actions conforme DT-25. | Revisão de 19/11/2026; produção detalhada em DT-25 | Não há seed de contas sintéticas de funcionários. O RF-01 exige o registro público da empresa. A conta administrativa local do Developer não é reutilizada fora de Development. |
| DT-19 | Login | **Definida, somente no login:** senha mínima de 8 caracteres, bloqueio de 15 minutos após 5 falhas e 5 requisições por minuto por IP, sem fila. Erro genérico e `429` quando a taxa do login estoura. | Revisão de 19/11/2026 | O registro persiste a senha pelo mesmo Identity e não conclui com senha que essa política rejeita. Bloqueio, janela e taxa por IP do login não são o rate limit do registro. Sem exigência extra de composição de senha. |
| DT-20 | Rate limit do registro | **Obrigatória; materializada na SDD da F1:** janela fixa configurável de 3 requisições por 10 minutos por IP remoto, sem fila, em memória na instância local; `429` e `Retry-After`. | Revisão de 19/11/2026 e RF-01; parâmetros da SDD F1 | Independente dos números da DT-19. Não é limitação distribuída nem há proxy confiável presumido no ambiente local. |
| DT-21 | Workflow das fases | **Definida:** cada fase nasce em feature branch. A primeira change, a F1, usa o workflow `spec-driven`: proposal, specs, design e tasks antes do código. A partir da segunda change, a F2, o schema passa a `prototype-first`, no mesmo momento de transição do Gestão de Estacionamento: proposal, specs, protótipo quando houver tela, design e tasks antes do código. Evidência e checklist só depois da verificação. Sync e archive no fechamento solicitado. | Revisão de 19/11/2026; estado de execução atualizado na F2 | F1 usou `spec-driven`. Na F2, [openspec/config.yaml](../openspec/config.yaml) e o schema local `prototype-first` estão configurados; a CLI confirmou sua seleção. Não confundir artefatos de planejamento completos com fase homologada. |

### 2.1. Seleção de versões e reprodutibilidade

A combinação-alvo é Angular 22 e .NET 10. Antes de implementar, verificar a disponibilidade e a compatibilidade dessas versões, selecionar os patches e a versão de Node, e registrar SDKs, manifests e lockfiles. A combinação precisa passar por restore, build e testes locais na abertura da implementação. Esta revisão não fixa patch, Node nem lockfile e não copia esses valores de outro repositório, de badge ou de README. Atualizações futuras repetem a verificação. Intervalo de versão e badge não demonstram compatibilidade.

**Seleção verificada em 22/11/2026:** SDK 10.0.404 (`global.json`), runtime e pacotes ASP.NET Core/EF Core 10.0.15, IdentityModel JWT 8.19.2 (mínimo exigido pelas dependências atualizadas), MSTest 4.0.2; Angular/CLI 22.3.0, Node 24.21.0, TypeScript 6.0.3, RxJS 7.8.2 e Vitest 5.1.1 resolvidos no lock. Angular 22 aceita Node `^24.15.0`, TS `>=6.0.0 <6.1.0` e RxJS `^7.4.0`, conforme [matriz oficial](https://angular.dev/reference/versions). Lockfiles NuGet por projeto e npm versionados em `app/`. `System.Security.Cryptography.Pkcs` 10.0.15 fixa a correção da vulnerabilidade transitiva; auditorias de dependências são evidência pontual, não garantia permanente. A ferramenta EF instalada 10.0.9 gerou as migrations com aviso de patch inferior; aplicação e testes utilizam EF Core 10.0.15.

**DT-02 materializada na F1, com autorização explícita em 22/11/2026:** Tailwind CSS e `@tailwindcss/postcss` 4.3.5, PostCSS 8.5.33 e o pacote oficial standalone `@lucide/angular` 1.77.0 (peers Angular >=17). Controles de acesso continuam nativos/próprios; ícones decorativos não substituem rótulos. Build, testes, auditoria e fluxo visual foram repetidos após a instalação.

## 3. Arquitetura e organização

```mermaid
flowchart LR
  U[Administrador / navegador] -->|HTTPS / conteúdo estático| E[Azure Static Web Apps Free / Angular]
  U -->|HTTPS / JWT bearer / CORS restrito| A[Azure App Service Linux F1 / ASP.NET Core API]
  A --> APP[Casos de uso e cálculo da locação]
  A --> DB[(Azure SQL / oferta gratuita / AutoPause)]
  A -->|somente fotos / S3 privado| R2[(Cloudflare R2 privado)]
```

O diagrama é a topologia-alvo da F6. A SPA é carregada do Static Web Apps Free e chama a URL HTTPS da API no App Service. `/api/v1` é caminho da API, não proxy na origem da SPA. O R2 aparece somente no caminho das fotos, a partir da F5; o navegador não o acessa. No desenvolvimento, a API e o Angular rodam no host, em origens distintas, e o SQL Server Developer roda apenas no `compose.yml`.

**Fronteira de confiança (DT-05, DT-06, DT-07, DT-11 e DT-16):** toda operação protegida revalida JWT, sessão, conta e versão no servidor. A claim `empresaId` sai da conta e da sessão, não de cabeçalho, corpo ou query enviados pelo cliente. CORS lista origens exatas e não usa `AllowAnyOrigin` nem `AllowCredentials`. Não há cookie e, por isso, não há antiforgery. API para SQL e API para R2 usam segredo ou identidade somente no servidor.

Dependências de compilação: Application → Domain; Infrastructure → Application e Domain; Api → Application, e Infrastructure apenas na composição. Domain não referencia EF, Identity, HTTP, SDK S3 ou Angular. A Api não contém regra de cálculo.

**Diretriz de organização modular interna (todas as fases):** a arquitetura em quatro camadas permanece a fronteira estrutural do backend, e cada camada deve agrupar internamente os arquivos por módulo de negócio ou transversalidade, usando os módulos desta seção: Acesso, Frota e preços, Pessoas, Locações, Fotos e Transversal. Um módulo representa uma unidade de responsabilidade dentro do monólito; não representa um projeto, processo ou unidade de deploy separado.

Quando uma funcionalidade existir em mais de uma camada, cada camada deve refletir o módulo somente com os arquivos que pertencem à sua responsabilidade: a Api concentra endpoints, contratos HTTP e composição de entrada; a Application concentra casos de uso, serviços de aplicação, portas e abstrações; o Domain concentra entidades, regras e comportamentos; e a Infrastructure concentra persistência, Identity, implementações e integrações técnicas. Dependências entre camadas continuam obedecendo ao fluxo definido acima, sem dependência lateral para contornar a arquitetura.

Pastas de módulo são criadas conforme houver código real; não se criam pastas, arquivos vazios ou placeholders para módulos ainda não implementados. Arquivos transversais permanecem em Transversal quando não pertencerem a um único módulo. Os namespaces CLR acompanham a organização quando isso não alterar nomes de tipos persistidos; em Domain e Infrastructure, a estabilidade do namespace pode prevalecer para não modificar o modelo EF, e a pasta de módulo continua organizando o arquivo. A organização deve evitar controllers inchados, concentração de funcionalidades distintas em estruturas genéricas e abstrações que escondam a responsabilidade, a transação, o lock ou o contrato específico do caso de uso. A diretriz vale para todas as fases seguintes e não altera o escopo de nenhuma fase.

| Módulo | Responsabilidade | RF e fase |
| --- | --- | --- |
| Acesso | Registro atômico de empresa e conta, login, refresh, consulta de sessão, logout, CORS e tenant | RF-01 a RF-03; F1 |
| Frota e preços | Grupos, planos, dados do veículo, seguros, combustíveis e taxas. Foto fora deste módulo até a F5 | RF-04 a RF-07 e RF-11 a RF-13; F2, foto na F5 |
| Pessoas | PF e PJ, vínculos, condutores, elegibilidade e coerência de CNH | RF-08 a RF-10; F2 |
| Locações | Contrato aberto, edição, estimativa, devolução, cálculo e histórico | RF-14 a RF-19; F3 e F4 |
| Fotos | Proxy privado, metadados, leitura autorizada e compensação, integrados ao veículo | RF-06 e RNF-01; F5 |
| Transversal | Contexto de empresa, auditoria, idempotência, relógio e erros | RNF-01 a RNF-07 |

Um `DbContext` derivado de `IdentityDbContext` reúne identidade e dados do monólito, para o registro da empresa e da conta na mesma transação. A Application depende de portas específicas e de unidade de trabalho. Não usar repositório genérico que esconda lock ou force materialização. O relógio de teste usa `TimeProvider`.

### 3.1 Organização interna do backend

```text
compose.yml                      infraestrutura local; ferramenta do repositório, não publicação
app/
  backend/
    Locadora.slnx
    src/Locadora.Domain/
      Modulos/Acesso/             entidades e comportamentos de Acesso existentes
      Transversal/                entidades e tipos transversais existentes
    src/Locadora.Application/
      Modulos/Acesso/             casos de uso, políticas e portas de Acesso existentes
      Transversal/                portas e abstrações transversais existentes
    src/Locadora.Infrastructure/
      Modulos/Acesso/             Identity e implementações técnicas de Acesso existentes
      Transversal/                DbContext, relógio e contexto de empresa existentes
    src/Locadora.Api/
      Modulos/Acesso/             controller e contratos HTTP de Acesso existentes
    tests/Locadora.UnitTests/     políticas e infraestrutura pura sem SQL
    tests/Locadora.IntegrationTests/
    global.json
    Directory.Build.props        geração dos lockfiles NuGet
  frontend/
    src/app/                      acesso, sessão, interceptor e guard da F1
    package.json
    package-lock.json
  e2e/fase1.playwright.js         cenário executável pelo Playwright do harness
docs/prd.md
docs/tdd.md
openspec/                        spec-driven na F1; prototype-first configurado na F2
.github/                         governança; CI não está presumida
```

A árvore acima resume a F1; módulos futuros não são criados antecipadamente. Novos módulos só aparecem nas camadas em que houver arquivos reais. Migrations pertencem à Infrastructure e permanecem em `Migrations/`. O `compose.yml` fica na raiz porque é ferramenta de infraestrutura do repositório; código, testes e configuração da aplicação continuam em `app/`. A porta do SQL é publicada só no loopback. O controller sintético de prova do tenant pertence somente ao projeto de integração e é adicionado à API apenas pela fixture; não é endpoint da aplicação entregue. O recurso sintético no schema não representa cadastro de fase posterior.

### 3.2 Frontend

Rotas lazy por funcionalidade, componentes standalone e estado em serviços com Signals e `computed`. Signal Forms fazem a entrada e a validação de tela. RxJS atende HTTP, cancelamento e eventos, com descarte no ciclo de vida. O servidor continua sendo a autoridade das regras de negócio.

Guard de rota melhora a navegação e não substitui a autorização da API. O interceptor anexa `Authorization: Bearer` somente à URL da API configurada, sem `withCredentials`, e nunca envia o token ao R2 ou a um destino arbitrário. Tokens e refresh existem só em memória: sem `localStorage`, `sessionStorage`, IndexedDB ou compartilhamento entre abas. Recarga exige novo login. Não há SSR, service worker nem cache offline de dados pessoais na v1.

Listagens têm estados de carregando, vazio e erro, com filtros e paginação. Formulários exibem resumo e erros por campo, preservam foco e não dependem só de cor. Moeda em BRL e datas no fuso aprovado; o envio usa formato canônico. Estimativa e valor final são visualmente distintos, com quilômetros pendentes e caução separada.

#### DT-26 — Organização por funcionalidades do frontend

**Estrutura reorganizada e regressão geral verificada.** Acesso, Painel, Frota, Pessoas, Preços e Locações estão agrupados por funcionalidade em `app/frontend/src/app/modulos/`. Layout, Sessão e Compartilhados permanecem em pastas próprias. Templates, estilos, contratos locais e specs acompanham a funcionalidade; os transportes reutilizam `CadastrosService` onde aplicável. A sessão continua em memória, com a coordenação de saída compartilhada (DT-22); a fila de miniaturas permanece no escopo de Frota.

A [change de reorganização](../openspec/changes/archive/2026-12-15-organizacao-frontend-testes/proposal.md) documenta o [desenho](../openspec/changes/archive/2026-12-15-organizacao-frontend-testes/design.md), os [critérios por etapa](../openspec/changes/archive/2026-12-15-organizacao-frontend-testes/tasks.md) e as [evidências de validação](../openspec/changes/archive/2026-12-15-organizacao-frontend-testes/evidencias.md). Complementa DT-01, DT-02, DT-14, DT-21, DT-22 e DT-23. As referências funcionais continuam sendo J-01 a J-05, CA-01 a CA-12 e RF-20. As verificações de rotas, aparência, acessibilidade e contratos e seus limites estão registrados na tarefa 6.1.

## 4. Modelo de dados, estados e concorrência

### 4.1 Convenções

- IDs opacos, GUID gerados pelo servidor. Não autorizam por si só.
- Tabelas da empresa: `Id`, `EmpresaId`, criação e alteração em UTC, e `rowversion` nas entidades mutáveis. Cadastros excluíveis têm `ExcluidoEmUtc`. Aluguel concluído ocultado recebe essa marca e conserva o contrato.
- A chave alternativa `(EmpresaId, Id)` sustenta FKs compostas nas relações de negócio, inclusive itens, fotos e fechamentos. O vínculo entre fechamento e revisão inclui também `AluguelId`.
- Documentos e placa têm forma normalizada para comparação. Pontuação é apresentação. Strings têm tamanho máximo no schema e no OpenAPI, definido com amostras válidas na SDD. Não truncar em silêncio um dado exigido pelo PRD.
- Preços unitários em `decimal(19,6)`; valor do plano, parcelas conhecidas e valores dos itens na estimativa contratada em `decimal(28,2)`; valores brutos do fechamento em `decimal(26,9)`; valores finais arredondados, total e caução em `decimal(19,2)`; litros e capacidade em `decimal(12,3)`; quilômetros, franquia e hodômetros como inteiros não negativos. Validar limite e overflow antes de multiplicar. Não arredondar a entrada em silêncio.
- Instantes em `datetimeoffset` UTC. Validade de CNH em `date`. Nenhuma diária é contada por mudança de data no calendário.

### 4.2 Modelo lógico

| Entidade | Campos e relações relevantes |
| --- | --- |
| Empresa | ID técnico. Não exigir nome empresarial, CNPJ ou dado além do RF-01 |
| UsuarioIdentity | `EmpresaId` único, username normalizado único na plataforma, e-mail e hash de senha. Uma conta por empresa |
| Sessao / RefreshTokenRegistro | Sessão com usuário, empresa, versão de acesso, expiração absoluta e revogação. Registros de refresh vinculados à sessão, com hash, família, consumo e revogação |
| Grupo | Nome, planos e veículos |
| Plano | Grupo, modalidade Diário, Controlado ou Livre, diária e parâmetros da modalidade. No máximo uma configuração por modalidade e grupo |
| Veiculo | Campos do RF-06, grupo, combustível e capacidade. A ausência da foto não impede gravar o veículo |
| FotoObjeto | Empresa, veículo, URL relativa da API, depósito, chave privada, MIME, tamanho, hash e estado. A foto ativa é identificada pelo estado `Ativa`. A compensação usa `TentativasCompensacao` e `RetomarAposUtc`. Sem bytes na linha |
| Cliente | Tipo PF ou PJ, dados comuns, endereço e e-mail opcional. Documentos conforme o tipo |
| VinculoPfPj | Relação PF–PJ de clientes da mesma empresa, sem conta e sem responsabilidade de funcionário |
| Condutor | Cliente contratante, CPF, CNH, validade e contatos do RF-09. Pessoa física |
| TaxaServico | Nome, preço e modalidade fixa ou diária. O contrato guarda cópia |
| SeguroConfiguracao | Um preço diário por empresa e tipo: Cliente ou Terceiros |
| PrecoCombustivel | Empresa, tipo, preço unitário e início de vigência UTC gerado pelo servidor |
| Aluguel | Estado, cliente, condutor, veículo, plano, saída registrada pelo servidor e número da revisão atual |
| ContratoSnapshot | Revisão numerada do aluguel, com dados do contratante, do condutor, do veículo, do grupo e do plano, parâmetros contratados, retorno previsto e hodômetro inicial. Guarda diárias estimadas, valor do plano, franquia total quando aplicável, parcelas conhecidas e caução |
| ItemContratado | Taxa ou seguro de origem, nome, categoria, modalidade, preço unitário capturado e valor calculado. Pertence à revisão gravada na contratação ou na edição |
| FechamentoAluguel | Resultado imutável da devolução, vinculado ao aluguel e à revisão usada. Guarda versão da regra, retorno real, hodômetros, capacidade, litros restantes e a repor, diárias, quilômetros rodados e cobrados, franquia, preço e vigência de combustível aplicados, valores brutos e arredondados do plano, combustível e multa, total e caução |
| ItemFechamentoAluguel | Taxa ou seguro apurado no fechamento, com origem, nome, categoria, modalidade, quantidade, preço unitário, valor bruto e valor arredondado. Inclui as taxas acrescentadas na devolução, com sua versão |
| Auditoria | Empresa, ator, instante, ação, entidade, ID, correlação e campos alterados, sem valores pessoais |
| RegistroIdempotenciaAluguel | Empresa, usuário, operação, chave, hash do comando, revisão, fechamento quando houver e versão original da resposta |

```mermaid
erDiagram
    EMPRESA ||--|| USUARIO : possui
    EMPRESA ||--o{ GRUPO : isola
    GRUPO ||--o{ PLANO : configura
    GRUPO ||--o{ VEICULO : classifica
    EMPRESA ||--o{ CLIENTE : cadastra
    CLIENTE ||--o{ CONDUTOR : vincula
    CLIENTE ||--o{ ALUGUEL : contrata
    CONDUTOR ||--o{ ALUGUEL : conduz
    VEICULO ||--o{ ALUGUEL : participa
    PLANO ||--o{ ALUGUEL : precifica
    VEICULO ||--o{ FOTO_OBJETO : versiona
    ALUGUEL ||--o{ CONTRATO_SNAPSHOT : preserva
    CONTRATO_SNAPSHOT ||--o{ ITEM_CONTRATADO : contem
    ALUGUEL ||--o| FECHAMENTO_ALUGUEL : encerra
    CONTRATO_SNAPSHOT ||--o| FECHAMENTO_ALUGUEL : fundamenta
    FECHAMENTO_ALUGUEL ||--o{ ITEM_FECHAMENTO_ALUGUEL : discrimina
```

O diagrama omite tabelas transversais. Cada aluguel guarda um cliente, um condutor, um veículo e um plano. CNH no cliente PF não elimina o condutor nem o vínculo do RF-10. Relação PF–PJ não torna todos os condutores elegíveis: o condutor selecionado precisa estar vinculado ao contratante.

A contratação já grava a primeira revisão. A revisão referencia o aluguel por `(EmpresaId, AluguelId)` e cada item contratado referencia a revisão por `(EmpresaId, RevisaoId)`. Há no máximo um fechamento por aluguel. O fechamento referencia o aluguel por `(EmpresaId, AluguelId)` e a revisão por `(EmpresaId, AluguelId, RevisaoId) → ContratoSnapshot(EmpresaId, AluguelId, Id)`, garantindo que a revisão é do mesmo aluguel. Cada item final referencia seu fechamento por `(EmpresaId, FinalId)`. Também são compostas com `EmpresaId` as FKs da revisão para os cadastros, dos itens para a taxa ou o seguro de origem e do fechamento para o preço de combustível aplicado.

Cada foto referencia um veículo por `(EmpresaId, VeiculoId)`. O veículo pode ter várias fotos registradas, com no máximo uma ativa.

### 4.3 Invariantes e índices

- Username normalizado é único na plataforma. `EmpresaId` é único no usuário. O registro cria empresa e usuário na mesma transação e não deixa empresa órfã se falhar.
- Placa, CPF de cliente PF, CNPJ de cliente PJ e CPF de condutor são únicos entre registros ativos da mesma empresa, por índice filtrado em que `ExcluidoEmUtc` é nulo. A exclusão lógica libera o identificador para um registro novo, que é outra identidade. Contratos, snapshots e fechamentos permanecem ligados ao ID original, não ao identificador reaproveitado. Conflito entre ativos informa o impedimento e não restaura nem sobrescreve o registro excluído.
- O mesmo CPF pode existir como cliente e como condutor quando o RF-09 já permite, inclusive quando o cliente PF é o próprio condutor. Essa coincidência não afrouxa a unicidade dentro de cada papel.
- `(EmpresaId, GrupoId, Modalidade)` é único para planos. Atualizar a configuração; não duplicar a modalidade.
- Índice único filtrado `(EmpresaId, VeiculoId)` no estado Em aberto. Um aluguel aberto não pode ser ocultado. A exclusão lógica de veículo não substitui essa regra.
- Índices para `(EmpresaId, Estado, SaidaUtc, Id)`, `(EmpresaId, GrupoId, Id)`, vínculos de cadastro com aluguel aberto e vigência de combustível `(EmpresaId, Tipo, InicioVigenciaUtc)`.
- Índices únicos de revisão por `(EmpresaId, AluguelId, Numero)` e de fechamento por `(EmpresaId, AluguelId)`.
- Índices únicos filtrados impedem repetir uma taxa pela origem ou um seguro pela categoria dentro da mesma revisão ou do mesmo fechamento. Taxa já contratada não entra de novo na devolução.
- Índice único em `(EmpresaId, VeiculoId)` para fotos no estado `Ativa`.
- Checks de valor não negativo, capacidade positiva, campos próprios de cada modalidade, retorno previsto posterior à saída, litros dentro da capacidade contratada e hodômetros válidos. O domínio valida, e o banco reforça o que for expressável.
- FKs de contrato sem cascade físico. A exclusão lógica aplica os bloqueios de RF-04 a RF-11. Plano usado em qualquer aluguel não é excluível.

### 4.4 Histórico e preços

O snapshot não depende de join com o cadastro atual para mostrar o contrato. Na contratação, copiar nomes e documentos necessários, identificação do veículo, capacidade, tipo de combustível, plano e preços. Editar cadastro não reescreve contrato existente. Excluir o cadastro também não reescreve o contrato: o histórico continua no registro original, mesmo que um cadastro novo reuse o documento ou a placa.

Edição de aluguel gera revisão. Itens mantidos conservam o preço unitário contratado; o valor é recalculado conforme a quantidade da nova revisão. Itens substituídos ou incluídos capturam o preço atual e os dados novos pertinentes. Revisões anteriores continuam auditáveis. Só a revisão corrente conduz a devolução. Aluguel concluído e fechamento não têm rota de edição nem de reabertura.

Preço de combustível é append-only. A configuração acrescenta vigência a partir do relógio do servidor e não altera período passado. Na devolução retroativa, usar o último preço cujo início de vigência seja menor ou igual ao retorno real informado. Se não existir, bloquear cálculo e conclusão. Não aplicar preço posterior em silêncio. Não permitir vigências sobrepostas de forma ambígua. Empate resolve-se pela ordem serial da alteração e pelo identificador da versão.

O fechamento grava o preço e a versão de combustível aplicados, os dados da devolução, a versão da regra, os valores apurados e os itens finais. A API monta o demonstrativo final a partir do fechamento, de seus itens e dos parâmetros do plano na revisão vinculada. Ocultar aluguel concluído não apaga essas informações. Consulta histórica inclui ocultos só por opção explícita e autorizada. O filtro de exclusão não desliga o isolamento por empresa.

### 4.5 Transações e concorrência

Na v1, toda mutação de negócio da empresa começa com transação e bloqueio de atualização da linha Empresa, mantido até o commit (`UPDLOCK`/`HOLDLOCK` no SQL Server, só na Infrastructure). Alteração e exclusão de cadastro, preço e confirmação de upload seguem o mesmo protocolo. Ele serializa as escritas da empresa e elimina a corrida entre validar um vínculo e alterá-lo. Consulta pura não adquire esse lock. Leitura que autoriza escrita ocorre dentro da transação protegida.

O índice único continua sendo a defesa final contra duas locações abertas do mesmo veículo. `rowversion` na raiz Aluguel e nas entidades mutáveis detecta tela desatualizada. Alterar item incrementa também a versão da raiz. A transação é curta e não inclui chamada ao R2, processamento de imagem nem interação humana.

Disponibilidade é a inexistência de aluguel Em aberto, não um booleano redundante no veículo. Criar e ocupar são a mesma inserção. Concluir e liberar são a mesma transição confirmada. Troca de veículo em aluguel aberto revalida o novo, libera o anterior e grava uma nova revisão na mesma transação. A saída original é imutável. Edição não cria reserva nem desloca o início para o futuro.

Alterar cliente PF que também é condutor exige CNH coerente em todos os registros correspondentes: atualização coordenada quando permitida; se o condutor tiver aluguel aberto, rejeitar mudança incompatível. Revalidar documento e vínculo em toda alteração relevante do aluguel. A devolução não revalida vencimento de CNH ocorrido depois da contratação. Atualização genérica não contorna esse serviço.

Falha de constraint vira conflito de negócio, nunca resposta SQL crua. Deadlock ou erro transitório permite retry limitado da transação inteira, com nova leitura e a mesma chave idempotente. Não repetir só o último `SaveChanges`. Conflito de ETag exige recarregar; não há retry automático que sobrescreva a intenção de quem usa. A serialização por empresa é hipótese aceitável para o início local, não promessa de capacidade.

```mermaid
stateDiagram-v2
    state "Em aberto" as EmAberto
    state "Concluído" as Concluido
    [*] --> EmAberto: contratação válida
    EmAberto --> EmAberto: edição válida / nova revisão
    EmAberto --> Concluido: devolução atômica
    Concluido --> Concluido: ocultar da operação
```

Não há cancelamento, retorno a Em aberto nem edição de concluído.

### 4.6 Cálculo da locação e representação temporal

O serviço puro de domínio produz estimativa e valor final. Somente o servidor é autoridade (DT-09). A API transporta decimais em string com ponto, por exemplo `"1000.00"`. Entrada com escala excessiva ou fora do intervalo é rejeitada. A UI formata em português e não converte o cálculo para `number`.

| Regra | Desenho e verificação |
| --- | --- |
| RN-01 | Saída capturada no servidor na criação. `D = máximo(1, teto((retorno UTC − saída UTC) / 24h))`. Exibição no fuso de São Paulo. Duração transcorrida, não dias civis |
| RN-02 | Hodômetros inteiros. `K = final − inicial`. A estimativa informa quilômetros não apurados e não finge `K = 0` como total final |
| RN-03 | Diário: `B` bruto `= D × diária + K × preço/km` |
| RN-04 | Controlado: franquia total `= D × franquia diária`. `B` bruto `= D × diária + máximo(0, K − franquia total) × excedente` |
| RN-05 | Livre: `B` bruto `= D × diária`. Quilômetros são registrados e não são cobrados |
| RN-06 | Um componente para cada taxa e cada seguro. Fixa uma vez; diária por `D`. Taxa incluída no retorno usa o `D` efetivo completo |
| RN-07 | Reposição `= (capacidade contratada − litros finais) × preço do combustível vigente no retorno`. Tanque cheio gera zero. Sem preço vigente, o cálculo e a conclusão ficam bloqueados mesmo quando a reposição seria zero |
| RN-08 | Arredondar `B`. Se o retorno real for posterior ao previsto, multa única `= arredondar(0,10 × B)`. Sem tolerância de atraso e sem incidência sobre adicionais |
| RN-09 | Arredondamento decimal de meio para cima, por `AwayFromZero` nos valores não negativos. Somar componentes já arredondados. Caução `= 1000.00`, separada e sem efeito no custo |

`B` é um componente monetário. Registrar os termos de diária e quilômetro para explicação, somar os brutos e arredondar `B` antes da multa. Não arredondar cada termo intermediário de um modo que mude `B`. Cada taxa, cada seguro, o combustível e a multa são componentes separados, arredondados antes do total. Persistir o bruto com precisão suficiente, sem reduzir em silêncio o valor usado.

A prévia da contratação devolve as parcelas conhecidas e um indicador de incompletude, sem gravar dados. Na criação e na edição, o servidor calcula a estimativa e grava as parcelas conhecidas em `ContratoSnapshot` e os preços unitários e valores dos adicionais em `ItemContratado`. Diário e Controlado têm quilômetros pendentes. Combustível e eventual atraso não ficam garantidos na contratação. O plano Livre elimina a pendência de quilômetro e não transforma a reposição futura em preço definitivo. A caução nunca compõe subtotal nem total.

Data e hora da API entram em ISO 8601 com offset explícito. O servidor normaliza para UTC e valida a correspondência com o fuso do negócio quando a entrada representar horário local. A UI converte de forma explícita e não depende do fuso do dispositivo. Rejeitar horário local inexistente e exigir desambiguação na transição de fuso. CNH válida até o dia local do retorno previsto é elegível nesse dia. O relógio de teste cobre offsets e transições históricas e não fixa São Paulo como UTC−3 para todas as datas.

## 5. Interfaces, autorização e sequências

### 5.1 Convenções

Os contratos abaixo são desenho. Não são endpoints existentes. A especificação OpenAPI e os testes nascem na SDD e na implementação.

- JSON em `/api/v1`, campos em camelCase, enums com nome estável e IDs em string. Empresa e ator vêm da sessão. Corpo, query e cabeçalho do cliente não escolhem a empresa.
- Listas: `page`, `pageSize`, filtros permitidos e ordenação estável com ID no desempate. Envelope `items`, `page`, `pageSize` e `total`. Padrão técnico inicial de 20 itens, máximo de 100, sujeito a medição e sem ser SLO.
- GET de entidade mutável devolve `ETag` opaco derivado de `rowversion`. PUT, DELETE e devolução exigem `If-Match`. Ausência: 428. Versão diferente: 412.
- ProblemDetails com `status`, `title`, `code`, `traceId` e, quando couber, mapa `errors` por campo. Sem documento completo, senha, stack trace ou SQL.
- 400 formato ou validação; 401 sessão ou token inválido; 403 política de autorização; 404 inexistente ou de outra empresa; 409 vínculo, disponibilidade, estado ou chave idempotente; 413 arquivo excedido; 415 mídia não aceita; 429 taxa de autenticação/registro; 503 dependência indisponível. Criação 201 com `Location`; edição 200; exclusão lógica 204. **Exceção autorizada pelo solicitante em 22/11/2026:** o registro público retorna 201 com `empresaId` e `usuarioId`, sem `Location`, pois a F1 não define uma rota de consulta da conta criada; não emite tokens nem abre sessão.
- `Idempotency-Key` obrigatória na criação do aluguel e na devolução. Unicidade por empresa, ator e operação. O hash canônico do comando inclui o recurso e não inclui o JWT. A mesma chave com o mesmo comando devolve o resultado original. Outra entrada na mesma chave devolve 409. Guardar referência ao resultado, sem duplicar dado pessoal num cache de resposta.
- Verificar replay idempotente antes do ETag corrente. Só operação nova exige a precondição atual. O registro idempotente e o efeito de negócio usam o mesmo commit. Timeout depois do commit resolve-se repetindo a mesma chave.
- Não há cookie de autenticação e não há endpoint antiforgery. Rotas de negócio aceitam bearer. Login, refresh, consulta de sessão e logout usam o prefixo `/api/v1/session`. O registro público fica ao lado desse prefixo.

Login, conforme DT-19: senha mínima de 8 caracteres; 5 requisições por minuto por IP, sem fila; bloqueio da conta por 15 minutos após 5 falhas. Resposta `429` quando a taxa do login estoura, com correlação e sem revelar se a conta existe. Credencial inválida ou bloqueio usam erro genérico. Considerar o IP só por cadeia de proxy confiável. Login, refresh e logout não são cacheáveis. Senha e token não entram em log.

O registro público tem rate limit obrigatório (DT-20). Os números do login não definem esse limite. A SDD da F1 escolhe limite, janela, identificação e mecanismo antes da implementação correspondente.

### 5.2 Catálogo de contratos

| Rotas | Entradas e saídas principais | Regras |
| --- | --- | --- |
| `POST /api/v1/registro` | username, email e password → 201 com empresaId e usuarioId, sem Location | Público, não autentica e não pede dado empresarial além do RF-01. Rate limit da SDD F1. Username único na plataforma. Usuário e e-mail respeitam as colunas de 256 caracteres já definidas pelo Identity; excesso é rejeitado antes da persistência |
| `POST /api/v1/session/login` | username e password → JWT, refresh opaco, expiração e dados mínimos | Erro genérico. Nova sessão absoluta de 8 horas. Aplica a DT-19. Resposta `no-store` |
| `POST /api/v1/session/refresh` | refresh no corpo JSON → novo JWT e refresh rotacionado | O refresh não viaja em cookie nem em URL. Não depende de JWT ainda válido. Reúso revoga a família |
| `GET /api/v1/session` | identidade mínima da conta e da empresa | Bearer, sessão ativa e versão de acesso conferida no SQL |
| `POST /api/v1/session/logout` | bearer e sessão → 204 | Revoga sessão e família no SQL. Repetição segura. Apagar memória no cliente não é a revogação |
| `/grupos`, `/planos`, `/veiculos` e `/{id}` | GET, POST, PUT e DELETE dos campos de RF-04 a RF-06, exceto o binário da foto na F2 | Planos condicionais por modalidade. Filtro `grupoId`. A F2 não recebe upload de foto |
| `/clientes`, `/condutores` e `/{id}` | CRUD lógico com RF-08 e RF-09 | Discriminador PF/PJ, vínculo e CNH coerente. CPF e CNPJ validados localmente. Unicidade só entre ativos |
| `/clientes/{id}/vinculos-pj` | consultar, adicionar e remover vínculos PF–PJ | Somente clientes compatíveis da mesma empresa |
| `/taxas-servicos` e `/{id}` | CRUD lógico com nome, preço e modalidade | Bloqueio de edição e exclusão com aluguel aberto |
| `GET/PUT /configuracoes/seguros/{tipo}` | preço diário por tipo, ou indicação de não configurado | Não criar preço implícito zero. Preço zero explícito é permitido |
| `GET/PUT /configuracoes/combustiveis/{tipo}` | preço e vigência atribuída pelo servidor | PUT acrescenta versão vigente e não edita o passado |
| `GET /alugueis` e `GET /alugueis/{id}` | listagem do RF-16, contrato e demonstrativo | Filtros de estado, veículo, período e inclusão explícita de ocultos |
| `POST /alugueis/estimativas` | dados de contratação, sem saída editável → parcelas conhecidas | Sem gravação nem ocupação do veículo. A criação recalcula |
| `POST /alugueis` | cliente, condutor, veículo, plano, retorno previsto, hodômetro inicial, taxas e seguros → aberto | O servidor captura saída e preços. Exige idempotência |
| `PUT /alugueis/{id}` | campos editáveis da contratação, sem saída, estado ou valor final → revisão atual | Só Em aberto, com ETag. Item mantido preserva preço; item novo usa o preço atual |
| `POST /alugueis/{id}/devolucao/previa` | retorno real, hodômetro final, litros e taxas adicionais → cálculo proposto | Não conclui. Devolve as versões usadas |
| `POST /alugueis/{id}/devolucao` | os mesmos dados e as versões aceitas na prévia → final | ETag e idempotência. Se preço ou configuração mudou, 409 e nova prévia |
| `DELETE /alugueis/{id}` | sem body → ocultação lógica | Só concluído. Não apaga contrato |
| `PUT/GET/DELETE /veiculos/{id}/foto` | multipart no upload, leitura binária e mudança da foto ativa para `Retida` na remoção | Somente na F5. Empresa da sessão e bloqueio de alteração se houver aluguel aberto. Nunca aceitar URL externa |

Os campos obrigatórios são os do PRD. A API não torna e-mail obrigatório no cliente nem no condutor, não acrescenta dado empresarial e não dispensa o condutor. Validade de CNH, CPF e CNPJ são validações dos dados informados, sem consulta oficial.

### 5.3 Contratação e devolução

```mermaid
sequenceDiagram
    actor Adm as Administrador
    participant UI as Angular
    participant API as API e casos de uso
    participant DB as SQL Server
    Adm->>UI: Confirmar contratação
    UI->>API: POST aluguel, bearer e Idempotency-Key
    API->>DB: Reconsultar sessão, conta e versão, abrir transação e bloquear a Empresa
    API->>DB: Replay, vínculos, documentos, preços e disponibilidade
    API->>DB: Inserir aluguel aberto, revisão com valores estimados, itens, auditoria e registro idempotente
    DB-->>API: Commit, com o índice único protegendo o veículo
    API-->>UI: 201, ETag e parcelas conhecidas
    Adm->>UI: Informar devolução e aceitar a prévia
    UI->>API: POST devolução, If-Match, chave e versões da prévia
    API->>DB: Sessão, transação, lock, replay, estado e versões
    API->>API: Calcular com preços e entradas validados
    API->>DB: Gravar fechamento imutável e seus itens, estado Concluído, auditoria e registro idempotente
    DB-->>API: Commit, o veículo deixa de ter aluguel aberto
    API-->>UI: 200 e demonstrativo final
```

Repetir a conclusão com a chave original devolve o resultado persistido. Outra chave em aluguel concluído gera conflito e não cobra de novo. Falha antes do commit não muda a disponibilidade. Comando concorrente de edição ou devolução perde por ETag ou por estado e não reabre o aluguel.

### 5.4 Sessão no Angular

O shell usa rotas, Signals, Signal Forms e guard de sessão. O guard resolve o estado antes de navegar e envia quem não está autenticado ao login. A API e os casos de uso é que autorizam.

O interceptor anexa o bearer só à API configurada. `401` leva à reautenticação definida na seção 6.2, sem renovar por cookie. `403` informa acesso negado e não prova rollback de um comando anterior. O logout revoga no servidor antes de limpar a memória. Se a rede falhar, a interface informa que a revogação remota não foi confirmada.

Tentativa de negócio ainda incerta permanece só em memória, com a mesma chave e o mesmo conteúdo, bloqueio de navegação enquanto a tentativa não se resolver e aviso antes de sair. Recarga ou fechamento do navegador perde esse conteúdo. Não há sessão entre abas. O replay depois de novo login exige o mesmo ator e o mesmo comando.

Formulários inválidos mostram mensagem textual e resumo focado. Campo inválido recebe `aria-invalid` e associação ao resumo. Testes automatizados de mensagem e foco não substituem avaliação manual de teclado e tecnologia assistiva, e não certificam acessibilidade.

### 5.5 Fotos privadas

Esta seção é o desenho que a F5 implementa. A F2 não envia, não lê e não remove foto. O veículo continua podendo ser gravado sem foto anexada. Bucket R2 sem domínio público. O SDK recebe o endpoint do R2 e a região aceita pelo SDK verificado na abertura da F5. Credencial mínima, limitada ao bucket, fica fora do navegador. O cliente não envia URL para a API buscar, para não abrir SSRF.

1. Autorizar sessão e empresa e validar o ETag do veículo. Limitar o corpo a 5 MiB. Validar assinatura, dimensões positivas e o produto largura × altura até 16 milhões de pixels antes de alocar. Aceitar só JPEG e PNG estáticos. Rejeitar arquivo truncado, animação e formato divergente. Reencodar os pixels para remover EXIF e outros metadados. Limitar também a saída, a memória, o tempo e a concorrência do processamento. Reencodar não é antivírus.
2. Criar registro pendente numa transação curta, com chave aleatória por empresa e upload. Pendência não é foto ativa e não aparece na listagem.
3. Enviar a imagem saneada ao R2 fora da transação. Confirmar o objeto esperado. Retry usa a mesma chave, nunca o nome original nem um documento.
4. Nova transação com o lock da empresa: revalidar veículo, ETag e ausência de aluguel aberto. Após confirmar o objeto, tornar a foto anterior `Retida`, se houver, mudar a nova para `Ativa`, atualizar a versão do veículo e auditar. Se o veículo foi alugado ou alterado durante o upload, a nova foto não é ativada e a pendência fica sujeita à compensação.
5. Na remoção, mudar a foto ativa para `Retida`, atualizar a versão do veículo e auditar. Fotos retidas deixam de ser acessíveis pela API e ficam fora da compensação. A exclusão física dessas fotos depende da política de retenção, que o PRD ainda não aprova. Não apagar objeto ainda necessário ao histórico.

A compensação fica durável no próprio `FotoObjeto`, com estado, tentativas e data de retomada. Uma operação de upload ou remoção pode retomar uma foto pendente ou órfã cujo prazo tenha vencido. A remoção é idempotente; falha ou reinício deixa pendência identificável, e a falha final fica registrada. Não há laço contínuo nem health check só para manter o SQL acordado. Backup e restauração conjuntos de referências e objetos continuam pendência da seção 9, sem meta numérica.

A leitura é GET autenticado na API: sessão, `EmpresaId`, streaming do objeto esperado, MIME saneado, `nosniff` e `Cache-Control: private, no-store`. O Angular obtém o blob com o bearer e cria object URL temporária, revogada ao sair da tela ou no logout. `<img src>` direto não envia `Authorization`. Não persistir object URL, URL assinada nem URL pública. A URL gravada é relativa à API. Bucket e chave são metadados internos. Não redirecionar o navegador ao armazenamento.

Para a coluna **Foto** da Frota (CA-03; DT-02/06/11/14), reutilizar esse GET sem incluir bytes ou URLs no contrato da lista. Carregar perto da área visível, com concorrência limitada na lista, sem bloquear dados e ações. Cancelar leituras descartadas e revogar as URLs temporárias quando a linha sair da lista, a tela mudar ou a sessão for encerrada. A miniatura é exibida no navegador a partir do mesmo blob saneado; não há derivado persistido no provedor.

Se o R2 estiver indisponível, a foto falha ou mostra placeholder acessível. Consulta e locação que não precisam da imagem continuam. Upload fracassado preserva a foto ativa anterior. No local, a porta de armazenamento usa volume privado e o mesmo protocolo; isso não prova o R2. Prova em bucket isolado é critério da F5, sem criar conta nesta revisão.

## 6. Segurança, operação e implantação

| Ameaça | Defesa exigida |
| --- | --- |
| Acesso entre empresas | Tenant obrigatório, FKs compostas, guarda de escrita e foto privada. Testes A/B em leitura, escrita, IDs relacionados, histórico e foto |
| Filtro de exclusão contornado | Consulta histórica tira só o soft-delete e mantém `EmpresaId`. Revisar SQL direto e filtro ignorado |
| Roubo de bearer ou refresh | TLS, memória apenas, sem armazenamento do browser, CSP compatível com Angular e sessão revogável. Reúso do refresh revoga a família |
| Abuso de login | DT-19: senha mínima de 8, bloqueio de 15 minutos após 5 falhas, 5 requisições por minuto por IP, erro genérico e `429` |
| Abuso do registro público | DT-20: rate limit obrigatório. Parâmetros na SDD da F1, diferentes dos números do login enquanto a SDD não os escolher |
| Upload malicioso | 5 MiB, 16 megapixels, decode restrito, reencode, processamento limitado e sem executar o conteúdo. Fase F5 |
| Dado pessoal em telemetria | Sem corpo de login ou cadastro, `Authorization`, documento completo ou query sensível. Log por ID técnico |
| Histórico alterado ou corrida | Snapshot, final imutável, auditoria transacional, ETag e lock. Testes com conexões independentes |

`EmpresaId` vem da identidade validada e da sessão, não de cabeçalho livre. A guarda de `SaveChanges` rejeita entidade de outra empresa. Filtro de consulta não basta para attach, update ou SQL bruto. Registro e sessão não ganham endpoint administrativo genérico. Segredo de R2 e chave de assinatura não saem para o Angular.

Auditoria crítica vai na mesma transação: empresa, ator, momento, ação, entidade, ID e correlação. Registrar categoria e campo alterados, não documento nem senha. Respostas de `/api` não são cache de dado privado. Falha genérica não expõe stack trace. Logs de `ILogger` trazem `traceId`, rota parametrizada, duração, status, falha de dependência, conflito e retry, sem body e sem token.

Health é de processo. Não há consulta contínua ao SQL para mantê-lo acordado, porque a oferta-alvo usa AutoPause. Indisponibilidade de foto não é indisponibilidade de toda a operação. Não há Serilog nem serviço pago de telemetria como dependência desta v1. Metas numéricas de latência e disponibilidade não estão aprovadas.

### 6.1 Arquitetura de publicação gratuita

Esta seção descreve o alvo da F6. O solicitante informou já existirem o servidor Azure SQL `locacar`, o banco `locacar-db`, o App Service `locacar-api` e a identidade de deploy `locacar-github-deploy`. Esse inventário e a oferta efetiva ainda não foram verificados nesta revisão.

- **Frontend:** SPA Angular no Static Web Apps Free, no domínio HTTPS atribuído pelo serviço. Fallback só para a SPA. A URL-base da API é configuração pública, sem segredo.
- **Backend:** monólito no App Service Linux F1, com preferência por East US, chamado diretamente no domínio HTTPS atribuído ao app, em `/api/v1`. Antes de criar, verificar oferta, região, disponibilidade do runtime e compatibilidade esperada dos recursos, da arquitetura e dos binários nativos. A prova no processo real é obrigatória em F6-06. Se não couber, parar e revisar, sem plano pago automático.
- **Banco:** Azure SQL na oferta gratuita, com `useFreeLimit=true` e `freeLimitExhaustionBehavior=AutoPause`. Nunca `BillOverUsage`. Confirmar elegibilidade na conta. Enquanto a cota pausar o banco, ele fica indisponível. Não usar VM nem camada paga como substituto silencioso.
- **Fotos:** R2 privado no caminho da F5. O App Service acessa o objeto. O navegador não acessa o bucket. Franquia de provedor não é trava automática de cobrança.

O navegador carrega a SPA e chama a API com `Authorization: Bearer`, sem cookie. CORS da aplicação lista as origens exatas, com `OPTIONS` e os métodos e cabeçalhos necessários, entre eles `Authorization`, `Content-Type`, `Idempotency-Key` e `If-Match`. Sem `AllowAnyOrigin`, sem curinga de preview e sem `AllowCredentials`.

Vincular a API ao Static Web Apps para proxy na mesma origem exigiria plano pago. BFF e outro proxy pago também ficam de fora. Se a oferta gratuita não for viável na conta, a publicação para e a decisão é revista.

O App Service no plano F1 compartilha CPU, memória e banda e pode suspender ou reiniciar. O Azure SQL gratuito pode pausar por inatividade ou por esgotamento da cota. Validar JWT consulta o SQL e o processamento de imagem consome recurso. Não criar keep-alive, health check contínuo nem job em laço para manter serviço acordado. A compensação de fotos é durável e retomável, sem worker sempre ativo.

Antes de publicar, revisar o que a oferta realmente inclui: telemetria, log, segredo, rede, migration e transferência. Não acrescentar serviço cobrado como dependência silenciosa. Alerta de orçamento não é teto de cobrança. Esta arquitetura não autoriza compra de domínio, plano pago nem crédito promocional como solução permanente. O PRD não aprova RPO, RTO, retenção numérica nem SLO; a F6 não os inventa.

**Acesso:** autenticação SQL com usuário contido para a API e credencial separada para migrations (DT-25). A identidade OIDC é do deploy do App Service. Credencial do R2 e chaves JWT versionadas ficam em App Settings, não na SPA, no repositório ou em log. O SQL não guarda o valor da chave JWT.

**Ainda por verificar na F6:** oferta Linux F1, região efetiva, SQL gratuito na assinatura, conectividade e [qualificação no runtime e ingresso reais](#qualificação-de-fotos-no-app-service-linux-f6-06). Se a conta não permitir o plano sem custo, parar e revisar.

#### DT-25 — Credenciais e configuração inicial do Azure SQL (F6)

**Decisão aprovada:** usar `SQLSERVER_CONNECTIONSTRING` exclusivamente no GitHub Actions para as migrations e a configuração privilegiada inicial. A API usará `locacar_api`, usuário SQL com senha contido em `locacar-db`, sem login em `master`, DDL, funções amplas de leitura/escrita ou acesso a `__EFMigrationsHistory`. O secret `SQLSERVER_RUNTIME_CONNECTIONSTRING` alimentará `ConnectionStrings__Locadora` no App Service na etapa de deploy. OIDC permanece restrito ao App Service.

**Sequência:** um workflow no push resultante do merge na `main` protegida serializa build e publish, migrations e grants, configuração do App Service via OIDC e deploy. O SQL recria a conexão no máximo duas vezes (15 s e 30 s), apenas na abertura e somente para o erro `40613`; não reexecuta migrations automaticamente. A etapa cria o usuário se ausente e aplica e verifica os grants em transação. Reexecuções não enviam a senha como parâmetro SQL se o usuário já existir. Falha pré-commit reverte criação e grants; falhas posteriores preservam as alterações confirmadas. Mudanças de acesso exigem revisão da matriz no mesmo PR.

**Rede e segredos:** começar com redes selecionadas e a exceção para serviços Azure já habilitada, conforme informado, sem regras individuais e sem abrir o IPv4 local. Uma falha de rede interrompe a execução antes de migrations; decisão sobre automação de firewall fica pendente até o diagnóstico. Credenciais só passam pelo ambiente de execução e pela conexão SQL com criptografia e validação de certificado; nenhum valor em logs, argumentos, arquivos ou artefatos. A conectividade do App Service será confirmada separadamente.

**Escopo dos secrets:** as credenciais ficam em Repository Secrets, sem GitHub Environments. A guarda da `main` se aplica a este workflow e não restringe, por si só, o acesso aos secrets: outros workflows elegíveis, inclusive versões alteradas em branches do repositório, podem referenciá-los. Não há isolamento por branch ou etapa de revisão de acesso fornecida por um GitHub Environment.

**Primeira publicação:** cadastrar uma vez `SQLSERVER_RUNTIME_CONNECTIONSTRING` para `locacar_api` e informar `LOCACAR_FRONTEND_ORIGIN` como variável de repositório com a origem HTTPS exata da SPA. Confirmar runtime .NET 10 do App Service para o pacote dependente de framework. A conectividade do runner foi confirmada na segunda tentativa, após `40613`, segundo a solicitante. A auditoria do servidor e do banco foi reportada como desabilitada; o lote inicial de `CREATE USER` ainda pode ser capturado por tracing do SQL. Esse risco residual é registrado sem verificação manual de Extended Events ou mudança de monitoramento.

### 6.2 JWTs revogáveis e sessão no servidor

Identity valida senha, hash, bloqueio e normalização. A emissão do JWT é contrato próprio. Bearer proprietário do Identity não é este JWT. Usar biblioteca oficial, incluindo `Microsoft.AspNetCore.Authentication.JwtBearer`, na versão compatível verificada na seção 2.1.

Assinatura HS256, acesso de 15 minutos e tolerância de relógio de 30 segundos. Emissor e audiência são fixos por ambiente. Claims mínimas: `sub`, `sid`, `jti`, `iat`, `exp`, versão de acesso e `empresaId`. A claim `empresaId` é preenchida no servidor a partir da conta e da sessão. Não colocar documento, senha ou dado de cliente no token. Aceitar só HS256. Rejeitar `none`, algoritmo alternativo, assinatura, emissor, audiência ou tempo inválidos, e `kid` ausente ou desconhecido. Resolver `kid` só no mapa local autorizado, nunca por URL ou chave enviada pelo cliente. O JWT é assinado, não cifrado.

Cada versão de chave tem 32 bytes de `RandomNumberGenerator`, em Base64 na configuração externa, decodificados para bytes antes de `SymmetricSecurityKey`. Não usar os bytes UTF-8 do texto Base64 como chave, nem senha textual. Uma versão ativa assina tokens novos. Versões anteriores só validam os já emitidos. A rotação de 90 dias é procedimento, não job: preservar a chave anterior até expirar o último JWT dela, mais a tolerância de 30 segundos. Não reutilizar o identificador com outra chave e não gerar chave nova a cada inicialização. Comprometimento retira a chave e revoga as sessões afetadas. Quem tem o segredo pode emitir e validar; a chave não vai para a SPA, não é publicada em JWKS e não é compartilhada só para terceiros validarem.

`SessaoAutenticacao` no SQL guarda ID, usuário, empresa, versão de acesso, criação, expiração absoluta e revogação. Depois de validar o JWT, cada requisição protegida reconsulta sessão, conta e versão, sem cache permissivo. Logout revoga no servidor. Troca de senha ou desativação da conta revoga as sessões daquele usuário junto da auditoria. O JWT deixa de valer na próxima requisição depois do commit, não só quando o relógio expira. Requisição já autorizada não é desfeita. SQL indisponível falha fechado, sem aceitar só a assinatura.

A sessão e a família duram 8 horas a partir do login, sem extensão deslizante. O refresh é opaco, de alta entropia, só em memória no cliente e só como hash no SQL, ligado à sessão, à família, à validade e ao estado de uso. A renovação confere conta, sessão e versão, consome o refresh e emite outro na mesma transação. Cada JWT termina no menor prazo entre 15 minutos e o fim das 8 horas. Reúso de refresh consumido revoga a família. O cliente serializa uma renovação por vez na aba atual. Se a resposta se perder, reautenticar, em vez de repetir o refresh ou o comando de negócio às cegas. Não há sessão entre abas. Recarga exige novo login.

Contratos: `POST /api/v1/session/login`, `POST /api/v1/session/refresh` com o refresh no corpo JSON, `GET /api/v1/session` e `POST /api/v1/session/logout`. Respostas `no-store`. Erros sem enumerar conta, sem refletir token e sem refletir senha. O refresh prova o segredo opaco e a sessão válida; não depende de JWT ainda não expirado. Limitar abuso do refresh sem fila e sem recuperação automática de conta. Detalhamento autorizado pelo solicitante em 22/11/2026: janela fixa configurável de 30 requisições por minuto por IP, sem fila, com `429`, `Retry-After` e erro genérico, independente de registro e login.

CORS não impede cliente que não seja o navegador. A API aplica JWT, sessão e tenant em qualquer origem. Testar assinatura, emissor, audiência, expiração, `kid`, revogação, reúso de refresh, recarga sem sessão, preflight entre as duas origens e SQL indisponível. Repetir a superfície real na F6, antes de tratar a publicação como concluída.

#### DT-22 — Coordenação da saída compartilhada (`redesign-visual`)

**Decisão aprovada; validação integrada executada e submetida à aprovação da etapa 8.** Complementa DT-05/06/10/14 e atende RF-02, J-01/J-03/J-04 e CA-01/06/09/11. Preserva o contrato `POST /api/v1/session/logout`, a revogação da sessão e família no servidor e os tokens somente em memória.

1. **Proteção antes da revogação.** O menu consulta os editores ativos: rascunhos efetivos em relação ao último estado confirmado, seleções pendentes, gravações e resultados incertos. Gravação ou operação de foto tem precedência e bloqueia Sair com motivo acessível. Nos demais casos, a confirmação aplicável explica o descarte ou a perda da repetição; distingue foto pendente de cadastro confirmado. Cancelar não altera a sessão nem o editor. Revalidar após confirmar e reservar a saída antes de enviar: não iniciar novas gravações durante o envio. A navegação autorizada ao login não reabre a confirmação; manter a proteção de navegação da devolução fora do logout. Cancelar uma requisição não reverte operação no servidor.
2. **Concorrência e respostas tardias.** Uma tentativa por sessão em memória reúne solicitações simultâneas, sem duplicar diálogo ou revogação em voo. O logout não usa a renovação automática do interceptor. Se houver renovação em curso, aguardar o resultado; se ainda faltar um bearer válido e a sessão for renovável, permitir no máximo uma renovação controlada para revogar, sem iniciar nem repetir comandos de negócio. Vincular respostas ao contexto da sessão que as iniciou: resposta tardia não repõe credenciais descartadas, não altera sessão posterior, não repete comandos nem redireciona uma sessão substituta. Não repetir refresh cuja resposta se perdeu.
3. **Classificação e recuperação.** `204` do logout confirma revogação remota; limpar memória e encaminhar ao login. `401` isolado não distingue bearer vencido, sessão expirada, já revogada ou outra rejeição. Expiração confirmada ou necessidade de reautenticação exige bloquear acesso protegido, limpar o contexto local e encaminhar ao login com aviso distinto, sem afirmar revogação. Limpar memória encerra o contexto local, não prova efeito no servidor. Timeout, desconexão ou `5xx` deixam o resultado remoto não confirmado: preservar temporariamente tela e rascunho em memória, sem novas gravações. Permitir nova tentativa explícita de revogação da mesma sessão quando autenticável. Só liberar gravações após confirmar que a sessão segue ativa, que a revogação anterior terminou sem revogar e não pode mais produzir efeitos, e encerrar a tentativa de saída. Uma consulta de sessão ativa, isoladamente, não comprova o término da revogação. Sem recuperação segura, encaminhar para reautenticação. Não persistir rascunho ou tokens nem reproduzir gravações automaticamente.
4. **Verificação integrada.** Cobrir cancelamento sem HTTP, operação em curso, recuperação da mesma contratação/devolução incerta (comando e chave, e ETag aplicável), corrida entre gravação e saída, tentativas repetidas, corrida com renovação, substituição de sessão, `401`, perda de resposta após commit e bloqueio de gravações durante a incerteza. Verificar revogação, repetição e concorrência dependentes do banco em SQL Server real. A [evidência arquivada da etapa 8](../openspec/changes/archive/2026-11-26-redesign-visual/evidencias.md#etapa-8--validação-integrada-de-dt-22-para-aprovação) distingue execução real, cobertura controlada e limitações; a aprovação da etapa não equivale à homologação F6.

#### DT-23 — Códigos de apresentação permanentes (`redesign-visual`)

**Aprovada:** RF-20; complementa DT-07/08/10/14. Uma tabela de contadores com chave `(EmpresaId, TipoRecurso)` e uma rotina SQL parametrizada alocam o código na mesma transação da inserção; o lock por empresa já existente no protocolo de escrita não é removido. Cada uma das oito tabelas guarda o inteiro e exige faixa `1..999999` e unicidade não filtrada por `(EmpresaId, NumeroExibicao)`. Falhas revertem a alocação; replays usam o registro existente. A API retorna `numeroExibicao` como texto de quatro a seis dígitos (`D4`); o ajuste de largura não requer migração. UUIDs, permissões, snapshots, `Ordem` de combustível e hashes de idempotência não mudam.

**Implantação e reversão:** sob pausa de escritas, fazer backup e conferir capacidade, aplicar a migration transacional que preenche por `CriadoEm, Id` (incluindo ocultos e excluídos), inicializa os contadores e só então exige códigos. Atualizar a API antes da SPA e validar consultas, replays e primeira gravação. O preenchimento altera `rowversion` das linhas afetadas: clientes com ETag anterior devem consultar de novo; os ETags originais armazenados para replay não são reescritos. Após a emissão de códigos, reverter preferencialmente só a SPA, mantendo API e banco capazes de preservar as alocações. Não executar `Down` nem apontar a API antiga de escrita para o schema novo após emissão; recuperação estrutural exige pausa e preservação dos códigos/contadores já emitidos. Monitorar capacidade, especialmente de versões de combustível.

#### DT-24 — E-mail opcional do condutor (`redesign-visual`)

**Proposta para revisão:** RF-09 e CA-04; complementa DT-07/08/14. Reutilizar a validação de e-mail opcional de Clientes: normalizar omissão, `null`, vazio e espaços para `null`, aparar valores informados e preservar formato e limite de 254 caracteres. A representação de resposta de Condutor aceita `null`; na SPA, `null` aparece como campo vazio. Em edição, que usa `PUT`, enviar sem e-mail limpa esse dado. Manter as demais validações, ETag, isolamento e elegibilidade.

**Migração e reversão propostas:** alterar apenas `Condutores.Email` de `NOT NULL` para `NULL`, sem preencher ou reescrever registros existentes. Fazer a validação em SQL Server isolado; não migrar o banco de desenvolvimento nem publicar. A reversão estrutural deve falhar explicitamente se já houver condutores sem e-mail, sem excluir registros nem inventar endereços. Após aceitar ausências, eventual reversão da SPA não exige reverter banco/API.

#### Referência visual aprovada — LocaCar

Os [sete protótipos aprovados do redesign](../openspec/changes/archive/2026-11-26-redesign-visual/prototypes/) são Login, Cadastro de Empresa, Início (`painel.html`), Frota, Pessoas, Preços e Aluguéis. A [aprovação visual e os SHA-256](../openspec/changes/archive/2026-11-26-redesign-visual/evidencias.md#aprovação-da-revisão-visual-global) identificam essas versões. A pasta [`historico/`](../openspec/changes/archive/2026-11-26-redesign-visual/historico/) conserva os artefatos anteriores de Login e Cadastro de Empresa para rastreabilidade; não é o conjunto aprovado do redesign. Os protótipos não substituem as especificações principais nem as decisões posteriores registradas na [matriz de paridade](../openspec/changes/archive/2026-11-26-redesign-visual/paridade.md).

### 6.3 Configuração, Compose e inicialização local

Parâmetros não sensíveis ficam em `appsettings.json` e `appsettings.{Environment}.json`: fuso, moeda, limites de imagem, origens públicas, emissor, audiência e identificador da versão ativa do JWT. Sem senha, sem valor de chave e sem segredo do R2. O nome do ambiente não protege segredo.

Em Development, User Secrets guardam a conexão local, inclusive a conta administrativa do SQL Developer, e os valores `Autenticacao:Jwt:Chaves:<versao>` em Base64. Fora do repositório e fora do pacote. Testes e CI recebem configuração explícita do processo e não carregam User Secrets pessoais. Na publicação, App Settings e variáveis de ambiente sobrescrevem o JSON. A precedência é a do .NET: JSON base, JSON do ambiente, User Secrets só em Development, variáveis de ambiente e então argumentos. Não passar segredo por argumento ou histórico de shell. Hierarquia com `:` na configuração e `__` no ambiente.

A versão ativa do JWT aponta para uma entrada existente. O valor secreto decodifica para exatamente 32 bytes. Validar o mapa antes de servir. Sem chave padrão, sem geração automática e sem fallback. Testes usam material próprio.

**Compose (DT-18):** `compose.yml` na raiz, criado na F1, só para infraestrutura. SQL Server Developer, rede local, volume nomeado e healthcheck. API, Angular, testes e depurador ficam no host. Não criar, neste desenho, Dockerfile da API ou do frontend, proxy, Redis ou emulador de objeto. Na F5, testes locais usam o volume privado; o contrato real usa bucket R2 isolado. O Compose não publica a aplicação e não equivale ao Azure SQL. Este documento não criou o arquivo, não baixou imagem e não executou container.

A imagem é a oficial do SQL Server 2022 em Linux, edição Developer para desenvolvimento e teste, com tag ou digest fixados na F1 depois de verificar o provider. Não permanecer em `latest`. Suporte documentado em x86-64; se o host não atender, interromper e revisar, sem trocar o banco. Publicar a porta só em `127.0.0.1`. A API no host usa esse endereço, não o nome interno do serviço para atravessar a rede. Volume de desenvolvimento sobrevive a reinício. Não apagar volume para contornar falha de migration. Healthcheck consulta o SQL com timeout finito e sem senha no YAML, no comando ou no log. Container em execução não significa schema aplicado.

O Compose não lê User Secrets. A senha exigida pela imagem entra na interpolação do Compose sem valor literal em `compose.yml`, em qualquer arquivo versionado ou em log. Em Development, a API usa a conta administrativa local a partir de User Secrets para `Database.MigrateAsync()` criar o catálogo ausente e aplicar o schema. Testing e publicação não reutilizam essa credencial.

**Ajuste local autorizado em 22/11/2026:** `.env` na raiz guarda somente `MSSQL_SA_PASSWORD`, ignorado pelo Git antes de sua criação; `.env.example` é versionado sem valor real. O Compose carrega esse arquivo automaticamente para interpolação, mas uma variável exportada no terminal tem precedência. JWT e connection string permanecem nos User Secrets, e a API não passa a carregar dotenv. A senha do Compose deve corresponder à conexão existente; alterar `.env` não muda a senha de um SQL já inicializado. O perfil HTTP de `dotnet run` usa Development e porta 5000, alinhada ao frontend. Não há mudança de RF/RNF, contrato HTTP, regra de negócio ou spec funcional; trata-se da materialização de DT-17/DT-18 e da correção do perfil local da F1.

**Ordem em Development:** validar ambiente, conexão, chaves JWT e origens, sem imprimir segredo; subir o SQL e esperar o healthcheck; iniciar a API no host; executar `Database.MigrateAsync()`; só depois aceitar HTTP. Não há seed de funcionários entre a migration e o tráfego. A primeira empresa nasce no `POST /api/v1/registro`. Falha de conexão, configuração ou migration interrompe a inicialização. Não usar `EnsureCreated` nem migration destrutiva como fallback. Fora de Development, a API não aplica migration. Testing prepara o banco pela fixture, em instância ou catálogo isolado, sem User Secrets pessoais e sem o volume de Development. Publicação aplica migrations em etapa controlada, com credencial de schema, e o runtime segue sem DDL.

O fluxo local da F1 foi executado em SQL exclusivo de verificação, sem alterar o volume de Development preexistente. O checklist referencia a evidência de 22/11; não se presume execução contra o ambiente de outra pessoa.

## 7. Qualidade e verificação

A matriz é o plano da v1. Os resultados locais de F1 a F4 e os resultados disponíveis da F5, incluindo o ensaio real no R2 de desenvolvimento, estão nas evidências vinculadas ao roadmap (§8), com comandos, ambiente, resultados e limitações. Os cenários específicos de F6 não foram executados. CI não está presumida e não substitui a verificação local.

| Nível | Verificações mínimas |
| --- | --- |
| Unidade — MSTest | RN-01 a RN-09, elegibilidade, preço mantido e preço novo, CNH coerente, estados do aluguel e relógio controlado |
| Aplicação — MSTest | Orquestração, erros, auditoria atômica e compensação de upload com portas controladas |
| Integração — MSTest, `WebApplicationFactory` e SQL Server real | Migrations, Identity, sessão e revogação, constraints, `rowversion`, tenant, lock, replay e rollback. Sem SQLite, EF InMemory ou Testcontainers |
| Contrato HTTP | DTOs, decimais em string, enums, datas com offset, ProblemDetails, paginação, ETag, idempotência, OpenAPI e, na F5, foto |
| UI — Vitest | Signal Forms, Signals, zoneless, acessibilidade dos controles, interceptor restrito à API, ausência de persistência no browser e reautenticação |
| Ponta a ponta — Playwright | J-01 a J-05, duas empresas, logout e reúso, duas origens locais, teclado, foco, erros e demonstrativos. Fotos na F5. Publicação na F6 |
| Armazenamento — F5 | Adapter local e bucket R2 isolado: arquivo inválido, MIME, acesso negado, falha de escrita e leitura, órfão e retomada sem laço de keep-alive |

Critérios de gate ao longo das fases: nenhum segundo aluguel aberto, nenhum acesso entre empresas, demonstrativo final estável, revogação efetiva de JWT e refresh, e foto privada só da empresa da sessão. Não há p95, RPO, RTO ou percentual de cobertura aprovados para declarar sucesso.

### 7.1 Cenários obrigatórios

- Números de CA-07 e CA-08: 24 h = 1 diária; 24 h e 1 min = 2; duração zero = 1. Diário com `B = 500`, Controlado com `B = 300`, Livre com `B = 200`. Total 334 sem atraso e 354 com atraso. `1,005` arredonda para `1,01`. Caução separada. Multa com atraso sem aumento de `D`. Tanque cheio gera reposição zero.
- Duas criações simultâneas, em conexões separadas, para o mesmo veículo: só uma é aceita. Criação contra edição ou exclusão de veículo, condutor ou taxa não deixa estado inválido. Duas devoluções, edição contra conclusão e troca de veículo contra contratação concorrente.
- Timeout depois do commit e retry com a chave original. Mesma chave com corpo diferente. Replay depois de mudança de estado ou ETag. Falha entre contrato, auditoria e resultado: rollback conjunto.
- Copiar access token e refresh, fazer logout e reutilizar: ambos negados. Assinatura, emissor, audiência, expiração, `kid`, rotação e reúso da família. Recarga não restaura sessão. SQL indisponível não autentica.
- Empresas A e B, com IDs conhecidos, filtros históricos, referências aninhadas e, na F5, foto: nenhuma leitura ou escrita cruzada. Logs sem segredo e sem documento completo.
- Mudança de preço ou exclusão de cadastro depois da conclusão não altera o demonstrativo. Combustível retroativo usa a vigência correta. Falta de preço não conclui. Mudança entre prévia e confirmação exige nova prévia. Placa, CPF ou CNPJ de registro excluído podem ser usados num registro novo, que não herda os contratos do registro original.
- CNH expira no dia previsto, antes dele e depois da contratação. Alteração de cliente PF não contorna o bloqueio do condutor. Devolução tardia é permitida apesar de vencimento posterior à contratação.
- Na F5: arquivo corrompido, excedido, dimensão hostil e metadados. Upload confirmado no armazenamento e falha no SQL. Veículo alugado durante o upload. Retomada de pendência. Objeto pendente ou removido não é exposto. Veículo sem foto continua gravável.
- Hodômetro final menor que o inicial, litros fora da capacidade e retorno anterior à saída são rejeitados. Devolução válida conclui e libera o veículo; repetição não duplica o fechamento; falha não libera o veículo com o aluguel ainda aberto (CA-09).
- Teclado em J-01, J-02, J-03 e J-04, foco depois de erro, rótulo, contraste, zoom e distinção entre estimativa e final. Automação não substitui inspeção manual e não certifica acessibilidade.
- Rate limit do registro, com os parâmetros da SDD da F1, e rate limit do login, com os números da DT-19. Um não é evidência do outro.

Não há, neste documento, meta numérica de desempenho para preencher. Volume, concorrência e latência continuam dependentes de contexto que o PRD não aprovou. Medir só depois de haver ambiente e pergunta de produto, e não copiar número de outro sistema. O lock por empresa e o proxy de imagem são pontos de atenção, não gargalos já medidos.

## 8. Roadmap de implementação

Seis fases, sem fase zero. Preparar este documento não é fase de produto. Não há prazo nem equipe presumidos. Cada fase futura nasce em feature branch a partir da `main`. A change da F1 segue o workflow `spec-driven`: proposal, specs, design e tasks antes do código. Da F2 em diante, as changes seguem o schema `prototype-first`, no mesmo momento em que o Gestão de Estacionamento o adotou na segunda fase: proposal, specs, protótipo quando houver tela, design e tasks antes do código. Evidência e checklist só depois da verificação. No fechamento, sync e archive mediante solicitação. Na abertura da F2 foram efetivamente configurados `openspec/config.yaml` e `openspec/schemas/prototype-first`; `openspec status --change fase-2-cadastros --json` confirmou o schema. Isto atualiza o estado de execução de DT-21, sem alterar sua decisão.

CI é mudança própria. Não há workflow presumido em nenhuma fase. Nenhum `docs/fases/` é criado aqui.

A tabela usa **☐ não concluído / ☑ concluído**. Todos os itens nascem desmarcados. Atualizar um indicador só depois de concluir o item e executar a verificação. Na evidência, registrar data, comandos, ambiente, resultado e limitação. Se uma regressão invalidar o critério, desmarcar e justificar. A fase só termina com todos os itens e o critério de saída. Nenhum subconjunto anterior à F5 pode ser anunciado como v1 pronta. A F5 não é versão futura.

| Fase | Escopo e entregáveis | Dependência / critério de saída | Checklist de conclusão e evidências |
| --- | --- | --- | --- |
| **F1 — Fundação e infraestrutura local** | Solução em `app/`, Compose só de SQL, User Secrets, duas origens, tela pública de registro, sessão da seção 6.2, CORS, tenant, rate limits, MSTest e migrations da aplicação só em Development. RF-01 a RF-03 e CA-01 no recorte local. Sem foto, CI ou Azure. | **Implementação local verificada em 22/11/2026; revisão e integração do PR são etapas separadas.** CA-01 em SQL real, revogação, falha fechada e empresas A/B. Registro não exige nome empresarial nem autentica automaticamente. Não é v1 completa, homologação ou produção. | ☑ **F1-01:** camadas, compatibilidade, lockfiles e DT-02.<br>☑ **F1-02:** Compose, imagem fixa, healthcheck, persistência após restart, loopback e teste separado; API/Angular no host.<br>☑ **F1-03:** User Secrets somente em Development, configuração externa e chaves de 32 bytes, sem segredo versionado.<br>☑ **F1-04:** registro atômico e rate limit 3/10 minutos/IP sem fila.<br>☑ **F1-05:** login, refresh no corpo, consulta e logout; 15 minutos, oito horas, memória, sem cookie/persistência após recarga.<br>☑ **F1-06:** CORS exato sem credenciais/curinga.<br>☑ **F1-07:** EmpresaId server-side, filtros, guarda de escrita e FKs.<br>☑ **F1-08:** MSTest/WebApplicationFactory/SQL real; migrations automáticas da aplicação só em Development.<br>☑ **F1-09:** CA-01 no recorte F1, reúso após logout e SQL indisponível.<br>☑ **F1-10:** `/registro` com Signal Forms, mensagens, foco e navegação com login.<br>**Evidências/limitações:** [registro de 22/11/2026](../openspec/changes/archive/2026-11-22-fase-1-fundacao-infraestrutura-local/evidencias.md), incluindo impacto da rodada inicial no banco Development, correções, comandos e limites. |
| **F2 — Cadastros** | Grupos, três planos, dados do veículo, PF e PJ, condutores, vínculos, taxas, dois seguros (RF-12) e combustíveis por vigência. Jornada J-02. Sem upload nem gerenciamento de foto. Unicidade filtrada aos ativos. | **Depende da F1. Implementação local verificada; complemento manual confirmado pelo solicitante na preparação do PR.** CA-02 a CA-05 apenas no recorte cadastral, sem provar restrições/snapshots contratuais. Revisão do PR, integração e homologação não são presumidas. | ☑ **F2-01:** grupos e modalidades Diário, Controlado e Livre.<br>☑ **F2-02:** dados do veículo, sem rota de foto.<br>☑ **F2-03:** clientes, vínculos, condutores e CNH coerente.<br>☑ **F2-04:** taxas, seguros e combustível append-only.<br>☑ **F2-05:** unicidade entre ativos e nova identidade no reuso; histórico contratual continua F3/F4.<br>☑ **F2-06:** listas, erros e Signal Forms implementados/testados; inspeção complementar com zoom nativo relatada pelo solicitante.<br>**Evidências/limitações:** [F2](../openspec/changes/fase-2-cadastros/evidencias.md), incluindo limites do relato manual. Commits e PR autorizados na solicitação atual. |
| **F3 — Contratação e cálculo** | Cálculo, snapshots, estimativa, criação e edição de Em aberto, disponibilidade e idempotência. Jornada J-03. RN-01 a RN-06 e RN-09 na contratação. | **Depende da F2. Implementação local verificada em 23/11/2026.** CA-06 e CA-07 no recorte F3. Um aluguel aberto por veículo. Preço mantido preservado. Sem devolução final, sem foto e sem publicação. Integrada à `main` pelo [PR #3](https://github.com/JuliaaHartmann/locadora-de-veiculos/pull/3) em 23/11/2026 (`2808ff4`). A integração não constitui homologação. | ☑ **F3-01:** RN-01 a RN-06, caução separada e estimativa incompleta quando couber.<br>☑ **F3-02:** contratação atômica, índice de veículo aberto e idempotência.<br>☑ **F3-03:** edição com preço mantido e preço novo; saída imutável.<br>☑ **F3-04:** snapshots e bloqueio de cadastro com aluguel aberto.<br>☑ **F3-05:** CA-06 e CA-07 no recorte F3, inclusive concorrência e jornada local em navegador.<br>**Evidências/limitações:** [F3](../openspec/changes/archive/2026-11-23-fase-3-contratacao-calculo/evidencias.md), [spec de Aluguéis](../openspec/specs/alugueis/spec.md) e [contratos HTTP](../app/backend/docs/contratos-f3.md). |
| **F4 — Devolução e operação local** | Prévia, fechamento, multa, combustível, histórico, ocultação e jornadas locais. RN-01 a RN-09. | **Depende da F3. Implementação local verificada em 23/11/2026.** CA-08, CA-09 e CA-12 em SQL Server isolado e jornadas no navegador. Final imutável. Sem foto, homologação ou publicação. Esta fase não é a v1 pronta. | ☑ **F4-01:** prévia sem escrita e devolução atômica, com auditoria, liberação e replay.<br>☑ **F4-02:** multa, combustível vigente e componentes de CA-08.<br>☑ **F4-03:** demonstrativo final imutável e ocultação sem apagar contrato.<br>☑ **F4-04:** CA-09 e CA-12, incluindo rollback e preservação histórica.<br>☑ **F4-05:** J-01 a J-05 por teclado no local nas duas origens, sem foto.<br>**Evidências/limitações:** [F4](../openspec/changes/archive/2026-11-23-fase-4-devolucao-operacao-local/evidencias.md). |
| **F5 — Fotos dos veículos** | Funcionalidade obrigatória da v1: armazenamento, envio, acesso, segurança e integração ao cadastro, pelo desenho da seção 5.5. JPEG e PNG, 5 MiB e 16 megapixels. | **Depende do cadastro de veículos da F2, não do cálculo nem da devolução.** CA-03 na parte da foto e o isolamento de foto de CA-01. O veículo ainda pode ser gravado sem arquivo. R2 verificado no bucket de desenvolvimento. Somente a prova específica no Azure passa a F6-06. | ☑ **F5-01:** proxy da API, bucket R2 privado e volume local, sem URL pública (ensaios de desenvolvimento).<br>☑ **F5-02:** limites, reencode sem metadados e processamento limitado verificados em ambiente local, com SkiaSharp em Ubuntu/.NET 10, medições e rejeição sem ativação na API com SQL Server isolado.<br>☑ **F5-03:** leitura só da empresa da sessão, integrada ao veículo (ensaios local e R2).<br>☑ **F5-04:** gravar veículo sem foto continua válido.<br>☑ **F5-05:** compensação retomável, sem I/O externo dentro da transação SQL e sem keep-alive; retomada local e exclusão idempotente de órfão sintético no R2 verificadas.<br>☑ **F5-06:** falha de armazenamento não bloqueia locação que não dependa da imagem, conforme §5.5 (verificação local).<br>**Evidências/limitações:** [F5 arquivada](../openspec/changes/archive/2026-11-24-fase-5-fotos-veiculos/evidencias.md). |
| **F6 — Homologação e publicação gratuita** | Arquitetura-alvo da seção 6.1. Homologar na oferta gratuita e publicar sem plano pago. | **Depende da F4 e da F5.** Confirmar a oferta. CORS, JWT e acesso SQL restrito exercitados na superfície real. F6-06 é obrigatório antes da homologação e da publicação definitiva. Sem recuperação de conta, sem SLO inventado e sem plano pago. Se a oferta não couber, parar e revisar. | ☐ **F6-01:** confirmar a oferta gratuita.<br>☐ **F6-02:** Static Web Apps Free, App Service Linux F1 com preferência East US e chamada HTTPS direta, sem BFF e sem proxy pago.<br>☐ **F6-03:** Azure SQL com `useFreeLimit=true` e AutoPause, nunca `BillOverUsage`; runner com acesso validado e migrations pelo GitHub Actions, sem migrations na inicialização da API em produção.<br>☐ **F6-04:** usuário contido e grants específicos por tabela; conexão de runtime em App Settings e pacote sem segredo; OIDC restrito ao App Service (DT-25).<br>☐ **F6-05:** jornadas da v1, inclusive foto, na superfície gratuita, sem recuperação de conta e sem meta numérica inventada.<br>☐ **F6-06:** [qualificar fotos no App Service Linux F1 e no ingresso HTTPS reais](#qualificação-de-fotos-no-app-service-linux-f6-06).<br>**Evidências/limitações:** inventário informado pelo solicitante; conectividade, migrations, grants e publicação ainda sem evidência de execução nesta etapa. |

### Qualificação de fotos no App Service Linux (F6-06)

Critério obrigatório e **pendente** antes da homologação e da publicação definitiva. Complementa a jornada autenticada de F6-05 e preserva DT-11/12/14/16, §5.5 e os limites do contrato. Realizar somente na F6, em ambiente autorizado, com dados sintéticos e sem expor credenciais:

1. **Binários nativos:** verificar o carregamento do SkiaSharp pelo processo da API no App Service Linux F1 com o pacote, runtime, arquitetura e bibliotecas efetivos. Confirmar a operação do codec por decode e reencode de JPEG e PNG, sem depender só de uma checagem estática da biblioteca.
2. **Ingresso HTTPS:** comprovar que um multipart válido de 5 MiB é aceito e que 5 MiB + 1 byte é rejeitado, com e sem `Content-Length`. Registrar o comportamento dos limites, buffers e timeouts no caminho HTTPS real e na API, sem substituir o contrato da aplicação.
3. **Recursos e concorrência:** medir CPU e memória e observar o comportamento diante das cotas e de reinícios no plano gratuito durante uploads próximos aos limites e uso normal concomitante. Comprovar uma vaga por processo sem fila, recusa de concorrentes enquanto a vaga está ocupada e continuidade das operações que não dependem da foto. Verificar que o cenário ensaiado cabe nas cotas, sem esgotamento de memória ou reinício provocado pela carga, e que um reinício não expõe fotos pendentes.
4. **Rejeição sem ativação:** comprovar que imagens inválidas, excessivas ou cujo processamento termina fora do prazo não se tornam ativas nem alteram a foto anterior ou o ETag do veículo. Verificar o descarte após o prazo cooperativo de 15 s de leitura/saneamento, sem presumir interrupção imediata de código nativo.

O volume privado local, o contêiner Ubuntu e o R2 de desenvolvimento não substituem a evidência do serviço real. Registrar data, ambiente, versões, amostras, concorrência, medições, resultados e limitações. Se algum requisito falhar ou a oferta não comportar o desenho, não homologar nem publicar até revisão; não relaxar limites, trocar a stack ou adotar plano pago automaticamente.

PRs de implementação serão pequenos, na feature branch da fase, para a `main`, com o template do repositório e com RF, RNF, DT, fase e tarefas reais. Este documento não abre PR.

## 9. Riscos e verificações futuras

| Item | Situação | Condição de resolução |
| --- | --- | --- |
| Patches, Node e lockfiles | Verificados para a F1 em 22/11/2026, conforme seção 2.1 e evidência; repetir a verificação em atualizações | Não inferir compatibilidade futura a partir desta execução |
| Rate limit do registro | Especificado e testado na F1: janela fixa 3/10 minutos por IP, sem fila | Limitação em memória da instância local; distribuição exige revisão técnica futura |
| Oferta gratuita | Topologia definida e nenhum recurso criado | F6 confirma a conta. Se não couber, parar e revisar, sem plano pago automático |
| R2 e binários nativos | Ensaio real aprovado no bucket privado de desenvolvimento: upload, leitura autenticada, substituição, remoção lógica, negação de acesso direto sem assinatura, isolamento entre empresas e compensação idempotente de órfão sintético. O SkiaSharp passou em Ubuntu x86-64/.NET 10; isso não valida o App Service Linux. [Evidências da F5](../openspec/changes/archive/2026-11-24-fase-5-fotos-veiculos/evidencias.md) | Executar F6-06 no ambiente-alvo antes de homologar e publicar; não inferir prontidão a partir do R2 ou do contêiner |
| Serialização por empresa | Trade-off de consistência no início local | Medir só quando houver contexto aprovado. Mudar a granularidade mantendo testes de corrida e índices |
| Sessão com JWT próprio | Toda requisição protegida consulta o SQL | Testes da seção 6.2. Provedor externo de identidade não faz parte da v1 |
| Credencial única | Perda da senha pode bloquear a empresa. O PRD, seção 5.2, deixa a recuperação de senha fora dos fluxos da v1 | Tratar como risco operacional. Não é entrega da F6. Funcionalidade nova exigiria revisão do PRD |
| Retenção | Sem prazo aprovado. Preservar histórico não autoriza retenção indefinida | Produto, privacidade e operação, antes de uso real. Sem expurgo automático enquanto não houver política |
| Idempotência e refresh consumido | Limpeza cedo demais duplica comando ou perde a detecção de reúso | Manter o necessário até a política de retenção. Refresh consumido permanece pelo menos até o fim da família |
| Gás em litros | A fórmula aprovada usa litros. Uso real com gás não está validado | Especialista de domínio a designar. Não converter para metro cúbico neste TDD |
| Validação com administrador real | Não realizada | Antes de uso operacional, com as jornadas J-01 a J-05. Mudança de regra volta ao PRD. Não é critério da F5 nem entrega nova da F6 |
| Carga, disponibilidade, backup e recuperação | O PRD não aprova volume, latência, disponibilidade, RPO, RTO nem número de cópias | Não preencher com meta de outro produto. Definir contexto antes de compromisso. Não viram entrega numérica da F6 |
| Limites de texto | Limites cadastrais definidos na SDD revisada e aprovada da F2, com validação no servidor/formulários e amostras sintéticas | Necessidade de ampliar limites retorna à SDD; não truncar nem inventar adequação a todos os dados reais |
| Schema OpenSpec | `prototype-first` configurado na F2; CLI confirmou seleção e artefatos | Preservar as instruções do schema nas próximas changes; configuração não é prova de homologação |
| Frase do PRD sobre preparação sem Git | O PRD ainda diz que a preparação ocorreu sem repositório | Permanece no PRD. Este TDD não o edita e registra o documento na `main` |

Observabilidade, ensaio de backup, carga e validação com administrador deixam de definir a fase das fotos. Continuam pendências desta seção quando já eram condição anterior a uso real. Não recebem número de RPO, RTO ou percentil.

### 9.1 Decisões que esta revisão encerra

Não ficam em aberto: Signal Forms junto de Signals, standalone e zoneless; fotos obrigatórias da v1 somente na F5, com veículo ainda gravável sem arquivo; unicidade de placa, CPF e CNPJ apenas entre ativos; rate limit obrigatório no registro, com parâmetros na SDD da F1; sessão em memória, HS256, 15 minutos, tolerância de relógio de 30 segundos, sessão absoluta de 8 horas e rotação de 90 dias como procedimento; duas origens e CORS por origem exata; MSTest com SQL Server real; topologia gratuita da seção 6.1, ainda não provisionada; ausência de recuperação de conta nas entregas da F6.

### 9.2 Mapa de rastreabilidade

| Requisitos | Componentes e contratos | Decisões | Verificação | Fase |
| --- | --- | --- | --- | --- |
| RF-01 e RF-02 | Registro, `/api/v1/session` e Identity | DT-05, DT-06, DT-13, DT-18, DT-19 e DT-20 | CA-01: registro, login, logout, reúso e rate limit | F1 |
| RF-03 e RNF-01 e RNF-02 | Tenant, FKs, guarda de escrita e foto privada | DT-06, DT-07, DT-11 e DT-12 | CA-01 e CA-03: empresas A/B, inclusive foto na F5 | F1 e F5 |
| RF-04 e RF-05 | Grupos, planos e snapshots | DT-04, DT-08, DT-10 e DT-13 | CA-02 e CA-12 | F2 a F4 |
| RF-06 e RF-07 | Dados do veículo na F2; foto e disponibilidade | DT-07, DT-10, DT-11 e DT-12 | CA-03 e CA-06. Foto implementada na F5; a jornada e a qualificação no Azure são verificadas em F6-05 e F6-06 | F2 e F5; qualificação da foto no Azure na F6 |
| RF-08 a RF-10 | Pessoas, vínculos e elegibilidade | DT-07, DT-08, DT-09 e DT-10 | CA-04 e CA-06. Unicidade entre ativos | F2 a F4 |
| RF-11, RF-12 e RF-13 | Taxas, dois seguros e vigência de combustível | DT-08, DT-09 e DT-10 | CA-05, CA-08 e CA-12 | F2 a F4 |
| RF-14 e RF-15 | Contratação, revisão e idempotência | DT-08, DT-09, DT-10 e DT-13 | CA-06 e CA-07 | F3 |
| RF-16 | Listas, contrato, demonstrativo e UI | DT-01, DT-02, DT-08 e DT-09 | CA-07 e CA-10 | F3 e F4 |
| RF-17, RF-18 e RN-01 a RN-09 | Devolução e cálculo | DT-08, DT-09, DT-10 e DT-14 | CA-07, CA-08, CA-09 e CA-12 | F3 e F4 |
| RF-19 e RNF-07 | Exclusão lógica, snapshot e final imutável | DT-07, DT-08 e DT-10 | CA-10 e CA-12. Identificador liberado só para identidade nova | F2 a F4 |
| RNF-03 | Lock, índice de aluguel aberto, ETag e idempotência | DT-04, DT-10 e DT-14 | CA-06 e CA-09 | F1 a F4 |
| RNF-04 | Signal Forms, rotas e teclado | DT-01, DT-02 e DT-14 | CA-11 e J-01 a J-05 | F2 a F5 |
| RNF-05 | Auditoria SQL | DT-10 e DT-15 | CA-11, sem segredo no registro | F1 a F5 |
| RNF-06 | Plano de medição sem número inventado | DT-15 e DT-16 | CA-11. Pendência da seção 9. F6-06 mede a viabilidade da foto no plano real, sem instituir meta numérica | F6, sem SLO assumido |

### 9.3 Fontes para verificação futura

As decisões de plataforma estão neste arquivo. Os links orientam a verificação da seção 2.1 e da F6; não comprovam instalação, teste executado nem recurso criado.

- [Angular — Signal Forms](https://angular.dev/guide/forms/signals/overview) e [zoneless](https://angular.dev/guide/zoneless).
- [JWT bearer no ASP.NET Core](https://learn.microsoft.com/aspnet/core/security/authentication/configure-jwt-bearer-authentication) e [CORS](https://learn.microsoft.com/aspnet/core/security/cors).
- [EF Core — concorrência](https://learn.microsoft.com/ef/core/saving/concurrency), [transações](https://learn.microsoft.com/ef/core/saving/transactions) e [aplicação de migrations](https://learn.microsoft.com/ef/core/managing-schemas/migrations/applying).
- [MSTest](https://github.com/microsoft/testfx).
- [User Secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets), [configuração no ASP.NET Core](https://learn.microsoft.com/aspnet/core/fundamentals/configuration/) e [App Settings do App Service](https://learn.microsoft.com/azure/app-service/configure-common).
- [Compose](https://docs.docker.com/compose/intro/compose-application-model/) e [SQL Server em container Linux](https://learn.microsoft.com/sql/linux/install-upgrade/quickstart-install-docker).
- [R2 — SDK .NET](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-net/) e [compatibilidade S3](https://developers.cloudflare.com/r2/api/s3/api/).
- [SkiaSharp](https://github.com/mono/SkiaSharp).
- [Planos do App Service](https://learn.microsoft.com/azure/app-service/overview-hosting-plans), [cotas do Static Web Apps](https://learn.microsoft.com/azure/static-web-apps/quotas), [oferta gratuita do Azure SQL](https://learn.microsoft.com/azure/azure-sql/database/free-tier), [usuários e conexões do Azure SQL](https://learn.microsoft.com/azure/azure-sql/database/logins-create-manage) e [firewall do Azure SQL](https://learn.microsoft.com/azure/azure-sql/database/firewall-configure).
- [HMAC-SHA-256 e tamanho de chave — RFC 7518, seção 3.2](https://www.rfc-editor.org/rfc/rfc7518#section-3.2).

Registro histórico da revisão documental de 19/11: conferidos os requisitos e decisões; diagramas não foram renderizados e naquela entrega não houve testes, build, CI, provisionamento ou implementação. Resultados posteriores da F1 pertencem à atualização de 22/11 e à sua evidência. `AGENTS.md` e `openspec/config.yaml` permanecem sem alteração.
