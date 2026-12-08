namespace Temple.Application.Carteirinhas;

public interface IGeradorDeCarteirinhaPdf
{
    byte[] Gerar(DadosDaCarteirinha dados);
}
