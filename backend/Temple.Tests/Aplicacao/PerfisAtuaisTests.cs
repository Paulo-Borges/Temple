using Temple.Application.Autenticacao;
using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Tests.Dubles;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Aplicacao;

public class PerfisAtuaisTests
{
    private readonly ServicoDeIdentidadeFalso _identidade = new();
    private readonly MembroRepositoryFalso _membros = new();
    private readonly Membro _membro = Dados.Membro(Dados.Matriz());

    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    public PerfisAtuaisTests()
    {
        _membros.Adicionar(_membro);
    }

    private PerfisAtuais CriarServico()
    {
        return new PerfisAtuais(_identidade, _membros);
    }

    private UsuarioAutenticado Cadastrar(Guid? membroId, params Perfil[] perfis)
    {
        UsuarioAutenticado usuario = new(Guid.NewGuid(), "Ana Souza", "ana@exemplo.test", membroId, perfis);
        _identidade.Usuarios.Add(usuario);

        return usuario;
    }

    [Fact]
    public async Task UsuarioComMembroAtivo_RecebeOsPerfisDoBanco()
    {
        UsuarioAutenticado tesoureira = Cadastrar(_membro.Id, Perfil.Tesoureiro, Perfil.LiderIrmas);

        IReadOnlyList<Perfil> perfis = await CriarServico().ObterAsync(tesoureira.Id, Cancelamento);

        Assert.Equal([Perfil.Tesoureiro, Perfil.LiderIrmas], perfis);
    }

    // O Pastor inicial não é ligado a um membro: os perfis dele valem assim mesmo.
    [Fact]
    public async Task UsuarioSemMembro_RecebeOsPerfisDoBanco()
    {
        UsuarioAutenticado pastor = Cadastrar(null, Perfil.Pastor);

        IReadOnlyList<Perfil> perfis = await CriarServico().ObterAsync(pastor.Id, Cancelamento);

        Assert.Equal([Perfil.Pastor], perfis);
    }

    // O perfil mudou no banco: a próxima leitura já traz o novo, com o mesmo token.
    [Fact]
    public async Task PerfilAlterado_ValeNaProximaLeitura()
    {
        UsuarioAutenticado tesoureira = Cadastrar(_membro.Id, Perfil.Tesoureiro);
        PerfisAtuais servico = CriarServico();
        await servico.ObterAsync(tesoureira.Id, Cancelamento);

        _identidade.Usuarios.Remove(tesoureira);
        _identidade.Usuarios.Add(tesoureira with { Perfis = [Perfil.Secretario] });

        Assert.Equal([Perfil.Secretario], await servico.ObterAsync(tesoureira.Id, Cancelamento));
    }

    [Fact]
    public async Task MembroDesativado_FicaSemPerfil()
    {
        UsuarioAutenticado tesoureira = Cadastrar(_membro.Id, Perfil.Tesoureiro);
        _membro.Desativar();

        IReadOnlyList<Perfil> perfis = await CriarServico().ObterAsync(tesoureira.Id, Cancelamento);

        Assert.Empty(perfis);
    }

    [Fact]
    public async Task UsuarioQueNaoExisteMais_FicaSemPerfil()
    {
        IReadOnlyList<Perfil> perfis = await CriarServico().ObterAsync(Guid.NewGuid(), Cancelamento);

        Assert.Empty(perfis);
    }
}
