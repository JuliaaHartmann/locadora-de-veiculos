# Frontend — execução local e testes

Angular 22.3, standalone, zoneless e Signal Forms, Tailwind CSS 4 via PostCSS e ícones standalone `@lucide/angular`; sessão/refresh somente em memória. Ícones são decorativos e não substituem rótulos textuais. Recarregar a página exige novo login.

## Verificar e executar

Node 24.21.0 e npm 11.19.0 foram usados na revisão. Com instalação de dependências autorizada:

```powershell
npm ci
npm run build
npm test -- --watch=false
npm audit
npm start
```

A SPA usa `http://localhost:4200` e chama diretamente `http://localhost:5000/api/v1`. Inicie o backend conforme `../backend/README.md`. Não há proxy. A configuração da API é pública, não contém segredo e pode ser substituída pelo identificador de build `LOCADORA_API_URL` (string JavaScript entre aspas). A configuração `verificacao-f1` em `angular.json` demonstra a substituição para API 5001 e é usada pelo script visual isolado.

Rotas: `/registro`, `/login` e painel mínimo protegido em `/`. O registro envia somente `username`, `email`, `password`; confirmação de senha é local e não há nome empresarial obrigatório nem autenticação automática. O sucesso encaminha ao login com aviso transitório. Erros preservam usuário/e-mail e limpam senhas.

O interceptor restringe bearer à origem e ao segmento exato da API; não o envia a login/refresh/registro ou destinos externos. Renovação é serializada na aba, sem persistência ou repetição cega de refresh. Falha de revogação no logout é exibida e não é apresentada como sucesso.

Os testes Vitest cobrem Signal Forms, confirmação, erros/foco, contrato de registro, memória, ausência de armazenamento, logout, interceptor e serialização de refresh. A avaliação visual complementar usa Playwright do ambiente; não há dependência Playwright instalada neste frontend nem alegação de certificação de acessibilidade.

## Linha de base e regressão

Em `app/frontend`, execute `npm run build -- --configuration production`, `./node_modules/.bin/tsc.cmd --noEmit --project tsconfig.app.json` e `./node_modules/.bin/tsc.cmd --noEmit --project tsconfig.spec.json` (Windows), e `npm test -- --watch=false`. Para diagnóstico, use `--include` com o caminho atual da spec e `--filter` com o nome do cenário. A suíte Angular inclui testes de função, componentes, rotas e HTTP controlado; ela não substitui testes de navegador ou do backend.

Para verificar os contratos HTTP de atualização de veículos e vínculos PF–PJ:

```powershell
npm test -- --watch=false --include src/app/modulos/frota/frota-http.spec.ts --include src/app/modulos/pessoas/editor-vinculos.spec.ts
```

As specs `frota.component.spec.ts`, `frota-fotos.spec.ts` e `pessoas.component.spec.ts` cobrem os fluxos de tela, incluindo falha parcial e recuperação. Para teclado, foco nativo e zoom, use os roteiros de navegador abaixo; a persistência e a recuperação real são verificadas nas jornadas com API e SQL isolados.

| Verificação | Como executar |
| --- | --- |
| Integração do backend | Da raiz, `pwsh -NoProfile -File app/backend/scripts/Testar-Integracao.ps1`. O executor prepara SQL isolado; requer Docker, imagem fixada já disponível e SDK resolvido pelo `app/backend/global.json`. |
| Acesso (F1) | Preparar o ambiente com `-Visual` e executar `app/e2e/fase1.playwright.js` no Playwright do harness. Encerrar a SPA dessa execução para o script limpar a API e o SQL próprios. |
| Jornadas integradas | Usar `-JornadaF3`, `-JornadaF4`, `-JornadaF5`, `-JornadaCodigos` ou `-JornadaSessao`, em processos separados para manter dados e limites de sessão isolados. Fornecer Playwright/Chromium locais já disponíveis quando necessário. |
| Conferência de redesign | `redesign-conferencia.playwright.cjs` usa HTTP controlado. `alugueis-redesign.playwright.cjs` usa API e persiste dados: para regressão, apontar as portas esperadas a um ambiente descartável; não executar contra o banco usado no trabalho cotidiano. |

Consulte a [linha de base da reorganização](../../openspec/changes/archive/2026-12-15-organizacao-frontend-testes/evidencias.md) antes de comparar resultados. Ela distingue testes aprovados, falhas já observadas e verificações não executadas.
