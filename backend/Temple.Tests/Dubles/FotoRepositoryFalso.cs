using Temple.Application.Fotos;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

internal sealed class FotoRepositoryFalso : IFotoRepository
{
    public List<FotoDoMembro> Fotos { get; } = [];

    public Task<FotoDoMembro?> ObterPorMembroAsync(Guid membroId, CancellationToken cancellationToken)
    {
        return Task.FromResult(Fotos.FirstOrDefault(foto => foto.MembroId == membroId));
    }

    public void Adicionar(FotoDoMembro foto)
    {
        Fotos.Add(foto);
    }
}
