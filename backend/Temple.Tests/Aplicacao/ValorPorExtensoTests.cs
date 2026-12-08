using System.Globalization;
using Temple.Application.Comprovantes;

namespace Temple.Tests.Aplicacao;

// ValorPorExtenso é internal: o InternalsVisibleTo do Temple.Application deixa este projeto enxergá-lo.
public class ValorPorExtensoTests
{
    // O decimal não pode ir num atributo: o valor chega como texto e é convertido no teste.
    [Theory]
    [InlineData("1", "um real")]
    [InlineData("0.01", "um centavo")]
    [InlineData("0.50", "cinquenta centavos")]
    [InlineData("2.01", "dois reais e um centavo")]
    [InlineData("100", "cem reais")]
    [InlineData("101", "cento e um reais")]
    [InlineData("1000", "mil reais")]
    [InlineData("1100", "mil e cem reais")]
    [InlineData("1250.50", "mil duzentos e cinquenta reais e cinquenta centavos")]
    [InlineData("1000000", "um milhão de reais")]
    [InlineData("2500000", "dois milhões e quinhentos mil reais")]
    [InlineData("1234567", "um milhão duzentos e trinta e quatro mil quinhentos e sessenta e sete reais")]
    public void EmReais_EscreveComoNumCheque(string valor, string esperado)
    {
        string texto = ValorPorExtenso.EmReais(decimal.Parse(valor, CultureInfo.InvariantCulture));

        Assert.Equal(esperado, texto);
    }

    [Theory]
    [InlineData("0")]
    [InlineData("-5")]
    [InlineData("1.005")]
    public void EmReais_ValorInvalido_LancaExcecao(string valor)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => ValorPorExtenso.EmReais(decimal.Parse(valor, CultureInfo.InvariantCulture)));
    }
}