using Temple.Application.Batismos;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

internal sealed class BatismoRepositoryFalso : IBatismoRepository
{
    public List<Batismo> Batismos { get; } = [];

    public Task<Batismo?> ObterPorMembroAsync(Guid membroId, CancellationToken cancellationToken)
    {
        return Task.FromResult(Batismos.FirstOrDefault(batismo => batismo.MembroId == membroId));
    }

    public void Adicionar(Batismo batismo)
    {
        Batismos.Add(batismo);
    }
}
