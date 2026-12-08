using Temple.Domain.Exceptions;
using Temple.Domain.ValueObjects;

namespace Temple.Tests.Dominio;

public class EnderecoTests
{
    // [Theory]: o mesmo teste com várias entradas. Cada [InlineData] vira um caso no relatório.
    [Theory]
    [InlineData("01001000")]
    [InlineData("01001-000")]
    [InlineData("01.001-000")]
    [InlineData(" 01001-000 ")]
    public void Cep_ComOuSemMascara_FicaSoComOsNumeros(string cep)
    {
        Endereco endereco = new("Rua A", "1", null, "Centro", "São Paulo", "SP", cep);

        Assert.Equal("01001000", endereco.Cep);
    }

    [Theory]
    [InlineData("0100100")]
    [InlineData("010010000")]
    [InlineData("01001-00A")]
    public void Cep_ForaDoFormato_LancaExcecao(string cep)
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => new Endereco("Rua A", "1", null, "Centro", "São Paulo", "SP", cep));

        Assert.Equal("O CEP deve ter 8 números.", erro.Message);
    }

    [Fact]
    public void Uf_EmMinusculasEComEspacos_FicaPadronizada()
    {
        Endereco endereco = new("Rua A", "1", null, "Centro", "São Paulo", " sp ", "01001000");

        Assert.Equal("SP", endereco.Uf);
    }

    [Fact]
    public void Uf_Inexistente_LancaExcecao()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => new Endereco("Rua A", "1", null, "Centro", "São Paulo", "XX", "01001000"));

        Assert.Equal("A UF 'XX' não é válida.", erro.Message);
    }

    [Fact]
    public void Complemento_EmBranco_ViraNulo()
    {
        Endereco endereco = new("Rua A", "1", "   ", "Centro", "São Paulo", "SP", "01001000");

        Assert.Null(endereco.Complemento);
    }

    // Um record compara pelo conteúdo: os dois endereços ficam com os mesmos dados depois de limpos.
    [Fact]
    public void DoisEnderecos_ComOsMesmosDados_SaoIguais()
    {
        Endereco primeiro = new("Rua A", "1", null, "Centro", "São Paulo", "SP", "01001-000");
        Endereco segundo = new("Rua A", "1", null, "Centro", "São Paulo", "sp", "01001000");

        Assert.Equal(primeiro, segundo);
    }
}