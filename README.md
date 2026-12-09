# ⛪ Temple: Sistema de Gestão de Igrejas

[![CI](https://github.com/Paulo-Borges/Temple/actions/workflows/ci.yml/badge.svg)](https://github.com/Paulo-Borges/Temple/actions/workflows/ci.yml)

Sistema web para a gestão de igrejas: **matriz e filiais, membros, cargos eclesiásticos, perfis de acesso, aniversariantes, certificados, carteirinhas e financeiro**. Backend em **C#/.NET 10** e frontend em **React 19 + TypeScript**.

**Destaques**

- 🧱 **Clean Architecture** no backend (Domain, Application, Infrastructure e Api), com EF Core e SQL Server.
- 🔐 **Segurança de ponta a ponta**: login com JWT, perfis lidos do banco a cada requisição, permissões centralizadas numa matriz, escopo de acesso por igreja e por grupo e limite de tentativas no login.
- 📄 **Documentos em PDF**: certificados de batismo, apresentação e promoção, recibos de dízimo e a carteirinha do membro com foto.
- 💰 **Financeiro**: dízimos, ofertas e despesas, estorno, relatórios da matriz com as filiais e fechamento mensal.
- ⚛️ **Frontend moderno**: TanStack Query, React Hook Form + Zod, Tailwind, páginas carregadas sob demanda e menu ajustado ao perfil de quem entra.
- ✅ **194 testes automatizados**: 105 no backend (xUnit, 9 deles de integração contra um SQL Server de verdade) e 89 no frontend (Vitest + Testing Library + MSW), rodando na **integração contínua** (GitHub Actions) a cada push.

Veja o [Roteiro](#-roteiro) e os [próximos passos](PROXIMOS-PASSOS.md).

![Tela inicial do Temple](docs/imagens/inicio.png)

---

## 📑 Sumário

- [Telas](#-telas)
- [Como este projeto foi feito](#-como-este-projeto-foi-feito)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Arquitetura](#-arquitetura)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Endpoints da API](#-endpoints-da-api)
- [Como executar](#-como-executar)
- [Boas práticas adotadas](#-boas-práticas-adotadas)
- [Roteiro](#-roteiro)
- [Próximos passos](PROXIMOS-PASSOS.md)

---

## 📸 Telas

Todos os nomes, endereços e telefones são fictícios.

| Membros | Ficha do membro |
|---|---|
| ![Lista de membros com filtros por nome, igreja, cargo e situação](docs/imagens/membros.png) | ![Ficha do membro com os dados, a foto, o batismo e o histórico de cargos](docs/imagens/ficha-do-membro.png) |
| **Carteirinha em PDF** | **Certificado em PDF** |
| ![Carteirinha do membro com o nome da igreja, a foto, o cargo e a data do batismo](docs/imagens/carteirinha.png) | ![Certificado de apresentação de criança](docs/imagens/certificado.png) |
| **Registros** | **Lançamentos financeiros** |
| ![Apresentações de crianças e 2ª via de certificado](docs/imagens/registros.png) | ![Lançamentos de dízimos, ofertas e despesas, com estorno](docs/imagens/financeiro.png) |
| **Relatório financeiro (impressão)** | **Fechamento do mês** |
| ![Relatório financeiro do mês pronto para imprimir](docs/imagens/relatorio-financeiro.png) | ![Fechamento do mês com o histórico e a reabertura](docs/imagens/fechamento-do-mes.png) |

E a API documentada no **Swagger**:

![Swagger da Temple.Api](docs/imagens/swagger.png)

---

## 🤖 Como este projeto foi feito

O Temple é um projeto que eu sempre quis construir, e virou o meu jeito de aprender **C#/.NET** e **React/TypeScript** na prática. Eu o construí com a ajuda do **Claude** (IA da Anthropic), usado como **professor**, e não como gerador de código:

- **Um curso, aula por aula.** São 49 aulas, do ambiente e do Git até os testes de integração. Cada aula começa com as decisões de projeto, que eu tomei: o que entra, como a regra funciona e qual o comportamento em cada caso.
- **O código passa pelas minhas mãos.** Parte dele eu digitei, e parte o Claude criou quando pedi. Em todos os casos, comparei com uma versão de referência, compilei, rodei os testes e corrigi os erros que apareceram.
- **Regras combinadas desde o início**: tipagem forte (sem `any` e sem atalhos para calar o compilador), nenhum segredo no Git e nada feito sem ser pedido.
- **Os porquês documentados.** O [PLANO-DE-ESTUDO.md](PLANO-DE-ESTUDO.md) traz o diário e as decisões de cada aula, e o [PARA-A-ENTREVISTA.md](PARA-A-ENTREVISTA.md) reúne as perguntas de entrevista que cada assunto costuma gerar, com as respostas.

Trabalhar assim me ensinou a usar a IA como ferramenta de trabalho: explicar o que eu quero, revisar o que ela entrega e entender cada linha antes de aceitá-la.

---

## ✨ Funcionalidades

### ✅ Prontas (backend)

**Igrejas**
- Cadastro de **igreja matriz** e de **filiais** vinculadas a ela. São só 2 níveis: uma filial não tem filiais.
- CNPJ com validação, guardado sem máscara e já aceitando o **formato alfanumérico** (em vigor desde jul/2026).
- Edição de nome, telefone e endereço.
- Ativação e desativação, com regras:
  - uma matriz com filiais ativas não pode ser desativada;
  - uma filial não pode ser ativada se a matriz estiver inativa.

**Membros**
- Cadastro com matrícula numérica única, gerada pelo banco.
- Listagem **paginada**, com filtros por igreja, nome (busca parcial), cargo e situação.
- Edição de nome, endereço e grupo.
- Ativação e desativação.
- **Promoção de cargo** com **histórico** gravado. Os cargos, em ordem de hierarquia, são Membro, Cooperador, Diácono, Presbítero, Evangelista, Missionário e Pastor. As regras:
  - subir pode pular degraus (de Membro direto para Diácono, por exemplo);
  - descer de cargo (**rebaixamento**) é permitido, mas exige o motivo na observação;
  - a data não pode estar no futuro nem ser anterior ao nascimento do membro ou à última promoção, para o histórico ficar sempre em ordem;
  - membro desativado não pode ser promovido.
- O histórico funciona como **trilha de auditoria**: cada registro guarda quem fez a promoção (id e uma cópia do nome), a observação opcional, se foi um rebaixamento e o momento em que foi registrado. Os registros anteriores a essa auditoria aparecem sem autor.

**Aniversariantes**
- Lista dos **aniversariantes do mês**: por padrão o mês atual, ou outro mês informado (`?mes=1` a `12`), com filtro opcional por igreja.
- Entram só os **membros ativos**, em ordem de dia e nome.
- Cada item traz o dia, a **idade que a pessoa completa no ano** e o nome da igreja. O endereço não aparece.
- Respeita o [escopo de acesso](#-funcionalidades): a matriz vê as filiais, e o líder de grupo vê só o próprio grupo.
- O mês atual vem de um relógio injetado (`TimeProvider`), que pode ser trocado nos testes.

**Batismo**
- Registro do **batismo** de um membro, com no máximo um batismo por membro: data, oficiante (o nome de quem batizou, que pode ser um pastor convidado) e local, que é opcional.
- A data não pode estar no futuro nem ser anterior ao nascimento. Não há idade mínima.
- Membro desativado não recebe registro de batismo (**422**).

**Apresentação de criança**
- Registro **avulso**: a criança não precisa ter cadastro de membro. O registro guarda o nome e o nascimento da criança, os nomes do pai e da mãe (pelo menos um dos dois), a data da apresentação, o oficiante e a **igreja** onde ela aconteceu.
- Na data da apresentação, a criança deve ter **menos de 12 anos**, seguindo o conceito de criança do ECA.
- A igreja precisa estar ativa, e a lista de apresentações pode ser filtrada por igreja.

**Correção dos registros**
- Um registro de batismo ou de apresentação pode ser corrigido **enquanto não houver certificado emitido**. Depois da emissão, a correção é recusada (**422**), para o papel impresso sempre bater com o registro. Não há exclusão.

**Certificados**
- Três certificados em PDF, gerados com o QuestPDF: **Promoção de Cargo** (a partir de um registro do histórico de cargos), **Batismo** e **Apresentação de Criança**.
- O layout é o mesmo para os três: A4 paisagem, com borda dupla, o nome da igreja, o título, o texto com os dados e as datas por extenso, a cidade e a data da emissão, linhas para as assinaturas do Pastor e do(a) Secretário(a) e o número no rodapé.
- Cada emissão é **registrada** com um **número sequencial único** (impresso como `Nº 000001`), quem emitiu (id e uma cópia do nome) e quando. O PDF não fica guardado: ele é gerado de novo a cada pedido.
- A **2ª via** pelo número reimprime o mesmo certificado, com o mesmo número e a data da emissão original, sem criar outro registro. Ela funciona para os três tipos.
- As regras:
  - cada promoção, batismo ou apresentação tem **um único certificado** (pedir de novo dá **409**, e o caminho é a 2ª via);
  - rebaixamento não gera certificado de promoção, e membro desativado não recebe emissão nova (**422**). A 2ª via de um certificado já emitido continua funcionando;
  - a emissão e a 2ª via respeitam o [escopo de acesso](#-funcionalidades): pelo membro, na promoção e no batismo; pela igreja da apresentação, na apresentação de criança.
- As respostas de batismo, de apresentação e do histórico de cargos trazem o `numeroDoCertificado` (`null` enquanto não houver certificado), e o CORS expõe o cabeçalho `Content-Disposition`, de onde a tela tira o nome do arquivo.
- O PDF é baixado com o nome `certificado-000001.pdf`.

**Foto e carteirinha**
- Cada membro tem **uma foto**, guardada no banco: só **JPEG ou PNG** e até **2 MB**. O formato é conferido pelos primeiros bytes do arquivo (e não pelo nome nem pelo tipo que o navegador informa), e a imagem é decodificada no envio, então um arquivo corrompido é recusado (**422**) antes de ser guardado.
- Enviar de novo **substitui** a foto anterior. Membro desativado não recebe foto nova, mas a que existe continua guardada.
- A **carteirinha** é um PDF no tamanho de cartão de crédito (85,6 × 54 mm), só com a frente: o nome da igreja, a foto, o nome, o cargo eclesiástico e a data de batismo. Ela é gerada na hora, sem número nem registro de emissão, e baixada com o nome `carteirinha-000012.pdf` (a matrícula).
- Só sai para membro **ativo**, **batizado** e **com foto**; nos outros casos, a API responde **422** com o que falta. A foto e a carteirinha respeitam o [escopo de acesso](#-funcionalidades).

**Financeiro**
- Quatro tipos de **lançamento**, cada um com a sua rota:
  - **Dízimo:** sempre de um membro, lançado na igreja do membro;
  - **Oferta:** pode ser **anônima** ou identificada. A identificada aceita membro de qualquer igreja, como o visitante de outra congregação;
  - **Outra entrada:** como a venda da cantina, com descrição obrigatória;
  - **Despesa:** com **categoria** fixa (Água, Energia, Aluguel, Manutenção, Salários, Missões, Material ou Outras) e descrição obrigatória.
- Todo lançamento tem igreja, data, valor e forma de pagamento (Dinheiro, Pix, Cartão ou Transferência). O dízimo e a oferta aceitam uma observação.
- As regras:
  - o valor é maior que zero, com **no máximo 2 casas decimais**, e é guardado em `decimal(18,2)`, nunca em ponto flutuante;
  - a data não pode estar no futuro;
  - a igreja precisa estar ativa, e o membro também (**422**).
- O lançamento **não é editado nem apagado**. Um lançamento errado é **estornado**, com motivo obrigatório: ele continua no histórico, marcado como estornado, e deixa de contar no saldo. Só o **Pastor** estorna, e um lançamento só pode ser estornado uma vez.
- Cada lançamento guarda quem o registrou e, se for o caso, quem o estornou (id e uma cópia do nome) e quando.
- A consulta é **paginada**, com filtros por igreja, período, tipo, membro e estornados, e mostra os mais recentes primeiro. Ela respeita o [escopo de acesso](#-funcionalidades): o Tesoureiro de uma filial vê só a própria filial.
- O banco também protege as regras principais com **CHECK constraints**, como valor positivo, dízimo sempre com membro e categoria só na despesa.

**Relatórios financeiros**
- **Relatório mensal** de uma igreja, como um extrato: **saldo anterior** (tudo antes do mês) + entradas − saídas = **saldo final**. As entradas vêm separadas por tipo e as saídas por categoria, sempre com a lista completa, mesmo com valor zero. Os lançamentos estornados não contam.
- **Consolidado** da matriz com todas as filiais, inclusive as inativas: os totais somados e o resumo de cada igreja, com a matriz primeiro.
- A soma é feita **no banco** (`GROUP BY` + `SUM`), e só as linhas de total voltam para a aplicação.
- O mês atual é permitido, mostrando o movimento até agora; um mês no futuro é recusado (**400**). O consolidado só aceita uma matriz (**422**).

**Fechamento mensal**
- O Pastor ou o Tesoureiro **fecham o mês** de uma igreja. O fechamento guarda uma **foto dos totais** (saldo anterior, entradas, saídas e saldo final), quem fechou e quando.
- As regras:
  - só um mês que **já terminou**;
  - **em ordem**: o primeiro a fechar é o mês do lançamento mais antigo, e depois cada mês seguinte;
  - um mês fechado **não aceita lançamento nem estorno** (**422**). Como os meses fecham em ordem, tudo até o último mês fechado fica travado, e o saldo de um mês fechado nunca muda.
- Só o **Pastor reabre**, com motivo obrigatório, e só o **último** mês fechado. O fechamento reaberto continua no **histórico**, com quem reabriu, quando e por quê. Fechar de novo gera uma foto nova.

**Recibo de dízimo**
- Cada dízimo tem um **recibo em PDF** (A5 paisagem, meia folha), gerado na hora a partir do lançamento: o nome e o CNPJ da igreja, o membro e a matrícula, o valor em número e **por extenso** ("mil duzentos e cinquenta reais e cinquenta centavos"), a forma de pagamento, a observação, a cidade e a data por extenso, a linha de assinatura da Tesouraria e, no rodapé, quem registrou e o código do lançamento.
- O recibo não tem número nem registro de emissão: pode ser baixado quantas vezes for preciso, e sai sempre igual, porque o lançamento não muda.
- Só o dízimo tem recibo, e um dízimo estornado não tem (**422**). O PDF é baixado com o nome `recibo-dizimo-AAAA-MM-DD-<código>.pdf`.

**Autenticação**
- Login com e-mail e senha (ASP.NET Identity), devolvendo um **token JWT** que vale 8 horas.
- **Todas as rotas exigem login**, exceto a própria rota de login.
- A conta é **bloqueada por 15 minutos** após 5 senhas erradas.
- O login aceita no máximo **5 tentativas por minuto vindas do mesmo endereço**; a sexta recebe **429**, com o cabeçalho `Retry-After` e a mensagem em português. Isso segura quem tenta uma senha em muitas contas, o que o bloqueio de conta não pega.
- Em desenvolvimento, um usuário **Pastor** é criado automaticamente.

**Perfis, permissões e usuários**
- Cada usuário tem **um ou mais perfis**, gravados como papéis do Identity. O token diz só **quem** é a pessoa; os perfis são **lidos do banco a cada requisição**.
- Autorização **por permissão**: cada rota exige uma permissão (`Membros.Ver`, `Membros.Promover`…), e uma única matriz, na Application (`Permissoes.cs`), diz quais perfis têm cada uma. As policies são montadas a partir dela, e o `/me` devolve a lista de permissões de cada usuário.
- O **Pastor** cadastra usuários, lista, consulta e troca os perfis deles.
- O sistema nunca fica sem Pastor: tirar o perfil do último Pastor é recusado.
- Erros do Identity em português: e-mail repetido (409) e senha fraca (400).
- A troca de perfis vale **na próxima requisição**, sem novo login. Um membro desativado perde todas as permissões na hora, mesmo com um token ainda válido.
- Cada usuário é **ligado ao seu cadastro de membro**. Um membro só pode ter um usuário, e precisa estar ativo para ser vinculado. O Pastor pode trocar o vínculo depois.
- Qualquer usuário logado consulta o **próprio cadastro** em `GET /api/membros/meu-cadastro`.

**Escopo de acesso**
- A permissão diz **se** o perfil pode usar a rota; o escopo diz **quais dados** ele alcança:

| Quem | Alcança |
|---|---|
| Pastor sem membro vinculado (administração geral) | Tudo |
| Pastor, Secretário e Tesoureiro de uma **matriz** | A matriz e as filiais dela |
| Pastor, Secretário e Tesoureiro de uma **filial** | Só a própria filial |
| Líder (genérico) | Os membros da própria igreja |
| Líder dos Varões, das Irmãs, dos Jovens ou das Crianças | Só os membros do próprio grupo, na própria igreja |
| Demais perfis | Só o próprio cadastro |

- O que está fora do alcance responde **404**, igual ao que não existe. Assim, ninguém descobre dados de outras igrejas.
- Só a administração geral cadastra uma **nova matriz** (os demais recebem **403**).
- As listagens são filtradas **no banco**, então a paginação e o total continuam corretos.
- O membro desativado **perde o acesso**: o login é recusado com a mesma mensagem de senha errada.
- O escopo é calculado a partir dos dados do banco a cada requisição, e não do token.

### 🔜 Planejadas
- **Publicação** do sistema, com os segredos fora do código.
- **Saúde e observabilidade**: o `/health` e os logs para acompanhar o sistema no ar.
- **Testes ponta a ponta** (E2E) e a medição de **cobertura e mutação**.
- **Carteirinhas em lote**: uma folha A4 com até 10 carteirinhas para recortar.

O detalhe de cada item está no [PROXIMOS-PASSOS.md](PROXIMOS-PASSOS.md).

### 🔐 Matriz de permissões (aprovada)

| Perfil | Igrejas | Membros | Certificados | Aniversariantes | Financeiro |
|---|---|---|---|---|---|
| Pastor (administrador) | Total | Total | Total | ✔ | Total |
| Secretário | Ver | Criar e editar | Emitir | ✔ | — |
| Tesoureiro | Ver | Ver | — | ✔ | Lançar, consultar e relatórios |
| Líderes (Varões, Irmãs, Jovens, Crianças) | — | Ver o próprio grupo | — | ✔ do grupo | — |
| Funcionário / Cozinheira | — | Ver o próprio perfil | — | — | — |

> Esta é a matriz completa, o objetivo do projeto. **Já em vigor:** as permissões de igrejas, membros e usuários (veja a coluna *Permissão* em [Endpoints da API](#-endpoints-da-api)) e o [escopo de acesso](#-funcionalidades): os Líderes veem os membros e os aniversariantes do próprio grupo, e o Funcionário e a Cozinheira veem o próprio cadastro. Os aniversariantes já estão em vigor para todos os perfis da coluna. A emissão de certificados também já vale para o Pastor e o Secretário (permissão `Certificados.Emitir`), assim como o registro de batismos e apresentações (permissão `Registros.Gerenciar`). No financeiro, o Pastor e o Tesoureiro já lançam, consultam e veem os relatórios (permissão `Financeiro.Lancar`) e fecham o mês (permissão `Financeiro.FecharMes`); só o Pastor estorna (permissão `Financeiro.Estornar`) e reabre um mês fechado (permissão `Financeiro.ReabrirMes`).

---

## 🧰 Tecnologias

### Backend (em uso)
| Tecnologia | Uso |
|---|---|
| **C# 14 + .NET 10** (LTS) | ASP.NET Core Web API com Controllers |
| **Entity Framework Core 10** | ORM, migrations e seed |
| **SQL Server** | Banco de dados (LocalDB em desenvolvimento) |
| **ASP.NET Core Identity** | Usuários, hash de senha e bloqueio de conta |
| **JWT Bearer** | Autenticação stateless, com token assinado em HMAC-SHA256 |
| **FluentValidation** | Validação das requisições, com mensagens em português |
| **QuestPDF** | Geração dos certificados em PDF (licença Community) |
| **OpenAPI + Swagger UI** | Documentação interativa da API (só em desenvolvimento) |
| **xUnit v3** | Testes de unidade do domínio e da Application, no Microsoft.Testing.Platform |
| **WebApplicationFactory** | Testes de integração da API inteira em memória (`Microsoft.AspNetCore.Mvc.Testing`), com um banco de verdade |
| **FakeTimeProvider** | Relógio falso nos testes (`Microsoft.Extensions.TimeProvider.Testing`) |

### Frontend
| Tecnologia | Situação |
|---|---|
| **React 19 + TypeScript 7 + Vite 8** | ✅ Na pasta `frontend/`, com TypeScript em modo `strict` e `noUncheckedIndexedAccess` |
| **Oxlint** | ✅ Lint configurado |
| **Tailwind CSS 4** | ✅ Com o plugin do Vite e as cores do Temple no `@theme` |
| **React Router 8** | ✅ *Data mode*, com layout, rotas aninhadas, rota com parâmetro, página 404, tela de erro, rotas que exigem login e rotas por permissão (página 403 "Sem permissão"), e cada página carregada sob demanda (o `lazy` das rotas), com uma barra de carregamento |
| **TanStack Query 5 + Axios** | ✅ Cliente Axios com interceptor do token, cache com `staleTime` e `retry` sob medida, Devtools só em desenvolvimento |
| **React Hook Form + Zod 4** | ✅ No login, na sessão guardada no navegador e no cadastro e na edição de Igrejas e de Membros |
| **Vitest 5 + Testing Library + MSW** | ✅ Testes das funções, dos esquemas Zod e dos componentes no jsdom, com a API simulada pelo MSW |

---

## 🧱 Arquitetura

O backend segue a **Clean Architecture**: as dependências apontam sempre **para dentro**, e o domínio não conhece banco, HTTP ou framework.

```
            ┌──────────────────────────────────────────┐
            │  Temple.Api                              │  Controllers, JWT, Swagger,
            │  (ASP.NET Core)                          │  tratamento global de erros
            └───────┬──────────────────────┬───────────┘
                    │                      │
                    ▼                      ▼
┌──────────────────────────┐    ┌──────────────────────────┐
│  Temple.Infrastructure   │───▶│  Temple.Application      │  Services, DTOs, validadores
│  EF Core, Identity, JWT, │    │  e contratos (interfaces)│
│  repositórios, migrations│    └────────────┬─────────────┘
└──────────────────────────┘                 │
                                             ▼
                                ┌──────────────────────────┐
                                │  Temple.Domain           │  Entidades, value objects,
                                │  (sem dependências)      │  enums e regras de negócio
                                └──────────────────────────┘
```

| Camada | Responsabilidade |
|---|---|
| **Domain** | Entidades (`Igreja`, `Membro`, `HistoricoCargo`, `Batismo`, `ApresentacaoCrianca`, `CertificadoEmitido`, `Lancamento`, `FechamentoMensal`), o value object `Endereco`, os enums e as **regras de negócio**. Nada é alterado "por fora": tudo passa por métodos que validam. |
| **Application** | Casos de uso (services), DTOs (`record`), validadores e as **interfaces** que a Infrastructure implementa: repositórios, Unit of Work, identidade, usuários, token e gerador de PDF. |
| **Infrastructure** | Implementações técnicas: `TempleDbContext`, mapeamentos do EF, repositórios, ASP.NET Identity (usuários, perfis e mensagens em português), geração do JWT, geração do PDF (QuestPDF) e seeds. |
| **Api** | Entrada HTTP: controllers, autenticação, políticas de autorização por permissão, `ProblemDetails` e Swagger. |

**Tradução de erros para HTTP** (handler global com `ProblemDetails`):

| Exceção | HTTP |
|---|---|
| Validação (`ValidationException`) | **400**, com os erros agrupados por campo |
| Login inválido (`NaoAutorizadoException`) | **401** |
| Ação que exige acesso total, como cadastrar uma matriz (`AcessoNegadoException`) | **403** |
| Recurso inexistente ou fora do escopo (`NaoEncontradoException`) | **404** |
| Duplicidade, como um CNPJ repetido ou um certificado já emitido (`ConflitoException`) | **409** |
| Regra de negócio (`DomainException`) | **422** |

Sem token, ou com um token inválido ou vencido, a resposta é **401**. Com um token válido, mas sem a permissão da rota, é **403**.

---

## 📁 Estrutura de pastas

```
Temple/
├── .github/workflows/ci.yml         # integração contínua: build e testes a cada push
├── backend/
│   ├── Temple.slnx                  # solution (formato .slnx)
│   ├── global.json                  # fixa o SDK do .NET 10
│   ├── Directory.Build.props        # avisos tratados como erro, análise de código
│   ├── Temple.Domain/               # Entities, ValueObjects, Enums, Exceptions
│   ├── Temple.Application/          # Igrejas, Membros, Aniversariantes, Batismos,
│   │                                #   Apresentacoes, Certificados, Lancamentos,
│   │                                #   RelatoriosFinanceiros, Fechamentos, Comprovantes,
│   │                                #   Fotos, Carteirinhas,
│   │                                #   Usuarios, Autenticacao, Comum
│   ├── Temple.Infrastructure/       # Persistence (DbContext, Configurations,
│   │                                #   Migrations, Repositorios, Seed), Identidade,
│   │                                #   Certificados, Comprovantes e Carteirinhas (PDF)
│   ├── Temple.Api/                  # Controllers, Autorizacao, Configuracao, Tratamento,
│   │                                #   Program.cs, Temple.Api.http
│   ├── Temple.Tests/                # xUnit v3: Dominio, Aplicacao, Dubles (dublês
│   │                                #   escritos à mão) e Exemplos (dados de teste)
│   └── Temple.Tests.Integracao/     # a API inteira em memória e um banco de verdade
├── frontend/
│   ├── src/                         # main.tsx (ponto de entrada), rotas.tsx, index.css (Tailwind)
│   │   ├── paginas/                 # uma página por rota (Inicio, Membros, 404, erro...)
│   │   ├── components/              # layout e componentes da tela, um por arquivo
│   │   ├── autenticacao/            # sessão, contexto de autenticação e rota protegida
│   │   ├── hooks/                   # Hooks de uso geral (o debounce da busca)
│   │   ├── testes/                  # preparação do Vitest, API falsa (MSW) e auxiliares
│   │   └── api/                     # cliente Axios, cache do TanStack Query, consultas e erros
│   │       └── tipos/               # tipos TypeScript espelhando os DTOs do C#
│   ├── .env                         # endereço da API (vai para o Git; nada de segredo)
│   ├── public/                      # arquivos servidos como estão (favicon)
│   ├── index.html                   # a única página da SPA
│   ├── vite.config.ts               # plugins do React e do Tailwind
│   ├── tsconfig*.json               # TypeScript strict (app e node)
│   └── package.json
├── PLANO-DE-ESTUDO.md               # roteiro das aulas e diário do projeto
├── PARA-A-ENTREVISTA.md             # perguntas de entrevista sobre cada aula
├── PROXIMOS-PASSOS.md               # o que ficou de fora do curso, em ordem de prioridade
└── README.md
```

---

## 🌐 Endpoints da API

Todas as rotas, **exceto o login**, exigem o cabeçalho `Authorization: Bearer <token>`. A coluna **Permissão** mostra quais perfis podem usar cada rota. Os dados que cada um vê e altera ainda passam pelo [escopo de acesso](#-funcionalidades).

### Autenticação
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/autenticacao/login` | Login com e-mail e senha; devolve `{ token, expiraEm }`. Até 5 tentativas por minuto por endereço (depois, 429) | Pública |
| `GET` | `/api/autenticacao/me` | Dados, perfis e permissões do usuário logado | Qualquer usuário logado |

### Igrejas
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/igrejas` | Cadastra uma matriz | Pastor com acesso total |
| `POST` | `/api/igrejas/{matrizId}/filiais` | Cadastra uma filial da matriz | Pastor |
| `GET` | `/api/igrejas?ativa=true` | Lista as igrejas (o filtro `ativa` é opcional) | Pastor, Secretário, Tesoureiro |
| `GET` | `/api/igrejas/{id}` | Busca uma igreja | Pastor, Secretário, Tesoureiro |
| `GET` | `/api/igrejas/{id}/filiais` | Lista as filiais de uma matriz | Pastor, Secretário, Tesoureiro |
| `PUT` | `/api/igrejas/{id}` | Edita nome, telefone e endereço | Pastor |
| `POST` | `/api/igrejas/{id}/ativar` · `/desativar` | Ativa ou desativa | Pastor |

### Membros
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/membros` | Cadastra um membro | Pastor, Secretário |
| `GET` | `/api/membros?igrejaId=&nome=&cargo=&ativo=&pagina=1&tamanhoPagina=20` | Lista paginada com filtros (máximo de 100 por página) | Pastor, Secretário, Tesoureiro, Líderes |
| `GET` | `/api/membros/meu-cadastro` | Cadastro de membro do usuário logado | Qualquer usuário logado |
| `GET` | `/api/membros/{id}` | Busca um membro | Pastor, Secretário, Tesoureiro, Líderes |
| `PUT` | `/api/membros/{id}` | Edita nome, endereço e grupo | Pastor, Secretário |
| `POST` | `/api/membros/{id}/ativar` · `/desativar` | Ativa ou desativa | Pastor, Secretário |
| `POST` | `/api/membros/{id}/promocoes` | Promove ou rebaixa de cargo (`novoCargo`, `dataPromocao` e `observacao`, obrigatória no rebaixamento) e grava o histórico com o autor | Pastor |
| `GET` | `/api/membros/{id}/historico-cargos` | Histórico de cargos, em ordem de data e de registro, com autor, observação e rebaixamento | Pastor, Secretário, Tesoureiro, Líderes |

### Aniversariantes
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `GET` | `/api/membros/aniversariantes?mes=&igrejaId=` | Membros ativos que fazem aniversário no mês (sem `mes`, o mês atual), por dia e nome | Pastor, Secretário, Tesoureiro, Líderes |

### Batismo
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/membros/{membroId}/batismo` | Registra o batismo do membro (`dataBatismo`, `oficiante` e `local`, que é opcional) | Pastor, Secretário |
| `GET` | `/api/membros/{membroId}/batismo` | Consulta o batismo do membro | Pastor, Secretário |
| `PUT` | `/api/membros/{membroId}/batismo` | Corrige o batismo, enquanto não houver certificado | Pastor, Secretário |

### Apresentações de criança
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/apresentacoes` | Registra uma apresentação (igreja, criança, nascimento, pai e/ou mãe, data e oficiante) | Pastor, Secretário |
| `GET` | `/api/apresentacoes?igrejaId=` | Lista as apresentações, da mais recente para a mais antiga (o filtro `igrejaId` é opcional) | Pastor, Secretário |
| `GET` | `/api/apresentacoes/{id}` | Busca uma apresentação | Pastor, Secretário |
| `PUT` | `/api/apresentacoes/{id}` | Corrige a apresentação, enquanto não houver certificado | Pastor, Secretário |

### Certificados
Todas as rotas de emissão registram a emissão e devolvem o PDF (`application/pdf`).

| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/membros/{membroId}/historico-cargos/{historicoCargoId}/certificado` | Emite o certificado de uma promoção do histórico | Pastor, Secretário |
| `POST` | `/api/membros/{membroId}/batismo/certificado` | Emite o certificado de batismo do membro | Pastor, Secretário |
| `POST` | `/api/apresentacoes/{apresentacaoId}/certificado` | Emite o certificado de apresentação de criança | Pastor, Secretário |
| `GET` | `/api/certificados/{numero}` | 2ª via de qualquer certificado: o mesmo PDF, com o mesmo número e a mesma data de emissão | Pastor, Secretário |

### Foto e carteirinha
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `PUT` | `/api/membros/{membroId}/foto` | Envia ou troca a foto do membro (`multipart/form-data`, campo `foto`; JPEG ou PNG, até 2 MB) | Pastor, Secretário |
| `GET` | `/api/membros/{membroId}/foto` | A foto do membro (`image/jpeg` ou `image/png`), ou 404 se não houver | Quem vê membros |
| `GET` | `/api/membros/{membroId}/carteirinha` | A carteirinha em PDF (`application/pdf`), gerada na hora | Pastor, Secretário |

### Financeiro
As rotas de criação respondem **201** com o lançamento e o cabeçalho `Location`. Cada lançamento traz o `nomeDoMembro` (no dízimo e na oferta identificada), buscado numa consulta só para a página inteira.

| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/lancamentos/dizimos` | Lança um dízimo (`igrejaId`, `membroId`, `data`, `valor`, `formaPagamento` e `observacao`, que é opcional) | Pastor, Tesoureiro |
| `POST` | `/api/lancamentos/ofertas` | Lança uma oferta; sem `membroId`, ela é anônima | Pastor, Tesoureiro |
| `POST` | `/api/lancamentos/outras-entradas` | Lança outra entrada, com `descricao` obrigatória | Pastor, Tesoureiro |
| `POST` | `/api/lancamentos/despesas` | Lança uma despesa, com `categoria` e `descricao` obrigatórias | Pastor, Tesoureiro |
| `GET` | `/api/lancamentos?igrejaId=&de=&ate=&tipo=&membroId=&incluirEstornados=true&pagina=1&tamanhoPagina=20` | Lista paginada com filtros, dos mais recentes para os mais antigos (máximo de 100 por página) | Pastor, Tesoureiro |
| `GET` | `/api/lancamentos/{id}` | Busca um lançamento | Pastor, Tesoureiro |
| `POST` | `/api/lancamentos/{id}/estornar` | Estorna o lançamento (`motivo` obrigatório) e devolve o lançamento atualizado | Pastor |
| `GET` | `/api/lancamentos/{id}/recibo` | Recibo do dízimo em PDF (`application/pdf`), gerado na hora | Pastor, Tesoureiro |

### Relatórios financeiros
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `GET` | `/api/relatorios-financeiros/mensal?igrejaId=&ano=&mes=` | Relatório do mês da igreja: saldo anterior, entradas por tipo, saídas por categoria e saldo final | Pastor, Tesoureiro |
| `GET` | `/api/relatorios-financeiros/consolidado?igrejaId=&ano=&mes=` | Consolidado da matriz (`igrejaId`) com as filiais: totais somados e o resumo de cada igreja | Pastor, Tesoureiro |

### Fechamento mensal
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/fechamentos/fechar` | Fecha o mês (`igrejaId`, `ano`, `mes`) e devolve o fechamento com a foto dos totais | Pastor, Tesoureiro |
| `POST` | `/api/fechamentos/reabrir` | Reabre o último mês fechado (`igrejaId`, `ano`, `mes`, `motivo`) | Pastor |
| `GET` | `/api/fechamentos?igrejaId=` | Histórico de fechamentos da igreja, inclusive os reabertos, do mais recente para o mais antigo | Pastor, Tesoureiro |

### Usuários
| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| `POST` | `/api/usuarios` | Cadastra um usuário com nome, e-mail, senha inicial, membro e perfis | Pastor |
| `GET` | `/api/usuarios` | Lista os usuários, seus perfis e o membro vinculado | Pastor |
| `GET` | `/api/usuarios/{id}` | Busca um usuário | Pastor |
| `PUT` | `/api/usuarios/{id}/perfis` | Troca os perfis (vale a partir do próximo login do usuário) | Pastor |
| `PUT` | `/api/usuarios/{id}/membro` | Vincula o usuário a outro membro | Pastor |

> 💡 Com a API rodando em desenvolvimento, a documentação interativa fica em **`/swagger`**. O arquivo [`backend/Temple.Api/Temple.Api.http`](backend/Temple.Api/Temple.Api.http) tem exemplos prontos de todas as rotas, para a extensão **REST Client** do VS Code.

---

## 🚀 Como executar

### Pré-requisitos
- [.NET 10 SDK](https://dotnet.microsoft.com/download) (a versão fica fixada no `backend/global.json`)
- SQL Server. Em desenvolvimento usamos o **LocalDB** (`(localdb)\MSSQLLocalDB`), que vem com o Visual Studio ou com o SQL Server Express. O LocalDB só existe no Windows: no Mac e no Linux, veja [Mac e Linux](#mac-e-linux).
- Ferramenta do EF Core: `dotnet tool install --global dotnet-ef`
- [Node.js](https://nodejs.org/) LTS, só para o frontend

### Mac e Linux
No Mac e no Linux, o banco é um **SQL Server no Docker**, e a API é apontada para ele pelo *user-secrets*. Isso também serve no Windows sem o LocalDB. Faça os 3 passos abaixo junto com o passo 1, antes de criar o banco no passo 2.

**1. Suba o SQL Server** (a mesma imagem que a integração contínua usa):
```bash
docker run -d --name temple-sql -p 1433:1433 \
  -e ACCEPT_EULA=Y \
  -e MSSQL_SA_PASSWORD='<defina-uma-senha-forte>' \
  mcr.microsoft.com/mssql/server:2025-latest
```

> ⚠️ **Troque `<defina-uma-senha-forte>` por uma senha sua**, sem ponto e vírgula (`;`), que separa os campos da string de conexão. O SQL Server exige 8 caracteres ou mais, com 3 destes 4 tipos: maiúscula, minúscula, número e símbolo. O marcador não passa nessa regra de propósito: com ele, o contêiner para logo depois de subir, e o `docker logs temple-sql` mostra o motivo.

> 🍎 **Mac com chip Apple (M1 em diante):** a imagem do SQL Server só existe para processadores x86-64. No Docker Desktop, ligue a opção de usar o **Rosetta** para emular x86-64 (em *Settings → General*).

**2. Aponte a API para ele**, na pasta `backend`, com a mesma senha:
```bash
dotnet user-secrets set "ConnectionStrings:TempleDb" 'Server=localhost,1433;Database=TempleDb;User Id=sa;Password=<a-mesma-senha>;TrustServerCertificate=True;MultipleActiveResultSets=true' --project Temple.Api
```
Em desenvolvimento, o *user-secrets* vale por cima do `appsettings.Development.json`: o arquivo do repositório não muda, e o `dotnet ef` do passo 2 também passa a usar esse banco.

**3. Para os testes de integração**, defina a variável com o mesmo servidor, mas **sem** o `Database`, porque cada execução cria o seu banco temporário e o apaga no fim:
```bash
export TEMPLE_TESTES_SQLSERVER='Server=localhost,1433;User Id=sa;Password=<a-mesma-senha>;TrustServerCertificate=True'
```
O `export` vale só para aquele terminal. Para não repetir, coloque a linha no `~/.zshrc` (Mac) ou no `~/.bashrc` (Linux).

Depois, siga os passos 1 a 5 normalmente. Para desligar o banco, use `docker stop temple-sql`, e para ligar de novo, `docker start temple-sql`. Os dados ficam no contêiner até ele ser apagado com `docker rm`.

### 1. Configure os segredos (fora do Git)
A chave do JWT e a senha do Pastor inicial **não ficam no repositório**: elas vão para o *user-secrets* do .NET. Na pasta `backend`:

```bash
# Chave do JWT: no mínimo 32 bytes aleatórios
dotnet user-secrets set "Jwt:Chave" "$(openssl rand -base64 48)" --project Temple.Api

# Senha do Pastor inicial: 8 caracteres ou mais, com maiúscula, minúscula, número e símbolo
dotnet user-secrets set "PastorInicial:Senha" '<defina-uma-senha-forte>' --project Temple.Api
```

> ⚠️ **Troque `<defina-uma-senha-forte>` por uma senha sua.** O marcador não funciona de propósito: ele não tem maiúscula nem número, e a API se recusa a subir até você definir uma senha forte. Use aspas **simples**, para que símbolos como `$` e `!` não sejam interpretados pelo terminal.

<details>
<summary>PowerShell (gerar a chave sem o openssl)</summary>

```powershell
$bytes = New-Object byte[] 48
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
dotnet user-secrets set "Jwt:Chave" ([Convert]::ToBase64String($bytes)) --project Temple.Api
dotnet user-secrets set "PastorInicial:Senha" '<defina-uma-senha-forte>' --project Temple.Api
```
</details>

### 2. Crie o banco
```bash
cd backend
dotnet ef database update --project Temple.Infrastructure --startup-project Temple.Api
```
Em desenvolvimento, esse comando também cria uma **igreja matriz de exemplo**.

### 3. Rode a API
```bash
dotnet run --project Temple.Api
```
- API: `http://localhost:5022`
- Swagger: `http://localhost:5022/swagger`
- Login inicial: `pastor@temple.local`, com a senha definida no passo 1. O usuário é criado ao subir a API.

No Swagger, faça o login em `POST /api/autenticacao/login`, copie o `token`, clique em **🔒 Authorize** e cole o token. Os demais usuários são cadastrados pelo Pastor, em `POST /api/usuarios`, e cada um precisa ser ligado a um membro ativo já cadastrado.

### 4. Frontend
Na pasta `frontend`:
```bash
npm install
npm run dev
```
A tela abre em **http://localhost:5174** (porta fixa no `vite.config.ts`). Os outros comandos são `npm run build` (checagem de tipos e build de produção em `dist/`) e `npm run lint` (oxlint).

O endereço da API fica no `frontend/.env`. Em desenvolvimento, a API libera só a origem `http://localhost:5174` (seção `Cors` do `appsettings.Development.json`). O Vite usa `strictPort`: se a 5174 estiver ocupada, ele para com erro em vez de subir em outra porta, que o navegador bloquearia por CORS. Para trocar a porta, mude nos dois arquivos.

Entre com o mesmo usuário da API (`pastor@temple.local` e a senha do passo 1). A sessão fica no `localStorage` do navegador e vale 8 horas; quando ela vence ou a API recusa o token, a tela volta para o login. O menu e os cartões do início mostram só os módulos que o perfil pode usar, pelas permissões que o `/me` devolve (calculadas no backend: o front não repete a matriz). Se as permissões mudarem no meio da sessão, o primeiro 403 faz o front buscar o `/me` de novo, e o menu se ajusta sozinho. Isso é só interface: quem barra é a API, com 403. Em **Igrejas**, quem tem a permissão `Igrejas.Gerenciar` (o Pastor) cadastra filiais (e matrizes, se tiver acesso a todas as igrejas), edita nome, telefone e endereço e ativa ou desativa cada igreja. Os formulários validam no navegador com as mesmas regras da API (esquemas Zod em `frontend/src/api/endereco.ts` e `frontend/src/api/igrejas.ts`, espelhos dos validadores do backend), e os erros que só a API conhece aparecem no campo certo: o CNPJ repetido embaixo do CNPJ, e cada chave do 400 no seu campo. Em **Membros**, a lista é paginada (20 por página) e filtrada por nome, igreja, cargo e situação; os filtros e a página ficam na URL, então o F5, o voltar do navegador e um link copiado mantêm a busca, e a busca por nome só sai quando a digitação para. A ficha do membro mostra os dados e o histórico de cargos, e quem tem `Membros.Gerenciar` (Pastor e Secretário) cadastra, edita e ativa ou desativa. No **Início**, quem tem `Aniversariantes.Ver` vê um quadro com os aniversariantes de hoje e dos próximos dias do mês; a página **Aniversariantes** mostra o mês inteiro agrupado por dia, com o dia de hoje em destaque, e troca de mês pelas setas (o mês fica na URL). Em **Registros** (Pastor e Secretário), ficam as apresentações de crianças, com cadastro e correção; o batismo é registrado e corrigido na ficha de cada membro. Os dois só podem ser corrigidos enquanto o certificado não for emitido. Na ficha (batismo e promoções) e em Registros (apresentações), quem tem `Certificados.Emitir` emite o certificado em PDF, que já é baixado, e depois baixa ou imprime a 2ª via; em Registros, também dá para buscar a 2ª via pelo número do certificado. Na ficha, a seção **Foto e carteirinha** mostra a foto do membro (também em miniatura, ao lado do nome); o Pastor e o Secretário escolhem uma foto JPEG ou PNG (de qualquer tamanho), que o navegador recorta em 3 × 4 pelo centro, reduz para 600 × 800 e converte em JPEG, já na posição certa mesmo quando a foto do celular vem "deitada"; eles conferem a prévia do recorte e enviam, e depois baixam ou imprimem a carteirinha em PDF. Na ficha, o Pastor muda o cargo do membro: o formulário avisa na hora quando a escolha é um rebaixamento e passa a exigir o motivo, e a ficha volta mostrando o cargo novo e a mudança em destaque no histórico. No **Financeiro** (Pastor e Tesoureiro), a lista de lançamentos filtra por igreja, tipo, período e estornados; o cadastro tem um formulário só para os quatro tipos, com o valor digitado no formato brasileiro ("1.234,56") e a busca do membro por nome; a ficha do lançamento traz o recibo do dízimo e o estorno com motivo, que só o Pastor faz. Em **Relatório**, o mês de uma igreja aparece em cartões (saldo anterior, entradas, saídas e saldo final) e em tabelas com barras por tipo de entrada e por categoria de despesa; a igreja e o mês ficam na URL, a matriz também vê o consolidado com as filiais, e o botão Imprimir deixa na folha só o relatório, sem o menu e os filtros. Em **Fechamentos**, o Pastor ou o Tesoureiro fecham o mês em dois passos, conferindo antes os totais que vão ficar gravados; os meses fecham em ordem e só depois que terminam, o histórico mostra quem fechou e quem reabriu, e só o Pastor reabre o último mês fechado, com motivo. Depois de mudar o `.env`, pare e suba o `npm run dev` de novo.

### 5. Testes
**Backend**, na pasta `backend`:
```bash
dotnet test
```
São dois projetos, e o `dotnet test` roda os dois:
- **`Temple.Tests`** (unidade): sem banco nem API; os repositórios, o Identity e o relógio são trocados por dublês em memória. Roda em uns 2 segundos.
- **`Temple.Tests.Integracao`** (integração): a API inteira em memória (`WebApplicationFactory`), com requisições HTTP de verdade e um **banco temporário no LocalDB**, criado com as migrations no começo e apagado no fim. Confere a segurança de ponta a ponta: o token, as policies, o escopo, a troca de perfil valendo na hora e o limite do login. Precisa do LocalDB (o mesmo do passo 2); para usar outro SQL Server, defina a variável `TEMPLE_TESTES_SQLSERVER` com a string de conexão.

Os dois usam o **xUnit v3**, que roda no Microsoft.Testing.Platform; o `backend/global.json` já avisa o `dotnet test` disso.

**Frontend**, na pasta `frontend`:
```bash
npm test             # roda tudo uma vez
npm run test:watch   # fica vigiando e roda de novo a cada mudança
```
Os testes ficam ao lado dos arquivos testados (`formatos.ts` e `formatos.test.ts`) e rodam no **jsdom**, um navegador simulado. A API é simulada pelo **MSW**, que responde no lugar dela sem mudar nada no código da aplicação; uma chamada que nenhum teste preparou derruba o teste.

> ⚠️ **Windows com Git Bash:** entre na pasta com a letra do drive em maiúscula (`cd /E/...`). Com `/e/`, o Vitest se carrega duas vezes e falha com *"Vitest failed to find the runner"*. O PowerShell não tem esse problema.

---

## 🧭 Boas práticas adotadas

**C# / .NET**
- **Tipagem forte, sem atalhos**: nada de `dynamic`, `object`, `!` (*null-forgiving*), `?.`, `??` ou casts de contorno. Os valores nulos são tratados com *pattern matching* (`is not string email`).
- **Avisos tratados como erros** (`TreatWarningsAsErrors`) e análise de estilo no build (`EnforceCodeStyleInBuild`).
- **Entidades encapsuladas**: `private set`, construtores que validam e métodos de negócio (`PromoverCargo`, `Desativar`…). Um construtor separado é usado só pelo EF Core.
- **DTOs com `record`**: as entidades nunca saem pela API.
- **Validação em duas camadas**: FluentValidation na entrada (400) e regras de domínio na entidade (422).
- **Repositórios + Unit of Work**: `AsNoTracking` nas listagens, `Include` só onde a regra precisa, e paginação feita no banco (`Skip`/`Take`, com ordem estável).
- **Erros padronizados** com `ProblemDetails` (RFC 9457) e um handler global.
- **Segurança**: senhas com hash (Identity), bloqueio após tentativas erradas, JWT com emissor, audiência, algoritmo e validade conferidos, rotas **fechadas por padrão** (*fallback policy*), **autorização por permissão** (*policies* que concentram a matriz perfil → permissão num lugar só), **escopo de acesso** aplicado na consulta ao banco (fora do alcance é 404, para não revelar dados de outras igrejas) e segredos no *user-secrets*.
- **Migrations revisadas à mão** antes de aplicar. Por exemplo, a coluna `Ativo` entrou com valor padrão `true`, para não desativar os membros que já existiam, e as colunas de auditoria do histórico entraram anuláveis, para não inventar um autor para os registros antigos.
- **Dinheiro em `decimal`**, nunca em `double`, com a precisão `decimal(18,2)` declarada no mapeamento e a mesma constante de casas decimais no domínio e no banco.
- **Regras também no banco** com CHECK constraints, como a segunda barreira contra um `INSERT` manual ou um bug. Os números dos enums vêm do próprio enum, sem número solto no SQL.
- **Relógio injetado** (`TimeProvider`) no lugar de `DateTime.Now` e `DateTime.Today`: o domínio recebe a data e a hora de quem chama, e os testes simulam qualquer dia com um relógio falso.
- **Testes de unidade** (xUnit v3) das entidades, dos validadores e dos serviços, sem banco: dados de exemplo num lugar só, dublês escritos à mão (os métodos que nenhum teste usa lançam `NotSupportedException`) e um teste de mutação para conferir que os testes pegam uma regra quebrada.

**React / TypeScript** *(a partir do Módulo 6)*
- TypeScript em modo `strict`, com tipos que espelham os DTOs do C#.
- Componentes funcionais com props tipadas.
- Dados do servidor com TanStack Query.
- Formulários com React Hook Form, validados por esquemas Zod.
- Rotas protegidas por perfil.
- Testes com Vitest e Testing Library que procuram a tela como a pessoa (pelo papel e pelo nome acessível) e simulam a interação com o user-event; a API falsa (MSW) intercepta na rede, então o Axios, os interceptores e o tratamento de erros rodam como na produção.

**Integração contínua** (`.github/workflows/ci.yml`): a cada push e pull request no `main`, o GitHub compila o backend em Release (com os avisos como erro) e roda os testes do xUnit (os de integração com um SQL Server 2025 como serviço do próprio job) e, em paralelo, roda o lint, os testes do Vitest e o build do frontend, numa máquina Linux limpa. O workflow só tem permissão de leitura, e um push novo cancela a execução anterior.

**Commits** no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `chore:`…).

---

## 📅 Roteiro

| Módulo | Tema | Situação |
|---|---|:---:|
| 0 | Ambiente e Git | ✅ |
| 1 | Fundamentos do backend: solution, Domain, entidades e value objects | ✅ |
| 2 | Persistência: EF Core, relacionamentos, migrations e seed | ✅ |
| 3 | Application e API: DTOs, services, validação, controllers, CRUD de igrejas e membros | ✅ |
| 4 | Segurança: Identity + JWT, perfis e policies, vínculo usuário ↔ membro e escopo por igreja | ✅ |
| 5 | Regras de negócio: aniversariantes, promoções, batismos, apresentações e certificados em PDF | ✅ |
| 5B | Financeiro: dízimos, ofertas, despesas, relatórios, fechamento mensal e recibo de dízimo | ✅ |
| 6 | Fundamentos do frontend: React, TypeScript, Tailwind e React Router | ✅ |
| 7 | Integração front + API: Axios, TanStack Query, login, rotas protegidas e formulários | ✅ |
| 8 | Funcionalidades finais: aniversariantes, certificados, financeiro e carteirinhas | ✅ |
| 9 | Qualidade: testes (xUnit e Vitest), integração contínua e revisão | ✅ |
| 10 | Evolução: segurança, desempenho, testes de integração e carteirinhas | ✅ |

O passo a passo de cada aula, as decisões tomadas e o diário do projeto estão no [PLANO-DE-ESTUDO.md](PLANO-DE-ESTUDO.md). O que ficou para depois está no [PROXIMOS-PASSOS.md](PROXIMOS-PASSOS.md).
