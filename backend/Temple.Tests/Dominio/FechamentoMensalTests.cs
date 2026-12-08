using Temple.Domain.Entities;
using Temple.Domain.Exceptions;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Dominio;

// Dados.Agora é 15/06/2026: maio é o último mês que já terminou.
public class FechamentoMensalTests
{
    private static readonly DateOnly PrimeiroLancamento = new(2026, 4, 10);

    [Fact]
    public void Fechar_OPrimeiroMes_CalculaOSaldoFinal()
    {
        Igreja igreja = Dados.Matriz();

        FechamentoMensal fechamento = FechamentoMensal.Fechar(
            igreja, 2026, 4, null, PrimeiroLancamento, 0m, 300m, 120.50m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        Assert.Equal(179.50m, fechamento.SaldoFinal);
        Assert.Equal(igreja.Id, fechamento.IgrejaId);
        Assert.False(fechamento.Reaberto);
    }

    [Fact]
    public void Fechar_SemNenhumFechamento_ComecaPeloMesDoPrimeiroLancamento()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => FechamentoMensal.Fechar(
                Dados.Matriz(), 2026, 5, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora));

        Assert.Equal("Os meses são fechados em ordem: o próximo a fechar é 04/2026.", erro.Message);
    }

    [Fact]
    public void Fechar_DepoisDeUmFechamento_SoAceitaOMesSeguinte()
    {
        Igreja igreja = Dados.Matriz();
        FechamentoMensal abril = FechamentoMensal.Fechar(
            igreja, 2026, 4, null, PrimeiroLancamento, 0m, 300m, 100m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        FechamentoMensal maio = FechamentoMensal.Fechar(
            igreja, 2026, 5, abril, PrimeiroLancamento, abril.SaldoFinal, 50m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        Assert.Equal(200m, maio.SaldoAnterior);
        Assert.Equal(250m, maio.SaldoFinal);
    }

    // O mês atual (junho) ainda não terminou.
    [Fact]
    public void Fechar_OMesAtual_LancaExcecao()
    {
        Igreja igreja = Dados.Matriz();
        FechamentoMensal abril = FechamentoMensal.Fechar(
            igreja, 2026, 4, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);
        FechamentoMensal maio = FechamentoMensal.Fechar(
            igreja, 2026, 5, abril, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        DomainException erro = Assert.Throws<DomainException>(
            () => FechamentoMensal.Fechar(
                igreja, 2026, 6, maio, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora));

        Assert.Equal("Só é possível fechar um mês que já terminou.", erro.Message);
    }

    [Fact]
    public void Fechar_IgrejaSemLancamentos_LancaExcecao()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => FechamentoMensal.Fechar(
                Dados.Matriz(), 2026, 5, null, null, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora));

        Assert.Equal("A igreja ainda não tem lançamentos para fechar.", erro.Message);
    }

    [Fact]
    public void Reabrir_OUltimoFechado_GuardaQuemReabriuEOMotivo()
    {
        FechamentoMensal fechamento = FechamentoMensal.Fechar(
            Dados.Matriz(), 2026, 4, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);
        Guid pastorId = Guid.NewGuid();

        fechamento.Reabrir(true, "  Lançamento esquecido.  ", pastorId, "Pr. João", Dados.Agora);

        Assert.True(fechamento.Reaberto);
        Assert.Equal("Lançamento esquecido.", fechamento.MotivoDaReabertura);
        Assert.Equal(pastorId, fechamento.ReabertoPorId);
    }

    [Fact]
    public void Reabrir_UmMesQueNaoEOUltimo_LancaExcecao()
    {
        FechamentoMensal fechamento = FechamentoMensal.Fechar(
            Dados.Matriz(), 2026, 4, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        DomainException erro = Assert.Throws<DomainException>(
            () => fechamento.Reabrir(false, "Motivo.", Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("Só o último mês fechado pode ser reaberto.", erro.Message);
    }

    [Fact]
    public void Reabrir_SemMotivo_NaoAlteraNada()
    {
        FechamentoMensal fechamento = FechamentoMensal.Fechar(
            Dados.Matriz(), 2026, 4, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);

        Assert.Throws<DomainException>(
            () => fechamento.Reabrir(true, " ", Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.False(fechamento.Reaberto);
        Assert.Null(fechamento.ReabertoPorId);
    }

    [Fact]
    public void Reabrir_DuasVezes_LancaExcecao()
    {
        FechamentoMensal fechamento = FechamentoMensal.Fechar(
            Dados.Matriz(), 2026, 4, null, PrimeiroLancamento, 0m, 0m, 0m, Guid.NewGuid(), "Tesoureira", Dados.Agora);
        fechamento.Reabrir(true, "Primeira vez.", Guid.NewGuid(), "Pr. João", Dados.Agora);

        DomainException erro = Assert.Throws<DomainException>(
            () => fechamento.Reabrir(true, "Segunda vez.", Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("Este fechamento já foi reaberto.", erro.Message);
    }
}