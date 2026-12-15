# Reorganização do frontend e dos testes

## Why

Frota e Pessoas concentram apresentação, formulários e comunicação HTTP, enquanto parte dos testes é difícil de localizar pelo comportamento que verifica. Organizar por funcionalidade torna a aplicação mais previsível para manutenção e revisão, aproveitando as fronteiras já praticadas em Locações.

## What Changes

- Planejar a organização de Acesso (Login e Registro), Painel, Frota, Pessoas, Preços, Locações, Layout, Sessão e Compartilhados.
- Colocar código, templates, estilos e specs próximos das funcionalidades; separar estado de tela, transporte e apresentação somente onde houver benefício demonstrável. Verificar a reutilização do `CadastrosService` antes de extrair operações.
- Preservar as asserções existentes e distinguir unidade, componente, integração Angular e jornadas Playwright. Fechar lacunas específicas de contrato, foco e recuperação de falha.
- Executar em etapas verificáveis na branch `refactor/organizacao-frontend-testes`, a partir de `7fa35cf`. A linha de base e os ajustes de preparação nas jornadas F3, F4 e F5 estão registrados em [evidencias.md](evidencias.md).

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

Nenhuma. A organização interna e os ajustes de preparação dos roteiros não alteram requisitos. As especificações de acesso, registro, cadastros, fotos, preços, aluguéis, códigos de apresentação e isolamento permanecem a referência de comportamento.

## Impact

Frontend Angular em `app/frontend/`, testes próximos ao código, roteiros existentes em `app/e2e/` e documentação da mudança. Preservar identidade visual, acessibilidade, rotas, contratos HTTP, sessão, regras no servidor e ambientes de publicação. Sem alteração de backend ou adição de tecnologias.

Rastreabilidade: PRD J-01 a J-05, CA-01 a CA-12, RNF-01 a RNF-07 e RF-20; TDD DT-01, DT-02, DT-06, DT-07, DT-10, DT-11, DT-13, DT-14, DT-21, DT-22 e DT-23. As etapas desta iniciativa não substituem o roadmap F1–F6.
