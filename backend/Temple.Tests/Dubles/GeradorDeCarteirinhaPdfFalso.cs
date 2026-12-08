using Temple.Application.Carteirinhas;

namespace Temple.Tests.Dubles;

// Um espião: guarda os dados que o serviço mandou desenhar, sem gerar PDF nenhum.
internal sealed class GeradorDeCarteirinhaPdfFalso : IGeradorDeCarteirinhaPdf
{
    public static readonly byte[] PdfFalso = [0x25, 0x50, 0x44, 0x46];

    public DadosDaCarteirinha? DadosRecebidos { get; private set; }

    public byte[] Gerar(DadosDaCarteirinha dados)
    {
        DadosRecebidos = dados;

        return PdfFalso;
    }
}
