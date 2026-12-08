using Temple.Application.Autenticacao;
using Temple.Application.Carteirinhas;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;
using Temple.Tests.Dubles;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Aplicacao;

public class CarteirinhaServiceTests
{
    private static readonly byte[] Foto = [0xFF, 0xD8, 0xFF, 0xE0, 0x01, 0x02];

    private readonly MembroRepositoryFalso _membros = new();
    private readonly BatismoRepositoryFalso _batismos = new();
    private readonly FotoRepositoryFalso _fotos = new();
    private readonly IgrejaRepositoryFalso _igrejas = new();
    private readonly ServicoDeIdentidadeFalso _identidade = new();
    private readonly GeradorDeCarteirinhaPdfFalso _gerador = new();

    private readonly Igreja _igreja = Dados.Matriz();
    private readonly Membro _diacono;
    private readonly UsuarioAutenticado _secretaria;

    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    public CarteirinhaServiceTests()
    {
        _igrejas.Adicionar(_igreja);
        _diacono = Dados.Membro(_igreja, new DateOnly(1990, 5, 20), TipoCargo.Diacono);
        _membros.Adicionar(_diacono);

        // A secretária é membro da mesma igreja: o escopo dela é essa igreja.
        Membro membroDaSecretaria = Dados.Membro(_igreja);
        _membros.Adicionar(membroDaSecretaria);
        _secretaria = new(Guid.NewGuid(), "Secretária", "secretaria@exemplo.test", membroDaSecretaria.Id, [Perfil.Secretario]);
        _identidade.Usuarios.Add(_secretaria);
    }

    private CarteirinhaService CriarServico()
    {
        UsuarioAtualFalso usuarioAtual = new(_secretaria.Id);
        ProvedorDeEscopo escopo = new(usuarioAtual, _identidade, _membros, _igrejas);

        return new CarteirinhaService(_membros, _batismos, _fotos, _igrejas, escopo, _gerador);
    }

    private void Batizar(Membro membro)
    {
        _batismos.Adicionar(Batismo.Registrar(membro, new DateOnly(2010, 3, 7), "Pr. João", null, Dados.Agora));
    }

    private void Fotografar(Membro membro)
    {
        _fotos.Adicionar(FotoDoMembro.Enviar(membro, Foto, Dados.Agora));
    }

    [Fact]
    public async Task Emitir_MandaParaOGeradorOsDadosDaCarteirinha()
    {
        Batizar(_diacono);
        Fotografar(_diacono);

        CarteirinhaPdf carteirinha = await CriarServico().EmitirAsync(_diacono.Id, Cancelamento);

        Assert.Equal(GeradorDeCarteirinhaPdfFalso.PdfFalso, carteirinha.Conteudo);
        DadosDaCarteirinha? dados = _gerador.DadosRecebidos;
        Assert.NotNull(dados);
        Assert.Equal("Igreja Sede", dados.NomeDaIgreja);
        Assert.Equal(Foto, dados.Foto);
        Assert.Equal("Ana Souza", dados.NomeDoMembro);
        Assert.Equal("Diácono", dados.Cargo);
        Assert.Equal("07/03/2010", dados.DataDeBatismo);
    }

    [Fact]
    public async Task Emitir_SemBatismo_LancaExcecaoSemGerarOPdf()
    {
        Fotografar(_diacono);

        DomainException erro = await Assert.ThrowsAsync<DomainException>(
            () => CriarServico().EmitirAsync(_diacono.Id, Cancelamento));

        Assert.Equal("A carteirinha é só para membros batizados. Registre o batismo antes de emitir.", erro.Message);
        Assert.Null(_gerador.DadosRecebidos);
    }

    [Fact]
    public async Task Emitir_SemFoto_LancaExcecao()
    {
        Batizar(_diacono);

        DomainException erro = await Assert.ThrowsAsync<DomainException>(
            () => CriarServico().EmitirAsync(_diacono.Id, Cancelamento));

        Assert.Equal("Envie a foto do membro antes de emitir a carteirinha.", erro.Message);
    }

    // A foto e o batismo continuam guardados, mas o membro desativado não recebe carteirinha.
    [Fact]
    public async Task Emitir_DeMembroDesativado_LancaExcecao()
    {
        Batizar(_diacono);
        Fotografar(_diacono);
        _diacono.Desativar();

        DomainException erro = await Assert.ThrowsAsync<DomainException>(
            () => CriarServico().EmitirAsync(_diacono.Id, Cancelamento));

        Assert.Equal("Membro desativado não recebe carteirinha.", erro.Message);
    }

    [Fact]
    public async Task Emitir_MembroQueNaoExiste_RespondeNaoEncontrado()
    {
        await Assert.ThrowsAsync<NaoEncontradoException>(
            () => CriarServico().EmitirAsync(Guid.NewGuid(), Cancelamento));
    }
}
