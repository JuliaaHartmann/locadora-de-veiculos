<p align="center">
  <img src="app/frontend/public/login/logo-transparente.png" alt="Logotipo da LocaCar" width="280">
</p>

# 🚗 LocaCar

Sistema web Full Stack para a gestão administrativa de locadoras de veículos. Reúne cadastros, preços e todo o ciclo de locação, da contratação à devolução, com isolamento de dados entre empresas.

<p align="center">
  <img src="https://img.shields.io/badge/C%23-.NET%2010-512BD4?logo=dotnet&logoColor=white" alt="C# e .NET 10">
  <img src="https://img.shields.io/badge/Angular-22.3-DD0031?logo=angular&logoColor=white" alt="Angular 22.3">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/SQL_Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white" alt="SQL Server 2022">
  <img src="https://img.shields.io/badge/Entity_Framework_Core-512BD4?logo=dotnet&logoColor=white" alt="Entity Framework Core">
  <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Azure-0078D4?logo=microsoftazure&logoColor=white" alt="Microsoft Azure">
  <img src="https://img.shields.io/badge/Cloudflare_R2-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare R2">
</p>

<p align="center">
  <a href="https://icy-grass-02c6dce0f.3.azurestaticapps.net/">
    <img src="https://img.shields.io/badge/🌐_ACESSAR_APLICAÇÃO_PUBLICADA-4169A1?style=for-the-badge" alt="Acessar aplicação publicada">
  </a>
</p>

---

## 📌 Sobre o projeto

O **LocaCar** é um sistema web administrativo multiempresa desenvolvido como projeto de conclusão de curso na Academia do Programador.

A aplicação permite gerenciar diferentes locadoras em uma mesma plataforma, mantendo os dados de cada empresa isolados.

O sistema contempla o gerenciamento de frota, clientes, condutores, preços e aluguéis, abrangendo as principais etapas da operação de uma locadora de veículos.

## ⚙️ Funcionalidades

| Módulo | O que oferece |
|---|---|
| 📊 **Painel** | Página inicial da área administrativa, com acesso aos módulos. |
| 🚗 **Frota** | Cadastro de grupos de veículos, planos de locação e veículos, com gerenciamento de fotos privadas. |
| 👥 **Pessoas** | Cadastro de clientes pessoa física e jurídica, condutores e vínculos entre clientes PF e PJ. |
| 💰 **Preços** | Gestão de taxas de serviço, seguros e preços de combustível, com histórico de vigências do combustível. |
| 📝 **Aluguéis** | Contratação, edição de aluguéis em aberto, devolução, cálculo de valores e consulta ao histórico. |

---

## 🛠️ Tecnologias e arquitetura

### Tecnologias utilizadas

| Área | Tecnologias |
|---|---|
| Frontend | Angular 22.3, TypeScript e Tailwind CSS 4 |
| Backend | C#, ASP.NET Core 10, Entity Framework Core 10 e ASP.NET Core Identity com JWT |
| Banco de dados | SQL Server 2022 Developer via Docker Compose no desenvolvimento; Azure SQL Database em produção |
| Processamento de imagens | SkiaSharp |
| Armazenamento de fotos | Armazenamento local no desenvolvimento e Cloudflare R2 privado em produção |
| Infraestrutura | Docker Compose, Microsoft Azure e GitHub Actions |

### Arquitetura

A aplicação utiliza uma arquitetura composta por uma SPA (Single Page Application) em Angular e uma API REST em ASP.NET Core.

A SPA chama diretamente a API REST (`/api/v1`).

O backend é estruturado como um monólito organizado em quatro camadas:

- **Domain:** regras de negócio e entidades.
- **Application:** contratos dos casos de uso.
- **Infrastructure:** persistência e armazenamento.
- **Api:** comunicação HTTP e autenticação.

O navegador acessa as fotos por meio da API, sem acesso direto ao bucket privado do Cloudflare R2.

### Organização do repositório

| Caminho | Conteúdo |
|---|---|
| [`app/frontend/`](app/frontend/) | Interface Angular |
| [`app/backend/`](app/backend/) | API, camadas de negócio, migrations e scripts operacionais |
| [`docs/`](docs/) | [Requisitos (PRD)](docs/prd.md) e [decisões técnicas (TDD)](docs/tdd.md) |
| [`openspec/`](openspec/) | [Especificações funcionais](openspec/specs/) e [mudanças](openspec/changes/) |

---

## 🚀 Execução local

### Pré-requisitos

