using Microsoft.Extensions.Time.Testing;
using Microsoft.IdentityModel.JsonWebTokens;
using Temple.Application.Autenticacao;
using Temple.Domain.Enums;
using Temple.Infrastructure.Identidade;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Infraestrutura;

public class GeradorDeTokenJwtTests
{
    // Um marcador de teste com mais de 32 bytes, e não uma chave de verdade.
    private static readonly OpcoesJwt Opcoes = new(
        "Temple.Api", "Temple.Frontend", "chave-de-teste-com-mais-de-32-bytes-0123456789", 8);

    private readonly FakeTimeProvider _relogio = new(Dados.Agora);

    private static readonly UsuarioAutenticado Pastor = new(
        Guid.NewGuid(), "Pr. João", "pastor@exemplo.test", null, [Perfil.Pastor]);

    private static JsonWebToken Ler(string token)
    {
        return new JsonWebTokenHandler().ReadJsonWebToken(token);
    }

    // O relógio falso decide o "agora": a validade sai exata, sem depender da hora do teste.
    [Fact]
    public void Gerar_ValeAPartirDoRelogioPelasHorasConfiguradas()
    {
        LoginResponse resposta = new GeradorDeTokenJwt(Opcoes, _relogio).Gerar(Pastor);

        Assert.Equal(Dados.Agora.AddHours(8), resposta.ExpiraEm);

        JsonWebToken token = Ler(resposta.Token);
        Assert.Equal(Dados.Agora.UtcDateTime, token.IssuedAt);
        Assert.Equal(Dados.Agora.AddHours(8).UtcDateTime, token.ValidTo);
    }

    [Fact]
    public void Gerar_LevaQuemEAPessoa()
    {
        JsonWebToken token = Ler(new GeradorDeTokenJwt(Opcoes, _relogio).Gerar(Pastor).Token);

        Assert.Equal(Pastor.Id.ToString(), token.Subject);
        Assert.Equal("Pr. João", token.GetClaim(JwtRegisteredClaimNames.Name).Value);
        Assert.Equal("pastor@exemplo.test", token.GetClaim(JwtRegisteredClaimNames.Email).Value);
        Assert.Equal("Temple.Api", token.Issuer);
    }

    // Os perfis ficam no banco: um token com perfis continuaria valendo depois de uma mudança.
    [Fact]
    public void Gerar_NaoLevaOsPerfis()
    {
        JsonWebToken token = Ler(new GeradorDeTokenJwt(Opcoes, _relogio).Gerar(Pastor).Token);

        Assert.DoesNotContain(token.Claims, claim => claim.Type == ClaimsDoTemple.Perfil);
    }

    // O relógio andou: o token gerado agora vale a partir do novo instante.
    [Fact]
    public void Gerar_DepoisDeOTempoPassar_UsaONovoInstante()
    {
        GeradorDeTokenJwt gerador = new(Opcoes, _relogio);
        _relogio.Advance(TimeSpan.FromHours(3));

        LoginResponse resposta = gerador.Gerar(Pastor);

        Assert.Equal(Dados.Agora.AddHours(11), resposta.ExpiraEm);
    }
}
