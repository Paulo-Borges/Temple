using Microsoft.EntityFrameworkCore;
using Temple.Application.Fotos;
using Temple.Domain.Entities;

namespace Temple.Infrastructure.Persistence.Repositorios;

internal sealed class FotoRepository(TempleDbContext context) : IFotoRepository
{
    // Com rastreamento: o envio pode substituir a foto encontrada aqui.
    public Task<FotoDoMembro?> ObterPorMembroAsync(Guid membroId, CancellationToken cancellationToken)
    {
        return context.FotosDosMembros
            .FirstOrDefaultAsync(foto => foto.MembroId == membroId, cancellationToken);
    }

    public void Adicionar(FotoDoMembro foto)
    {
        context.FotosDosMembros.Add(foto);
    }
}
