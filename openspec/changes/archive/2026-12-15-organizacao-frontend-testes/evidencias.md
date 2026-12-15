# Linha de base — Etapa 1

Verificações locais de **14/12/2026**, na branch `refactor/organizacao-frontend-testes`, criada a partir de `7fa35cf` após a atualização da `main` por fast-forward. Os resultados abaixo foram executados nesta preparação, sem usar contagens de evidências arquivadas. A SPA e a API permanecem como nessa revisão; houve apenas um ajuste no roteiro de navegador da F3, autorizado e registrado abaixo. Não é homologação nem autorização para iniciar a Etapa 2.

## Ambiente

- Windows x64, Node `24.21.0`, npm `11.19.0`, Vitest `5.1.1`, OpenSpec `2.0.0`, Docker Server `29.9.3`.
- SDK .NET `10.0.405` resolvido em `app/backend` com o `global.json` existente. Nas primeiras tentativas, o daemon Docker não respondeu e, após sua ativação, o ambiente ainda não tinha SDK compatível. Nenhum teste de backend foi executado nessas tentativas.
- Integração usa o SQL Server da imagem fixada em `compose.yml`, em contêiner, catálogo e volume de teste. Playwright `1.65.1` e Chromium `159.0.8154.6` já estavam disponíveis e não foram adicionados ao projeto.

## Build, tipos e suítes

| Comando | Resultado |
| --- | --- |
| `npm run build -- --configuration production` em `app/frontend` | Passou. Aviso de orçamento de `src/app/quadro-operacional.css`: 5,16 kB ante o limite de aviso de 4,00 kB. |
| `./node_modules/.bin/tsc.cmd --noEmit --project tsconfig.spec.json` em `app/frontend` | Passou. |
| `npm test -- --watch=false` em `app/frontend` | 129 aprovados, 0 reprovados; 12 arquivos reportados pelo runner. |
| `pwsh -NoProfile -File app/backend/scripts/Testar-Integracao.ps1` | 104 unitários e 109 de integração aprovados, 0 reprovados ou ignorados no recorte padrão. SQL isolado verificado; contêiner e volume removidos ao fim. |
| `openspec validate --specs --strict --no-interactive` | 9 especificações existentes aprovadas, 0 reprovadas. |
| `openspec validate organizacao-frontend-testes --type change --strict --no-interactive` | Change válida. Sem delta de produto: `skip_specs: true`; dispensa de protótipo registrada. |

O filtro padrão exclui `R2Real`, `FotoAmostrasF5` e `FotoLimitesF5`. O ensaio do bucket externo e a medição opt-in com amostras sintéticas não foram executados. Os testes filtrados usados para preparar jornadas repetem um caso da suíte de integração e não são somados aos 109 da rodada padrão.

## Jornadas no navegador

Cada opção do `Testar-Integracao.ps1` foi chamada em processo separado com `-FiltroIntegracao 'FullyQualifiedName~Registro_nao_exige_empresa_nao_abre_sessao_e_aceita_senha_sem_composicao'`; o caso filtrado passou em todas as preparações. Na F1 foi usado `-Visual` e a função do roteiro foi executada pelo Playwright local em uma página nova. Para o redesign de Aluguéis foi usado outro ambiente `-Visual` descartável, com SPA na porta esperada e encaminhamento temporário de loopback para a API de teste (permitindo só a origem local adicional dessa rodada). Nenhuma configuração versionada ou banco de desenvolvimento foi alterado para executar os roteiros.

