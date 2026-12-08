using Temple.Domain.Enums;
using Temple.Domain.Exceptions;

namespace Temple.Domain.Entities;

// A foto da carteirinha: uma por membro, guardada no banco com o formato conferido.
public sealed class FotoDoMembro
{
    // 2 MB: uma foto de documento não precisa de mais do que isso.
    public const int TamanhoMaximoEmBytes = 2 * 1024 * 1024;

    // As "assinaturas" dos formatos: os primeiros bytes de todo arquivo JPEG e PNG.
    private static readonly byte[] InicioDoJpeg = [0xFF, 0xD8, 0xFF];
    private static readonly byte[] InicioDoPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    public Guid Id { get; private set; }
    public Guid MembroId { get; private set; }
    public byte[] Conteudo { get; private set; }
    public FormatoDaFoto Formato { get; private set; }
    public DateTimeOffset EnviadaEm { get; private set; }

    // Usado pelo EF Core ao ler do banco e pelo Enviar, depois de validar tudo.
    private FotoDoMembro(Guid id, Guid membroId, byte[] conteudo, FormatoDaFoto formato, DateTimeOffset enviadaEm)
    {
        Id = id;
        MembroId = membroId;
        Conteudo = conteudo;
        Formato = formato;
        EnviadaEm = enviadaEm;
    }

    public static FotoDoMembro Enviar(Membro membro, byte[] conteudo, DateTimeOffset agora)
    {
        ArgumentNullException.ThrowIfNull(membro);

        GarantirMembroAtivo(membro);
        FormatoDaFoto formato = IdentificarFormato(conteudo);

        return new FotoDoMembro(Guid.NewGuid(), membro.Id, conteudo, formato, agora);
    }

    // Uma foto nova no lugar da antiga: o registro é o mesmo, só o conteúdo muda.
    public void Substituir(Membro membro, byte[] conteudo, DateTimeOffset agora)
    {
        ArgumentNullException.ThrowIfNull(membro);

        if (membro.Id != MembroId)
        {
            throw new InvalidOperationException("O membro informado não é o dono da foto.");
        }

        GarantirMembroAtivo(membro);
        FormatoDaFoto formato = IdentificarFormato(conteudo);

        Conteudo = conteudo;
        Formato = formato;
        EnviadaEm = agora;
    }

    private static void GarantirMembroAtivo(Membro membro)
    {
        if (!membro.Ativo)
        {
            throw new DomainException("Não é possível enviar a foto de um membro desativado.");
        }
    }

    // O formato é conferido pelos bytes, e não pelo nome do arquivo nem pelo
    // Content-Type, que quem envia pode escrever como quiser.
    private static FormatoDaFoto IdentificarFormato(byte[] conteudo)
    {
        ArgumentNullException.ThrowIfNull(conteudo);

        if (conteudo.Length == 0)
        {
            throw new DomainException("A foto está vazia.");
        }

        if (conteudo.Length > TamanhoMaximoEmBytes)
        {
            throw new DomainException("A foto deve ter no máximo 2 MB.");
        }

        if (conteudo.AsSpan().StartsWith(InicioDoJpeg))
        {
            return FormatoDaFoto.Jpeg;
        }

        if (conteudo.AsSpan().StartsWith(InicioDoPng))
        {
            return FormatoDaFoto.Png;
        }

        throw new DomainException("A foto deve ser uma imagem JPEG ou PNG.");
    }
}
