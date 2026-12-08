# 🧭 Temple: Próximos passos

> O que ficou de fora do curso, em ordem de prioridade. Cada item diz o problema, a proposta e o tamanho aproximado do trabalho. O que já está pronto e as decisões tomadas estão no [PLANO-DE-ESTUDO.md](PLANO-DE-ESTUDO.md).

---

## 🔐 Segurança

### 1. Perfis conferidos a cada requisição
- **Problema:** os perfis vão dentro do token, que vale 8 horas. Se o Pastor tirar o perfil de Tesoureiro de alguém, essa pessoa continua com acesso ao financeiro até o token vencer. O escopo de acesso já é lido do banco a cada requisição, mas as permissões não.
- **Proposta:** um destes caminhos:
  - conferir o *security stamp* do Identity a cada requisição, que muda quando os perfis mudam e invalida o token;
  - ler os perfis do banco a cada requisição, com um cache curto;
  - usar um token de acesso curto (15 minutos) com *refresh token*.
- **Tamanho:** médio. Mexe na autenticação, no `/me` e no front, se houver *refresh token*.

### 2. Limite de tentativas no login
- **Problema:** o Identity já bloqueia **a conta** depois de várias senhas erradas, mas nada impede alguém de tentar muitas contas diferentes a partir do mesmo endereço.
- **Proposta:** o *rate limiting* nativo do ASP.NET Core (`AddRateLimiter` + `RequireRateLimiting`) no `POST /api/autenticacao/login`, por exemplo 5 tentativas por minuto por IP, respondendo **429** com `Retry-After`. O front mostraria a mensagem no `mensagemDoErro`.
- **Tamanho:** pequeno.

### 3. O relógio do token
- **Problema:** o `GeradorDeTokenJwt` ainda lê `DateTimeOffset.UtcNow` direto. Foi o único ponto que ficou fora da troca pelo `TimeProvider` na 9.1A.
- **Proposta:** injetar o `TimeProvider` e testar a validade do token com o `FakeTimeProvider`.
- **Tamanho:** pequeno.

---

## 🧪 Testes

### 4. Testes de integração da API
- **Problema:** os testes atuais trocam o banco por dublês em memória. As consultas do EF Core (filtros de escopo, paginação, `GROUP BY` do relatório), os *controllers*, a autorização (403 e 404) e o tratamento de erros (ProblemDetails) não têm teste automático.
- **Proposta:** um projeto `Temple.Tests.Integracao` com o `WebApplicationFactory<Program>`, que sobe a API em memória, e um SQL Server descartável (Testcontainers, num contêiner Docker) com as migrations aplicadas. Cada teste faz requisições HTTP de verdade, com tokens de perfis diferentes.
- **Tamanho:** médio. Precisa do Docker na máquina e na CI.

### 5. Testes ponta a ponta (E2E)
- **Problema:** nenhum teste abre um navegador de verdade com a API de verdade.
- **Proposta:** o Playwright com poucos roteiros críticos: login, cadastro de membro, lançamento de um dízimo com o recibo e o fechamento do mês.
- **Tamanho:** médio. Os roteiros E2E são lentos e frágeis; vale ter poucos e bons.

### 6. Cobertura e mutação
- **Proposta:** medir a cobertura (`Microsoft.Testing.Extensions.CodeCoverage` no .NET e `vitest --coverage` no front) para achar as áreas sem teste, sem perseguir um número. O Stryker (Stryker.NET e StrykerJS) automatiza o teste de mutação que fizemos à mão.
- **Tamanho:** pequeno para medir; o trabalho está nos testes que faltarem.

---

## ⚡ Desempenho e experiência

### 7. Dividir o JavaScript por rota
- **Problema:** o build gera um arquivo só, de 665 kB (197 kB com gzip), e mostra o aviso "chunk maior que 500 kB" desde o Módulo 7. Quem só faz login baixa também o código do financeiro e dos certificados.
- **Proposta:** carregar as páginas sob demanda com o `lazy` das rotas do React Router, que já cuida do carregamento antes de mostrar a página.
- **Tamanho:** pequeno.

### 8. Permissões numa fonte só
- **Problema:** a matriz de permissões existe duas vezes: no `PoliticasDeAutorizacao.cs` e no `permissoes.ts`. Se uma mudar sem a outra, o menu mostra o que a API recusa, ou esconde o que ela permite.
- **Proposta:** o `/me` devolver as permissões do usuário (e não só os perfis), calculadas no backend. O front passa a só consultar a lista.
- **Tamanho:** pequeno a médio.

---

## 🪪 Carteirinhas

### 9. A mensagem do envio acima do limite
- **Problema:** a rota da foto aceita até 2 MB + 64 KB. Acima disso, o ASP.NET Core recusa antes de chegar ao domínio, com um **400 em inglês** ("Failed to read the request form. Request body too large."). A tela confere os 2 MB antes de enviar, então só quem chama a API direto vê essa resposta.
- **Proposta:** responder **413** (*Payload Too Large*) com um ProblemDetails em português, tratando o erro de leitura do formulário no tratador global.
- **Tamanho:** pequeno.

### 10. Recorte e redução da foto no navegador
- **Problema:** a carteirinha mostra a foto inteira no quadro 3 × 4 (`FitArea`): uma foto deitada, de celular, fica pequena, com sobras brancas. E fotos de câmera passam fácil dos 2 MB.
- **Proposta:** recortar em 3 × 4 e reduzir no navegador, com um `<canvas>`, antes de enviar: a pessoa ajusta o enquadramento, e a foto sai com poucas centenas de KB.
- **Tamanho:** médio.

### 11. A orientação das fotos de celular
- **Problema:** muitas câmeras gravam a foto "deitada" e anotam a rotação nos metadados EXIF. Falta conferir se a carteirinha (QuestPDF) e a tela respeitam essa anotação; se não respeitarem, a foto sai virada.
- **Proposta:** testar com fotos de celulares diferentes; se for preciso, girar a foto conforme o EXIF no envio (no navegador, junto com o item 10, ou na API).
- **Tamanho:** pequeno para conferir; pequeno a médio para corrigir.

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
