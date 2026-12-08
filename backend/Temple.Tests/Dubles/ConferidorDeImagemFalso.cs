using Temple.Application.Fotos;

namespace Temple.Tests.Dubles;

// O teste decide se a "imagem" pode ser lida, sem decodificar nada.
internal sealed class ConferidorDeImagemFalso : IConferidorDeImagem
{
    public bool ImagemLegivel { get; set; } = true;

    public bool ConsegueLer(byte[] conteudo)
    {
        return ImagemLegivel;
    }
}
