# 💼 Temple: Para a Entrevista

> As perguntas que mais aparecem em entrevistas de emprego sobre o que foi feito em cada aula, com uma resposta curta e direta. Este arquivo é atualizado a cada aula, junto com o [PLANO-DE-ESTUDO.md](PLANO-DE-ESTUDO.md).

**Como usar:** leia a pergunta, tente responder em voz alta e só depois confira a resposta. Na entrevista, a resposta curta vem primeiro; o detalhe, só se o entrevistador pedir.

---

## 📑 Índice

| Módulo | Tema | Aulas com perguntas |
|---|---|---|
| 6 | [Fundamentos do Frontend](#módulo-6-fundamentos-do-frontend) | 6.1, 6.2, 6.3, 6.4 |
| 7 | [Integração Front + API](#módulo-7-integração-front--api) | 7.1, 7.2, 7.3, 7.4A, 7.4B |
| 8 | [Funcionalidades Finais](#módulo-8-funcionalidades-finais) | 8.1, 8.2A, 8.2B, 8.3, 8.4A, 8.4B, 8.5A, 8.5B |
| 9 | [Qualidade](#módulo-9-qualidade) | 9.1A, 9.1B, 9.2 |
| 10 | [Evolução](#módulo-10-evolução) | 10.1, 10.2A, 10.2B, 10.3, 10.4 |
| — | [Git](#git) | — |

---

## Módulo 6: Fundamentos do Frontend

### Aula 6.1: Vite + React + TypeScript strict + Tailwind CSS

**O que é o Vite, e por que não o Create React App?**
> O Vite é uma ferramenta de build. Em desenvolvimento, ele serve os arquivos como ES Modules nativos do navegador, sem empacotar, então sobe na hora, e o HMR (*Hot Module Replacement*) atualiza só o módulo alterado, sem recarregar a página. Em produção, ele empacota e minifica tudo em `dist/`. O Create React App foi descontinuado; hoje a recomendação é o Vite ou um framework como o Next.js.

**SPA × SSR: qual a diferença?**
> A SPA (*Single Page Application*) entrega um HTML quase vazio, com uma `div` raiz, e o JavaScript monta e troca as telas no navegador. É ótima para sistemas internos com login, como o Temple. O SSR (*Server-Side Rendering*, como no Next.js) gera o HTML no servidor: é melhor para SEO e para a primeira carga de sites públicos.

**Para que serve o `StrictMode`? Por que meu componente renderiza duas vezes?**
> É uma ajuda só de desenvolvimento: ele renderiza cada componente duas vezes e roda os efeitos duas vezes, para revelar componentes impuros e efeitos sem limpeza. Em produção, não faz nada.

**Para que serve a `key` numa lista?**
> Para o React identificar cada item entre uma renderização e outra e atualizar só o que mudou. Ela tem de ser única e estável, como o `id` que vem da API. O índice da lista só serve se a lista nunca muda de ordem.

**Por que `className` e não `class` no JSX?**
> Porque o JSX vira JavaScript, e `class` é uma palavra reservada do JavaScript.

**Por que o nome de um componente começa com letra maiúscula?**
> É assim que o React diferencia um componente (`<App />`) de uma tag HTML (`<div>`).

**`type` ou `interface`?**
> Para descrever objetos, os dois funcionam. A `interface` pode ser estendida e reaberta (*declaration merging*). O `type` também descreve uniões (`'Pix' | 'Dinheiro'`), tuplas e tipos derivados. Muitos times usam `type` por padrão; o importante é ser consistente.

**O que o `strict` do TypeScript faz? E o `any`?**
> O `strict` liga as checagens importantes: proíbe `any` implícito, trata `null` e `undefined` (*strictNullChecks*) e outras. O `any` desliga a checagem e deve ser evitado; para um valor desconhecido, use `unknown` e faça o *narrowing* antes de usar.

**O que é o `!` (*non-null assertion*), e por que evitar?**
> É dizer ao compilador "confie em mim, isto não é nulo", o que desliga a checagem. Se o valor for nulo, o erro aparece só em produção. O melhor é tratar o caso com um `if` (*narrowing*): depois do `if (x === null) throw ...`, o TypeScript já sabe que `x` não é nulo.

**O que o `noUncheckedIndexedAccess` muda?**
> Ler `lista[0]` ou `dicionario[chave]` passa a ter o tipo `T | undefined`, porque a posição pode não existir. O compilador obriga a tratar o caso vazio antes de usar.

**`dependencies` × `devDependencies`?**
> As `dependencies` vão para o código que roda no navegador (React, React DOM). As `devDependencies` só servem para desenvolver e gerar o build (TypeScript, Vite, Tailwind, linter).

**`npm install` × `npm ci`? Para que serve o `package-lock.json`?**
> O `package-lock.json` grava a versão exata de cada pacote, inclusive os pacotes dos pacotes, para todo mundo instalar igual. O `npm install` pode atualizar o lock dentro das faixas do `^`. O `npm ci` instala **exatamente** o que está no lock, apaga a `node_modules` antes e falha se o lock não bater com o `package.json`: é o comando de CI e de deploy.

**O que significa o `^` em `"^4.3.5"`?**
> Aceita atualizações compatíveis (4.3.6, 4.4.0), mas nunca a próxima versão principal (5.0), que pode quebrar o código. É o versionamento semântico (*semver*): MAJOR.MINOR.PATCH.

**Por que Tailwind? Não fica uma bagunça de classes?**
> O Tailwind é *utility-first*: o estilo fica junto do componente, sem inventar nomes de classe e sem CSS morto, porque só as classes usadas entram no build. A responsividade (`sm:`, `lg:`) e os estados (`hover:`) ficam explícitos. A desvantagem é o HTML mais longo; quando uma combinação se repete, ela vira um **componente React**, e não uma classe CSS.

**O que é *mobile-first* no Tailwind?**
> A classe sem prefixo vale para todas as telas, e os prefixos `sm:`, `md:` e `lg:` valem dali para cima. Primeiro se pensa na tela do celular; depois, nos ajustes para telas maiores.

**Tailwind 3 × 4?**
> No 3, a configuração ficava num `tailwind.config.js`, e era preciso o PostCSS. No 4, ela fica no próprio CSS (`@import "tailwindcss"` e `@theme`), com um plugin para o Vite. As classes são praticamente as mesmas.

### Aula 6.2: Componentes, props tipadas, `useState` e `useEffect`

**O que é um componente React?**
> Uma função que recebe dados (as props) e devolve JSX, a descrição do que aparece na tela. O nome começa com maiúscula. Quebrar a tela em componentes dá responsabilidade única, reaproveitamento e código mais fácil de ler e testar.

**Props × estado?**
> As props vêm **de fora** (do componente pai) e são somente leitura: o componente nunca as altera. O estado é a memória **interna** do componente e muda com o `set` do `useState`. Mudar o estado faz o componente renderizar de novo.

**Como tipar props no TypeScript?**
> Com um `type` (ou `interface`) que descreve cada prop, com `?` nas opcionais, e desestruturando na assinatura: `function Cartao({ titulo }: CartaoProps)`. Se faltar uma prop obrigatória ou vier do tipo errado, o build quebra.

**O que é `children`?**
> A prop especial com tudo o que fica entre a abertura e o fechamento da tag do componente. O tipo é `ReactNode`. Serve para **composição**: o componente define onde o conteúdo aparece, sem saber qual é o conteúdo. É o jeito React de reaproveitar, no lugar de herança.

**Como o filho avisa o pai de alguma coisa?**
> O pai passa uma **função** como prop (por exemplo, `aoMudar={setBusca}`), e o filho a chama. Os dados descem por props, e os eventos sobem por funções (*one-way data flow*).

**O que acontece quando chamo o `setState`?**
> O React agenda uma nova renderização: chama a função do componente de novo com o valor novo, compara o JSX novo com o anterior (reconciliação) e atualiza na página só o que mudou. Nunca altere o estado direto, como `busca = "x"`: só o `set` avisa o React.

**O que é estado derivado? Quando NÃO usar `useState`?**
> É o valor que dá para calcular a partir de outro estado ou das props, como a lista filtrada a partir do texto da busca. Calcule no corpo do componente, em vez de guardar num segundo `useState`: dois estados para a mesma informação acabam ficando diferentes.

**O que é um componente controlado?**
> Um campo de formulário cujo valor vem do estado do React (`value={valor}`) e é atualizado pelo `onChange`. O React é a "fonte da verdade", e não o navegador. No não controlado, o valor fica no próprio campo, e se lê com uma `ref` quando precisa.

**O que é "subir o estado" (*lifting state up*)?**
> Quando dois componentes irmãos precisam do mesmo estado, ele fica no ancestral comum mais próximo e desce para os dois por props. Na busca do Temple, o texto fica no `App`, que entrega o valor ao campo e usa o mesmo valor para filtrar a lista.

**Para que serve o `useEffect`?**
> Para sincronizar o componente com algo **fora do React**: o título da aba, um timer, uma assinatura de eventos, uma chamada de API. Ele roda depois que a tela é desenhada.

**Como funciona o array de dependências do `useEffect`?**
> `[]` roda só na montagem. `[a, b]` roda na montagem e sempre que `a` ou `b` mudar. Sem o array, roda depois de toda renderização. Tudo o que o efeito lê do componente deve estar no array; se faltar, o efeito usa um valor velho (*stale closure*).

**O que é a função de limpeza (*cleanup*) do `useEffect`, e por que importa?**
> É a função devolvida pelo efeito. Ela roda antes do próximo efeito e quando o componente sai da tela. Serve para desligar o que o efeito criou: `clearInterval`, `removeEventListener`, cancelar uma requisição (`AbortController`). Sem ela, há vazamento de memória e atualizações em componentes que já sumiram.

**Quando NÃO usar `useEffect`?**
> Para calcular valores a partir do estado ou das props: calcule direto no corpo do componente. Um efeito que só faz `setAlgo(...)` a partir de outro estado causa uma renderização a mais e um estado duplicado.

**Quais são as regras dos Hooks?**
> Só chamar Hooks no topo do componente (nunca dentro de `if`, de laço ou de função interna) e só dentro de componentes ou de outros Hooks. O React identifica cada Hook pela **ordem** em que é chamado; se um `if` pular um deles, os estados se misturam. O linter (`rules-of-hooks`) confere isso.

**O que é a inicialização preguiçosa do `useState`?**
> Passar uma função, como em `useState(() => new Date())`, em vez do valor. A função só roda na primeira renderização; com o valor direto, a expressão seria calculada (e descartada) em toda renderização. Vale a pena quando o valor inicial é caro de calcular.

**Como fazer renderização condicional no JSX?**
> Com o ternário (`{cond ? <A /> : <B />}`) quando há um "senão", e com o `&&` (`{cond && <A />}`) quando é só "mostra ou não mostra". Cuidado: `{lista.length && <A />}` desenha um `0` na tela quando a lista está vazia; use uma condição booleana, como `lista.length > 0`.

**Export nomeado × export default?**
> No nomeado (`export function Cartao`), quem importa usa o mesmo nome (`import { Cartao }`): o editor renomeia em todo lugar e o autocomplete acha. No default, quem importa escolhe qualquer nome, o que facilita erros. Muitos times preferem o nomeado.

**Por que `import type`?**
> Para importar algo que é só tipo (como o `ReactNode`). A linha some inteira no build. Com o `verbatimModuleSyntax` ligado, o TypeScript exige o `import type` nesses casos.

### Aula 6.3: Tipos TypeScript espelhando os DTOs do C#

**Por que tipar as respostas da API?**
> O JSON chega como texto, e sem tipo o TypeScript não sabe o que há dentro. Com o tipo, o editor completa os campos, um erro de digitação como `membro.cargoAtaul` quebra o build, e, se o backend mudar um campo, basta atualizar o tipo para o compilador apontar todos os lugares afetados.

**O tipo TypeScript garante que a API mandou aquilo?**
> Não. Os tipos **somem no build** e não conferem nada em tempo de execução: são uma promessa sobre o formato. Para conferir de verdade, valida-se a resposta com uma biblioteca como o **Zod**, ou pelo menos se trata o erro. O tipo protege o **seu código**; a validação protege contra a **API**.

**Como `Guid`, `DateOnly`, `decimal` e `enum` do C# chegam no TypeScript?**
> `Guid` e as datas chegam como `string` (o JSON não tem tipo de data). `int` e `decimal` viram `number` (o JavaScript só tem um tipo numérico; para dinheiro, cuidado com arredondamento e formate com `Intl.NumberFormat`). O `enum` chega como texto com o `JsonStringEnumConverter`; sem ele, chega o número.

**`campo?: T` × `campo: T | null`?**
> O `?:` diz que o campo **pode não vir** no objeto (`undefined`). O `| null` diz que o campo **sempre vem**, mas o valor pode ser nulo. O `System.Text.Json` escreve `"complemento": null`, então o certo para um `string?` do C# é `string | null`. Os dois obrigam a tratar o caso vazio antes de usar.

**Por que não usar o `enum` do TypeScript?**
> Porque ele gera código JavaScript (um objeto), ao contrário do resto do TypeScript, que só é apagado. Com o `erasableSyntaxOnly` (padrão no modelo do Vite e exigido para rodar TS direto no Node), o `enum` é proibido. A alternativa é a união de literais (`"Pastor" | "Tesoureiro"`), que some no build.

**O que faz `as const`? E `(typeof LISTA)[number]`?**
> O `as const` congela o valor: a lista vira somente leitura, e cada item fica com o tipo do texto exato, e não `string`. O `typeof LISTA` pega o tipo da variável, e o `[number]` pede o tipo de qualquer posição, o que dá a união de todos os itens. Assim, os valores são escritos uma vez só e servem como **lista** (para um `<select>`) e como **tipo**.

**Para que serve o `Record<K, V>`?**
> É um objeto com chaves do tipo `K` e valores do tipo `V`, como um `Dictionary` do C#. Com `K` sendo uma união, como em `Record<Perfil, string>`, o compilador exige **todas** as chaves: um perfil novo sem rótulo quebra o build.

**`satisfies` × anotação de tipo (`const x: T = ...`)?**
> Os dois conferem se o valor obedece o tipo. A anotação **alarga** a variável para `T`. O `satisfies` confere e mantém o tipo exato do valor (por exemplo, `"Cooperador"` em vez da união inteira de cargos).

**O que é interseção (`&`)?**
> `A & B` é um tipo com tudo de `A` e tudo de `B`. Faz o papel da herança na hora de compor tipos: `HttpValidationProblemDetails = ProblemDetails & { errors: ... }`.

**O que é `ProblemDetails`?**
> O formato padrão de erro HTTP da RFC 9457, com `Content-Type: application/problem+json` e os campos `type`, `title`, `status` e `detail`. O ASP.NET o produz com o `AddProblemDetails`. Tipar esse formato deixa o frontend mostrar a mensagem certa de cada erro (400 com os campos, 404, 422...).

**Escrever os tipos à mão ou gerar?**
> Em projetos maiores, gera-se a partir do OpenAPI da API (com `openapi-typescript` ou `orval`), e o tipo nunca fica desatualizado. À mão é bom para aprender o mapeamento e para APIs pequenas, mas exige disciplina para acompanhar cada mudança no backend.

**O que são *branded types*?**
> Uma técnica para o compilador diferenciar tipos que são a mesma coisa por baixo, como `type Guid = string & { readonly __marca: "Guid" }`. Assim, uma `string` qualquer não passa onde se pede um `Guid`. Um apelido simples (`type Guid = string`) só documenta: qualquer `string` serve.

### Aula 6.4: React Router, layout e rotas

**Como funciona o roteamento numa SPA?**
> Existe um único `index.html`. O roteador lê a URL e decide qual componente desenhar. Nos cliques em links, ele troca a URL com a *History API* (`history.pushState`) sem recarregar a página, e escuta o evento `popstate` para os botões voltar e avançar. O JavaScript e o estado já carregados continuam na memória.

**`<Link>` × `<a href>`?**
> O `<a href>` faz o navegador pedir a página ao servidor e recarregar a SPA inteira, perdendo o estado. O `<Link to>` gera um `<a>` de verdade (abre em nova aba, é acessível e indexável), mas cancela o recarregamento e navega pelo roteador. O `<a href>` fica só para links **externos**.

**`Link` × `NavLink`?**
> O `NavLink` é um `Link` que sabe se aponta para a página atual: o `className` (ou o `style`) pode ser uma função que recebe `{ isActive }`, e ele põe sozinho o `aria-current="page"`. Serve para menus. A prop `end` faz o link só ficar ativo no caminho exato; sem ela, o `/` ficaria ativo em todas as páginas.

**O que são rotas aninhadas e o `<Outlet />`?**
> Uma rota com `children`: o caminho da mãe entra no das filhas, e as filhas aparecem no `<Outlet />` do componente da mãe. É assim que se faz um **layout**: o cabeçalho e o menu ficam na rota mãe, não são desenhados de novo na troca de página, e só o conteúdo do `Outlet` muda.

**O que é uma rota `index`?**
> A filha que aparece no próprio endereço da mãe (em `/`, por exemplo). Funciona como a página padrão daquela seção.

**Como ler um parâmetro da URL? Qual é o tipo dele?**
> Com `useParams()`, numa rota como `membros/:id`. O tipo é `string | undefined`, porque o TypeScript não sabe em qual rota o componente está. É preciso tratar a ausência (*narrowing*) e, como tudo o que vem da URL é digitável pelo usuário, validar o formato antes de usar. Para a *query string* (`?pagina=2`), usa-se `useSearchParams()`.

**Como navegar pelo código (depois de um login, por exemplo)?**
> Com o Hook `useNavigate()`: `navigate("/membros")`, `navigate(-1)` para voltar ou `navigate("/login", { replace: true })` para trocar a entrada atual do histórico, sem deixar voltar. Para redirecionar durante a renderização, existe o componente `<Navigate to="..." />`.

**Como fazer uma página 404?**
> Com a rota `path: "*"`, que casa com qualquer endereço que nenhuma outra rota reconheceu. Como filha do layout, a 404 aparece com o cabeçalho e o menu. O roteador escolhe a rota **mais específica** (há um ranking), então o `*` só ganha quando nada mais casa, seja qual for a ordem no array.

**Para que serve o `ErrorBoundary` da rota?**
> Para não deixar a tela em branco quando um componente lança um erro: o roteador desenha o `ErrorBoundary` no lugar da rota que quebrou. O `useRouteError()` devolve `unknown`, e o *narrowing* com `isRouteErrorResponse` (erros do roteador, com `status`) e `instanceof Error` descobre o que foi lançado. A 404 (`*`) é para "não existe"; o `ErrorBoundary` é para "quebrou".

**Por que dar F5 em `/membros` dá 404 em produção, e como resolver?**
> Porque o servidor procura um arquivo `/membros`, que não existe: só existe o `index.html`. O servidor tem de devolver o `index.html` para qualquer caminho que não seja um arquivo (o *SPA fallback*), e o roteador desenha a página certa. Em desenvolvimento, o Vite já faz isso. No Nginx, é o `try_files $uri /index.html`; no IIS, uma regra de *rewrite*; no ASP.NET, o `MapFallbackToFile("index.html")`.

**Data mode × Declarative mode × Framework mode (React Router 7/8)?**
> O *Declarative* (`<BrowserRouter>` + `<Routes>` em JSX) é o clássico das versões 5 e 6. O *Data* (`createBrowserRouter([...])` + `<RouterProvider>`) define as rotas como objetos fora do React e acrescenta `loader`, `action` e `ErrorBoundary` por rota. O *Framework* acrescenta um plugin do Vite, rotas por arquivo, tipos gerados e SSR, parecido com o Next.js. Os recursos se somam de um modo para o seguinte.

**Por que o roteador é criado fora dos componentes?**
> Porque dentro de um componente ele seria recriado a cada renderização, e o histórico e o estado da navegação se perderiam. A documentação manda criar uma vez, no nível do módulo, e entregar ao `<RouterProvider>`.

**Por que a busca volta vazia ao sair da página e voltar?**
> Porque o componente da página é **desmontado** na troca de rota, e o estado dele vai junto. Para o estado sobreviver, ele tem de ficar num componente que não sai da tela (o layout), na **URL** (`useSearchParams`, que também deixa compartilhar o link já filtrado) ou num *store* global (Context, Zustand, cache do TanStack Query).

**O que mudou do `react-router-dom` para o React Router 7 e 8?**
> Na v7, tudo foi unificado no pacote `react-router`, e o `react-router-dom` ficou só como um atalho. Na v8, ele foi removido: importa-se tudo de `react-router`, menos o `RouterProvider`, que vem de `react-router/dom`. A v8 também exige React 19.2.7 ou mais novo e Node 22.22 ou mais novo, e o pacote passou a ser só ESM.

---

## Módulo 7: Integração Front + API

### Aula 7.1: Cliente Axios tipado e TanStack Query

**O que é CORS?**
> O navegador aplica a **política de mesma origem**: uma página só lê a resposta de outra origem (protocolo + domínio + porta) se o servidor deixar. O CORS é o servidor dizendo quais origens, métodos e cabeçalhos aceita, com cabeçalhos como `Access-Control-Allow-Origin`. `localhost:5173` e `localhost:5022` já são origens diferentes, só pela porta.

**O CORS protege a API?**
> Não. Quem o aplica é o **navegador**: o Postman, o curl e outro servidor o ignoram. Ele protege o **usuário**, impedindo que um site malicioso aberto no navegador dele leia a API em nome dele. A API é protegida por autenticação e autorização (no Temple, o JWT e as *policies*). E a requisição até chega ao servidor: o navegador só esconde a resposta do JavaScript.

**O que é o *preflight*?**
> Um `OPTIONS` que o navegador manda **antes** de uma requisição que não é "simples" (com `Authorization`, com `Content-Type: application/json` ou com `PUT`/`DELETE`), perguntando se o método e os cabeçalhos são aceitos. O *preflight* não leva o token, por isso o `UseCors` vem **antes** do `UseAuthentication`: senão ele levaria 401. O `Access-Control-Max-Age` permite ao navegador guardar a resposta e não perguntar toda vez.

**Por que não usar `AllowAnyOrigin()`?**
> Pelo princípio do menor privilégio: libera-se só a origem do front, só os métodos e cabeçalhos que ele usa. Além disso, o `AllowAnyOrigin` não pode ser combinado com `AllowCredentials` (cookies). Em produção, o ideal é o front e a API no mesmo endereço, e aí nem há CORS. Outra saída em desenvolvimento é o *proxy* do Vite, que faz o navegador achar que é tudo a mesma origem.

**`fetch` × Axios?**
> O `fetch` é nativo, mas **não rejeita** a Promise num 404 ou 500 (é preciso conferir `resposta.ok`), exige o `await resposta.json()` e não tem interceptores nem `timeout` simples. O Axios rejeita nos erros HTTP, já entrega o JSON em `data`, tem `baseURL`, `timeout` e **interceptores**. O custo é uma dependência a mais.

**O que é um interceptor do Axios?**
> Uma função que roda antes de toda requisição (ou depois de toda resposta). O de requisição serve para pôr o token no `Authorization` num lugar só; o de resposta serve, por exemplo, para mandar ao login num 401 ou para renovar o token.

**Por que TanStack Query, e não `useEffect` + `fetch` + `useState`?**
> Porque o "na mão" obriga a escrever sozinho os estados de carregando e erro, o cancelamento (senão há *race condition* e `setState` em componente desmontado), o cache, a repetição em falha, a atualização ao voltar à aba e o compartilhamento do dado entre telas. O TanStack Query é um gerenciador de **estado do servidor** que faz tudo isso, e o componente fica só com a parte visual.

**Estado do servidor × estado do cliente?**
> O estado do servidor é uma **cópia** de algo que mora no backend: pode ficar velho, outra pessoa pode mudá-lo e ele precisa ser buscado. O estado do cliente é só da tela (um modal aberto, o texto de um campo). Misturar os dois num `useState` ou num Redux é a origem de muito bug; o TanStack Query cuida do primeiro, e o `useState` (ou um Context) do segundo.

**O que é a *query key*?**
> O identificador do dado no cache, como `["igrejas"]`. Duas telas com a mesma chave compartilham o mesmo dado e uma requisição só. Os parâmetros entram na chave (`["igrejas", { ativa: true }]`), e cada combinação tem o seu cache. Para atualizar depois de uma gravação, usa-se `invalidateQueries({ queryKey: ["igrejas"] })`.

**`staleTime` × `gcTime`?**
> O `staleTime` é quanto tempo o dado é considerado **fresco**: nesse tempo, a tela usa o cache e não chama a API (o padrão é 0). O `gcTime` é quanto tempo um dado que **nenhuma tela está usando** fica guardado antes de ser apagado (o padrão é 5 min). Dado velho (*stale*) ainda é mostrado na hora, enquanto a busca nova roda em segundo plano: é o *stale-while-revalidate*.

**`isPending` × `isFetching` × `isLoading`?**
> O `isPending` é "ainda não tenho dado nenhum". O `isFetching` é "há uma requisição em andamento", inclusive a atualização em segundo plano com o dado antigo na tela. O `isLoading` é a combinação dos dois: a primeira carga com requisição rodando.

**Quais estados toda tela que consome API precisa tratar?**
> Quatro: **carregando, erro, vazio e sucesso**. O erro precisa de uma mensagem útil e de um jeito de tentar de novo. Esquecer o vazio (uma lista sem itens que parece quebrada) e o erro (a tela fica carregando para sempre) é o bug mais comum.

**Por que configurar o `retry`?**
> O padrão repete 3 vezes, com espera crescente. Num 401 ou num 404, repetir não muda nada e só atrasa a mensagem em vários segundos. A regra do Temple: não repete erros 4xx (o problema é do pedido) e repete uma vez falha de rede e 5xx, que podem ser passageiros.

**Para que serve o `signal` que a `queryFn` recebe?**
> É um `AbortSignal`. Passado ao Axios (ou ao `fetch`), ele **cancela** a requisição HTTP quando ninguém mais precisa dela, como quando o usuário sai da tela antes da resposta. Evita trabalho à toa e respostas antigas chegando depois das novas.

**O que é um *type guard* e por que usar um no erro da API?**
> Uma função com retorno `valor is Tipo`: quando devolve `true`, o TypeScript passa a tratar o valor como aquele tipo. O corpo de um erro é `unknown` (pode ser um `ProblemDetails`, um HTML de um *proxy* ou nada), e o genérico do Axios (`api.get<T>`) não confere nada em tempo de execução. O *guard* confere campo por campo com `in` e `typeof`. Para validar respostas inteiras, usa-se um esquema (Zod).

**Posso guardar uma chave secreta numa variável `VITE_`?**
> Não. Tudo que começa com `VITE_` vira **texto dentro do JavaScript do build**, e qualquer um lê com F12. Segredo fica no backend. No front, só configuração pública (o endereço da API). O `.env` vai para o Git com os valores padrão; o `.env.local` fica fora (`*.local` no `.gitignore`) com os valores da máquina de cada um.

**Como tipar o `import.meta.env`?**
> Num `.d.ts`, com *declaration merging*: uma `interface ImportMetaEnv` que se junta à do Vite (por isso tem de ser `interface`, e não `type`). Com o `strictImportMetaEnv` no `ViteTypeOptions`, uma variável não declarada deixa de ser `any` e quebra o build. As opcionais ficam com `?:`, e o código confere a presença uma vez só, na inicialização.

**Por que o `QueryClient` fica num `Provider` no topo do app?**
> Porque o `QueryClientProvider` usa o Context do React: qualquer `useQuery`, em qualquer página, encontra o mesmo cache sem passar nada por props. O `QueryClient` é criado uma vez, fora dos componentes, como o roteador; criado dentro de um componente, o cache seria jogado fora a cada renderização.

### Aula 7.2: Login, token e `AuthContext`

**Onde guardar o JWT no front?**
> No **`localStorage`**: sobrevive ao F5 e a fechar o navegador, mas qualquer script da página o lê, e um XSS roubaria o token. No **`sessionStorage`**: o mesmo risco, e some ao fechar a aba. **Só na memória**: o mais protegido contra XSS, mas o F5 desloga (precisa de *refresh token*). **Cookie `HttpOnly`**: o JavaScript não lê, mas o navegador o manda sozinho, então é preciso se proteger de CSRF (`SameSite`, token anti-CSRF). Não existe opção perfeita: a escolha depende do risco, e o token curto reduz o estrago.

**O que é o Context do React e quando usar?**
> Um jeito de entregar um valor a qualquer componente da árvore sem passar por props em cada camada (o *prop drilling*). Serve para dados que muitos componentes leem e que mudam pouco: usuário logado, tema, idioma. Não é um gerenciador de estado completo: todo componente que lê o contexto renderiza de novo quando o `value` muda.

**Por que `createContext<T | null>(null)` e um Hook próprio?**
> Porque não existe um valor padrão que faça sentido fora do provedor, e `createContext({} as T)` é um *cast* que mente. Com `null`, o Hook (`useAutenticacao`) confere e lança um erro claro ("precisa estar dentro do provedor"), e devolve o tipo já sem `null`. Os componentes nem importam o contexto: usam o Hook.

**Por que `useMemo` no `value` do provedor e `useCallback` nas funções?**
> Porque um objeto ou uma função escritos na renderização são **novos** a cada renderização, e o React compara por referência: todos os consumidores renderizariam de novo, e os `useEffect` que dependem das funções seriam desfeitos e refeitos. O `useMemo` guarda o mesmo objeto e o `useCallback` a mesma função enquanto as dependências não mudarem. Com o React Compiler, isso passa a ser automático.

**Estado do cliente ou do servidor: onde fica cada parte do login?**
> A **sessão** (o token e a validade) é do cliente: só este navegador sabe que está logado, e ela fica num Context. O **nome e os perfis** (o `/me`) são do servidor: ficam no TanStack Query, com cache. E, ao sair, o cache tem de ser limpo (`queryClient.clear()`), senão o próximo usuário veria os dados do anterior.

**Como proteger rotas no React Router?**
> Com uma rota "porteiro" que envolve as rotas fechadas: sem sessão, ela devolve `<Navigate to="/login" replace state={{ de: caminhoAtual }} />`; com sessão, `<Outlet />`. O `state` leva a página de origem para voltar depois do login, e o `replace` evita que o "voltar" caia de novo na página protegida. Outra forma é um `loader` (ou o *middleware*) que lança `redirect("/login")`.

**A rota protegida no front garante a segurança?**
> Não. Ela é **interface**: evita mostrar uma tela que não vai funcionar. Qualquer um pode desligar o JavaScript ou chamar a API direto. Quem protege os dados é o **backend**: o JWT, as *policies* e o escopo, conferidos em toda requisição. O mesmo vale para a validação do formulário, que existe para a experiência do usuário.

**Como tratar o token vencido?**
> De dois jeitos juntos: um **temporizador** que sai na hora do `expiraEm` (mesmo sem nenhuma chamada) e um **interceptor de resposta** que, num 401 de uma chamada que levou token, apaga a sessão, limpa o cache e manda ao login com um aviso. O 401 do próprio login (senha errada) não leva token e não pode disparar a saída. Com *refresh token*, o interceptor tentaria renovar antes de desistir.

**Por que o interceptor de resposta não ficou num `useEffect` do provedor?**
> Porque os efeitos dos **filhos rodam antes dos do pai**: a página já tinha disparado a consulta quando o provedor registrou o interceptor, e o Axios monta a lista de interceptores na hora da requisição. O primeiro 401 passava sem ser visto. O interceptor foi registrado no módulo, e o provedor só se **inscreve** num aviso (padrão *observer*, com a função de cancelar a inscrição usada como limpeza do efeito).

**O que o Zod faz que o TypeScript não faz?**
> O TypeScript confere o código na **compilação** e some no build; ele não sabe o que chega da rede, do `localStorage` ou da URL. O Zod confere o dado **em tempo de execução** (`parse` lança erro, `safeParse` devolve `{ success, data | error }`), e o tipo sai do esquema com `z.infer`, então o tipo e a validação nunca discordam. Serve para formulários, respostas da API, `localStorage` e o `state` da navegação.

**`parse` × `safeParse`?**
> O `parse` devolve o dado ou **lança** um `ZodError`. O `safeParse` nunca lança: devolve uma união discriminada (`success: true` com `data`, ou `false` com `error`), que o `if` estreita. O `safeParse` é melhor quando o dado inválido é um caso esperado (sessão estragada, formulário), e o `parse` quando é um erro de verdade.

**Componente controlado × não controlado? Qual o React Hook Form usa?**
> No **controlado**, o valor vive no estado do React (`value` + `onChange` com `useState`): cada tecla renderiza o componente. No **não controlado**, o valor vive no próprio elemento do DOM e é lido pelo `ref`. O React Hook Form usa o não controlado (o `register` entrega `name`, `onChange`, `onBlur` e `ref`), por isso renderiza pouco mesmo em formulários grandes. Para componentes que não são inputs nativos, ele tem o `Controller`.

**O que o `handleSubmit` do React Hook Form faz?**
> Cancela o envio padrão do navegador (`preventDefault`), valida os campos (pelo *resolver*, no nosso caso o Zod), preenche o `formState.errors` se houver erro e só chama a sua função quando tudo passa, com os dados já tipados e transformados (o `trim`, por exemplo).

**`useQuery` × `useMutation`?**
> O `useQuery` é para **leitura**: roda sozinho ao montar, guarda o resultado no cache pela chave e atualiza em segundo plano. O `useMutation` é para **escrita** (POST, PUT, DELETE): só roda quando se chama `mutate()`, não guarda em cache e tem `onSuccess`/`onError` para reagir. Depois de uma gravação, costuma-se chamar `invalidateQueries` para as listas buscarem de novo.

**Por que `noValidate` no formulário?**
> Para desligar a validação nativa do navegador (os balões do `type="email"` e do `required`), que viria no idioma do sistema, com outro visual e com regras diferentes das do esquema. A validação fica num lugar só (o Zod), com as mensagens em português; o `type="email"` continua pelo teclado com "@" no celular.

**Que cuidados de acessibilidade um formulário precisa?**
> `<label htmlFor>` ligado a cada campo; `aria-invalid` no campo com erro; `aria-describedby` apontando para a mensagem de erro (o leitor de tela a lê junto); `role="alert"` no erro do servidor, para ser anunciado; `autoComplete` certo (`username`, `current-password`) para o gerenciador de senhas; e o botão desabilitado durante o envio, para evitar o duplo clique.

### Aula 7.3: Rotas protegidas por perfil

**Esconder um botão ou uma página no front é segurança?**
> Não. É **interface**: evita mostrar o que não vai funcionar e explica o motivo. Quem barra de verdade é a API, que confere a permissão em toda requisição e responde **403**. Qualquer um pode chamar a API direto ou mexer no JavaScript, então a regra tem de estar no backend; no front ela é um espelho para a experiência do usuário.

**Como evitar que a matriz de permissões do front e a do backend divirjam?**
> O ideal é ter **uma fonte só**: a API devolve as permissões do usuário no `/me` (ou o front gera os tipos a partir da API). Quando o front mantém uma cópia, como aqui, ela fica num **arquivo único** com o comentário "se mudar no backend, muda aqui", e um teste confere o front contra a API (no Temple, o teste comparou o menu de cada perfil com o 200 ou 403 da API). Se a cópia errar, o pior caso é mostrar uma tela que a API recusa: nunca vazar dados.

**O que fazem `as const` e `satisfies` juntos?**
> O `as const` congela o objeto: as chaves e os textos viram **literais** e as listas viram tuplas `readonly`. O `satisfies Record<string, readonly Perfil[]>` confere que cada lista só tem perfis válidos, **sem trocar** o tipo exato do objeto (um `: Record<...>` na declaração perderia as chaves literais). Juntos dão validação e tipo preciso ao mesmo tempo.

**O que é `keyof typeof` e por que usar?**
> O `typeof` pega o tipo de um **valor** (o objeto), e o `keyof` tira a união das suas chaves: `"Igrejas.Ver" | "Igrejas.Gerenciar" | ...`. O tipo nasce do dado, então uma permissão nova entra no tipo sozinha, e um nome errado (`"Igrejas.Veer"`) não compila. É o mesmo princípio do `z.infer`: uma fonte, sem repetir.

**Como proteger uma rota por perfil no React Router?**
> Com um segundo "porteiro" depois do de login: uma rota **sem `path`** cujo componente confere a permissão e devolve `<Outlet />` (pode entrar) ou a tela de "sem permissão". Ela agrupa as rotas filhas, então a permissão é escrita uma vez para o grupo inteiro (`/membros` e `/membros/:id`). A ordem importa: primeiro o login, depois o perfil, senão quem está deslogado veria "sem permissão" em vez de ir ao login.

**`element` × `Component` na definição da rota?**
> O `Component` recebe o componente e o React Router o renderiza **sem props**. O `element` recebe o **JSX pronto**, então permite passar props: `element: <RotaComPermissao permissao="Membros.Ver" />`. Use `Component` por padrão e `element` quando a rota precisa configurar o componente.

**Sem permissão: redirecionar ou mostrar um 403 na própria página?**
> Mostrar o 403 **no lugar da página, sem mudar a URL**: a pessoa vê onde tentou entrar e por quê ("Seus perfis: Secretário"), e o voltar do navegador continua coerente. Redirecionar para o início em silêncio esconde o que aconteceu e confunde. O 403 diz "existe, mas não é para você"; o 404 diz "não existe", e uma rota inexistente continua 404 para qualquer perfil.

**O que é o *flash* de conteúdo e como evitar?**
> É a página proibida aparecer por um instante antes de virar "sem permissão", porque os perfis (o `/me`) ainda não chegaram. Evita-se esperando: o layout mostra "Carregando o seu perfil…" (ou o erro com "Tentar de novo") e só desenha as páginas depois que o `/me` respondeu. Enquanto não há resposta, a permissão é **negada**: errar para o lado fechado é o padrão seguro.

**Três componentes chamam `useUsuarioLogado()`. São três requisições?**
> Não. O TanStack Query guarda o resultado pela *query key* (`["usuario-logado"]`): a primeira chamada busca, e as outras leem o mesmo cache, inclusive enquanto a busca está em andamento (a requisição é **deduplicada**). Por isso cada componente pode pedir o dado que precisa, sem passar props de um para o outro.

**Por que um Hook `usePode()` que devolve uma função?**
> Porque um Hook só pode ser chamado no topo do componente, nunca dentro de um `filter` ou de um `if`. O `usePode()` é chamado uma vez e devolve `pode(permissao)`, uma função comum que pode ser usada em qualquer lugar: `itens.filter((item) => pode(item.permissao))`. A regra fica num lugar só, e o componente só pergunta.

**Por que o `return` antecipado fica depois de todos os Hooks?**
> Pela **regra dos Hooks**: o React identifica cada Hook pela ordem da chamada, então todos têm de rodar sempre, na mesma ordem, em toda renderização. Um `return` antes de um `useEffect` faria o Hook ser pulado em algumas renderizações, e o React acusaria erro (*Rendered fewer hooks than expected*). Primeiro todos os Hooks, depois as condições.

**Se o Pastor trocar os perfis de alguém, quando o front muda?**
> O `/me` lê os perfis do banco, mas a API autoriza pelo token, que só muda no **próximo login**. No front, o `/me` fica em cache (`staleTime: Infinity`) até sair ou recarregar. Por isso a troca vale de verdade no novo login, como o backend já documenta. Para valer na hora, seria preciso token curto com *refresh* ou consultar o perfil no banco a cada requisição.

**Um campo opcional (`permissao?:`) ou `permissao: Permissao | null`?**
> Com `| null`, o campo é **obrigatório**: quem cria um item novo no menu tem de escrever a permissão ou dizer `null` ("aberto a todos") de propósito. Com `?:`, esquecer o campo abriria o item para todos sem querer. Em regra de acesso, a decisão tem de ser explícita.

### Aula 7.4A: Formulários de Igrejas (React Hook Form + Zod + `useMutation`)

**Se a API já valida, por que validar também no front?**
> Pela **experiência**: o erro aparece na hora, em português, no campo certo, sem ida e volta à rede. Mas a validação do front é só um filtro de conforto, porque qualquer um pode chamar a API direto. A regra que vale é a do **backend**. Por isso o esquema do Zod é um espelho do validador do C#, com os mesmos limites e expressões, e o comentário diz de onde veio.

**Qual a diferença entre `z.input` e `z.output`?**
> O `z.input` é o tipo que **entra** no esquema; o `z.output` (o mesmo que `z.infer`) é o que **sai** depois das transformações. Com um `transform` ou um `pipe`, eles diferem: o complemento entra `string` e sai `string | null`, e a UF entra como qualquer texto e sai como `"AC" | "AL" | ...`. O formulário guarda o input (o que o `<input>` produz), e a API recebe o output. Com o `zodResolver`, o React Hook Form deduz os dois sozinho.

**Para que serve o `transform` do Zod?**
> Para **converter** o dado depois de validá-lo. Um `<input>` vazio devolve `""`, mas a API espera `null` para "sem complemento": `.transform((texto) => (texto === "" ? null : texto))` faz a ponte num lugar só, e o componente não precisa saber disso. A ordem importa: os `trim` e `max` rodam antes, sobre o texto.

**Por que `.min(1)` antes do `.regex(...)`?**
> O React Hook Form mostra **o primeiro erro** de cada campo. Com o campo vazio, a mensagem certa é "Informe o CNPJ.", e não a regra do formato. Pondo o `.min(1)` primeiro, o vazio recebe a mensagem de obrigatório, e o preenchido errado recebe a de formato.

**Como mostrar no campo certo um erro que só o servidor conhece?**
> Com o `setError`. O 400 da API traz `errors` com as chaves no mesmo caminho dos campos (`"endereco.cep"`), então cada mensagem vai para `setError(chave, { type: "servidor", message }, { shouldFocus })`. O 409 do CNPJ repetido vai para o campo CNPJ. O que não tem campo (regra de negócio, permissão, API fora) vai para o `root`, lido em `formState.errors.root`. Os erros do `setError` somem no próximo envio.

**A chave do erro chega como `string`, mas o `setError` só aceita um caminho do formulário. Como resolver sem *cast*?**
> Com uma lista dos caminhos conferida por `as const satisfies readonly Path<Campos>[]` (um nome errado não compila) e um *type guard* `ehCampoDaIgreja(chave): chave is CampoDaIgreja`, que confere com `includes`. Dentro do `if`, o TypeScript sabe que a chave é um caminho válido. A chave desconhecida não se perde: a mensagem vai para o `root`.

**Por que tratar o corpo do erro com tantos *type guards*?**
> Porque o que chega da rede é `unknown`: o tipo do Axios é uma promessa, não uma conferência. Cada guarda confere uma camada (objeto, `errors` objeto, cada valor lista de textos), e só então o tipo fica certo. O `valor is Record<string, unknown>` faz o `Object.entries` devolver `unknown`, e não `any`, o que impede o `any` de se espalhar.

**`useQuery` × `useMutation`?**
> O `useQuery` **lê**: roda sozinho, guarda o resultado em cache pela chave e busca de novo quando fica velho. O `useMutation` **grava**: só roda quando você chama o `mutate`, não guarda em cache e tem os estados próprios (`isPending`, `isError`, `error`) e os retornos `onSuccess` e `onError`. O `isPending` desliga o botão e impede o clique duplo.

**Depois de gravar, como a lista fica atualizada? `invalidateQueries` ou `setQueryData`?**
> O `invalidateQueries({ queryKey: ["igrejas"] })` marca como velhas as consultas cujas chaves **começam** com `["igrejas"]`: a lista e cada `["igrejas", id]`. Quem está na tela busca de novo; quem não está busca quando aparecer. É simples e sempre certo. O `setQueryData` escreve a resposta direto no cache, sem nova requisição, mas obriga o front a reproduzir a ordem e os filtros do backend. A atualização otimista vai além: muda o cache **antes** da resposta e desfaz no erro.

**Por que organizar as *query keys* em hierarquia?**
> Porque a invalidação compara pelo **prefixo**. Com `["igrejas"]` para a lista e `["igrejas", id]` para cada igreja, uma chamada só invalida tudo o que é de igrejas. Uma função (`chaveDaIgreja(id)`) monta a chave a partir da constante da lista, para as duas nunca divergirem.

**O `onSuccess` deve devolver a promessa do `invalidateQueries`?**
> Depende. Quando o `onSuccess` devolve uma promessa, a mutação só termina quando ela termina: o botão de "Desativar" continua em "Salvando…" até a lista nova chegar, sem piscar o texto antigo. No formulário, a tela vai embora logo depois, então não é preciso esperar: chama-se com `void` e navega.

**Uma mutação na lista ou uma por cartão?**
> Uma por cartão. Cada `useMutation` tem o seu `isPending` e o seu `error`; com uma só na lista, clicar numa igreja mostraria "Salvando…" em todas, e o erro 422 ("Desative as filiais antes da matriz.") não teria um lugar certo. Pôr o Hook num componente filho (`AcoesDaIgreja`) dá um estado para cada item.

**`readOnly` ou `disabled` num campo que não pode mudar?**
> No React Hook Form, `readOnly`. O campo `disabled` sai dos valores do formulário (vira `undefined`), e o esquema que exige o CNPJ reprovaria a edição. O `readOnly` impede a digitação, mas mantém o valor, continua focável e é lido pelo leitor de tela. E o PUT monta o corpo campo a campo, levando só o que a API aceita mudar.

**Por que o formulário de edição só monta depois que os dados chegam?**
> Porque o `defaultValues` do `useForm` é lido **uma vez**, na montagem. Montando com os campos vazios, os dados que chegassem depois não apareceriam. A página espera o `isPending` e só então desenha o formulário. A alternativa seria o `reset(dados)` num `useEffect`, que é mais código e mais um render.

**O `useParams()` devolve `string | undefined`, e o Hook de dados exige `string`. Como resolver sem `!` e sem quebrar a regra dos Hooks?**
> Dividindo a página em dois componentes. O de fora confere o parâmetro e devolve o 404 quando falta. O de dentro recebe o id já como `string` e chama o `useQuery` no topo, sempre. Nenhum Hook fica depois de um `return` condicional, e nenhum tipo é forçado.

**Como reaproveitar um campo de formulário sem perder a tipagem do `<input>`?**
> Com `ComponentProps<"input">`, que são todas as props do `<input>`, e um `Omit` das que o componente controla (`id`, `className` e as chaves do `register`, para ninguém passar um `onChange` que brigue com o do React Hook Form). O registro é espalhado por último, para não ser sobrescrito. O `aria-invalid` e o `aria-describedby` ligam o erro ao campo para o leitor de tela.

### Aula 7.4B: Telas de Membros (filtros na URL, *debounce*, paginação e ficha)

**Onde guardar os filtros e a página de uma lista: estado ou URL?**
> Na **URL** (`?nome=ana&cargo=Diacono&pagina=2`), lida com `useSearchParams`. A URL vira a fonte da verdade, e os filtros são **estado derivado**, recalculados a cada render. O ganho: o F5 mantém a busca, o "voltar" do navegador desfaz um filtro e o link pode ser copiado e enviado já com a busca aberta. Com `useState`, tudo isso se perde. O estado local fica para o que é passageiro e não precisa ser compartilhado (um menu aberto, um rascunho).

**Por que desconfiar dos parâmetros da URL?**
> Porque a URL é **entrada do usuário**: qualquer um digita `?cargo=Xyz&pagina=abc`. Cada parâmetro passa por uma conferência antes de virar filtro: o cargo por um *type guard* contra a lista dos cargos, a página por `Number.isInteger(...) && pagina >= 1` e o id por um formato de Guid. O que não passa vira "sem filtro". No Temple, um cargo inventado faria o ASP.NET responder 400; com a conferência, o link estragado só mostra a lista inteira.

**`push` ou `replace` ao mudar a URL?**
> O `push` cria uma entrada no histórico, e o `replace` troca a atual. Para um filtro escolhido num *select*, `push`: o "voltar" desfaz a escolha. Para o texto digitado, `replace`: senão, o "voltar" passaria por cada letra ("Mari", "Mar", "Ma"...). No React Router, é a opção `{ replace: true }` do `setSearchParams`.

**O que é *debounce* e como implementar num Hook?**
> É esperar o valor **parar de mudar** por um tempo antes de agir: digitar "Maria" faz uma busca, e não cinco. O Hook guarda o valor atrasado num `useState`; um `useEffect` marca um `setTimeout` a cada mudança e, na **limpeza**, desmarca o anterior com `clearTimeout`. Só o último temporizador sobrevive. O detalhe importante: o campo mostra o texto na hora, e só a **consulta** recebe o valor atrasado, então a digitação nunca trava.

***Debounce* × *throttle*?**
> O *debounce* espera a calmaria e age **uma vez no fim** (busca ao digitar, salvar rascunho). O *throttle* age **no máximo uma vez a cada intervalo**, mesmo com eventos contínuos (rolagem, redimensionar a janela, posição do mouse). Para busca, *debounce*.

**Por que o objeto dos filtros entra na *query key*?**
> Porque cada combinação de filtros é um resultado diferente, e a chave identifica o cache. O TanStack Query compara a chave **pelo conteúdo** (não pela referência), então `{ pagina: 2 }` agora e `{ pagina: 2 }` depois são a mesma consulta: voltar para uma página já vista é instantâneo. Com a chave começando em `["membros"]`, um `invalidateQueries` marca como velhas todas as listas, de qualquer filtro, a ficha e o histórico de uma vez.

**O que faz o `placeholderData: keepPreviousData`?**
> Mantém na tela os dados da chave **anterior** enquanto a nova carrega, com `isPlaceholderData = true`. Sem ele, cada troca de página ou de filtro voltaria ao estado de carregamento, e a tabela sumiria e voltaria (*layout shift*). Com ele, a tabela antiga fica apagada e os botões de página travam até a nova chegar, para dois cliques rápidos não pularem uma página não vista. (Na v4 do TanStack Query, a opção se chamava `keepPreviousData: true`.)

**Paginação por *offset* (página) ou por cursor?**
> Por *offset* (`pagina` e `tamanhoPagina`, com `Skip`/`Take` no banco) é simples, permite pular para qualquer página e mostrar "Página 2 de 5". O custo: em tabelas enormes o `OFFSET` fica lento, e um registro inserido no meio desloca os itens entre páginas. Por **cursor** ("depois do id X") é estável e rápido em qualquer tamanho, ideal para rolagem infinita, mas não sabe pular para a página 7. Para um cadastro de membros com filtros, *offset* basta.

**Como tornar um Hook "condicional" sem quebrar a regra dos Hooks?**
> Pondo o Hook dentro de um **componente filho** que só é desenhado sob a condição. O Líder vê membros, mas não pode ver igrejas: o `useIgrejas()` fica no `FiltroDeIgreja`, desenhado só com `pode("Igrejas.Ver")`. A consulta só existe quando o componente existe, e para o Líder nenhuma chamada vai para `/api/igrejas`. Outra saída é a opção `enabled: false` do `useQuery`, mas aí a regra de quem vê fica espalhada no Hook.

**O que é uma união discriminada e quando usar numa prop?**
> Uma união de objetos com um campo literal em comum (o **discriminante**): `{ tipo: "cadastro"; opcoesDeIgreja: ... } | { tipo: "edicao"; membroId: Guid }`. Depois de `if (modo.tipo === "cadastro")`, o TypeScript estreita o tipo e só então deixa ler `opcoesDeIgreja`. Serve quando cada variante precisa de dados diferentes: evita props opcionais soltas e torna impossível montar uma combinação inválida, como uma edição com lista de igrejas. É o mesmo mecanismo do `isPending`/`isError`/`data` do `useQuery`.

**Como reaproveitar um bloco de campos (o endereço) em dois formulários com tipos diferentes?**
> Em vez de receber o `register` de um formulário específico, o componente recebe **funções**: `registrar(campo)` e `erroDo(campo)`, onde `campo` é `keyof` do tipo do endereço. Cada formulário responde com `` (campo) => register(`endereco.${campo}`) ``. O *template literal* é tipado: o TypeScript calcula `"endereco.logradouro" | ...` e confere contra os caminhos do formulário, e um prefixo errado não compila. É inversão de controle: o filho pergunta, o pai sabe responder.

**Quando extrair código repetido?**
> Quando a repetição é **do mesmo conceito** e tende a mudar junto. O endereço é idêntico na Igreja e no Membro (o mesmo `EnderecoDto` e o mesmo esquema), então virou um componente. O tratamento dos erros da API é parecido, mas não igual (a Igreja tem o 409 do CNPJ, o Membro não): uma função genérica para dois casos diferentes cria mais complexidade do que tira. A regra prática é a **regra de três**: duplicou uma vez, tudo bem; na terceira, extraia.

**Por que uma data sem hora pode aparecer um dia antes na tela?**
> `new Date("1990-05-05")` é lido como **meia-noite em UTC**; formatado no fuso do Brasil (UTC−3), vira 04/05 às 21h. Para uma data pura (nascimento, fundação), formate em UTC (`Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" })`) ou monte o texto sem `Date`. Uma data com hora e fuso (`2026-11-27T15:24:25-03:00`) é um instante de verdade e deve ser formatada no fuso de quem vê.

**Qual HTML usar numa lista de dados, numa ficha e num histórico?**
> Dados em linhas e colunas: `<table>` com `<th scope="col">`, para o leitor de tela anunciar o cabeçalho com cada célula. Pares "campo: valor" numa ficha: a lista de descrição `<dl>` com `<dt>` e `<dd>`. Uma sequência em que a ordem importa (o histórico de cargos): `<ol>`. E as regiões ganham nome: `role="search"` na busca e `<nav aria-label="Paginação">`, que o leitor de tela permite acessar direto.

**Uma URL antiga pede a página 9 de uma lista que agora tem 2. O que mostrar?**
> Não "nenhum resultado", que seria mentira: a API devolve `itens: []` com `totalItens > 0`. A tela explica ("A página 9 não existe: a lista tem 2 páginas.") e oferece "Ir para a primeira página". É um estado a mais além dos quatro de sempre (carregando, erro, vazio, sucesso), e aparece toda vez que a paginação vive na URL.

---

## Módulo 8: Funcionalidades Finais

### Aula 8.1: Painel de aniversariantes do mês

**Duas telas mostram o mesmo dado (o painel do Início e a página). Como evitar duas requisições?**
> Fazendo as duas pedirem **a mesma *query key***. O TanStack Query guarda o resultado pela chave: o painel busca, e a página, ao abrir, encontra o dado no cache (e, dentro do `staleTime`, nem busca de novo). O cuidado é montar a chave igual nos dois lugares: aqui o mês vai **sempre explícito**, mesmo que a API aceite a chamada sem ele, porque `{ mes: null }` e `{ mes: 12 }` seriam chaves diferentes para o mesmo dado.

**Como garantir que uma lista se atualize quando outra tela altera os dados de que ela depende?**
> Organizando as chaves em **hierarquia por assunto**. Os aniversariantes ficam em `["membros", "aniversariantes", filtros]`: como as mutações de membros já invalidam `["membros"]`, desativar alguém na ficha tira a pessoa dos aniversariantes, sem mexer em nenhuma mutação. Uma chave solta (`["aniversariantes"]`) obrigaria cada mutação a lembrar dela, ou deixaria o dado velho até o `staleTime` vencer.

**Por que o mês do `Date` vai de 0 a 11, e como lidar com isso?**
> É uma herança do `java.util.Date` dos anos 90. O `getMonth()` devolve 0 para janeiro, enquanto o dia (`getDate()`) começa em 1. A saída é converter **na borda**: o código do sistema trabalha com meses de 1 a 12, como a API e as pessoas, e só soma ou subtrai 1 ao falar com o `Date` (`getMonth() + 1` e `Date.UTC(ano, mes - 1, dia)`). Misturar as duas contagens no meio do código é a origem do erro de "um mês a mais".

**O que acontece com `new Date(2026, 1, 29)`?**
> Não dá erro: o `Date` **transborda** e devolve 1º de março, porque 2026 não tem 29 de fevereiro. O mesmo vale para dia 32, mês 13 ou hora 25. Para validar uma data montada a partir de números, confira se o mês (ou o dia) continua o mesmo depois de criar o `Date`. No painel, quem nasceu em 29/02 aparece como "29 de fevereiro", sem o dia da semana, em vez de virar 1º de março.

**Por que usar `Intl.DateTimeFormat` em vez de uma lista de nomes de meses?**
> Porque o navegador já conhece os nomes dos meses e dos dias da semana em cada idioma e a regra de cada lugar ("sábado, 5 de dezembro" em pt-BR, "Saturday, December 5" em en-US). Uma lista à mão vira uma fonte de erro (acento, ordem) e não muda de idioma. O formatador é criado uma vez, fora da função, porque montá-lo custa mais do que usá-lo.

**Como agrupar uma lista por uma chave em JavaScript?**
> Com um `Map`: percorre a lista uma vez e, para cada item, pega o grupo da chave (criando `[item]` se ainda não existe, ou fazendo `push` se já existe). O `Map` guarda a **ordem de inserção**, então, se a lista já vem ordenada, os grupos saem em ordem. O ES2024 trouxe `Map.groupBy(lista, (item) => item.dia)` e `Object.groupBy`, que fazem isso numa linha, mas exigem um ambiente recente (no projeto, o TypeScript compila para ES2023 e não conhece essas funções).

**Para que serve o `useId`?**
> Para gerar um id **único e estável** para atributos de acessibilidade (`aria-labelledby`, `aria-describedby`, `htmlFor`). Um id escrito à mão se repete se o componente aparecer duas vezes na página; um `Math.random()` muda a cada render e diverge entre o servidor e o navegador no SSR. O `useId` resolve os dois. Ele não serve para `key` de lista, que deve vir do próprio dado.

**O que é uma região `aria-live` e quando usar?**
> É um trecho que o leitor de tela **anuncia sozinho** quando o conteúdo muda, sem a pessoa precisar navegar até ele. Serve para mudanças causadas por uma ação em outro lugar: o mês novo depois de clicar na seta, "Salvando…", uma mensagem de sucesso. O `polite` espera o leitor terminar o que está falando; o `assertive` interrompe e fica para alertas urgentes. Uma mensagem de erro com `role="alert"` já é uma região *live* assertiva.

**Maiúscula no começo de um texto: em JavaScript ou em CSS?**
> Quando é só apresentação, em **CSS**: `::first-letter` com `text-transform: uppercase` (no Tailwind, `first-letter:uppercase`). O texto continua o mesmo para o leitor de tela, para a busca e para quem copia, e a regra fica na camada visual. Em JavaScript (`texto[0].toUpperCase() + texto.slice(1)`), você altera o dado e ainda precisa lidar com texto vazio e com letras que viram duas no maiúsculo.

**Para que serve um `Record<UniaoDeLiterais, T>`?**
> Para mapear **cada** valor de uma união para algo, com o compilador conferindo que nenhum ficou de fora. Com `type Momento = "passou" | "hoje" | "vem"`, um `Record<Momento, string>` com as classes de cada momento não compila se faltar um, nem se sobrar uma chave. Um quarto momento novo obriga a decidir a classe dele. É a mesma garantia dos rótulos dos enums (`Record<TipoCargo, string>`).

**Duas funções de calendário, `mesSeguinte` e `mesAnterior`: ternário ou resto da divisão?**
> As duas funcionam: `mes === 12 ? 1 : mes + 1`, ou `(mes % 12) + 1`. O resto da divisão é elegante, mas o anterior vira `((mes + 10) % 12) + 1`, que ninguém lê sem fazer conta. Em código de negócio, prefira a forma que se lê de primeira e deixe a conta para onde ela simplifica de verdade.

**Duas cópias idênticas de um componente: quando extrair?**
> Na hora, quando a cópia é **idêntica** e representa o mesmo conceito: o filtro de igreja da lista de Membros e o da página de aniversariantes são o mesmo componente, e duas cópias divergiriam com o tempo. A "regra de três" vale para código **parecido**, em que a abstração ainda não está clara. A extração é uma refatoração: o comportamento não muda, e o teste da tela antiga, rodado de novo, é o que confirma isso.

**Um resumo no Início e a página completa: o que muda entre os dois?**
> O resumo responde uma pergunta só ("quem faz aniversário agora?") e aponta para o resto: poucos itens (aqui até 5), o recorte mais útil (de hoje até o fim do mês), "e mais N" e o link "Ver todos". O vazio também muda: no painel é "Ninguém mais faz aniversário neste mês", porque pode haver quem já fez; na página é "Ninguém faz aniversário em …". Filtros, troca de mês e links para a ficha ficam na página.

### Aula 8.2A: Registros de batismo e de apresentação de criança

**A API responde 404 quando o membro ainda não tem batismo. A tela deve tratar isso como erro?**
> Não: para a tela, "ainda não tem" é um **estado**, não uma falha. A função que busca converte o 404 em `null` (`catch` → `if (status === 404) return null; throw erro;`), e o tipo passa a ser `BatismoResponse | null`, o que obriga quem usa a tratar a ausência. Os outros erros (401, 500, rede) continuam sendo erros. O cuidado é o contexto: o 404 também viria de um membro que não existe, por isso a tela só pergunta pelo batismo depois de carregar o membro.

**Como validar no Zod uma regra que depende de um dado de fora do formulário?**
> Com uma **fábrica de esquemas**: uma função que recebe o dado e devolve o esquema, como `criarEsquemaDoBatismo(dataNascimento)`, cujo `refine` usa a data por *closure*. O tipo sai de `z.input<ReturnType<typeof criarEsquemaDoBatismo>>`. O resolver pode ser recriado a cada render sem `useMemo`: montar um esquema é barato e o React Hook Form usa sempre o mais recente.

**Como validar regras que envolvem mais de um campo (pai ou mãe, uma data contra outra)?**
> Com `refine` (ou `superRefine`) no **objeto**, depois do `z.object({...})`: ele recebe todos os campos já transformados, e o `path` diz embaixo de qual campo a mensagem aparece (`path: ["nomeDoPai"]`), o que o React Hook Form respeita, inclusive com o `aria-invalid`. No Zod 4, esse `refine` roda **mesmo quando um campo já falhou**: as mensagens aparecem todas juntas, mas a regra precisa ignorar valores incompletos (uma data vazia) para não gerar um erro falso.

**`Omit`, `Pick` e `Partial`: quando usar cada um?**
> São tipos utilitários que derivam um tipo de outro. `Omit<T, "chave">` tira chaves (o PUT da apresentação é o cadastro sem a igreja); `Pick<T, "a" | "b">` fica só com algumas; `Partial<T>` torna todas opcionais (útil num PATCH). A vantagem é ter uma fonte só: um campo novo no tipo base aparece nos derivados. Cuidado com o `Partial` num contrato: ele aceita objetos vazios, então use só quando a API realmente aceitar a ausência.

**Como reaproveitar uma função entre formulários com tipos diferentes sem perder a tipagem?**
> Com um **genérico com restrição**: `mostrarErroDaApi<Campos extends FieldValues>(erro, setError: UseFormSetError<Campos>, ehCampo: (chave: string) => chave is Path<Campos>, campoDoConflito: Path<Campos> | null)`. O TypeScript deduz `Campos` pelo `setError` de cada formulário e confere que `"cnpj"` é um caminho dele. O `extends FieldValues` limita o genérico ao que o React Hook Form aceita. O *type guard* entra como parâmetro, e o "parecido, mas diferente" (o 409 só da igreja) vira um argumento.

**O que é a "regra de três" e quando ela manda extrair?**
> Uma heurística: na primeira duplicação, tolere; na terceira ocorrência, extraia. Com dois casos, ainda não se sabe o que é comum e o que é acidental; com três ou quatro, o padrão aparece. No Temple, o tratamento dos erros da API ficou duplicado na Igreja e no Membro (7.4B) e foi extraído quando chegaram o batismo e a apresentação. Já um código **idêntico** do mesmo conceito (o filtro de igreja, o bloco de endereço) é extraído na hora.

**Um formulário que registra (POST) ou corrige (PUT): como escolher?**
> Pelo próprio dado: com `batismo === null`, o `mutationFn` chama o POST; com um batismo, o PUT. Funciona quando os dois usam o mesmo corpo e levam ao mesmo lugar. Quando o corpo ou o destino mudam (cadastro × edição de membro), é mais claro a página passar o `salvar` e o `modo` para o formulário.

**Por que não usar `useMemo` em tudo "por garantia"?**
> Porque memorizar também custa (guardar o valor, comparar as dependências) e polui o código. O `useMemo` serve para cálculos caros ou para manter a **mesma referência** quando ela importa: uma dependência de `useEffect`, uma prop de componente com `memo`. Recriar um objeto barato a cada render, sem ninguém depender da referência, não é problema. (Com o React Compiler, boa parte dessa memorização passa a ser automática.)

**Como esconder um texto da tela sem escondê-lo do leitor de tela?**
> Com a classe `sr-only` (*screen reader only*): o texto sai do visual, mas continua na árvore de acessibilidade. Serve para o título de uma coluna só com botões ("Ações"), um rótulo de ícone ou uma instrução extra. `display: none` e `visibility: hidden` escondem dos dois; `aria-hidden="true"` faz o contrário (fica na tela e sai do leitor).

**Duas consultas para a mesma tela: em série ou em paralelo?**
> Em paralelo, sempre que uma não depender da outra: dois `useQuery` no mesmo componente disparam juntos. A tela espera as duas (`a.isPending || b.isPending`) e mostra o erro de qualquer uma. Em série só quando a segunda precisa de um dado da primeira (o id que vem da resposta); aí se usa `enabled: valor !== undefined` ou um componente filho que só aparece com o primeiro dado.

**Onde colocar uma rota de algo que pertence a outra entidade?**
> Na URL do dono, como na API: o batismo é do membro (`/membros/:id/batismo`, como `/api/membros/{id}/batismo`); a apresentação não pertence a ninguém (`/registros/apresentacoes/...`). Cada rota exige a sua permissão somada à do grupo: o batismo pede `Membros.Ver` e `Registros.Gerenciar`, com dois porteiros aninhados.

### Aula 8.2B: Certificados (emissão, Baixar, Imprimir e 2ª via)

**Como baixar um arquivo (um PDF) com Axios?**
> Com `responseType: "blob"`: o Axios entrega os bytes num `Blob` em vez de tentar ler como JSON. O nome do arquivo vem do cabeçalho `Content-Disposition` (`filename*=UTF-8''...` tem preferência sobre `filename`). Para salvar, cria-se um endereço temporário com `URL.createObjectURL(blob)`, um `<a>` com `href` nele e o atributo `download` com o nome, e chama-se `link.click()` pelo código; depois, `URL.revokeObjectURL` libera a memória.

**Por que o JavaScript não consegue ler o `Content-Disposition` de uma API em outra origem?**
> Porque, no CORS, o navegador só expõe ao JavaScript alguns cabeçalhos "seguros" da resposta (`Content-Type`, `Content-Length`, `Cache-Control` e poucos outros). Os demais chegam, mas ficam escondidos do código. A API precisa listá-los em `Access-Control-Expose-Headers`; no ASP.NET Core, `.WithExposedHeaders(HeaderNames.ContentDisposition)` na política de CORS.

**Com `responseType: "blob"`, o que acontece com a resposta de erro?**
> Ela também chega como `Blob`, inclusive o `ProblemDetails` em JSON de um 404 ou 409, e a tela perde a mensagem do backend. A solução é um interceptor de resposta que, num erro com corpo `Blob` de tipo JSON, lê o texto (`await blob.text()`), faz o `JSON.parse` e põe o objeto de volta em `erro.response.data`. Fica num lugar só (o cliente do Axios) e vale para todas as chamadas de arquivo.

**O que é `URL.createObjectURL` e por que chamar `revokeObjectURL`?**
> Cria um endereço `blob:` que aponta para bytes na memória da aba, usável como qualquer URL (num link, num `<img>`, numa aba nova). Enquanto o endereço existe, o navegador mantém os bytes guardados; esquecer o `revokeObjectURL` é um vazamento de memória em telas que geram muitos arquivos. Liberar no mesmo instante do clique pode cortar o download em alguns navegadores, por isso se libera com um pequeno atraso.

**Por que o `window.open` depois de um `await` pode ser bloqueado, e como contornar?**
> O navegador só abre janelas em resposta direta a uma ação da pessoa (a "ativação do usuário"), que dura pouco; depois de esperar a rede, ela pode ter acabado, e a janela é tratada como pop-up indesejado. O contorno é abrir a aba vazia no próprio clique (`window.open("", "_blank")`), guardar a referência e, quando os dados chegarem, mudar o `location` dela. Se a chamada falhar, fecha-se a aba; se o `window.open` devolver `null` (bloqueio total), oferece-se o download.

**Como mostrar numa lista um dado que está em outra tabela sem cair no problema N+1?**
> Buscando de uma vez para a lista inteira: uma consulta com `WHERE id IN (...)` que devolve um dicionário "id → valor", e o mapeamento consulta o dicionário em memória. Perguntar item por item faria N consultas para N itens (mais a da lista: N+1). No EF Core, um `lista.Contains(coluna)` dentro do `Where` vira o `IN`, e o EF 10 manda a lista como um parâmetro só.

**Por que o número do certificado entra pela resposta, e não pela entidade?**
> Porque o certificado é outra entidade (outra tabela, que aponta para o batismo ou a apresentação), e o domínio do batismo não precisa saber dela. O serviço busca o número e o mapeamento junta as duas informações na resposta. Acrescentar um campo numa resposta é uma mudança compatível: quem já consumia a API e não conhece o campo o ignora.

**Como transformar uma regra de negócio da API em interface?**
> Mostrando só a ação que a API aceitaria: "Emitir certificado" sem número; "Certificado nº 12 [Baixar] [Imprimir]" com número; nenhum botão em rebaixamento ou para membro desativado; "Corrigir" escondido quando já há certificado, com o motivo no lugar. A API continua validando (409, 422): a tela só evita que a pessoa descubra a regra pelo erro.

**Para que serve trocar a `key` de um componente de propósito?**
> Para reiniciar o estado dele: para o React, outra `key` é outro componente, então o antigo é desmontado (com o estado, a mutação e o erro) e um novo é montado limpo. Na busca da 2ª via, `key={numero}` faz o erro do número anterior sumir ao digitar outro. É o jeito idiomático de "zerar" um componente quando a identidade do que ele mostra muda, sem `useEffect` para limpar estado.

**`<input type="number">` ou `type="text"` com `inputMode="numeric"`?**
> Para códigos e números de documento, `type="text"` com `inputMode="numeric"`: abre o teclado numérico no celular e deixa a validação com o código. O `type="number"` aceita `1e5`, `-3` e `1.5`, mostra setas de incremento, muda o valor com a rolagem do mouse e devolve `""` para entradas inválidas. Ele serve para quantidades, não para identificadores.

**Uma mutação com `onSuccess` no `useMutation` ou no `mutate`?**
> No `useMutation` vai o que acontece sempre (invalidar a consulta). No `mutate(variaveis, { onSuccess })` vai o que depende de quem chamou: a mesma mutação da 2ª via salva o arquivo no "Baixar" e mostra numa aba no "Imprimir". Os *callbacks* do `mutate` só rodam se o componente ainda estiver na tela.

### Aula 8.3: Histórico de promoções (promover e rebaixar o cargo)

**Como reagir a um campo enquanto a pessoa preenche, no React Hook Form?**
> Com o `useWatch({ control, name: "campo" })`: o componente passa a desenhar de novo só quando aquele campo muda, e o valor vem tipado pelo nome. O React Hook Form deixa os campos não controlados (o valor mora no `<input>`), e isso o deixa rápido; o `useWatch` abre uma assinatura pontual. O `watch()` do `useForm` também funciona, mas assina o formulário inteiro, e o `useWatch` é a forma isolada recomendada (e a que combina com o React Compiler).

**`watch` × `useWatch` × `getValues`?**
> O `getValues` lê o valor na hora, sem assinar nada: serve dentro de um evento (no clique, no envio). O `watch` lê e faz o formulário inteiro redesenhar a cada mudança de qualquer campo assistido. O `useWatch` assina um campo específico e redesenha só o componente onde foi chamado: é o certo para mostrar um aviso, um total ou um campo condicional.

**Uma regra que depende da ordem de um enum: como espelhar no front?**
> Mantendo a lista do front na mesma ordem do enum do back e comparando as posições. No C#, o rebaixamento é `novoCargo < CargoAtual`, porque o enum vai do menor para o maior cargo; no TypeScript, `indexOf(novo) < indexOf(atual)` na lista `TIPOS_DE_CARGO`. O comentário da lista avisa que a ordem é regra de negócio: reordenar para "ficar bonito" quebraria o rebaixamento.

**Um *type guard* pode responder mais de uma pergunta?**
> Pode, desde que a afirmação do tipo seja verdadeira sempre que ele responder `true`. O `ehRebaixamento(atual, novo): novo is TipoCargo` só devolve `true` para um cargo válido abaixo do atual, então, dentro do `if`, o texto escolhido já é um `TipoCargo`, e `ROTULOS_DE_CARGO[novo]` compila sem *cast*. Um guard que responde `true` para um valor que não é do tipo seria uma mentira para o compilador.

**Uma condição guardada numa constante continua estreitando o tipo?**
> Sim, desde o TypeScript 4.4 (*control flow analysis of aliased conditions*): `const rebaixamento = ehRebaixamento(atual, novo); if (rebaixamento) { ... }` estreita o `novo` dentro do `if`, desde que a constante e a variável não sejam reatribuídas. Isso permite dar um nome à condição sem perder o estreitamento.

**Como compor um esquema do Zod que muda conforme os dados?**
> Montando em etapas: os esquemas são imutáveis, e cada `.refine` devolve um esquema novo. Guarda-se a base numa constante e, só quando a regra existe, acrescenta-se o `.refine` por cima (`ultimaMudanca === null ? base : base.refine(...)`). Assim, uma regra que não se aplica nem entra no esquema, em vez de existir com uma condição que sempre passa.

**Para que serve o `state` da navegação do React Router, e por que validá-lo?**
> Para levar dados de uma página para a outra sem pô-los na URL: o formulário navega com `{ state: { cargoAlteradoPara } }`, e a ficha lê com `useLocation().state`, que é `unknown`. O estado mora no histórico do navegador, sobrevive ao F5 e pode ter qualquer formato, então a ficha confere com `safeParse` do Zod e, se não bater, segue sem o aviso. Um `satisfies z.ZodType<Tipo>` no esquema garante que ele acompanhe o tipo que o outro lado monta.

**`navigate(url)` ou `navigate(url, { replace: true })` depois de salvar um formulário?**
> Com `replace`: a página nova substitui a do formulário no histórico, e o "voltar" do navegador não reabre um formulário já enviado (com o risco de a pessoa reenviar). É o padrão *Post/Redirect/Get* das aplicações tradicionais, no navegador: depois de gravar, troca-se a entrada do histórico por uma página de leitura.

**Como destacar o item que acabou de ser criado, se a API não devolve o id dele?**
> Usando uma garantia do domínio: a data nova nunca é anterior à última, e a lista vem em ordem de data, então o item novo é o último. O `map` recebe a posição como segundo argumento, e `posicao === lista.length - 1` marca o destaque. Quando não há garantia assim, o melhor é a API devolver o recurso criado (com o id) ou o `Location` do 201.

**`reduce` com valor inicial `null`: por que anotar o tipo do acumulador?**
> Porque o TypeScript deduz o tipo do acumulador pelo valor inicial: com `null`, ele vira `null`, e guardar uma data depois não compila. O `reduce<DataIso | null>(..., null)` diz que o acumulador pode ser as duas coisas. Para "o maior valor", o `reduce` não depende da ordem da lista, ao contrário de pegar o último item.

**`<textarea>` reaproveitando o padrão do `<input>`: o que muda no tipo?**
> O `ComponentProps<"textarea">` no lugar do `ComponentProps<"input">`, com o mesmo `Omit` das chaves que o componente controla. Um detalhe: o `maxLength` está entre as chaves do `UseFormRegisterReturn`, então o `Omit` o retira; o limite fica com o esquema do Zod, que avisa com uma mensagem, em vez do navegador, que só para de aceitar teclas.

### Aula 8.4A: Lançamentos financeiros na tela

**Como lidar com dinheiro no front-end sem erro de ponto flutuante?**
> O `number` do JavaScript é um ponto flutuante de 64 bits: somar valores decimais gera resíduos (`0.1 + 0.2 = 0.30000000000000004`). A regra é não fazer contas de dinheiro no front: ele lê o valor digitado, envia (o JSON leva o texto exato, `1234.56`) e mostra o que a API devolve; as somas ficam no backend em `decimal`. Quando o front precisa calcular, usa centavos inteiros ou uma biblioteca decimal. E há um limite: acima de `Number.MAX_SAFE_INTEGER` (~9×10¹⁵), o `number` perde precisão, por isso o campo aceita até 12 dígitos inteiros.

**Como aceitar o valor no formato brasileiro ("1.234,56")?**
> Com um campo de texto (`inputMode="decimal"` abre o teclado com vírgula) e uma função que valida o formato e converte: uma regex aceita o ponto só como separador de milhar (grupos de 3) e a vírgula com até 2 casas, depois troca para `"1234.56"` e usa `Number`. No Zod, `z.string().min(1).transform(lerReais).pipe(z.number(msg).positive(msg))`: cada etapa tem a sua mensagem. Para mostrar, `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })`.

**O que é `z.discriminatedUnion` e quando usar?**
> Uma união de esquemas de objeto com um campo literal em comum (o discriminante). O Zod olha esse campo primeiro e valida só o esquema correspondente, descartando os campos dos outros. Serve para formulários em que o tipo muda os campos (dízimo exige o membro; despesa, a categoria e a descrição). A saída é uma união discriminada do TypeScript, e um `switch` no discriminante estreita o tipo em cada `case`.

**O que é a verificação de exaustividade num `switch`?**
> É o compilador garantir que todos os casos de uma união foram tratados. Numa função que promete devolver um valor, um `switch` sobre o discriminante que cobre todos os membros dispensa o `default`; se um tipo novo entrar na união e não ganhar `case`, a função passa a poder terminar sem `return`, e o build falha. Outra forma é o `default` com `const impossivel: never = valor`, que não compila se sobrar algum caso.

**Por que o `useForm` às vezes deduz o tipo errado a partir dos `defaultValues`?**
> Porque o TypeScript estreita uma variável de tipo união no momento em que ela recebe um valor (*narrowing on assignment*): `const x: A | B = { tipo: "A", ... }` passa a ser vista como `A`. O `useForm` deduz o tipo dos campos pelos `defaultValues` e acha que o formulário é só daquele membro. A solução é informar os genéricos: `useForm<Campos, unknown, Saida>(...)`. Não é um *cast*: o TypeScript confere que os `defaultValues` cabem no tipo informado.

**Quando usar `register` e quando usar `Controller` no React Hook Form?**
> O `register` liga um `<input>`, `<select>` ou `<textarea>` de verdade (não controlados, pelo `ref`). O `Controller` liga um componente que não é um elemento nativo, como uma busca com estado próprio, um *date picker* ou um *select* de biblioteca: ele entrega `field.value`, `field.onChange`, `field.name` e o `fieldState.error`, e o componente se comporta como controlado dentro de um formulário não controlado. A validação do Zod e o erro no lugar certo continuam funcionando.

**Como fazer um campo de busca de registros (o "autocomplete") sem sobrecarregar a API?**
> Com *debounce* (a busca sai só depois de a digitação parar), um mínimo de letras (sem ele, a busca vazia traria tudo), um limite de resultados e o cache da consulta (buscar o mesmo termo de novo não chama a API). Os filtros do domínio vão para o servidor (só ativos, só da igreja). Os resultados são botões `type="button"` (dentro de um `<form>`, o padrão é `submit`), acessíveis pelo teclado. O formulário guarda só o id; o nome fica no estado da busca para mostrar a escolha.

**Por que os botões dentro de um formulário precisam de `type="button"`?**
> Porque o `type` padrão de um `<button>` dentro de um `<form>` é `submit`: qualquer botão auxiliar (escolher um resultado, "Trocar", abrir um painel) enviaria o formulário. Só o botão de envio deve ser `submit`; os outros, `type="button"`.

**Como estilizar o elemento pai conforme o estado de um filho, sem JavaScript?**
> Com o seletor `:has()` do CSS (no Tailwind, `has-checked:`): o `<label>` de um rádio fica com a borda azul quando o rádio de dentro está marcado. Antes do `:has()`, isso exigia estado no React ou truques com seletores irmãos.

**Por que não transmitir uma informação só pela cor?**
> Porque cerca de 8% dos homens têm algum tipo de daltonismo, e leitores de tela não leem cores. O valor de uma entrada vem em verde com "+", e o de uma saída em vermelho com "−": o sinal diz o mesmo que a cor. O estornado, além de cinza, vem riscado e com o selo "Estornado". É um critério das WCAG (1.4.1, uso da cor).

**Estornar ou excluir um lançamento financeiro?**
> Estornar: o lançamento continua registrado, marcado como estornado, com quem, quando e por quê, e deixa de contar no saldo. Excluir apagaria a trilha de auditoria, e o histórico de um caixa precisa explicar cada mudança. A tela mostra isso (o valor riscado, o quadro do estorno) e só oferece o estorno a quem tem a permissão (o Pastor); a API confere de novo.

**Quando extrair um componente compartilhado, e como manter a interface de quem já o usava?**
> Quando o mesmo comportamento aparece de novo (os botões Baixar/Imprimir do certificado e do recibo; a paginação de membros e de lançamentos). O componente genérico recebe o que muda (a função que busca o PDF, o nome do que é contado), e o antigo vira um invólucro fino com a mesma assinatura (`SegundaViaDoCertificado({ numero })` passa a renderizar o `AcoesDoPdf`): quem o usava não muda nada. Depois, roda-se de novo o teste das telas antigas.

**O que fazer com um componente que ninguém mais usa?**
> Apagar. Código morto confunde quem lê, aparece em buscas e precisa ser mantido sem servir para nada; o histórico do Git guarda a versão antiga, se um dia for preciso. O build confirma a remoção: se alguém ainda o importasse, falharia.

### Aula 8.4B: Relatório financeiro e fechamento do mês

**Como invalidar o cache de várias telas depois de uma mutação, sem acoplar uma à outra?**
> Com chaves hierárquicas no TanStack Query. A invalidação compara pelo prefixo: `invalidateQueries({ queryKey: ["lancamentos"] })` derruba todas as chaves que começam com `"lancamentos"`. Os relatórios (`["lancamentos", "relatorio-mensal", filtros]`) e os fechamentos ficam debaixo desse prefixo, então o formulário de lançamento invalida os relatórios sem saber que eles existem, e fechar um mês atualiza a lista de lançamentos.

**Por que não usar `Date` para representar o mês de um relatório?**
> Porque `Date` é um instante, com fuso horário, e um mês do calendário é um valor como `{ ano, mes }`. Com `Date`, aparecem o `getMonth()` começando em 0, o fuso empurrando "1º de novembro 00:00" para 31 de outubro e o horário de verão. Um tipo pequeno e explícito, com funções puras para o mês anterior e o seguinte (tratando a virada do ano), evita essa classe de bugs.

**O que é um comparador e qual é o contrato dele?**
> Uma função `(a, b) => number` que devolve um número negativo se `a` vem antes, zero se são equivalentes e positivo se `a` vem depois. É o contrato do `sort`/`toSorted`, e serve também para comparações avulsas (`compararMeses(a, b) > 0`).

**`campo?: string` ou `campo: string | null` num tipo de resposta?**
> `?` diz que a propriedade pode não existir no objeto. `| null` diz que ela sempre existe e o valor pode ser nulo. Para uma API que sempre manda o campo (como os dados da reabertura de um fechamento), `| null` descreve o contrato com exatidão.

**Como fazer uma página ficar boa impressa?**
> Com `@media print`, que no Tailwind é a variante `print:`: esconder o que é de navegação (menu, filtros, botões), tirar sombras e fundos e aproveitar a largura da folha. O `window.print()` abre o diálogo do navegador, que também salva em PDF, sem biblioteca. O navegador não imprime cores de fundo por padrão; para o que é informação, como as barras, `print-color-adjust: exact`.

**Como fazer um gráfico de barras simples sem biblioteca?**
> Uma `<div>` de fundo com outra dentro, de `width` em porcentagem do maior valor (`style`, porque o valor é calculado em tempo de execução). A barra leva `aria-hidden`, e o número fica em texto ao lado. Uma biblioteca de gráficos só se paga com eixos, interação ou muitos tipos de gráfico.

**`sort` ou `toSorted`?**
> O `sort` ordena no lugar e devolve o mesmo array, alterado. O `toSorted` (ES2023) devolve um array novo. Em React, alterar props ou estado no lugar é um bug clássico, porque a referência não muda e o React não percebe; com a lista `readonly`, o TypeScript nem deixa usar o `sort`. Os irmãos são `toReversed`, `toSpliced` e `with`.

**Por que não montar nomes de classe do Tailwind com template string?**
> Porque o Tailwind gera o CSS lendo o código-fonte como texto e procurando classes inteiras. `` `text-${cor}-700` `` nunca aparece inteiro no código, e a classe some do CSS final. Passa-se ou mapeia-se a classe completa (`"text-red-700"`).

**Como deixar um botão de alternar acessível?**
> Com `aria-pressed="true"` ou `"false"` num `<button>`: o leitor de tela anuncia "pressionado". A variante `aria-pressed:` do Tailwind estiliza a partir do mesmo atributo, e o estado visual e o acessível nunca divergem. Um `role="group"` com `aria-label` dá nome ao conjunto.

**Para que serve a prop `key` além das listas?**
> Para dizer ao React que um componente é outro: quando a `key` muda, ele desmonta o antigo e monta um novo, com o estado zerado. É o jeito idiomático de resetar um componente (trocar de igreja, recomeçar um formulário), em vez de um `useEffect` que copia props para o estado.

**Por que o `useState(props.x)` não acompanha a prop, e como a `key` resolve?**
> O argumento do `useState` é só o valor inicial, lido na primeira montagem. Se o estado nasce de uma prop, a `key` precisa mudar sempre que esse valor inicial deixa de valer, e não só quando a prop muda. No fechamento, a `key` só com o mês proposto falhava: com novembro proposto, a pessoa voltava para outubro e fechava, e o proposto continuava novembro, então a tela ficava presa na confirmação de outubro. Com o tamanho da lista na `key`, todo fechamento recria o formulário.

**Como fazer a confirmação de uma ação irreversível?**
> Em dois passos na própria tela, mostrando as consequências (os totais que vão ficar gravados), com botões explícitos de confirmar e de cancelar, e voltando ao primeiro passo se a pessoa muda a escolha. O `window.confirm` é bloqueante, não tem estilo e não mostra informação. O backend continua validando, porque a confirmação é experiência de uso.

**Onde fica o estado de uma mensagem de sucesso?**
> No componente que continua existindo depois da ação. Se o formulário que fez a ação é recriado ou desmontado, um estado dentro dele se perde; por isso o aviso sobe para o painel, e o formulário recebe um callback (`aoConcluir`).

**Por que devolver a promessa do `invalidateQueries` no `onSuccess`?**
> Porque a mutação só é dada como concluída depois que essa promessa termina. O `isPending` passa a cobrir o recarregamento dos dados, e a tela não mostra um instante com o sucesso e a lista velha.

**Se a regra "fechar em ordem" está no backend, por que o front calcula o próximo mês?**
> Pela experiência de uso: a tela já propõe o mês certo na maioria dos casos e nem oferece um mês que não terminou. A regra continua sendo do backend, que protege contra qualquer cliente; o front mostra a mensagem do 422. Da mesma forma, esconder "Reabrir" de quem não tem a permissão é interface, não segurança.

**Reabrir apagando o fechamento ou guardando a reabertura?**
> Guardando: o fechamento reaberto continua no histórico, com quem reabriu, quando e por quê, e fechar de novo gera um registro novo. É uma trilha de auditoria; no financeiro, nada some sem rastro.

### Aula 8.5A: Carteirinhas no backend (a foto e o PDF)

**Como validar com segurança um arquivo enviado pelo usuário?**
> Pelo conteúdo, nunca pelo nome nem pelo `Content-Type`, que o cliente escreve como quiser: conferir os bytes mágicos (o JPEG começa com `FF D8 FF`, o PNG com `89 50 4E 47`) e, melhor ainda, decodificar o arquivo com uma biblioteca. Além disso: limitar o tamanho antes de ler o corpo inteiro, guardar com um nome gerado pelo sistema (nunca o enviado, por causa de *path traversal*) e servir com o tipo que o sistema identificou.

**Por que conferir os bytes mágicos não basta?**
> Porque eles provam só o começo do arquivo. Um arquivo com `FF D8 FF` e lixo depois passa na conferência e quebra quem tenta desenhá-lo. No Temple, isso derrubava a carteirinha com 500; a correção foi decodificar a imagem no envio, com a mesma biblioteca que gera o PDF.

**Guardar imagens no banco ou em disco/blob storage?**
> No banco: a transação e o backup vão juntos com os dados, e a publicação é simples; o custo é o banco crescer e cada leitura passar por ele. Em disco ou num *blob storage* (Azure Blob, S3): escala melhor e serve por CDN; o custo é cuidar de duas coisas (arquivo e registro) e da consistência entre elas. Para poucas fotos pequenas, o banco é razoável; para muitos arquivos grandes, *blob storage*.

**Por que uma tabela separada para um dado grande?**
> Para as consultas comuns não arrastarem os bytes. Uma entidade com a imagem embutida é carregada inteira sempre que o EF materializa o objeto completo; numa tabela própria, a foto só é lida quando alguém pede a foto.

**Por que repetir no banco uma regra que já está no domínio?**
> O banco é a última barreira: um script, uma importação, outro sistema ou um bug podem gravar sem passar pelo domínio. A *CHECK constraint* (`DATALENGTH` até 2 MB, o formato entre os valores do enum) e o índice único ("uma foto por membro") valem para qualquer caminho, inclusive duas requisições simultâneas.

**Onde fica uma regra que envolve várias entidades?**
> Num serviço de aplicação (ou num *domain service*), que enxerga todas. A entidade cuida das próprias invariantes (a foto confere o próprio formato); a regra "a carteirinha exige batismo e foto" fica no caso de uso que emite a carteirinha.

**404 ou 422?**
> 404 quando o recurso pedido não existe, ou não é visível para quem pede. 422 quando o recurso existe e o pedido é entendido, mas uma regra de negócio impede a operação. "O membro não existe" é 404; "o membro existe, mas não é batizado" é 422.

**Como evitar gravar dados pela metade quando algo falha no meio?**
> Com o Unit of Work: as mudanças ficam no contexto até o `SaveChanges`, que grava tudo numa transação. Fazendo todas as validações antes dessa chamada, uma falha não deixa nada gravado. Quando a operação envolve sistemas diferentes (banco e arquivo, banco e fila), entram padrões como o *outbox*.

**Quando usar `AsNoTracking`, e quando não?**
> Nas leituras que só devolvem dados (listas, relatórios), porque é mais rápido e gasta menos memória. Sem ele quando a entidade lida vai ser alterada e salva: é o *change tracker* que detecta a mudança e gera o `UPDATE`. Com `AsNoTracking`, a alteração seria ignorada em silêncio.

**Como escolher o tempo de vida de um serviço (Transient, Scoped, Singleton)?**
> Singleton para o que não tem estado (os geradores de PDF) ou tem estado compartilhado e seguro entre threads; Scoped para um por requisição (o `DbContext` e tudo que depende dele); Transient para objetos leves com estado próprio. O erro clássico é um Singleton depender de um Scoped (a "dependência cativa"), que a validação do ASP.NET Core em Development pega ao subir.

**Por que capturar uma exceção específica, e não `Exception`?**
> Para tratar só o caso esperado (a imagem que não decodifica, `DocumentComposeException`) e deixar os inesperados (falta de memória, um bug) chegarem ao tratador global, que registra e responde 500. Capturar tudo transforma um defeito numa resposta "normal", e ele some.

**Como receber um arquivo numa API ASP.NET Core?**
> Com `multipart/form-data` e um parâmetro `IFormFile`, que o `[ApiController]` lê do formulário. Arquivo pequeno vai para a memória; arquivo grande é processado em fluxo. Sempre com limite (`[RequestSizeLimit]`, `[RequestFormLimits]`) e validação pelo conteúdo.

**Por que limitar o tamanho na borda, se a regra de negócio já limita?**
> Porque a regra de negócio só roda depois de o corpo inteiro ser lido. O limite na rota recusa logo no começo, sem gastar memória e banda com um envio abusivo: uma proteção básica contra negação de serviço.

**Qual é a diferença entre `inline` e `attachment` no `Content-Disposition`?**
> O `attachment` pede ao navegador para baixar o arquivo, com o `filename` sugerido. Sem o cabeçalho, ou com `inline`, o navegador tenta mostrar (a imagem na página, o PDF no visualizador). No ASP.NET Core, o `File(bytes, tipo)` sem nome não manda o `attachment`; o `File(bytes, tipo, nome)` manda.

**`PUT` ou `POST` para enviar a foto do membro?**
> `PUT`, porque o recurso é um só ("a foto do membro") e repetir o envio deixa o mesmo estado final: é idempotente. O `POST` cria um item novo a cada chamada, como cada certificado emitido. Pela mesma lógica, a carteirinha, que não grava nada, é um `GET`.

**Spy, stub ou fake: qual usar?**
> Stub para controlar uma resposta (o conferidor dizendo "não consigo ler"); spy para verificar o que foi enviado a uma dependência (os dados que foram para o gerador do PDF); fake para um comportamento real simplificado (o repositório com uma lista). Um mesmo teste costuma combinar os três.

**O que fazer quando o teste falha por causa do cenário, e não do código?**
> Corrigir o cenário, sem afrouxar a regra. Na referência, a secretária dos testes não estava ligada a um membro, e o escopo real recusou: o código estava certo. Um teste sociável que falha assim está documentando uma regra que o autor do teste esqueceu.

**Como testar algo que depende de uma biblioteca externa (PDF, decodificador de imagem)?**
> Em duas camadas: o serviço com um dublê da interface (rápido e determinístico) e a implementação real à parte, com arquivos de verdade, num teste de integração ou contra a API rodando.

### Aula 8.5B: A foto e a carteirinha na tela

**Como mostrar uma imagem que vem de uma rota autenticada por token?**
> Buscando a imagem pelo cliente HTTP, que põe o token no cabeçalho, como `Blob`, e convertendo para um endereço que o `<img>` aceite: `URL.createObjectURL` (o `blob:`, que precisa ser liberado) ou `FileReader.readAsDataURL` (o `data:`, sem limpeza). Um `<img src>` direto não manda o `Authorization`; só funciona com autenticação por cookie, que o navegador manda sozinho.

**Qual é a diferença entre `blob:` e `data:`?**
> O `blob:` é um endereço curto que aponta para os bytes na memória; é síncrono, mas a memória fica presa até o `revokeObjectURL`. O `data:` leva os bytes em base64 no próprio texto, uns 33% maior, e não há nada para liberar. Para arquivos grandes e passageiros (um PDF baixado), `blob:`; para imagens pequenas que ficam na tela e no cache, `data:` simplifica.

**Por que liberar um `blob:` num efeito pode dar errado?**
> Criar o endereço num `useEffect` e guardar com `setState` faz o componente renderizar duas vezes à toa (o lint do React avisa). Criar com `useMemo` e liberar na limpeza do efeito quebra no `StrictMode`, que monta, desmonta e monta o efeito de novo em desenvolvimento: a limpeza libera o endereço que o `useMemo` continua devolvendo. Um recurso que precisa ser liberado pede um dono claro do ciclo de vida.

**Como enviar um arquivo com o Axios ou o `fetch`?**
> Com um `FormData` e `append("campo", arquivo)`, sem escrever o `Content-Type`: quem monta o corpo multipart põe a fronteira (`boundary`) no cabeçalho. Escrever `multipart/form-data` à mão, sem a fronteira, é um bug clássico, e o servidor não consegue separar as partes. O nome do campo precisa bater com o do servidor (o `IFormFile foto`).

**Validar o arquivo no front ou no back?**
> Nos dois, com papéis diferentes. No front, para a experiência: o tipo e o tamanho na hora, sem esperar o envio. No back, para a segurança: os bytes de verdade, porque o `type` do navegador vem da extensão e qualquer cliente pode mandar qualquer coisa. A regra do back é a que vale.

**Como estilizar um `<input type="file">`?**
> Escondendo o `<input>` de um jeito que continue acessível (`sr-only`, nunca `display: none`) e estilizando o `<label>` que o envolve: clicar no `label` abre a janela. O `accept` filtra a janela de escolha, mas é só sugestão: a pessoa pode escolher "Todos os arquivos", e a validação continua no código.

**Por que escolher o mesmo arquivo de novo não dispara o `change`?**
> Porque o valor do campo não mudou. Limpar o `value` do `<input>` depois de ler o arquivo resolve: a próxima escolha, mesmo do mesmo arquivo, é uma mudança.

**Qual é a diferença entre `alt` vazio e `alt` ausente?**
> O `alt=""` declara a imagem como decorativa (o papel acessível vira `presentation`), e o leitor de tela a pula. Sem o atributo, o leitor tenta anunciar alguma coisa, muitas vezes o endereço da imagem. Uma miniatura ao lado de um nome já escrito é decorativa.

**Dois componentes precisam do mesmo dado do servidor. Como evitar duas requisições?**
> Com um cache por chave, como o do TanStack Query: os dois usam a mesma chave, a requisição é feita uma vez e compartilhada, e a invalidação atualiza os dois. Sem a biblioteca, seria preciso subir o estado para o pai ou usar um contexto.

**Por que agrupar estados relacionados num objeto só?**
> Para que mudem juntos e nunca fiquem fora de sincronia. Com dois `useState` para o arquivo e a prévia, há combinações impossíveis (o arquivo novo com a prévia velha); com `{ arquivo, previa } | null`, essa combinação fica irrepresentável.

**Componente que lê as permissões sozinho ou que recebe por props?**
> Por props, quando dá: o componente fica mais simples de entender, reaproveitar e testar, sem depender do contexto de autenticação. A página, que já conhece o usuário, decide e passa o resultado.

**Como testar um upload de arquivo no React?**
> Com o `userEvent.upload(campo, arquivo)`, criando o arquivo com `new File([...], nome, { type })` e achando o campo pelo rótulo. A API falsa (MSW) confere o que foi enviado. O `applyAccept: false` simula a pessoa que escolheu "Todos os arquivos".

**Por que duas implementações de `File` causam problema num teste?**
> Porque o `instanceof` compara a classe, e não a forma: um `File` do jsdom não é um `File` do Node, mesmo com a mesma API. No teste, o `request.formData()` do MSW recusou o arquivo do jsdom; a saída foi conferir o corpo serializado da requisição.

---

## Módulo 9: Qualidade

### Aula 9.1A: Testes no backend com xUnit

**Como você testa um código que depende da data de hoje?**
> Tirando o relógio de dentro do código. Na Application, o `TimeProvider` chega pela injeção de dependências, e nos testes entra o `FakeTimeProvider`. Nas entidades, que não têm injeção, o "hoje" ou o "agora" entra por parâmetro. `DateTime.Now` espalhado pelo código deixa os testes instáveis: passam hoje e falham amanhã.

**O que é uma dependência escondida?**
> Algo de que o código depende sem que isso apareça na assinatura: o relógio, uma variável global, um `static` com estado, um arquivo lido direto. Ela deixa o código difícil de testar e de entender. Trazê-la para o construtor ou para os parâmetros torna o contrato honesto.

**Qual é a diferença entre `GetUtcNow()` e `GetLocalNow()`?**
> O primeiro é o instante em UTC, para gravar e comparar momentos. O segundo é o mesmo instante no fuso local, para as regras de calendário ("hoje", "este mês"). Misturar os dois gera os bugs da meia-noite.

**Qual é a diferença entre `[Fact]` e `[Theory]`?**
> O `[Fact]` é um teste sem parâmetros, que deve ser sempre verdade. O `[Theory]` é parametrizado: recebe dados pelo `[InlineData]` (ou `[MemberData]`/`[ClassData]`) e roda uma vez para cada conjunto, com cada execução separada no relatório.

**O que é o padrão AAA?**
> Arrange, Act, Assert: monta o cenário, executa **uma** ação e confere o resultado. Um teste com várias ações intercaladas com asserts testa várias coisas e, quando falha, não diz qual quebrou.

**Como o xUnit isola os testes?**
> Criando uma instância nova da classe de testes para cada teste. Por isso não há `[SetUp]`: o construtor faz esse papel, e o `IDisposable` (ou `IAsyncLifetime`) faz o do `[TearDown]`. Um teste nunca vê os campos alterados por outro.

**O que mudou do xUnit 2 para o v3?**
> O projeto de testes virou um executável (`OutputType Exe`) que roda no próprio processo, sobre o Microsoft.Testing.Platform, sem depender do VSTest. No SDK do .NET 10, o `global.json` precisa de `"test": { "runner": "Microsoft.Testing.Platform" }` para o `dotnet test` aceitar. O v3 traz também o `TestContext.Current`, com o `CancellationToken` do teste.

**Onde ficam os dados de teste repetidos?**
> Numa classe de fábricas: o padrão **Object Mother** (ou o **Test Data Builder**, quando é preciso variar muitos campos). Ela devolve um objeto novo a cada chamada, para os testes não dividirem estado, e cada teste muda só o que importa para ele.

**O que vale testar numa entidade de domínio?**
> As regras e os limites: o dia exato do aniversário, o 29/02, a data igual a hoje, o texto em branco. E que uma operação recusada **não altera o estado**. Getters e setters triviais não valem o teste.

**Como testar um tipo `internal`?**
> Com o `InternalsVisibleTo`, que dá acesso aos tipos internos só para o assembly de testes, em vez de torná-los `public`. Mas só vale para o `internal` com regras próprias; detalhes privados se testam pela API pública que os usa.

**O que é o `FakeTimeProvider`?**
> Um `TimeProvider` falso, do pacote `Microsoft.Extensions.TimeProvider.Testing`: começa num instante escolhido e só anda quando o teste chama `Advance` ou `SetUtcNow`. Controla também os timers e o `Task.Delay` feitos pelo `TimeProvider`, o que permite testar expirações sem esperar.

**Por que não usar `decimal` no `[InlineData]`?**
> Os argumentos de atributo precisam ser constantes, e o `decimal` não pode ser constante de atributo. As saídas são passar `string` e converter com `CultureInfo.InvariantCulture`, ou usar `[MemberData]`/`TheoryData<decimal, string>`.

**Por que a cultura importa nos testes?**
> `Parse`, `ToString` e a formatação de datas dependem da cultura do sistema: em `pt-BR`, `decimal.Parse("1250.50")` dá 125050. Um teste que passa na máquina em português pode falhar no servidor de CI em inglês. Nos testes, use `CultureInfo.InvariantCulture` ou fixe a cultura.

**Por que mudar um campo só em cada teste de validação?**
> Para o teste falhar pelo motivo certo. Com dois campos inválidos, o teste do nome continua passando mesmo que a regra do nome seja apagada. Parte-se de um objeto válido e estraga-se só o campo testado (com `with`, num `record`).

**Quais são os tipos de dublê de teste?**
> Na classificação de Gerard Meszaros: **dummy** (só preenche um parâmetro), **stub** (devolve respostas prontas), **spy** (anota como foi chamado), **mock** (vem com expectativas de chamada e falha sozinho) e **fake** (uma implementação simplificada que funciona, como um repositório com uma lista).

**Dublês escritos à mão ou biblioteca de mocks?**
> À mão, são código C# comum, fáceis de ler e depurar, e o compilador avisa quando a interface muda; o custo é implementar os métodos não usados. As bibliotecas (Moq, NSubstitute) são mais rápidas para interfaces grandes, mas levam a verificar chamadas em vez do resultado, o que deixa os testes frágeis a refatorações.

**Teste de unidade solitário ou sociável?**
> O solitário substitui todas as dependências. O sociável substitui só o que é lento ou externo (banco, rede, relógio) e usa as classes vizinhas de verdade. O sociável quebra menos em refatorações e pega erros entre as peças.

**Por que o dublê lança `NotSupportedException` em vez de devolver vazio?**
> Para falhar alto. Um valor padrão silencioso pode fazer o teste passar por um caminho que ninguém preparou; a exceção avisa na hora que o código passou a usar algo que o teste não previu.

**Por que testar que nada foi salvo?**
> Porque "lançou a exceção" não basta: o serviço poderia ter gravado algo antes de lançar. Conferir um spy da unidade de trabalho (`VezesQueSalvou == 0`) prova que a operação recusada não deixou rastro.

**Por que nunca `async void` num teste, e por que o `await` no `Assert.ThrowsAsync`?**
> Com `async void`, o xUnit não tem uma `Task` para esperar, e a exceção se perde: o teste passa mesmo quebrado. Sem o `await`, o `ThrowsAsync` devolve uma `Task` que ninguém espera, e o teste termina antes de conferir qualquer coisa.

**Como saber se os testes realmente protegem uma regra?**
> Com um teste de mutação: quebrar a regra de propósito (trocar um `<` por `>`) e ver os testes falharem. Um teste que não falha nem com a regra quebrada não protege nada. Ferramentas como o Stryker.NET automatizam isso; a cobertura de linhas sozinha não garante.

### Aula 9.1B: Testes no frontend com Vitest

**Por que o Vitest num projeto Vite, e não o Jest?**
> O Vitest usa o pipeline do próprio Vite: TypeScript, JSX, ESM e `import.meta.env` funcionam sem configuração, enquanto o Jest pede `ts-jest` ou Babel e sofre com ESM. A API é compatível com a do Jest (`describe`, `it`, `expect`, e `vi` no lugar de `jest`), e o modo *watch* reaproveita o grafo de módulos do Vite.

**Qual é a diferença entre `toBe` e `toEqual`?**
> O `toBe` compara com `Object.is`: valores primitivos e a mesma referência. O `toEqual` compara o conteúdo, recursivamente: objetos e arrays. O `toStrictEqual` confere também as propriedades `undefined` e a classe. Usar `toBe` num objeto criado pela função falha mesmo com o conteúdo igual.

**Como testar um código que usa a data de hoje no JavaScript?**
> Com os *fake timers*: `vi.useFakeTimers()` e `vi.setSystemTime(...)` trocam o `Date` e os timers por versões controladas, e o `vi.useRealTimers()` no `afterEach` devolve o relógio real. É o papel do `FakeTimeProvider` do .NET, só que trocando o global em vez de injetar.

**O que é o jsdom e qual é a limitação dele?**
> Uma implementação do DOM e de várias APIs do navegador em JavaScript, rodando no Node. Não tem layout nem CSS de verdade (tamanhos, posições, `first-letter:uppercase`), nem `window.print()`. Ele aplica, porém, regras do navegador como o CORS. Para o que depende de layout, há os testes em navegador real (modo browser do Vitest, Playwright).

**Onde ficam os arquivos de teste no front?**
> O mais comum no ecossistema Vite/Jest é ao lado do arquivo testado (`formatos.ts` e `formatos.test.ts`): quem abre o arquivo vê que ele tem teste, e uma mudança de pasta leva os dois juntos. A preparação comum e os auxiliares ficam numa pasta própria (`src/testes/`).

**Por que testar os esquemas de validação separados dos formulários?**
> Porque são funções puras: rodam em milissegundos, sem DOM, e cada regra vira uma linha de tabela. O teste do formulário fica só para a ligação (a mensagem aparece embaixo do campo, o envio é barrado), sem repetir todas as regras.

**`parse` ou `safeParse`?**
> O `parse` lança um `ZodError` com dados inválidos e devolve os dados transformados com dados válidos. O `safeParse` nunca lança: devolve uma união `{ success: true, data }` ou `{ success: false, error }`, que o `if (resultado.success)` estreita. Para dados de fora (localStorage, `state` da navegação), o `safeParse`.

**Para que serve o `as const` numa tabela de testes?**
> Para travar cada linha no tipo mais estreito: `"Diacono"` em vez de `string`, tuplas `readonly` em vez de arrays. Assim a tabela passa pelo compilador como argumento de uma função que exige um tipo literal (`TipoCargo`), e o teste também é conferido pelos tipos.

**Qual é a filosofia da Testing Library?**
> Testar como a pessoa usa: procurar pelo que aparece na tela (papel, rótulo, texto) e agir como ela age (clicar, digitar), sem olhar estado interno nem detalhes de implementação. O teste sobrevive a refatorações, ao contrário do *shallow rendering* do antigo Enzyme.

**Por que preferir `getByRole`?**
> Porque é como as tecnologias assistivas encontram os elementos: pelo papel (`button`, `navigation`) e pelo nome acessível (texto, `aria-label`). Um teste com `getByRole` só passa se o elemento for de fato acessível, então ele cobra a acessibilidade de graça. O `getByTestId` é o último recurso.

**Qual é a diferença entre `getBy`, `queryBy` e `findBy`?**
> O `getBy` lança um erro se não encontrar, para o que deve estar na tela agora. O `queryBy` devolve `null`, para afirmar a ausência. O `findBy` devolve uma `Promise` e tenta de novo até um tempo limite, para o que aparece depois de algo assíncrono (resposta da API, validação).

**`fireEvent` ou `userEvent`?**
> O `fireEvent` dispara um evento DOM isolado. O `userEvent` simula a interação completa (foco, teclado, ponteiro, na ordem do navegador) e respeita o `disabled` e o `readonly`. É o recomendado; toda ação dele é assíncrona e precisa de `await`.

**O que é uma função espiã (`vi.fn()`) e quando usar?**
> Uma função falsa que registra as chamadas e os argumentos (`toHaveBeenCalledWith`, `toHaveBeenNthCalledWith`, `not.toHaveBeenCalled`). Serve para testar contratos de callback, como o `aoMudar` de um componente controlado. Use na fronteira do componente (as props), não para trocar módulos internos sem necessidade.

**Como testar um componente controlado?**
> O teste faz o papel do pai: passa o valor pelas props, espiona o callback com `vi.fn()` e usa o `rerender` para simular o pai atualizando o valor. Assim ele confere as duas metades do contrato: o componente avisa a mudança e mostra o que recebe.

**Como simular a API nos testes do front?**
> Com o MSW, que intercepta na camada de rede: o cliente HTTP, os interceptores e o tratamento de erro rodam como na produção, e só a resposta é falsa. O `vi.mock` no módulo da API é mais simples, mas deixa de fora justamente essas partes. As mesmas rotas falsas servem no navegador, durante o desenvolvimento.

**Por que o MSW deve falhar com uma chamada não prevista?**
> Para que um componente que passou a chamar uma rota nova não passe despercebido nem vá para a rede de verdade. No MSW 3, `server.listen({ onUnhandledFrame: "error" })` (no MSW 2, `onUnhandledRequest`). É o mesmo princípio de falhar alto dos dublês do backend.

**Por que o jsdom bloqueou as respostas do MSW, e como resolver?**
> Porque o jsdom aplica o CORS: a página de teste fica em `http://localhost:3000`, a API em outra origem, e as respostas falsas não trazem o `Access-Control-Allow-Origin`. O Axios vê "Network Error". A saída limpa é pôr a página do teste no endereço da API (`environmentOptions.jsdom.url`), e aí não existe CORS.

**Como testar o estado de carregamento de uma tela?**
> Segurando a resposta com uma `Promise` que o teste resolve quando quer: a rota falsa espera a `Promise`, o teste confere a tela no meio (botão desligado, "Entrando…") e então libera. É determinístico, ao contrário de um `delay` de tempo, que deixa o teste lento e instável.

**Como testar um componente que depende de Router, React Query e Context?**
> Com uma função auxiliar que renderiza a tela com os provedores de verdade: um `QueryClient` novo por teste (`retry: false`), um `createMemoryRouter` com as rotas mínimas (as de destino podem ser falsas) e o provedor de autenticação. O teste confere para onde a navegação levou e o que ficou guardado.

**Por que limpar entre os testes (`cleanup`, `resetHandlers`, `localStorage.clear`)?**
> Porque, no Vitest, os testes de um arquivo dividem o mesmo ambiente: a tela renderizada, as rotas acrescentadas ao MSW e o `localStorage` do jsdom continuariam lá para o teste seguinte. Sem `globals: true`, nem o `cleanup` da Testing Library roda sozinho.

**Teste de unidade, de integração ou ponta a ponta?**
> Unidade: funções e esquemas. Integração: uma tela com o estado, o cliente HTTP e o roteador juntos, só com a API falsa. Ponta a ponta: navegador e API reais (Playwright, Cypress). O "troféu de testes" (Kent C. Dodds) põe o maior peso na integração, pela relação entre confiança e custo.

### Aula 9.2: Revisão de boas práticas, integração contínua e próximos passos

**Quais são os pontos fortes e fracos do seu projeto?**
> Ter a resposta pronta, com exemplos. Fortes: camadas com a dependência para dentro, entidades que se protegem, validação em duas camadas, rotas fechadas por padrão, escopo aplicado no banco (com 404 para não revelar dados), regras repetidas no banco, testes nas duas pontas e CI. Fracos, com honestidade: as permissões só mudam no próximo login, não há limite de tentativas por endereço, faltam testes de integração da API e o JavaScript é um arquivo só. Apontar os próprios pontos fracos, com a proposta de correção, mostra maturidade.

**O que é integração contínua?**
> Integrar as mudanças no ramo principal com frequência, com cada integração verificada automaticamente (build e testes) numa máquina limpa. O objetivo é achar o problema minutos depois de criado, e não semanas depois, na hora de publicar. Ela pega o esquecimento (não rodou os testes), o "na minha máquina funciona" e a mudança de outra pessoa.

**Qual é a diferença entre CI e CD?**
> CI é compilar e testar a cada mudança. CD pode ser *Continuous Delivery* (todo commit aprovado fica pronto para publicar, com um botão) ou *Continuous Deployment* (todo commit aprovado é publicado, sem intervenção humana).

**Como é a estrutura de um workflow do GitHub Actions?**
> Um YAML em `.github/workflows/`: `on` diz quando roda (push, pull request, agenda), `jobs` são os trabalhos (cada um numa máquina nova, em paralelo, a menos que um dependa do outro com `needs`) e `steps` são os passos em ordem, com `uses` (uma *action* pronta, fixada por versão) ou `run` (um comando). Se um passo falha, o job para e fica vermelho.

**Por que `npm ci` na CI, e não `npm install`?**
> O `ci` apaga a `node_modules` e instala exatamente o que está no lockfile, falhando se o `package.json` e o lock discordarem. O `install` pode atualizar o lock e instalar versões diferentes. Na CI, queremos reprodutibilidade: testar o que está no Git.

**Como proteger um pipeline de CI?**
> Segredos nos *secrets* do repositório, nunca no código nem no YAML; o token do workflow com o mínimo de permissão (`permissions: contents: read`); as *actions* de terceiros fixadas por versão (ou, com mais rigor, pelo hash do commit); e cuidado com workflows disparados por pull requests de fora, que não devem ter acesso aos segredos.

**O que faz um pipeline de CI ser bom?**
> Rápido (jobs em paralelo, cache das dependências, os passos baratos primeiro), confiável (sem testes instáveis, que ensinam a equipe a ignorar o vermelho) e bloqueante (com a proteção do ramo, nada entra no `main` com a CI vermelha).

**Por que rodar a CI em Linux se a equipe usa Windows?**
> Porque as máquinas Linux são as mais rápidas e baratas, e é onde a maioria das APIs roda em produção. A CI vira também um teste de portabilidade: maiúsculas e minúsculas nos caminhos, quebras de linha, binários nativos por sistema (o lockfile precisa ter os pacotes de Linux para o `npm ci`).

**Como você prioriza a dívida técnica?**
> Escrevendo cada item com o problema, a proposta e o tamanho, e ordenando pelo risco: primeiro segurança (permissões que demoram a valer, força bruta no login), depois o que reduz o risco das próximas mudanças (testes de integração), depois desempenho e experiência. Decisões de negócio em aberto vão para quem usa o sistema, e não para o código.

---

## Módulo 10: Evolução

### Aula 10.1: Segurança (os perfis a cada requisição, o limite no login e o relógio do token)

**Um JWT foi emitido com um perfil que depois foi retirado. O que acontece?**
> Se as permissões estão dentro do token, elas continuam valendo até ele vencer: o JWT é assinado, não pode ser alterado, e o servidor não guarda estado para revogá-lo. As saídas: ler as permissões do banco a cada requisição, conferir um carimbo de segurança (o *security stamp* do Identity) que muda junto com os perfis, ou tokens curtos com *refresh token*. Cada uma troca imediatismo por custo.

**Autenticação ou autorização?**
> A autenticação responde "quem é você?" (o token válido e assinado). A autorização responde "o que você pode fazer?" (perfis, permissões, escopo). Um usuário pode estar autenticado e sem autorização nenhuma, como o membro desativado com um token ainda válido.

**JWT é *stateless*. Ler o banco a cada requisição não contradiz isso?**
> Em parte, e é uma troca consciente: o token continua dispensando a sessão no servidor para a identidade, e as permissões, que mudam, vêm do banco. A consulta é pequena e pode ganhar um cache curto se o volume pedir, aceitando esse atraso na revogação.

**O que é o `IClaimsTransformation`?**
> Um ponto de extensão do ASP.NET Core que roda depois da autenticação e antes da autorização, em cada requisição autenticada, e pode acrescentar ou trocar claims do usuário. É o lugar para enriquecer a identidade com dados que não estão no token. Pode ser chamado mais de uma vez por requisição, então precisa ser idempotente (uma marca na identidade criada resolve).

**Como o `RequireRole` enxerga perfis de mais de uma identidade?**
> O `ClaimsPrincipal` pode ter várias `ClaimsIdentity`, e o `IsInRole` procura em todas, cada uma com o seu `RoleClaimType`. Por isso dá para acrescentar uma identidade só com os perfis do banco, sem mexer na do token. E por isso o token não pode continuar com os perfis: o `RequireRole` passaria por ele.

**O que vai dentro de um JWT?**
> O mínimo para identificar a pessoa e validar o token: `sub`, `iss`, `aud`, `exp`, `iat` e, se útil, o nome e o e-mail. O conteúdo é só codificado em base64, não criptografado: qualquer um lê. Nada de segredos, e cuidado com dados que mudam, que ficam congelados até o token vencer.

**Por que não colar um token em sites de decodificação?**
> Porque o token é a credencial: quem o tem age como o usuário até ele vencer, e um site de terceiros pode registrar o que recebe. Decodifique localmente (`atob` no console, um script, a IDE).

**Como proteger um endpoint de login contra força bruta?**
> Em camadas: o bloqueio de conta depois de N erros (contra quem ataca uma conta), o limite por endereço (contra quem tenta uma senha em muitas contas, o *password spraying*), mensagens que não revelam se o e-mail existe e, para casos sérios, CAPTCHA e 2FA.

**Quais algoritmos de rate limiting você conhece?**
> Janela fixa (N por janela, zera na virada; simples, com o pico na virada), janela deslizante (suaviza o pico), balde de fichas (rajadas curtas com média controlada) e concorrência (quantas rodam ao mesmo tempo). No ASP.NET Core: `AddRateLimiter`, `RateLimitPartition` e `[EnableRateLimiting]`.

**Qual status HTTP para limite excedido, e o que mais vai na resposta?**
> O 429 Too Many Requests, com o cabeçalho `Retry-After` e um corpo explicando. O padrão do ASP.NET Core é 503, que é enganoso: o serviço está no ar.

**Qual é o cuidado com o IP do cliente atrás de um proxy?**
> Atrás de um proxy reverso, o `RemoteIpAddress` é o do proxy, e o limite valeria para todos juntos. O IP real vem no `X-Forwarded-For`, que só deve ser aceito de proxies conhecidos (`UseForwardedHeaders` com `KnownProxies`/`KnownNetworks`); sem essa lista, qualquer um forja o cabeçalho.

**Rate limiting na aplicação ou na infraestrutura?**
> Os dois são comuns. Na infraestrutura (gateway, WAF, Nginx), protege antes de chegar à aplicação e vale para todas as instâncias. Na aplicação, conhece as regras de negócio. O limitador do ASP.NET Core conta por instância: com várias instâncias, cada uma tem o seu contador, a menos que se use um armazenamento compartilhado.

**Por que a ordem dos middlewares importa para o limite?**
> O `UseRateLimiter` vem depois do `UseCors`, para o 429 sair com os cabeçalhos do CORS (senão o navegador esconderia a resposta do front), e antes da autenticação, para uma tentativa recusada não custar nada além da contagem.

### Aula 10.2A: As permissões numa fonte só (backend)

**Como evitar que o front e o back divirjam nas regras de permissão?**
> Mantendo a regra num lugar só, no backend, e mandando o resultado para o front: o `/me` traz a lista de permissões calculada. O front só consulta, para esconder o que não pode, e o backend continua barrando. Duplicar a matriz no front é dívida técnica certa.

**Permissões ou perfis no front?**
> Permissões. O front decide a interface pelo que a pessoa pode fazer (`Financeiro.Lancar`), sem saber quais perfis dão isso. Mudar quem tem o quê fica sendo uma mudança só no backend.

**Por que transformar a matriz de permissões em dado, em vez de código?**
> Um dado pode ser percorrido, testado por inteiro e exposto. Com um dicionário, a mesma fonte alimenta as policies (um `foreach`), a resposta do `/me` e os testes de regra ("o Pastor pode tudo", "toda permissão tem alguém").

**O que é autorização baseada em policies no ASP.NET Core?**
> Cada rota pede uma policy com nome de negócio (`[Authorize(Policy = "Financeiro.Lancar")]`), e um lugar só diz o que ela exige (papéis, claims, um `IAuthorizationRequirement`). Mudar a regra não toca nos controllers.

### Aula 10.2B: As permissões do `/me`, o 403 e as páginas sob demanda (frontend)

**Como manter o front atualizado quando as permissões mudam no servidor?**
> Tratando o 403 como sinal de que o estado do front ficou velho: buscar de novo o recurso com as permissões e deixar a interface se ajustar. Outras saídas: intervalos, a volta para a aba, ou um aviso do servidor (WebSocket, SSE). O 403 é o gatilho mais barato, porque só age quando algo mudou.

**Como tratar erros de forma global no TanStack Query?**
> Com o `onError` do `QueryCache` e do `MutationCache`, na criação do `QueryClient`: todo erro de toda consulta e mutação passa por ali. Os `onError` locais continuam para o que é de cada tela.

**O que é *code splitting* e como fazer no React?**
> Dividir o JavaScript em pedaços baixados sob demanda. O ponto de corte é o `import()` dinâmico, que o empacotador transforma num arquivo separado. No React: o `React.lazy` com `<Suspense>`, ou o `lazy` das rotas do React Router. Dividir por rota é o ponto de partida mais comum.

**`React.lazy` ou o `lazy` do React Router?**
> O `React.lazy` carrega quando o componente tenta desenhar e precisa de um `<Suspense>`. O `lazy` do roteador carrega durante a navegação, antes de trocar a tela: a página atual fica visível, e o carregamento aparece no `useNavigation`. Com o roteador de dados, o `lazy` dele é o recomendado.

**O que não deve ser carregado sob demanda?**
> O que toda navegação usa (o layout, os porteiros de rota), o que precisa existir para mostrar um erro (o `ErrorBoundary`) e a própria tela de espera. Dividir demais também custa: cada arquivo é uma requisição.

**Como comunicar carregamento de forma acessível?**
> Com `role="progressbar"` (indeterminado, sem `aria-valuenow`, quando não se sabe quanto falta) e um `aria-label`, e com `aria-busy="true"` na região que vai mudar. Uma animação sozinha não diz nada a quem não a vê.

**Um teste passa sozinho e falha junto com os outros. O que procurar?**
> Estado compartilhado entre os testes: um objeto de módulo alterado (o array de rotas que o React Router modifica ao resolver o `lazy`), um cache global, o `localStorage`, um espião que não foi desfeito. A cura é cada teste criar o seu estado (uma fábrica como o `criarRotas()`) e o `afterEach` desfazer o que é global.

**`vi.fn()` ou `vi.spyOn()`?**
> O `vi.fn()` cria uma função falsa do zero (para callbacks e props). O `vi.spyOn(objeto, "metodo")` grampeia um método que já existe: anota as chamadas e continua chamando o original. Sempre com o `vi.restoreAllMocks()` para desfazer.

**Como testar as rotas de um app React?**
> Com o roteador em memória (`createMemoryRouter`) e o mesmo mapa de rotas do app, começando no endereço que interessa (`initialEntries`). Com o roteador de verdade, o teste pega os porteiros, os redirecionamentos e as páginas sob demanda.

### Aula 10.3: Testes de integração da API (com o LocalDB)

**Teste de unidade ou de integração?**
> O de unidade testa uma peça sozinha, com dublês: é rápido e aponta exatamente onde quebrou. O de integração testa as peças juntas, com o banco e o HTTP de verdade: é mais lento, mas pega o que a unidade não vê (o middleware, a policy na rota, a consulta do EF, a configuração). Os dois se completam: muitos de unidade e alguns de integração nos caminhos que mais importam.

**Como testar uma API ASP.NET Core de ponta a ponta sem subir um servidor?**
> Com o `WebApplicationFactory<Program>` (do `Microsoft.AspNetCore.Mvc.Testing`): ele executa o `Program.cs` de verdade num `TestServer` em memória, e o `CreateClient()` devolve um `HttpClient` ligado a ele. O `ConfigureWebHost` troca o que o teste precisa (o ambiente, a conexão, os serviços); o `UseSetting` entra antes de o `Program.cs` ler a configuração.

**Por que o `Program` precisa de `InternalsVisibleTo` ou de `public partial class Program`?**
> Com os *top-level statements*, o compilador cria a classe `Program` sozinho, como `internal`. O `WebApplicationFactory<Program>` precisa enxergá-la: ou o projeto da API expõe os internos ao projeto de testes, ou declara `public partial class Program;` no fim do arquivo.

**Como isolar os dados entre os testes de integração?**
> Um banco por execução com cada teste criando os próprios dados com valores únicos; limpar as tabelas entre os testes (Respawn); uma transação por teste, desfeita no fim; ou um contêiner por execução (Testcontainers). O importante é nenhum teste depender da ordem ou dos dados de outro.

**O banco em memória do EF (InMemory) serve para teste de integração?**
> Não para o que importa: ele não é relacional, não tem CHECK constraints, índices únicos, transações de verdade nem o SQL que o SQL Server executa. Um teste pode passar nele e falhar no banco real. Para integração, o mesmo motor da produção: o LocalDB, um contêiner, um servidor de teste.

**LocalDB ou Docker nos testes?**
> O LocalDB é o próprio SQL Server (a edição Express): o mesmo motor e o mesmo provedor do EF, então o mesmo comportamento nas consultas e nas constraints. O Docker ganha na infraestrutura: um servidor novo e descartável a cada execução, sem sobras, e o mesmo ambiente na máquina e na CI. Se o código lê a conexão de fora, trocar um pelo outro é pequeno.

**Como compartilhar uma estrutura cara (a API, o banco) entre os testes no xUnit v3?**
> Com uma *assembly fixture* (`[assembly: AssemblyFixture(typeof(X))]`): uma instância para o projeto inteiro, criada antes do primeiro teste e descartada depois do último, entregue pelo construtor das classes. Com o `IAsyncLifetime`, a preparação e o descarte podem ser assíncronos.

**Como testar algo que depende do IP do cliente num servidor de teste?**
> No `TestServer` não há rede nem IP. Um `IStartupFilter` registrado só nos testes põe um middleware no começo do pipeline, que define o `RemoteIpAddress` a partir de um cabeçalho do teste. O código de produção fica igual, e o comportamento por endereço é testado como ele é. Esse cabeçalho nunca pode existir em produção.

**Como rodar testes que precisam de um banco na CI?**
> Com um contêiner de serviço do próprio CI (o `services:` do GitHub Actions) e a string de conexão vinda de uma variável de ambiente; sem a variável, o teste usa o banco local. Uma senha só para esse contêiner passageiro pode ser gerada por execução; a de um banco de verdade iria para os *secrets*.

**Como montar SQL com um nome de objeto (um banco) sem abrir espaço para *SQL injection*?**
> O nome não pode ser parâmetro de um `DROP DATABASE`, então o comando é montado dentro do SQL, com o `QUOTENAME(@nome)` (que põe os colchetes e escapa os caracteres) e executado com `EXEC`. Nunca concatenando o nome no C#.

**Para que serve um filtro de exceção (`catch ... when`)?**
> Para pegar a exceção só quando a condição vale, sem desempilhar quando não vale. Numa espera com prazo, `catch (SqlException) when (agora < limite)` tenta de novo dentro do prazo e, depois dele, deixa a exceção original subir com a mensagem do servidor.

### Aula 10.4: O recorte 3 × 4 e a orientação das fotos

**Como redimensionar ou recortar uma imagem no navegador?**
> Decodificando com `createImageBitmap` (ou um `<img>`), desenhando num `<canvas>` com o `drawImage` de 9 argumentos (o retângulo de origem e o de destino) e exportando com `toBlob` no formato e na qualidade desejados. O servidor recebe um arquivo pequeno e no tamanho certo, sem gastar banda nem processamento com a original.

**O que é a orientação EXIF e por que ela dá problema?**
> Uma anotação nos metadados da foto ("gire 90°") que muitos celulares usam em vez de girar os pixels. Navegadores modernos a aplicam, mas outros programas podem ignorá-la, e a foto aparece deitada. Redesenhar a imagem já girada (`createImageBitmap` com `imageOrientation: "from-image"`) produz um arquivo sem a anotação, em pé de verdade.

**Por que separar o cálculo do desenho?**
> O cálculo é lógica pura: dá para testar com muitos casos, rápido e em qualquer ambiente. O desenho depende de APIs do navegador que o ambiente de teste não tem. Separar a decisão da execução deixa a parte difícil testável e a parte de infraestrutura pequena.

**Por que liberar um `ImageBitmap` com `close()`?**
> Porque ele guarda a imagem decodificada, que ocupa largura × altura × 4 bytes (uma foto de 12 MP, uns 48 MB). O `close()` libera na hora, sem esperar o coletor de lixo; num `finally`, mesmo se o desenho falhar. É o mesmo princípio do `using` com o `IDisposable` no C#.

**O que é um teste de propriedade?**
> Em vez de "este caso dá este resultado", "todo resultado obedece a esta regra" (o recorte é sempre 3 × 4 e nunca sai da foto), conferido para entradas variadas. Bibliotecas como o fast-check geram as entradas sozinhas e encolhem o caso que falhou até o menor exemplo.

**Quando trocar um módulo inteiro nos testes (`vi.mock`)?**
> Quando ele depende de algo que o ambiente de teste não tem (APIs do navegador ausentes no jsdom, hardware, um SDK externo), ou é lento e caro demais. E só na fronteira: a lógica que pode ser testada de verdade fica fora do módulo trocado, com os testes dela.

**O que é o *hoisting* do `vi.mock`?**
> O Vitest move o `vi.mock` para o topo do arquivo, antes dos `import`, para o módulo já estar trocado quando o código testado o importar. Por isso a fábrica do `vi.mock` não pode usar variáveis do arquivo declaradas depois (para isso existe o `vi.hoisted`). O `vi.mocked` só ajusta os tipos para o TypeScript.

**Onde validar o tamanho de um arquivo que é transformado antes do envio?**
> No arquivo que vai de fato, porque a regra protege o servidor, e o servidor recebe o transformado. Validar o original recusaria arquivos que, depois da transformação, seriam aceitáveis. O tipo, ao contrário, vale conferir antes, para não gastar processamento com o que não é imagem.

**O que é a análise de atribuição definitiva do TypeScript?**
> O compilador acompanha os caminhos do código e sabe se uma variável declarada sem valor (`let x: T;`) com certeza foi preenchida antes de ser lida. Com um `return` no `catch`, ele sabe que, depois do `try`, a variável tem valor, sem precisar de `T | null` e de um teste a mais.

---

## Git

**`git rm` × `git rm --cached`?**
> O `git rm` tira o arquivo do controle do Git **e** apaga do disco. O `git rm --cached` só para de rastrear o arquivo e o mantém no disco: é o comando para quando alguém commitou sem querer um arquivo que devia estar no `.gitignore`, como um `.env` ou a `node_modules`.

**Por que usar `git mv` em vez de mover a pasta pelo Windows?**
> O `git mv` já registra a mudança como renomeação, e o histórico do arquivo continua (`git log --follow`). Movendo por fora, o Git até costuma detectar a renomeação depois, mas o `git mv` deixa isso explícito.

**O que significa `RM` no `git status --short`?**
> São duas colunas: a primeira é o índice (*staged*), e a segunda é a pasta de trabalho. O `R` diz que a renomeação já está no índice (feita com `git mv`), e o `M` diz que o arquivo também foi modificado depois disso, numa mudança que ainda não foi para o índice. O `git add` leva a modificação junto.

**Por que a `node_modules` e a `dist` ficam no `.gitignore`?**
> Porque são **geradas**: a `node_modules` sai do `npm install` (ou `npm ci`), e a `dist` sai do `npm run build`. O que vai para o Git é a receita (`package.json` e `package-lock.json`), não o resultado.
