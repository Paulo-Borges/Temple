# 🧭 Temple: Próximos passos

> O que ficou de fora do curso, em ordem de prioridade. Cada item diz o problema, a proposta e o tamanho aproximado do trabalho. O que já está pronto e as decisões tomadas estão no [PLANO-DE-ESTUDO.md](PLANO-DE-ESTUDO.md).

---

## 🔐 Segurança

✅ **Os itens 1 a 3 foram feitos na aula 10.1** (Módulo 10): os perfis passaram a ser lidos do banco a cada requisição, o token leva só a identidade, o login aceita 5 tentativas por minuto por endereço (429) e o gerador do token usa o `TimeProvider`. A numeração dos outros itens continua a mesma.

---

## 🧪 Testes

### 4. Testes de integração da API
- **Problema:** os testes atuais trocam o banco por dublês em memória. As consultas do EF Core (filtros de escopo, paginação, `GROUP BY` do relatório), os *controllers*, a autorização (403 e 404) e o tratamento de erros (ProblemDetails) não têm teste automático.
- **Proposta:** um projeto `Temple.Tests.Integracao` com o `WebApplicationFactory<Program>`, que sobe a API em memória, e um SQL Server descartável (Testcontainers, num contêiner Docker) com as migrations aplicadas. Cada teste faz requisições HTTP de verdade, com tokens de perfis diferentes.
- **Tamanho:** médio. Precisa do Docker na máquina e na CI. (Na máquina de desenvolvimento, o Docker não sobe enquanto o Intel VT-x estiver desligado na BIOS; a alternativa é usar o LocalDB nos testes e, na CI, um SQL Server como serviço do GitHub Actions.)

### 5. Testes ponta a ponta (E2E)
- **Problema:** nenhum teste abre um navegador de verdade com a API de verdade.
- **Proposta:** o Playwright com poucos roteiros críticos: login, cadastro de membro, lançamento de um dízimo com o recibo e o fechamento do mês.
- **Tamanho:** médio. Os roteiros E2E são lentos e frágeis; vale ter poucos e bons.

### 6. Cobertura e mutação
- **Proposta:** medir a cobertura (`Microsoft.Testing.Extensions.CodeCoverage` no .NET e `vitest --coverage` no front) para achar as áreas sem teste, sem perseguir um número. O Stryker (Stryker.NET e StrykerJS) automatiza o teste de mutação que fizemos à mão.
- **Tamanho:** pequeno para medir; o trabalho está nos testes que faltarem.

---

## ⚡ Desempenho e experiência

✅ **Os itens 7 e 8 foram feitos na aula 10.2** (Módulo 10): cada página virou um arquivo carregado sob demanda (o pacote principal caiu de 665 kB para 248 kB, sem o aviso do chunk), e a matriz de permissões ficou só no backend, com o `/me` devolvendo a lista de cada usuário.

---

## 🪪 Carteirinhas

### 9. A mensagem do envio acima do limite
- **Problema:** a rota da foto aceita até 2 MB + 64 KB. Acima disso, o ASP.NET Core recusa antes de chegar ao domínio, com um **400 em inglês** ("Failed to read the request form. Request body too large."). A tela confere os 2 MB antes de enviar, então só quem chama a API direto vê essa resposta.
- **Proposta:** responder **413** (*Payload Too Large*) com um ProblemDetails em português, tratando o erro de leitura do formulário no tratador global.
- **Tamanho:** pequeno.

✅ **Os itens 10 e 11 foram feitos na aula 10.4** (Módulo 10): o navegador recorta a foto em 3 × 4 pelo centro, reduz para 600 × 800 e envia um JPEG, redesenhado já em pé (o `createImageBitmap` aplica a rotação do EXIF, e o JPEG novo sai sem a anotação). O item 9 continua aberto: com o recorte, só quem chama a API direto chega ao 400 em inglês.

### 12. Carteirinhas em lote
- **Proposta:** uma folha A4 com até 10 carteirinhas para recortar, emitida para os membros escolhidos de uma igreja (por exemplo, todos os batizados com foto), em vez de uma por vez.
- **Tamanho:** médio.

---

## 🚀 Publicação e operação

### 13. Publicar o sistema
- **Proposta:**
  - um `Dockerfile` para a API e outro para o front (o `dist/` servido por um nginx);
  - um banco SQL Server gerenciado;
  - os segredos (chave do JWT, senha inicial, conexão) nas variáveis do provedor, e não em arquivo;
  - HTTPS e o CORS com o endereço de produção;
  - as migrations aplicadas num passo separado da publicação, e não ao subir a API.
- **Tamanho:** médio. Depende do provedor escolhido.

### 14. Saúde e observabilidade
- **Proposta:**
  - `/health` com os *health checks* do ASP.NET Core (inclusive o do banco), para o provedor saber se a API está de pé;
  - logs estruturados com o `ILogger` e o OpenTelemetry, com um identificador por requisição para seguir um erro do front até o backend.
- **Tamanho:** pequeno para o `/health`; médio para a observabilidade completa.

### 15. CI mais completa
- **Proposta:** depois dos itens 4 e 5, rodar os testes de integração e os E2E na CI; proteger o `main` para só aceitar mudanças com a CI verde; e o Dependabot para avisar das versões novas dos pacotes.
- **Tamanho:** pequeno.

---

## 📋 Decisões de domínio em aberto

Duas perguntas foram levantadas no começo do projeto (aulas 1.x) e o diário não registra uma decisão:

- **Membros de uma igreja desativada:** hoje a igreja inativa não recebe membros novos, apresentações nem lançamentos, mas os membros que já estavam lá continuam ativos. Eles devem ser transferidos, desativados juntos ou continuar como estão?
- **Grupo × idade:** o grupo (Varões, Irmãs, Jovens, Crianças) deve conferir a idade do membro (uma criança no grupo dos Varões, por exemplo)?

Antes de codificar, vale conversar com quem usa o sistema: são regras de negócio, e não técnicas.
