using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Dominio;

public class MembroTests
{
    [Theory]
    [InlineData(6, 14, 36)] // o aniversário já passou
    [InlineData(6, 15, 36)] // o aniversário é hoje
    [InlineData(6, 16, 35)] // o aniversário ainda não chegou
    public void CalcularIdade_ConsideraSeOAniversarioJaPassou(int mesDoNascimento, int diaDoNascimento, int idadeEsperada)
    {
        Membro membro = Dados.Membro(Dados.Matriz(), new DateOnly(1990, mesDoNascimento, diaDoNascimento), TipoCargo.Membro);

        int idade = membro.CalcularIdade(Dados.Hoje);

        Assert.Equal(idadeEsperada, idade);
    }

    // Fora do ano bissexto, quem nasceu em 29/02 completa o ano em 28/02.
    [Theory]
    [InlineData(27, 17)]
    [InlineData(28, 18)]
    public void CalcularIdade_DeQuemNasceuEm29DeFevereiro(int diaDeFevereiro, int idadeEsperada)
    {
        Membro membro = Dados.Membro(Dados.Matriz(), new DateOnly(2008, 2, 29), TipoCargo.Membro);

        int idade = membro.CalcularIdade(new DateOnly(2026, 2, diaDeFevereiro));

        Assert.Equal(idadeEsperada, idade);
    }

    [Fact]
    public void Criar_ComNascimentoHoje_Funciona()
    {
        Membro membro = Dados.Membro(Dados.Matriz(), Dados.Hoje, TipoCargo.Membro);

        Assert.Equal(Dados.Hoje, membro.DataNascimento);
        Assert.True(membro.Ativo);
    }

    // O "hoje" vem de fora: o limite é testado com o dia seguinte, sem depender do relógio.
    [Fact]
    public void Criar_ComNascimentoNoFuturo_LancaExcecao()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => Dados.Membro(Dados.Matriz(), Dados.Hoje.AddDays(1), TipoCargo.Membro));

        Assert.Equal("A data de nascimento não pode estar no futuro.", erro.Message);
    }

    [Fact]
    public void Criar_EmIgrejaDesativada_LancaExcecao()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => Dados.Membro(Dados.MatrizDesativada()));

        Assert.Equal("Não é possível cadastrar membro em uma igreja inativa.", erro.Message);
    }

    [Fact]
    public void PromoverCargo_GuardaOHistoricoETrocaOCargo()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        Guid pastorId = Guid.NewGuid();

        membro.PromoverCargo(TipoCargo.Diacono, Dados.Hoje, null, pastorId, "Pr. João", Dados.Agora);

        Assert.Equal(TipoCargo.Diacono, membro.CargoAtual);
        HistoricoCargo historico = Assert.Single(membro.HistoricoCargos);
        Assert.Equal(TipoCargo.Membro, historico.CargoAnterior);
        Assert.Equal(TipoCargo.Diacono, historico.CargoNovo);
        Assert.Equal(pastorId, historico.PromovidoPorId);
    }

    [Fact]
    public void PromoverCargo_ParaOMesmoCargo_LancaExcecao()
    {
        Membro membro = Dados.Membro(Dados.Matriz());

        DomainException erro = Assert.Throws<DomainException>(
            () => membro.PromoverCargo(TipoCargo.Membro, Dados.Hoje, null, Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("O novo cargo deve ser diferente do cargo atual.", erro.Message);
        Assert.Empty(membro.HistoricoCargos);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Rebaixar_SemMotivo_LancaExcecao(string? observacao)
    {
        Membro membro = Dados.Membro(Dados.Matriz(), new DateOnly(1990, 5, 20), TipoCargo.Presbitero);

        DomainException erro = Assert.Throws<DomainException>(
            () => membro.PromoverCargo(TipoCargo.Diacono, Dados.Hoje, observacao, Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("Para rebaixar o cargo, informe o motivo na observação.", erro.Message);
        Assert.Equal(TipoCargo.Presbitero, membro.CargoAtual);
    }

    [Fact]
    public void Rebaixar_ComMotivo_Funciona()
    {
        Membro membro = Dados.Membro(Dados.Matriz(), new DateOnly(1990, 5, 20), TipoCargo.Presbitero);

        membro.PromoverCargo(TipoCargo.Diacono, Dados.Hoje, "Pedido do próprio membro.", Guid.NewGuid(), "Pr. João", Dados.Agora);

        Assert.Equal(TipoCargo.Diacono, membro.CargoAtual);
        Assert.True(Assert.Single(membro.HistoricoCargos).EhRebaixamento);
    }

    [Fact]
    public void PromoverCargo_ComDataAnteriorAUltimaPromocao_LancaExcecao()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        membro.PromoverCargo(TipoCargo.Cooperador, new DateOnly(2026, 3, 10), null, Guid.NewGuid(), "Pr. João", Dados.Agora);

        DomainException erro = Assert.Throws<DomainException>(
            () => membro.PromoverCargo(TipoCargo.Diacono, new DateOnly(2026, 3, 9), null, Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("A data da promoção não pode ser anterior à última promoção, de 10/03/2026.", erro.Message);
    }

    [Fact]
    public void PromoverCargo_DeMembroDesativado_LancaExcecao()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        membro.Desativar();

        DomainException erro = Assert.Throws<DomainException>(
            () => membro.PromoverCargo(TipoCargo.Diacono, Dados.Hoje, null, Guid.NewGuid(), "Pr. João", Dados.Agora));

        Assert.Equal("Não é possível promover um membro desativado.", erro.Message);
    }
}