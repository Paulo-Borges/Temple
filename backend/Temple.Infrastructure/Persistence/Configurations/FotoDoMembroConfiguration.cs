using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Temple.Domain.Entities;
using Temple.Domain.Enums;

namespace Temple.Infrastructure.Persistence.Configurations;

internal sealed class FotoDoMembroConfiguration : IEntityTypeConfiguration<FotoDoMembro>
{
    public void Configure(EntityTypeBuilder<FotoDoMembro> builder)
    {
        // Os números dos enums vêm do próprio enum, sem número solto no SQL.
        int jpeg = (int)FormatoDaFoto.Jpeg;
        int png = (int)FormatoDaFoto.Png;

        builder.ToTable("FotosDosMembros", tabela =>
        {
            tabela.HasCheckConstraint(
                "CK_FotosDosMembros_Formato",
                $"[Formato] IN ({jpeg}, {png})");

            // A mesma regra do domínio, como segunda barreira: nem vazia, nem maior que 2 MB.
            tabela.HasCheckConstraint(
                "CK_FotosDosMembros_Tamanho",
                $"DATALENGTH([Conteudo]) BETWEEN 1 AND {FotoDoMembro.TamanhoMaximoEmBytes}");
        });

        builder.HasKey(foto => foto.Id);

        builder.Property(foto => foto.Id)
            .ValueGeneratedNever();

        // byte[] vira varbinary(max) no SQL Server.
        builder.Property(foto => foto.Conteudo)
            .IsRequired();

        builder.Property(foto => foto.Formato)
            .IsRequired();

        builder.Property(foto => foto.EnviadaEm)
            .IsRequired();

        builder.HasOne<Membro>()
            .WithMany()
            .HasForeignKey(foto => foto.MembroId)
            .OnDelete(DeleteBehavior.Restrict);

        // Cada membro tem no máximo uma foto.
        builder.HasIndex(foto => foto.MembroId)
            .IsUnique();
    }
}
