namespace Temple.Application.Fotos;

// Os bytes da imagem e o tipo que vai no Content-Type da resposta.
public sealed record FotoResponse(byte[] Conteudo, string TipoDeConteudo);
