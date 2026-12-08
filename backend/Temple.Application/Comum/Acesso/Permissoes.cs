using Temple.Domain.Enums;

namespace Temple.Application.Comum.Acesso;

// A matriz de permissões num lugar só: as policies da API são criadas a partir
// dela, e o /me devolve a lista de cada usuário. O front não repete a matriz.
public static class Permissoes
{
    public const string VerIgrejas = "Igrejas.Ver";
    public const string GerenciarIgrejas = "Igrejas.Gerenciar";

    public const string VerMembros = "Membros.Ver";
    public const string GerenciarMembros = "Membros.Gerenciar";
    public const string PromoverMembros = "Membros.Promover";

    public const string GerenciarUsuarios = "Usuarios.Gerenciar";

    public const string VerAniversariantes = "Aniversariantes.Ver";

    public const string EmitirCertificados = "Certificados.Emitir";

    public const string GerenciarRegistros = "Registros.Gerenciar";

    public const string LancarFinanceiro = "Financeiro.Lancar";
    public const string EstornarFinanceiro = "Financeiro.Estornar";
    public const string FecharMesFinanceiro = "Financeiro.FecharMes";
    public const string ReabrirMesFinanceiro = "Financeiro.ReabrirMes";

    private static readonly Perfil[] Lideres =
    [
        Perfil.Lider, Perfil.LiderVaroes, Perfil.LiderIrmas, Perfil.LiderJovens, Perfil.LiderCriancas
    ];

    // Cada permissão com os perfis que a têm.
    public static readonly IReadOnlyDictionary<string, IReadOnlyList<Perfil>> PerfisPorPermissao =
        new Dictionary<string, IReadOnlyList<Perfil>>
        {
            [VerIgrejas] = [Perfil.Pastor, Perfil.Secretario, Perfil.Tesoureiro],
            [GerenciarIgrejas] = [Perfil.Pastor],
            [VerMembros] = [Perfil.Pastor, Perfil.Secretario, Perfil.Tesoureiro, .. Lideres],
            [GerenciarMembros] = [Perfil.Pastor, Perfil.Secretario],
            [PromoverMembros] = [Perfil.Pastor],
            [GerenciarUsuarios] = [Perfil.Pastor],
            [VerAniversariantes] = [Perfil.Pastor, Perfil.Secretario, Perfil.Tesoureiro, .. Lideres],
            [EmitirCertificados] = [Perfil.Pastor, Perfil.Secretario],
            [GerenciarRegistros] = [Perfil.Pastor, Perfil.Secretario],
            [LancarFinanceiro] = [Perfil.Pastor, Perfil.Tesoureiro],
            [EstornarFinanceiro] = [Perfil.Pastor],
            [FecharMesFinanceiro] = [Perfil.Pastor, Perfil.Tesoureiro],
            [ReabrirMesFinanceiro] = [Perfil.Pastor]
        };

    // As permissões de quem tem estes perfis: uma permissão vale se pelo menos um
    // dos perfis a tiver. Em ordem alfabética, para a resposta sair sempre igual.
    public static IReadOnlyList<string> DosPerfis(IEnumerable<Perfil> perfis)
    {
        HashSet<Perfil> doUsuario = [.. perfis];

        return PerfisPorPermissao
            .Where(permissao => permissao.Value.Any(doUsuario.Contains))
            .Select(permissao => permissao.Key)
            .Order(StringComparer.Ordinal)
            .ToList();
    }
}
