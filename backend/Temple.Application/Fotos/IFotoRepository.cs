using Temple.Domain.Entities;

namespace Temple.Application.Fotos;

public interface IFotoRepository
{
    Task<FotoDoMembro?> ObterPorMembroAsync(Guid membroId, CancellationToken cancellationToken);

    void Adicionar(FotoDoMembro foto);
}
