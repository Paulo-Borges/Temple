using Temple.Application.RelatoriosFinanceiros;

namespace Temple.Tests.Dubles;

// No lugar da soma feita pelo banco, os totais que o teste preparou.
internal sealed class RelatorioFinanceiroRepositoryFalso : IRelatorioFinanceiroRepository
{
    public List<TotalDeLancamentos> Totais { get; } = [];

    public Task<IReadOnlyList<TotalDeLancamentos>> SomarAsync(IReadOnlyList<Guid> igrejaIds, DateOnly inicioDoMes, DateOnly fimDoMes, CancellationToken cancellationToken)
    {
        IReadOnlyList<TotalDeLancamentos> daIgreja = Totais
            .Where(total => igrejaIds.Contains(total.IgrejaId))
            .ToList();

        return Task.FromResult(daIgreja);
    }
}