| Roteiro | Resultado |
| --- | --- |
| `fase1.playwright.js` | Passou com SQL isolado: registro sem autenticação automática, teclado, recarga sem persistência, falha remota de logout, revogação real e conflito de cadastro. |
| `fase3.playwright.cjs` | Antes do ajuste, falhou ao esperar a recarga após `412` sem confirmar o descarte. Após o ajuste, a recarga passou e o roteiro chegou ao zoom nativo de 200%. A jornada ainda falhou na linha 170: procura **Consultar aluguel** pelo UUID, enquanto o nome acessível usa `numeroExibicao`. As asserções anteriores foram preservadas. |
| `fase4.playwright.cjs` | Reprovado na preparação da jornada: depois do `201` de veículo, a navegação de Frota para `/pessoas` não concluiu em 18 s (`nav`, linha 37; chamada na linha 98). O roteiro não chegou à devolução; a origem exata da falha não foi confirmada. |
| `fase5.playwright.cjs` | Reprovado na linha 217 após verificar miniaturas agrupadas: o roteiro espera o nome acessível exato **Editar**, enquanto o botão de edição usa **Editar \<placa\>**. |
| `codigos-apresentacao.playwright.cjs` | Passou: oito códigos na API e na SPA, inclusive veículo agrupado, títulos e referências; navegação preserva UUID. |
| `protecao-sessao.playwright.cjs` | Passou: cancelamento e foco, bloqueios durante mutações, perda após commit e repetição com a mesma intenção, revogação em disputa e renovação em andamento. |
| `redesign-conferencia.playwright.cjs` | Passou com HTTP controlado, sem banco: menu, foco e responsividade de Frota, Pessoas, Preços e Aluguéis, zoom nativo 200% e acesso à reautenticação. Não comprova gravações nem substitui inspeção manual. |
| `alugueis-redesign.playwright.cjs` | Passou com SQL descartável e `ZOOM_NATIVO=1`: bloqueio por CNH, contratação, edição, devolução, ocultação, foco e rolagem no zoom nativo de 200%. É evidência do recorte do roteiro; não substitui as jornadas F3 e F4 completas. |

**Balanço:** 5 dos 8 roteiros distintos passaram; F3, F4 e F5 falharam. A primeira execução da F3 é uma tentativa anterior do mesmo roteiro e não aumenta o total. As falhas foram reproduzidas antes da reorganização. Somente a confirmação de descarte na F3 foi ajustada. Nenhuma outra correção foi autorizada ou feita; a Etapa 2 permanece pendente de decisão do solicitante.

## Reexecuções e fechamento da Etapa 1 — 14/12/2026

O balanço acima registra a rodada original. Depois das autorizações para tratar suas falhas, os três roteiros foram executados integralmente com API real e SQL Server descartável, ainda antes da reorganização da SPA. As tentativas intermediárias apontaram a confirmação de exclusão e a aba Condutores na F3; a sincronização da Frota, a aba Condutores e o rótulo de e-mail na F4; e o estado após remover a foto e o link de Início na F5.

| Roteiro | Resultado da reexecução final |
| --- | --- |
| `fase3.playwright.cjs` | Aprovado: prévia sem ocupação, repetição idempotente, edição com ETag, consulta do mesmo aluguel por código de apresentação, troca de veículo e bloqueios em Frota, Pessoas e Preços. Passaram teclado, contraste amostral, reflow a 320 px e zoom nativo de 200%. |
| `fase4.playwright.cjs` | Aprovado nas duas origens (`localhost:4201` e `127.0.0.1:4201`): navegação por teclado, prévias de R$ 334,00 e R$ 354,00, repetição após perda de resposta, liberação do veículo, ocultação e recuperação do mesmo demonstrativo. Isolamento nos dois sentidos e revogação confirmados. No ensaio separado com recarga da Frota retida, a navegação foi cancelada durante a operação e liberada após a atualização. |
| `fase5.playwright.cjs` | Aprovado nas duas origens: cadastro com e sem foto, recuperação de falha, miniaturas, substituição, anúncio de remoção, estado vazio e novo envio. Passaram teclado, isolamento, revogação e verificações do protótipo; foco, contraste amostral, reflow e zoom foram conferidos na primeira origem. |

Na mesma rodada final, passaram as jornadas de códigos de apresentação, proteção de sessão e redesign de Aluguéis com zoom nativo de 200%, além de 77 testes Vitest em sete suítes direcionadas. Esse recorte não substitui nem se soma aos 129 testes da rodada original. Build de produção, typechecks da aplicação e das specs, sintaxe dos três roteiros e `git diff --check` passaram. Permaneceu o aviso de orçamento de `quadro-operacional.css` já registrado acima. Nenhum roteiro foi removido e os resultados do diagnóstico original permanecem no histórico.

**Decisão:** o solicitante aprovou o planejamento e autorizou expressamente o fechamento da Etapa 1 e somente a execução do lote 2.1 da Etapa 2 (Acesso, Painel, Layout e Sessão). Os bloqueios da linha de base foram resolvidos nas reexecuções registradas nesta seção. O lote 2.2 depende de nova autorização. Não houve alteração na SPA ou na API para corrigir os roteiros, nem commit, push ou PR nesta preparação.

