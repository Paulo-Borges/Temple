using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Temple.Application.Carteirinhas;

namespace Temple.Infrastructure.Carteirinhas;

internal sealed class GeradorDeCarteirinhaPdf : IGeradorDeCarteirinhaPdf
{
    private const string CorPrincipal = "#1F3A5F";
    private const string CorDetalhe = "#B8860B";

    // O tamanho de um cartão de crédito (ISO/IEC 7810 ID-1): 85,6 × 54 mm.
    private const float LarguraEmMm = 85.6f;
    private const float AlturaEmMm = 54f;

    public byte[] Gerar(DadosDaCarteirinha dados)
    {
        ArgumentNullException.ThrowIfNull(dados);

        Document documento = Document.Create(container =>
        {
            container.Page(pagina =>
            {
                pagina.Size(LarguraEmMm, AlturaEmMm, Unit.Millimetre);
                pagina.Margin(0);
                pagina.PageColor(Colors.White);
                pagina.DefaultTextStyle(estilo => estilo.FontSize(7).FontColor(Colors.Black));

                pagina.Content().Column(coluna =>
                {
                    // A faixa de cima, com o nome da igreja.
                    coluna.Item()
                        .Background(CorPrincipal)
                        .PaddingVertical(2, Unit.Millimetre)
                        .PaddingHorizontal(3, Unit.Millimetre)
                        .AlignCenter()
                        .Text(dados.NomeDaIgreja.ToUpperInvariant())
                        .FontSize(8)
                        .Bold()
                        .FontColor(Colors.White);

                    coluna.Item().Height(0.8f, Unit.Millimetre).Background(CorDetalhe);

                    coluna.Item()
                        .Padding(3, Unit.Millimetre)
                        .Row(linha =>
                        {
                            linha.Spacing(3, Unit.Millimetre);

                            // O quadro 3 × 4 (24 × 32 mm). O FitArea não distorce a foto:
                            // se a proporção dela for outra, sobra espaço em branco nas bordas.
                            linha.ConstantItem(24, Unit.Millimetre)
                                .Height(32, Unit.Millimetre)
                                .Border(0.5f)
                                .BorderColor(CorPrincipal)
                                .AlignCenter()
                                .AlignMiddle()
                                .Image(dados.Foto)
                                .FitArea();

                            linha.RelativeItem().PaddingTop(1, Unit.Millimetre).Column(dadosDoMembro =>
                            {
                                dadosDoMembro.Spacing(2, Unit.Millimetre);

                                dadosDoMembro.Item().Element(celula => Campo(celula, "Nome", dados.NomeDoMembro, 9));
                                dadosDoMembro.Item().Element(celula => Campo(celula, "Cargo", dados.Cargo, 8));
                                dadosDoMembro.Item().Element(celula => Campo(celula, "Batismo", dados.DataDeBatismo, 8));
                            });
                        });
                });
            });
        });

        return documento.GeneratePdf();
    }

    private static void Campo(IContainer container, string rotulo, string valor, float tamanhoDoValor)
    {
        container.Column(coluna =>
        {
            coluna.Item().Text(rotulo.ToUpperInvariant()).FontSize(5.5f).FontColor(Colors.Grey.Darken1);
            coluna.Item().Text(valor).FontSize(tamanhoDoValor).Bold().FontColor(CorPrincipal);
        });
    }
}
