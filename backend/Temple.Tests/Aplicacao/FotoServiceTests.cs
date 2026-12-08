using Microsoft.Extensions.Time.Testing;
using Temple.Application.Autenticacao;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Fotos;
using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;
using Temple.Tests.Dubles;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Aplicacao;

public class FotoServiceTests
{
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0x01];
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x01];

    private readonly FotoRepositoryFalso _fotos = new();
    private readonly MembroRepositoryFalso _membros = new();
    private readonly IgrejaRepositoryFalso _igrejas = new();
    private readonly ServicoDeIdentidadeFalso _identidade = new();
    private readonly UnitOfWorkFalso _unidadeDeTrabalho = new();
    private readonly ConferidorDeImagemFalso _conferidor = new();
    private readonly FakeTimeProvider _relogio = new(Dados.Agora);

    private readonly Membro _membro;
    private readonly UsuarioAutenticado _secretaria;

    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    public FotoServiceTests()
    {
        Igreja igreja = Dados.Matriz();
        _igrejas.Adicionar(igreja);
        _membro = Dados.Membro(igreja);
        _membros.Adicionar(_membro);

        // A secretária é membro da mesma igreja: o escopo dela é essa igreja.
        Membro membroDaSecretaria = Dados.Membro(igreja);
        _membros.Adicionar(membroDaSecretaria);
        _secretaria = new(Guid.NewGuid(), "Secretária", "secretaria@exemplo.test", membroDaSecretaria.Id, [Perfil.Secretario]);
        _identidade.Usuarios.Add(_secretaria);
    }

    private FotoService CriarServico()
    {
        UsuarioAtualFalso usuarioAtual = new(_secretaria.Id);
        ProvedorDeEscopo escopo = new(usuarioAtual, _identidade, _membros, _igrejas);

        return new FotoService(_fotos, _membros, _unidadeDeTrabalho, escopo, _conferidor, _relogio);
    }

    [Fact]
    public async Task Enviar_APrimeiraFoto_AdicionaESalva()
    {
        await CriarServico().EnviarAsync(_membro.Id, Jpeg, Cancelamento);

        FotoDoMembro foto = Assert.Single(_fotos.Fotos);
        Assert.Equal(FormatoDaFoto.Jpeg, foto.Formato);
        Assert.Equal(1, _unidadeDeTrabalho.VezesQueSalvou);
    }

    // O membro tem uma foto só: enviar de novo troca o conteúdo do mesmo registro.
    [Fact]
    public async Task Enviar_DeNovo_SubstituiAFotoAnterior()
    {
        FotoService servico = CriarServico();
        await servico.EnviarAsync(_membro.Id, Jpeg, Cancelamento);
        _relogio.Advance(TimeSpan.FromDays(1));

        await servico.EnviarAsync(_membro.Id, Png, Cancelamento);

        FotoDoMembro foto = Assert.Single(_fotos.Fotos);
        Assert.Equal(FormatoDaFoto.Png, foto.Formato);
        Assert.Equal(Dados.Agora.AddDays(1), foto.EnviadaEm);
    }

    // Os primeiros bytes são de JPEG, mas o resto não é imagem: nada é salvo.
    [Fact]
    public async Task Enviar_ImagemQueNaoPodeSerLida_NaoSalva()
    {
        _conferidor.ImagemLegivel = false;

        DomainException erro = await Assert.ThrowsAsync<DomainException>(
            () => CriarServico().EnviarAsync(_membro.Id, Jpeg, Cancelamento));

        Assert.Equal("Não foi possível ler a imagem. Envie outra foto.", erro.Message);
        Assert.Equal(0, _unidadeDeTrabalho.VezesQueSalvou);
    }

    [Fact]
    public async Task Obter_SemFoto_RespondeNaoEncontrado()
    {
        await Assert.ThrowsAsync<NaoEncontradoException>(
            () => CriarServico().ObterAsync(_membro.Id, Cancelamento));
    }

    [Fact]
    public async Task Obter_DevolveOsBytesEOTipoDeConteudo()
    {
        await CriarServico().EnviarAsync(_membro.Id, Png, Cancelamento);

        FotoResponse foto = await CriarServico().ObterAsync(_membro.Id, Cancelamento);

        Assert.Equal(Png, foto.Conteudo);
        Assert.Equal("image/png", foto.TipoDeConteudo);
    }
}