## Cobertura direcionada — tarefa 4.2

- **RF-06, CA-03, DT-10:** `frota-http.spec.ts` verifica leitura para edição, `PUT` com corpo normalizado e `If-Match`, recarga após sucesso e preservação do rascunho após `412`, sem repetição automática.
- **RF-08, DT-10:** `editor-vinculos.spec.ts` verifica `GET`, `POST` e `DELETE` de vínculos PF–PJ, com uso do ETag da raiz PF e espera pelo novo ETag antes da remoção. A spec de tela existente preserva a cobertura de falha parcial, cancelamento e repetição apenas do vínculo pendente.
- **Resultado:** `npm test -- --watch=false` com `--include` nas duas specs acima e em `frota.component.spec.ts`, `frota-fotos.spec.ts` e `pessoas.component.spec.ts`: **40 aprovados em 5 arquivos**. `tsc --noEmit --project tsconfig.spec.json` passou. O [README do frontend](../../../app/frontend/README.md#linha-de-base-e-regressão) aponta os caminhos atuais.
- Os roteiros Playwright foram preservados. Esta rodada usou HTTP controlado; não reexecutou as jornadas de teclado, foco nativo, zoom ou recuperação com API e SQL.

## Revisão transversal — tarefa 5.1

- Acesso, Painel, Layout e Sessão: conferidos rotas e destinos, composição dos providers, guarda, interceptor, catálogo de navegação e escopo da sessão e da saída (DT-22).
- Frota, Pessoas, Preços, Locações e Compartilhados: conferidos os limites dos editores e dos transportes, a fila de miniaturas por Frota, nomes e referências, templates externalizados, escopo de estilos e cobertura por funcionalidade. A checagem estática resolveu 197 referências locais de imports, templates e estilos. Os 10 arquivos CSS comparados mantêm o conteúdo da base, assim como o CSS global e os ativos públicos.
- A inconsistência encontrada foi o estado da reorganização em DT-26 do TDD, atualizado para refletir a estrutura atual e a regressão pendente. Não houve ajuste de código nesta revisão; a regressão completa permanece na 6.1.

## Regressão geral — tarefa 6.1

Rodada de 15/12/2026 na branch da change, com Node `24.21.0`, npm `11.19.0`, SDK .NET `10.0.405`, Docker `29.9.3` e Playwright local `1.65.1`. Para comparar com a 1.2, foram mantidos o recorte padrão do backend e a mesma imagem fixada de SQL Server; nas jornadas, a referência inclui também as reexecuções aprovadas da Etapa 1.

| Verificação | Resultado e comparação com a 1.2 |
| --- | --- |
| Build de produção da SPA | Aprovado. Mesmo aviso de `quadro-operacional.css`: 5,16 kB ante 4,00 kB; o caminho agora é `src/app/compartilhado/`. |
| Typechecks da aplicação e das specs | `tsc --noEmit` aprovado para `tsconfig.app.json` e `tsconfig.spec.json`. |
| Backend com SQL isolado | `Testar-Integracao.ps1` aprovado: 104 unitários e 109 de integração, sem falhas ou ignorados no recorte padrão; mesmas contagens da 1.2. A prova de persistência após reiniciar o SQL também passou. |
| Suíte Vitest | `npm test -- --watch=false`: **143 aprovados em 18 arquivos** na reexecução, ante 129 em 12 arquivos na 1.2. A primeira execução, em paralelo ao build, teve 142 aprovações e timeout no caso de cadastro de veículo sem foto. O timeout não se repetiu sem build de produção concorrente, sem ajustes no teste. |

### Navegador — HTTP controlado

`redesign-conferencia.playwright.cjs` passou sem alteração do roteiro quando executado sobre o build de produção servido em loopback. Duas tentativas com o servidor de desenvolvimento haviam expirado em pontos diferentes de carregamento (`/registro` e `/login`). A execução aprovada conferiu título e favicon LocaCar, preenchimento automático, menu e posição de Sair, alinhamento das ações, foco de teclado e reautenticação. A 100%, Sair permaneceu no mesmo ponto após rolar 600 px; a **200% de zoom nativo** (675 × 336 CSS), Pessoas e Aluguéis não tiveram rolagem horizontal global, e a tabela de Pessoas manteve a rolagem interna (619/896 px). Contraste amostral: **5,70:1** na aba e **6,76:1** no alerta. Assim como na 1.2, esse roteiro não verifica gravações no servidor.

### Navegador — API real e SQL isolado

| Roteiro | Evidência da regressão |
| --- | --- |
| F1 — acesso (`fase1.playwright.js`) | Registro `201` sem autenticação automática; validação sem envio indevido, ordem de tabulação e foco visível. A recarga exigiu novo login sem dados de sessão persistidos. Logout com falha foi anunciado; após revogação, access e refresh retornaram `401`. Conflito de registro `409` preservou usuário e limpou senha. |
| F3 — contratação (`-JornadaF3`) | Prévia sem ocupação, repetição idempotente, edição com ETag, troca de veículo e bloqueios em Frota, Pessoas e Preços. Teclado, contraste amostral, reflow a 320 px e zoom nativo de 200%. |
| F4 — devolução (`-JornadaF4`) | Nas duas origens, jornadas por teclado; R$ 334,00 e R$ 354,00, reenvio da mesma intenção após perda de resposta, liberação do veículo e histórico. Isolamento nos dois sentidos e revogação. Devolução e histórico com reflow a 320 px e zoom de 200%; contrastes amostrais de 7,06:1 e 5,70:1. |
| F5 — fotos (`-JornadaF5`) | Nas duas origens, cadastro e recuperação de foto, ID/ETag, miniaturas ativa, ausente e indisponível, lista agrupada e atualizada, isolamento e revogação. Na primeira origem: foco, contraste de 7,58:1 na seção de foto, reflow a 320 px e zoom de 200%. |
| Códigos (`-JornadaCodigos`) | Oito códigos iguais na API e na SPA; títulos, consulta e devolução usam o código exibido, com navegação pelo UUID. |
| Proteção de sessão (`-JornadaSessao`) | Cancelamento sem revogação e retorno de foco, bloqueio durante gravação/foto, recuperação após perda de resposta sem duplicar contrato, fechamento ou auditoria, e coordenação de logout e refresh reais. |
| Redesign de Aluguéis (`alugueis-redesign.playwright.cjs`, `ZOOM_NATIVO=1`) | CNH inelegível bloqueada, contratação, edição, devolução e ocultação; Esc preservou dados e foco. A 200%, tabela rolou localmente sem rolagem horizontal da página. Contraste amostral dos estados aberto/concluído/oculto: 10,52/8,73/12,85:1. |

Os cinco parâmetros `-Jornada*` e os dois ambientes `-Visual` foram executados em processos separados com `Testar-Integracao.ps1` e o filtro de registro da 1.2 para preparação; os sete testes filtrados passaram e não foram somados aos 109 testes de integração. O roteiro de redesign foi executado com os endereços locais ajustados apenas em memória para `localhost:4201` e `localhost:5001`. Ao final não restaram contêineres, volumes ou portas em uso pelas jornadas.

**Balanço:** **8/8 roteiros aprovados** (7 com API e SQL isolados, 1 com HTTP controlado), igual à referência após as reexecuções da Etapa 1. As falhas originais de F3, F4 e F5 documentadas na 1.2 não se repetiram. As capturas locais de F3/F4/F5 foram guardadas em `Temp/opencode/locacar-61-*-capturas`: a amostra inspecionada mostra identidade LocaCar, hierarquia e foco na prévia da devolução, além dos controles de Frota e foto utilizáveis na largura de 320 px. As medições são amostrais; não houve certificação de acessibilidade nem ensaio externo de R2.

## Revisão final — tarefa 6.2

- `git diff --check` passou. A revisão incluiu os arquivos não rastreados em um índice temporário: `git diff --cached --check` também passou, sem alterar o índice real. O escopo ficou restrito à reorganização do frontend, aos testes, aos ajustes dos três roteiros já registrados e à documentação. Sem alterações de backend, dependências, ativos públicos, CSS global ou publicação.
- `HEAD`, `main` e `origin/main` estavam em `7fa35cf`; não havia commits exclusivos nem arquivos no índice real. O README, o TDD (DT-26) e a proposta foram alinhados à regressão executada e às evidências.
- OpenSpec estrito: **9 specs aprovadas**, change válida sem delta de comportamento. Foram aproveitados os resultados da 6.1; não houve nova rodada de build, testes ou jornadas nesta revisão.
