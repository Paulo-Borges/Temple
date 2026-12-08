using Temple.Application.Comum.Acesso;
using Temple.Domain.Enums;

namespace Temple.Tests.Aplicacao;

public class PermissoesTests
{
    [Fact]
    public void Tesoureiro_TemOFinanceiroMasNaoEstornaNemReabre()
    {
        IReadOnlyList<string> permissoes = Permissoes.DosPerfis([Perfil.Tesoureiro]);

        Assert.Equal(
            [
                Permissoes.VerAniversariantes,
                Permissoes.FecharMesFinanceiro,
                Permissoes.LancarFinanceiro,
                Permissoes.VerIgrejas,
                Permissoes.VerMembros
            ],
            permissoes);
    }

    // Uma permissão vale se pelo menos um dos perfis a tiver: os perfis se somam.
    [Fact]
    public void DoisPerfis_SomamAsPermissoes()
    {
        IReadOnlyList<string> permissoes = Permissoes.DosPerfis([Perfil.Tesoureiro, Perfil.Secretario]);

        Assert.Contains(Permissoes.LancarFinanceiro, permissoes);
        Assert.Contains(Permissoes.EmitirCertificados, permissoes);
        Assert.DoesNotContain(Permissoes.EstornarFinanceiro, permissoes);
    }

    [Fact]
    public void SemPerfil_NaoTemPermissaoNenhuma()
    {
        Assert.Empty(Permissoes.DosPerfis([]));
    }

    // Os perfis do grupo (Funcionário, Cozinheira) só veem o próprio cadastro: nenhuma permissão.
    [Theory]
    [InlineData(Perfil.Funcionario)]
    [InlineData(Perfil.Cozinheira)]
    public void PerfisSemModulo_NaoTemPermissaoNenhuma(Perfil perfil)
    {
        Assert.Empty(Permissoes.DosPerfis([perfil]));
    }

    // Uma regra da matriz, conferida para a matriz inteira: o Pastor pode tudo.
    [Fact]
    public void Pastor_TemTodasAsPermissoes()
    {
        Assert.Equal(Permissoes.PerfisPorPermissao.Count, Permissoes.DosPerfis([Perfil.Pastor]).Count);
    }

    // Uma permissão sem perfil seria uma policy que ninguém passa: um erro de digitação na matriz.
    [Fact]
    public void TodaPermissao_TemPeloMenosUmPerfil()
    {
        Assert.All(Permissoes.PerfisPorPermissao, permissao => Assert.NotEmpty(permissao.Value));
    }
}
