using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;
using Temple.Tests.Exemplos;

namespace Temple.Tests.Dominio;

public class FotoDoMembroTests
{
    // Só o começo de cada formato: o domínio confere os primeiros bytes, e não a imagem inteira.
    private static readonly byte[] ComecoDeJpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10];
    private static readonly byte[] ComecoDePng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00];

    [Fact]
    public void Enviar_Jpeg_GuardaOFormatoEOMomento()
    {
        Membro membro = Dados.Membro(Dados.Matriz());

        FotoDoMembro foto = FotoDoMembro.Enviar(membro, ComecoDeJpeg, Dados.Agora);

        Assert.Equal(membro.Id, foto.MembroId);
        Assert.Equal(FormatoDaFoto.Jpeg, foto.Formato);
        Assert.Equal(Dados.Agora, foto.EnviadaEm);
    }

    [Fact]
    public void Enviar_Png_ReconheceOFormato()
    {
        FotoDoMembro foto = FotoDoMembro.Enviar(Dados.Membro(Dados.Matriz()), ComecoDePng, Dados.Agora);

        Assert.Equal(FormatoDaFoto.Png, foto.Formato);
    }

    [Fact]
    public void Enviar_Gif_LancaExcecao()
    {
        byte[] gif = "GIF89a"u8.ToArray();

        DomainException erro = Assert.Throws<DomainException>(
            () => FotoDoMembro.Enviar(Dados.Membro(Dados.Matriz()), gif, Dados.Agora));

        Assert.Equal("A foto deve ser uma imagem JPEG ou PNG.", erro.Message);
    }

    [Fact]
    public void Enviar_Vazia_LancaExcecao()
    {
        DomainException erro = Assert.Throws<DomainException>(
            () => FotoDoMembro.Enviar(Dados.Membro(Dados.Matriz()), [], Dados.Agora));

        Assert.Equal("A foto está vazia.", erro.Message);
    }

    // A borda do limite: exatamente 2 MB passa; um byte a mais, não.
    [Fact]
    public void Enviar_ComExatamente2MB_Funciona()
    {
        byte[] conteudo = JpegDoTamanho(FotoDoMembro.TamanhoMaximoEmBytes);

        FotoDoMembro foto = FotoDoMembro.Enviar(Dados.Membro(Dados.Matriz()), conteudo, Dados.Agora);

        Assert.Equal(FotoDoMembro.TamanhoMaximoEmBytes, foto.Conteudo.Length);
    }

    [Fact]
    public void Enviar_ComUmByteAlemDe2MB_LancaExcecao()
    {
        byte[] conteudo = JpegDoTamanho(FotoDoMembro.TamanhoMaximoEmBytes + 1);

        DomainException erro = Assert.Throws<DomainException>(
            () => FotoDoMembro.Enviar(Dados.Membro(Dados.Matriz()), conteudo, Dados.Agora));

        Assert.Equal("A foto deve ter no máximo 2 MB.", erro.Message);
    }

    [Fact]
    public void Enviar_DeMembroDesativado_LancaExcecao()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        membro.Desativar();

        DomainException erro = Assert.Throws<DomainException>(
            () => FotoDoMembro.Enviar(membro, ComecoDeJpeg, Dados.Agora));

        Assert.Equal("Não é possível enviar a foto de um membro desativado.", erro.Message);
    }

    [Fact]
    public void Substituir_TrocaOConteudoEOFormato()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        FotoDoMembro foto = FotoDoMembro.Enviar(membro, ComecoDeJpeg, Dados.Agora);
        DateTimeOffset depois = Dados.Agora.AddDays(1);

        foto.Substituir(membro, ComecoDePng, depois);

        Assert.Equal(FormatoDaFoto.Png, foto.Formato);
        Assert.Equal(ComecoDePng, foto.Conteudo);
        Assert.Equal(depois, foto.EnviadaEm);
    }

    // Uma troca recusada deixa a foto como estava.
    [Fact]
    public void Substituir_PorArquivoInvalido_NaoAlteraNada()
    {
        Membro membro = Dados.Membro(Dados.Matriz());
        FotoDoMembro foto = FotoDoMembro.Enviar(membro, ComecoDeJpeg, Dados.Agora);

        Assert.Throws<DomainException>(() => foto.Substituir(membro, "GIF89a"u8.ToArray(), Dados.Agora.AddDays(1)));

        Assert.Equal(FormatoDaFoto.Jpeg, foto.Formato);
        Assert.Equal(ComecoDeJpeg, foto.Conteudo);
        Assert.Equal(Dados.Agora, foto.EnviadaEm);
    }

    // Um "arquivo" do tamanho pedido que começa como JPEG.
    private static byte[] JpegDoTamanho(int tamanho)
    {
        byte[] conteudo = new byte[tamanho];
        ComecoDeJpeg.CopyTo(conteudo, 0);

        return conteudo;
    }
}
