# Etapas da reorganização

Toda alteração fica na branch `refactor/organizacao-frontend-testes`. A Etapa 2 precisa de autorização expressa depois da revisão da [linha de base](evidencias.md). Falhas dos roteiros não autorizam correções adicionais; registrar o impacto e aguardar decisão. Cada lote seguinte depende dos resultados do anterior.

## 1. Linha de base e documentação

- [x] 1.1 Reconfirmar a `main` sem divergência, avançar por fast-forward e criar a branch exclusiva a partir de `7fa35cf`; conferir os três ponteiros Git e a árvore de trabalho.
- [x] 1.2 Registrar ambiente, build de produção, tipos, Vitest, SQL isolado e rodadas Playwright por roteiro em `evidencias.md`, com contagens, falhas, limitações e separação entre HTTP controlado e API real.
- [x] 1.3 Alinhar somente a confirmação de descarte no roteiro F3, conforme autorização; conferir que o diff adiciona a interação ao diálogo sem remover verificações e comprovar a recarga do hodômetro no navegador. O restante da jornada é registrado separadamente.
- [x] 1.4 Documentar o desenho no TDD e a execução no README do frontend; validar a change em modo estrito e revisar os arquivos efetivamente tocados.
- [x] 1.5 Revisar com o solicitante os bloqueios da linha de base e obter autorização expressa antes da Etapa 2; registrar a decisão sem marcar roteiros reprovados como aprovados.

## 2. Organização da estrutura

- [x] 2.1 Mover Acesso, Painel, Layout e Sessão em lote próprio, incluindo templates, estilos e specs. Ajustar referências sem mudar URLs, providers ou dados da rota; validar build, navegação, acesso e DT-22.
- [x] 2.2 Mover Frota, Pessoas, Preços, Locações e Compartilhados com os arquivos relacionados. Preservar ativos e escopo CSS; verificar build, descoberta das specs e rotas diretas por lote.

## 3. Limites de componentes, serviços e contratos

- [x] 3.1 Verificar nos consumidores atuais o que o `CadastrosService` já atende. Externalizar os templates extensos e separar operações de Pessoas e de Frota só onde necessário; conferir payloads, status, ETags e cenários de falha parcial antes e depois da extração.
- [x] 3.2 Delimitar os editores de Pessoas e o fluxo de veículo/foto de Frota, conservando paginação na tela e o escopo da fila de miniaturas. Validar rascunho, cancelamento, respostas tardias, foco e recuperação sem duplicar gravação.
- [x] 3.3 Revisar o transporte em Acesso, Preços e Locações; extrair contratos ou funções puras somente com responsabilidade clara. Validar registro sem login automático, vigências e zero versus ausência, prévias, chave de idempotência e demonstrativos.

## 4. Organização e preservação dos testes

- [x] 4.1 Revisar a localização de cada spec e a rastreabilidade dos cenários preexistentes; separar funções puras de verificações de tela apenas onde ajudar. Confirmar seleção por arquivo e por caso e comparar todas as asserções afetadas.
- [x] 4.2 Completar os casos necessários na fronteira HTTP e nos fluxos extraídos; preservar a verificação em navegador para teclado, foco nativo, zoom e recuperação real. Documentar comandos e atualizar os caminhos de execução afetados.

## 5. Revisão transversal

- [x] 5.1 Revisar Acesso, Painel, Frota, Pessoas, Preços, Locações, Layout, Sessão e Compartilhados; conferir imports, nomes, escopo de estado e estilos, requisitos documentados e arquivos de teste. Rerodar verificações dos ajustes de revisão.

## 6. Regressão geral e validação final

- [x] 6.1 Executar build de produção, tipos, Vitest e jornadas aplicáveis; comparar com a linha de base e registrar evidências de acessibilidade, preservação funcional e identidade visual. Tratar os bloqueios remanescentes com autorização.
- [x] 6.2 Validar OpenSpec em modo estrito, executar `git diff --check`, revisar diff, commits, escopo, documentação e evidências.

## Workflow follow-up

- Preparar o PR para `main` somente após concluir a revisão, sem merge automático. Não arquivar ou sincronizar specs nesta etapa.
