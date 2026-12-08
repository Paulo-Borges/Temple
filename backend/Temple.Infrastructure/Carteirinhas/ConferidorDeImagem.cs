using QuestPDF.Drawing.Exceptions;
using QuestPDF.Infrastructure;
using Temple.Application.Fotos;

namespace Temple.Infrastructure.Carteirinhas;

// A mesma biblioteca que desenha a carteirinha: se ela lê a foto aqui, lê no PDF.
internal sealed class ConferidorDeImagem : IConferidorDeImagem
{
    public bool ConsegueLer(byte[] conteudo)
    {
        try
        {
            using Image imagem = Image.FromBinaryData(conteudo);

            return true;
        }
        catch (DocumentComposeException)
        {
            return false;
        }
    }
}
