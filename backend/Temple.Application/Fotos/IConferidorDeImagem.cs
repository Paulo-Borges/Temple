namespace Temple.Application.Fotos;

// Os primeiros bytes dizem o formato; só decodificar prova que a imagem não está corrompida.
public interface IConferidorDeImagem
{
    bool ConsegueLer(byte[] conteudo);
}