- .NET SDK `10.0.404`.
- Node.js `24.21.0`.
- npm `11.19.0`.
- Docker com Compose capaz de executar contêineres Linux x86-64.

### 1. Configurar o ambiente

Na raiz do repositório, copie o arquivo `.env.example` para `.env` e preencha a variável `MSSQL_SA_PASSWORD`.

A API não lê esse arquivo. Configure a conexão com o banco de dados e a chave JWT nos **User Secrets** do projeto `app/backend/src/Locadora.Api`.

| Configuração | Onde definir | Exemplo ou valor esperado |
|---|---|---|
| `MSSQL_SA_PASSWORD` | `.env` local, na raiz | `<SENHA_FORTE_LOCAL>` |
| `ConnectionStrings:Locadora` / `ConnectionStrings__Locadora` | User Secrets da API ou ambiente do processo | `Server=127.0.0.1,1433;Database=LocadoraLocal;User Id=sa;Password=<SENHA_FORTE_LOCAL>;Encrypt=True;TrustServerCertificate=True` |
| `Autenticacao:Jwt:Chaves:v1` / `Autenticacao__Jwt__Chaves__v1` | User Secrets da API ou ambiente do processo | `<CHAVE_BASE64_DE_32_BYTES_ALEATORIOS>` |

**Importante:**
- Utilize a mesma senha local do SQL Server no `.env` e na connection string.
- O exemplo de certificado se aplica apenas ao SQL local.
- O armazenamento local de fotos dispensa credenciais do Cloudflare R2.

Para mais detalhes, consulte o [README do backend](app/backend/README.md) e o [contrato de fotos](app/backend/docs/contratos-f5.md).

### 2. Iniciar o banco de dados

Na raiz do repositório, execute:

```bash
docker compose up -d
```

Aguarde o contêiner do SQL Server ficar saudável.

### 3. Iniciar a API

Em um terminal, a partir da raiz do repositório:

```bash
cd app/backend/src/Locadora.Api
dotnet run
```

### 4. Iniciar o frontend

Em outro terminal, a partir da raiz do repositório:

```bash
cd app/frontend
npm ci
npm start
```

### 5. Acessar a aplicação

Após iniciar os serviços:

- **Frontend:** http://localhost:4200
- **API:** http://localhost:5000/api/v1

O perfil local da API aplica as migrations automaticamente ao iniciar em ambiente `Development`.

---

## ☁️ Produção e deploy

A aplicação utiliza serviços da Microsoft Azure e Cloudflare para hospedagem, persistência e armazenamento de imagens.

| Serviço | Papel |
|---|---|
| **Azure Static Web Apps** | Hospeda o frontend Angular e atende às rotas da SPA. |
| **Azure App Service** | Executa a API ASP.NET Core em Windows, com .NET 10. |
| **Azure SQL Database** | Armazena os dados da aplicação. O usuário de execução possui permissões separadas da credencial de migrations. |
| **Cloudflare R2** | Armazena as fotos em bucket privado, acessado pela API. |

### CI/CD e publicação

Os workflows do **GitHub Actions** são disparados quando a integração atualiza a branch `main`.

O processo automatizado contempla:

- Geração do pacote do backend para Windows x64, dependente do runtime.
- Aplicação de migrations e permissões.
- Configuração do Azure App Service.
- Publicação da API utilizando OIDC.
- Compilação da SPA Angular.
- Publicação dos arquivos estáticos no Azure Static Web Apps.

Os valores sensíveis utilizados pelos workflows ficam armazenados em **GitHub Repository Secrets**.

Apenas a conexão SQL restrita é enviada ao App Service para utilização pela API.

Os workflows estão disponíveis em [`.github/workflows/`](.github/workflows/).

---

## 📚 Documentação do projeto

A documentação técnica e funcional está organizada nos seguintes diretórios:

| Documentação | Descrição |
|---|---|
| [PRD](docs/prd.md) | Documento de requisitos do produto. |
| [TDD](docs/tdd.md) | Documento de decisões e arquitetura técnica. |
| [OpenSpec](openspec/specs/) | Especificações funcionais do sistema. |
| [Changes](openspec/changes/) | Histórico de mudanças e implementações. |
| [Backend README](app/backend/README.md) | Instruções e documentação específica da API. |

---

## 👩‍💻 Autoria e contexto acadêmico

Projeto de conclusão de curso desenvolvido por **[Júlia Hartmann](https://github.com/JuliaaHartmann)**, no contexto da Academia do Programador.

**Repositório:** [GitHub — LocaCar](https://github.com/JuliaaHartmann/locadora-de-veiculos)
