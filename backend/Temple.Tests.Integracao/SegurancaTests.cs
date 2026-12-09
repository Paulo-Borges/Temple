using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Temple.Application.Autenticacao;
using Temple.Application.Comum;
using Temple.Application.Comum.Acesso;
using Temple.Application.Igrejas;
using Temple.Application.Membros;
using Temple.Application.Usuarios;
using Temple.Domain.Enums;
using Temple.Tests.Integracao.Infraestrutura;

namespace Temple.Tests.Integracao;

// A segurança da API de ponta a ponta: o token de verdade, as policies, o escopo
// no banco, a troca de perfil valendo na hora e o limite do login.
public class SegurancaTests(ApiDeTeste api)
{
    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    [Fact]
    public async Task SemToken_Responde401()
    {
        using HttpClient cliente = api.ClienteAnonimo();

        using HttpResponseMessage resposta = await cliente.GetAsync("/api/membros", Cancelamento);

        Assert.Equal(HttpStatusCode.Unauthorized, resposta.StatusCode);
    }

    // Um token no formato certo, mas assinado com outra chave: a assinatura não confere.
    [Fact]
    public async Task TokenAssinadoComOutraChave_Responde401()
    {
        SecurityTokenDescriptor descritor = new()
        {
            Issuer = "Temple.Api",
            Audience = "Temple.Web",
            Subject = new ClaimsIdentity([new Claim(JwtRegisteredClaimNames.Sub, Guid.NewGuid().ToString())]),
            Expires = DateTime.UtcNow.AddHours(1),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(new byte[48]), SecurityAlgorithms.HmacSha256)
        };
        string tokenFalso = new JsonWebTokenHandler().CreateToken(descritor);
        using HttpClient cliente = api.ClienteCom(tokenFalso);

        using HttpResponseMessage resposta = await cliente.GetAsync("/api/membros", Cancelamento);

