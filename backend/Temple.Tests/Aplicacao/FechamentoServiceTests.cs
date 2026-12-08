using FluentValidation;
using Microsoft.Extensions.Time.Testing;
using Temple.Application.Autenticacao;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Fechamentos;
using Temple.Application.RelatoriosFinanceiros;
using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;
using Temple.Tests.Dubles;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Aplicacao;

// O xUnit cria uma instância nova da classe para cada teste: os campos começam limpos em todos.
public class FechamentoServiceTests
{
    private readonly FechamentoRepositoryFalso _fechamentos = new();
    private readonly LancamentoRepositoryFalso _lancamentos = new();
    private readonly RelatorioFinanceiroRepositoryFalso _relatorio = new();
    private readonly IgrejaRepositoryFalso _igrejas = new();
    private readonly MembroRepositoryFalso _membros = new();
    private readonly ServicoDeIdentidadeFalso _identidade = new();
    private readonly UnitOfWorkFalso _unidadeDeTrabalho = new();
    private readonly FakeTimeProvider _relogio = new(Dados.Agora);

    private readonly Igreja _igreja = Dados.Matriz();
    private readonly UsuarioAutenticado _pastor = new(Guid.NewGuid(), "Pr. João", "pastor@exemplo.test", null, [Perfil.Pastor]);

    // O token de cancelamento do xUnit: se a execução for interrompida, o teste para junto.
    private static CancellationToken Cancelamento => TestContext.Current.CancellationToken;

    public FechamentoServiceTests()
    {
        _igrejas.Adicionar(_igreja);
        _identidade.Usuarios.Add(_pastor);
        _lancamentos.DataDoPrimeiroLancamento = new DateOnly(2026, 4, 10);
    }

    // As peças reais (validadores, ProvedorDeEscopo) com os dublês no lugar do banco e do Identity.
    private FechamentoService CriarServico(Guid usuarioLogadoId)
    {
        UsuarioAtualFalso usuarioAtual = new(usuarioLogadoId);
        ProvedorDeEscopo escopo = new(usuarioAtual, _identidade, _membros, _igrejas);

        return new FechamentoService(
            _fechamentos,
            _lancamentos,
            _relatorio,
            _igrejas,
            _unidadeDeTrabalho,
            escopo,
            _identidade,
            usuarioAtual,
            _relogio,
            new FecharMesRequestValidator(),
            new ReabrirMesRequestValidator());
    }

    [Fact]
    public async Task Fechar_OPrimeiroMes_GravaAFotoDosTotais()
    {
        _relatorio.Totais.Add(new TotalDeLancamentos(_igreja.Id, TipoLancamento.Dizimo, null, false, 300m));
        _relatorio.Totais.Add(new TotalDeLancamentos(_igreja.Id, TipoLancamento.Despesa, CategoriaDespesa.Agua, false, 120.50m));
        FechamentoService servico = CriarServico(_pastor.Id);

        FechamentoResponse resposta = await servico.FecharAsync(new FecharMesRequest(_igreja.Id, 2026, 4), Cancelamento);

        Assert.Equal(0m, resposta.SaldoAnterior);
        Assert.Equal(300m, resposta.TotalEntradas);
        Assert.Equal(120.50m, resposta.TotalSaidas);
        Assert.Equal(179.50m, resposta.SaldoFinal);
        Assert.Equal("Pr. João", resposta.FechadoPorNome);
        Assert.Equal(Dados.Agora, resposta.FechadoEm);
        Assert.Single(_fechamentos.Fechamentos);
        Assert.Equal(1, _unidadeDeTrabalho.VezesQueSalvou);
    }

    [Fact]
    public async Task Fechar_ForaDeOrdem_NaoGravaNada()
    {
        FechamentoService servico = CriarServico(_pastor.Id);

        DomainException erro = await Assert.ThrowsAsync<DomainException>(
            () => servico.FecharAsync(new FecharMesRequest(_igreja.Id, 2026, 5), Cancelamento));

        Assert.Equal("Os meses são fechados em ordem: o próximo a fechar é 04/2026.", erro.Message);
        Assert.Empty(_fechamentos.Fechamentos);
        Assert.Equal(0, _unidadeDeTrabalho.VezesQueSalvou);
    }

    [Fact]
    public async Task Fechar_ComMesInvalido_RecusaAntesDeConsultarQualquerCoisa()
    {
        FechamentoService servico = CriarServico(_pastor.Id);

        await Assert.ThrowsAsync<ValidationException>(
            () => servico.FecharAsync(new FecharMesRequest(_igreja.Id, 2026, 13), Cancelamento));

        Assert.Equal(0, _unidadeDeTrabalho.VezesQueSalvou);
    }

    // Uma tesoureira de outra igreja não enxerga esta: para ela, a igreja "não existe".
    [Fact]
    public async Task Fechar_IgrejaForaDoEscopo_RespondeNaoEncontrada()
    {
        Igreja outraIgreja = Igreja.CriarMatriz("Outra Igreja", "22.333.444/0001-81", "(21) 3000-0000", new DateOnly(2000, 1, 1), true, Dados.Endereco(), Dados.Hoje);
        _igrejas.Adicionar(outraIgreja);
        Membro membroDaOutra = Dados.Membro(outraIgreja);
        _membros.Adicionar(membroDaOutra);
        UsuarioAutenticado tesoureira = new(Guid.NewGuid(), "Tesoureira", "tesouraria@exemplo.test", membroDaOutra.Id, [Perfil.Tesoureiro]);
        _identidade.Usuarios.Add(tesoureira);
        FechamentoService servico = CriarServico(tesoureira.Id);

        await Assert.ThrowsAsync<NaoEncontradoException>(
            () => servico.FecharAsync(new FecharMesRequest(_igreja.Id, 2026, 4), Cancelamento));

        Assert.Empty(_fechamentos.Fechamentos);
    }

    [Fact]
    public async Task Reabrir_OUltimoFechado_RegistraQuemReabriu()
    {
        FechamentoMensal abril = FechamentoMensal.Fechar(
            _igreja, 2026, 4, null, new DateOnly(2026, 4, 10), 0m, 300m, 100m, Guid.NewGuid(), "Tesoureira", Dados.Agora);
        _fechamentos.Adicionar(abril);
        FechamentoService servico = CriarServico(_pastor.Id);

        FechamentoResponse resposta = await servico.ReabrirAsync(
            new ReabrirMesRequest(_igreja.Id, 2026, 4, "Lançamento esquecido."), Cancelamento);

        Assert.True(resposta.Reaberto);
        Assert.Equal("Pr. João", resposta.ReabertoPorNome);
        Assert.Equal("Lançamento esquecido.", resposta.MotivoDaReabertura);
        Assert.Equal(1, _unidadeDeTrabalho.VezesQueSalvou);
    }

    [Fact]
    public async Task Reabrir_MesQueNaoFoiFechado_RespondeNaoEncontrado()
    {
        FechamentoService servico = CriarServico(_pastor.Id);

        NaoEncontradoException erro = await Assert.ThrowsAsync<NaoEncontradoException>(
            () => servico.ReabrirAsync(new ReabrirMesRequest(_igreja.Id, 2026, 4, "Motivo."), Cancelamento));

        Assert.Equal("O mês 04/2026 não está fechado.", erro.Message);
    }
}
