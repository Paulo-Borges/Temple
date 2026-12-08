using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.IdentityModel.JsonWebTokens;
using Temple.Application.Autenticacao;
using Temple.Domain.Enums;
using Temple.Infrastructure.Identidade;

namespace Temple.Api.Autorizacao;

// Roda depois de o token ser validado, em toda requisição autenticada: acrescenta
// ao usuário os perfis que estão no banco agora. As policies (RequireRole) leem daqui.
internal sealed class PerfisDoBancoNoUsuario(
    PerfisAtuais perfisAtuais,
    IHttpContextAccessor httpContextAccessor) : IClaimsTransformation
{
    // Marca a identidade criada aqui: o ASP.NET Core pode chamar a transformação
    // mais de uma vez na mesma requisição, e os perfis não podem entrar duas vezes.
    private const string TipoDaIdentidade = "PerfisDoBanco";

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identities.Any(identidade => identidade.AuthenticationType == TipoDaIdentidade))
        {
            return principal;
        }

        Claim? claimDoUsuario = principal.FindFirst(JwtRegisteredClaimNames.Sub);

        if (claimDoUsuario is null || !Guid.TryParse(claimDoUsuario.Value, out Guid usuarioId))
        {
            return principal;
        }

        CancellationToken cancelamento = httpContextAccessor.HttpContext is HttpContext contexto
            ? contexto.RequestAborted
            : CancellationToken.None;

        IReadOnlyList<Perfil> perfis = await perfisAtuais.ObterAsync(usuarioId, cancelamento);

        ClaimsIdentity perfisDoBanco = new(
            perfis.Select(perfil => new Claim(ClaimsDoTemple.Perfil, ConversorDePerfis.ParaNomeDoPapel(perfil))),
            TipoDaIdentidade,
            JwtRegisteredClaimNames.Name,
            ClaimsDoTemple.Perfil);

        // Uma cópia: o principal recebido não é alterado.
        ClaimsPrincipal comPerfis = principal.Clone();
        comPerfis.AddIdentity(perfisDoBanco);

        return comPerfis;
    }
}
