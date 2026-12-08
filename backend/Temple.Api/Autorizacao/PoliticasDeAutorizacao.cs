using Microsoft.AspNetCore.Authorization;
using Temple.Application.Comum.Acesso;
using Temple.Domain.Enums;
using Temple.Infrastructure.Identidade;

namespace Temple.Api.Autorizacao;

internal static class PoliticasDeAutorizacao
{
    // Uma policy por permissão da matriz (Permissoes.PerfisPorPermissao, na Application):
    // uma permissão nova na matriz vira uma policy sem mexer aqui.
    public static AuthorizationBuilder AdicionarPoliticasDoTemple(this AuthorizationBuilder autorizacao)
    {
        foreach ((string permissao, IReadOnlyList<Perfil> perfis) in Permissoes.PerfisPorPermissao)
        {
            string[] papeis = perfis.Select(ConversorDePerfis.ParaNomeDoPapel).ToArray();

            autorizacao.AddPolicy(permissao, politica => politica.RequireRole(papeis));
        }

        return autorizacao;
    }
}