        Assert.Equal(HttpStatusCode.Unauthorized, resposta.StatusCode);
    }

    [Fact]
    public async Task PerfilSemAPermissao_Responde403()
    {
        string pastor = await api.EntrarComoPastorAsync();
        IgrejaResponse igreja = await api.CriarMatrizAsync(pastor);
        UsuarioDeTeste tesoureira = await api.CriarUsuarioAsync(pastor, igreja.Id, Perfil.Tesoureiro);
        using HttpClient cliente = api.ClienteCom(tesoureira.Token);

        using HttpResponseMessage lancamentos = await cliente.GetAsync("/api/lancamentos", Cancelamento);
        using HttpResponseMessage usuarios = await cliente.GetAsync("/api/usuarios", Cancelamento);

        Assert.Equal(HttpStatusCode.OK, lancamentos.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, usuarios.StatusCode);
    }

    // A falha que a 10.1 fechou: o perfil retirado deixa de valer com o MESMO token.
    [Fact]
    public async Task PerfilRetirado_DeixaDeValerNaProximaRequisicao()
    {
        string pastor = await api.EntrarComoPastorAsync();
        IgrejaResponse igreja = await api.CriarMatrizAsync(pastor);
        UsuarioDeTeste tesoureira = await api.CriarUsuarioAsync(pastor, igreja.Id, Perfil.Tesoureiro);
        using HttpClient daTesoureira = api.ClienteCom(tesoureira.Token);
        using HttpClient doPastor = api.ClienteCom(pastor);

        using (HttpResponseMessage antes = await daTesoureira.GetAsync("/api/lancamentos", Cancelamento))
        {
            Assert.Equal(HttpStatusCode.OK, antes.StatusCode);
        }

        using (HttpResponseMessage troca = await doPastor.PutAsJsonAsync(
            $"/api/usuarios/{tesoureira.Id}/perfis", new AlterarPerfisRequest([Perfil.Secretario]), Cenarios.Json, Cancelamento))
        {
            Assert.Equal(HttpStatusCode.OK, troca.StatusCode);
        }

        using HttpResponseMessage depois = await daTesoureira.GetAsync("/api/lancamentos", Cancelamento);
        using HttpResponseMessage membros = await daTesoureira.GetAsync("/api/membros", Cancelamento);

        Assert.Equal(HttpStatusCode.Forbidden, depois.StatusCode);
        Assert.Equal(HttpStatusCode.OK, membros.StatusCode);
    }

    [Fact]
    public async Task MembroDesativado_FicaSemPermissaoNenhuma()
    {
        string pastor = await api.EntrarComoPastorAsync();
        IgrejaResponse igreja = await api.CriarMatrizAsync(pastor);
        UsuarioDeTeste tesoureira = await api.CriarUsuarioAsync(pastor, igreja.Id, Perfil.Tesoureiro);
        using HttpClient daTesoureira = api.ClienteCom(tesoureira.Token);
        using HttpClient doPastor = api.ClienteCom(pastor);

        using (HttpResponseMessage desativacao = await doPastor.PostAsync(
            $"/api/membros/{tesoureira.MembroId}/desativar", null, Cancelamento))
        {
            Assert.Equal(HttpStatusCode.NoContent, desativacao.StatusCode);
        }

        using HttpResponseMessage lancamentos = await daTesoureira.GetAsync("/api/lancamentos", Cancelamento);
        using HttpResponseMessage me = await daTesoureira.GetAsync("/api/autenticacao/me", Cancelamento);
        UsuarioLogadoResponse usuario = await Cenarios.LerAsync<UsuarioLogadoResponse>(me);

        Assert.Equal(HttpStatusCode.Forbidden, lancamentos.StatusCode);
        Assert.Empty(usuario.Perfis);
        Assert.Empty(usuario.Permissoes);
    }

    // O /me (10.2) devolve as permissões calculadas pela mesma matriz das policies.
    [Fact]
    public async Task Me_DevolveAsPermissoesDoPerfil()
    {
        string pastor = await api.EntrarComoPastorAsync();
        IgrejaResponse igreja = await api.CriarMatrizAsync(pastor);
        UsuarioDeTeste tesoureira = await api.CriarUsuarioAsync(pastor, igreja.Id, Perfil.Tesoureiro);
        using HttpClient cliente = api.ClienteCom(tesoureira.Token);

        using HttpResponseMessage resposta = await cliente.GetAsync("/api/autenticacao/me", Cancelamento);
        UsuarioLogadoResponse usuario = await Cenarios.LerAsync<UsuarioLogadoResponse>(resposta);

        Assert.Equal([Perfil.Tesoureiro], usuario.Perfis);
        Assert.Equal(Permissoes.DosPerfis([Perfil.Tesoureiro]), usuario.Permissoes);
    }

    // O escopo é aplicado no banco: o membro de outra igreja "não existe" para a
    // secretária, nem na ficha nem na lista.
    [Fact]
    public async Task MembroDeOutraIgreja_Responde404EFicaForaDaLista()
    {
        string pastor = await api.EntrarComoPastorAsync();
        IgrejaResponse primeira = await api.CriarMatrizAsync(pastor);
        IgrejaResponse segunda = await api.CriarMatrizAsync(pastor);
        MembroResponse daPrimeira = await api.CriarMembroAsync(pastor, primeira.Id);
        UsuarioDeTeste secretaria = await api.CriarUsuarioAsync(pastor, segunda.Id, Perfil.Secretario);
        using HttpClient cliente = api.ClienteCom(secretaria.Token);

        using HttpResponseMessage ficha = await cliente.GetAsync($"/api/membros/{daPrimeira.Id}", Cancelamento);
        using HttpResponseMessage lista = await cliente.GetAsync("/api/membros?tamanhoPagina=100", Cancelamento);
        PaginaResponse<MembroResponse> pagina = await Cenarios.LerAsync<PaginaResponse<MembroResponse>>(lista);

        Assert.Equal(HttpStatusCode.NotFound, ficha.StatusCode);
        Assert.DoesNotContain(pagina.Itens, membro => membro.Id == daPrimeira.Id);
        Assert.All(pagina.Itens, membro => Assert.Equal(segunda.Id, membro.IgrejaId));
    }

    // O limite do login (10.1): 5 tentativas por minuto por endereço; a sexta é recusada.
    [Fact]
    public async Task Login_SextaTentativaNoMinuto_Responde429()
    {
        using HttpClient cliente = api.ClienteNoEndereco("192.0.2.10");
        LoginRequest errado = new("ninguem@integracao.test", "senha-errada");

        for (int tentativa = 1; tentativa <= 5; tentativa++)
        {
            using HttpResponseMessage recusada = await cliente.PostAsJsonAsync("/api/autenticacao/login", errado, Cenarios.Json, Cancelamento);
            Assert.Equal(HttpStatusCode.Unauthorized, recusada.StatusCode);
        }

        using HttpResponseMessage sexta = await cliente.PostAsJsonAsync("/api/autenticacao/login", errado, Cenarios.Json, Cancelamento);
        ProblemDetails? problema = await sexta.Content.ReadFromJsonAsync<ProblemDetails>(Cenarios.Json, Cancelamento);

        Assert.Equal(HttpStatusCode.TooManyRequests, sexta.StatusCode);
        Assert.NotNull(sexta.Headers.RetryAfter);
        Assert.NotNull(problema);
        Assert.Equal("Muitas tentativas de login. Aguarde um minuto e tente de novo.", problema.Detail);
    }

    // O limite é por endereço: o bloqueio de um não atrapalha os outros.
    [Fact]
    public async Task Login_OutroEndereco_NaoDivideOLimite()
    {
        LoginRequest errado = new("ninguem@integracao.test", "senha-errada");

        using (HttpClient bloqueado = api.ClienteNoEndereco("192.0.2.20"))
        {
            for (int tentativa = 1; tentativa <= 6; tentativa++)
            {
                using HttpResponseMessage resposta = await bloqueado.PostAsJsonAsync("/api/autenticacao/login", errado, Cenarios.Json, Cancelamento);
            }
        }

        using HttpClient outro = api.ClienteNoEndereco("192.0.2.21");
        using HttpResponseMessage primeira = await outro.PostAsJsonAsync("/api/autenticacao/login", errado, Cenarios.Json, Cancelamento);

        Assert.Equal(HttpStatusCode.Unauthorized, primeira.StatusCode);
    }
}