using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Temple.Application.Autenticacao;
using Temple.Application.Comum;
using Temple.Application.Igrejas;
using Temple.Application.Membros;
using Temple.Application.Usuarios;
using Temple.Domain.Enums;

namespace Temple.Tests.Integracao.Infraestrutura;

// Um usuário criado para um teste: quem é, o membro dele e o token do login.
internal sealed record UsuarioDeTeste(Guid Id, Guid MembroId, string Email, string Senha, string Token);

// Os passos que montam o cenário de um teste, pela própria API, como o front faria.
// Cada teste cria os seus dados com nomes e CNPJs únicos: nenhum depende de outro.
internal static class Cenarios
{
    // O mesmo JSON da API: camelCase e os enums como texto.
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    private static readonly EnderecoDto Endereco = new("Rua das Oliveiras", "100", null, "Centro", "São Paulo", "SP", "01001-000");

    // Um cliente sem token, com um endereço próprio: o limite do login não é dividido
    // com os outros testes.
    public static HttpClient ClienteAnonimo(this ApiDeTeste api)
    {
        return api.ClienteNoEndereco(EnderecoSorteado());
    }

    public static HttpClient ClienteNoEndereco(this ApiDeTeste api, string endereco)
    {
        HttpClient cliente = api.CreateClient();
        cliente.DefaultRequestHeaders.Add(EnderecoDoCliente.Cabecalho, endereco);

        return cliente;
    }

    public static HttpClient ClienteCom(this ApiDeTeste api, string token)
    {
        HttpClient cliente = api.ClienteAnonimo();
        cliente.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        return cliente;
    }

    public static async Task<string> EntrarAsync(this ApiDeTeste api, string email, string senha)
    {
        using HttpClient cliente = api.ClienteAnonimo();
        using HttpResponseMessage resposta = await cliente.PostAsJsonAsync(
            "/api/autenticacao/login", new LoginRequest(email, senha), Json, Cancelamento);

        LoginResponse login = await LerAsync<LoginResponse>(resposta);

        return login.Token;
    }

    public static Task<string> EntrarComoPastorAsync(this ApiDeTeste api)
    {
        return api.EntrarAsync(ApiDeTeste.EmailDoPastor, api.SenhaDoPastor);
    }

    public static async Task<IgrejaResponse> CriarMatrizAsync(this ApiDeTeste api, string tokenDoPastor)
    {
        CriarIgrejaRequest pedido = new(
            $"Igreja de Teste {Guid.NewGuid():N}"[..30],
            CnpjUnico(),
            "(11) 3000-0000",
            new DateOnly(2000, 1, 1),
            true,
            Endereco);

        using HttpClient cliente = api.ClienteCom(tokenDoPastor);
        using HttpResponseMessage resposta = await cliente.PostAsJsonAsync("/api/igrejas", pedido, Json, Cancelamento);

        return await LerAsync<IgrejaResponse>(resposta);
    }

    public static async Task<MembroResponse> CriarMembroAsync(this ApiDeTeste api, string tokenDoPastor, Guid igrejaId)
    {
        CriarMembroRequest pedido = new("Membro de Teste", new DateOnly(1990, 5, 20), Endereco, igrejaId, TipoCargo.Membro, null);

        using HttpClient cliente = api.ClienteCom(tokenDoPastor);
        using HttpResponseMessage resposta = await cliente.PostAsJsonAsync("/api/membros", pedido, Json, Cancelamento);

        return await LerAsync<MembroResponse>(resposta);
    }

    // Um membro da igreja, com um usuário ligado a ele, já com o login feito.
    public static async Task<UsuarioDeTeste> CriarUsuarioAsync(
        this ApiDeTeste api, string tokenDoPastor, Guid igrejaId, params Perfil[] perfis)
    {
        MembroResponse membro = await api.CriarMembroAsync(tokenDoPastor, igrejaId);
        string email = $"usuario-{Guid.NewGuid():N}@integracao.test";
        string senha = SenhasDeTeste.Nova();

        CriarUsuarioRequest pedido = new("Usuário de Teste", email, senha, membro.Id, perfis);

        using HttpClient cliente = api.ClienteCom(tokenDoPastor);
        using HttpResponseMessage resposta = await cliente.PostAsJsonAsync("/api/usuarios", pedido, Json, Cancelamento);
        UsuarioResponse usuario = await LerAsync<UsuarioResponse>(resposta);

        string token = await api.EntrarAsync(email, senha);

        return new UsuarioDeTeste(usuario.Id, membro.Id, email, senha, token);
    }

    // Lê a resposta como T. Um erro aqui é do cenário, e não do que o teste confere:
    // a mensagem mostra o status e o corpo, para achar o problema rápido.
    public static async Task<T> LerAsync<T>(HttpResponseMessage resposta)
    {
        if (!resposta.IsSuccessStatusCode)
        {
            string corpo = await resposta.Content.ReadAsStringAsync(Cancelamento);
            throw new InvalidOperationException($"{Pedido(resposta)} respondeu {(int)resposta.StatusCode}: {corpo}");
        }

        T? conteudo = await resposta.Content.ReadFromJsonAsync<T>(Json, Cancelamento);

        if (conteudo is null)
        {
            throw new InvalidOperationException($"A resposta de {Pedido(resposta)} veio vazia.");
        }

        return conteudo;
    }

    // "POST http://localhost/api/usuarios", para as mensagens de erro do cenário.
    private static string Pedido(HttpResponseMessage resposta)
    {
        return resposta.RequestMessage is HttpRequestMessage pedido
            ? $"{pedido.Method} {pedido.RequestUri}"
            : "A requisição";
    }

    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    // 12 letras ou números e 2 dígitos: o formato que o validador aceita, diferente a cada chamada.
    private static string CnpjUnico()
    {
        return Guid.NewGuid().ToString("N").ToUpperInvariant()[..12] + "00";
    }

    private static string EnderecoSorteado()
    {
        return $"10.{Random.Shared.Next(256)}.{Random.Shared.Next(256)}.{Random.Shared.Next(1, 255)}";
    }
}