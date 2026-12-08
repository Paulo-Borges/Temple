using Temple.Application.Fechamentos;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

// Um repositório em memória: guarda numa lista o que o banco guardaria numa tabela.
internal sealed class FechamentoRepositoryFalso : IFechamentoRepository
{
    public List<FechamentoMensal> Fechamentos { get; } = [];

    public Task<FechamentoMensal?> ObterUltimoAsync(Guid igrejaId, CancellationToken cancellationToken)
    {
        FechamentoMensal? ultimo = Ativos(igrejaId)
            .OrderByDescending(fechamento => fechamento.PrimeiroDia)
            .FirstOrDefault();

        return Task.FromResult(ultimo);
    }

    public Task<FechamentoMensal?> ObterDoMesAsync(Guid igrejaId, int ano, int mes, CancellationToken cancellationToken)
    {
        FechamentoMensal? doMes = Ativos(igrejaId)
            .FirstOrDefault(fechamento => fechamento.Ano == ano && fechamento.Mes == mes);

        return Task.FromResult(doMes);
    }

    public Task<IReadOnlyList<FechamentoMensal>> ListarAsync(Guid igrejaId, CancellationToken cancellationToken)
    {
        IReadOnlyList<FechamentoMensal> lista = Fechamentos
            .Where(fechamento => fechamento.IgrejaId == igrejaId)
            .OrderByDescending(fechamento => fechamento.PrimeiroDia)
            .ToList();

        return Task.FromResult(lista);
    }

    public void Adicionar(FechamentoMensal fechamento)
    {
        Fechamentos.Add(fechamento);
    }

    private IEnumerable<FechamentoMensal> Ativos(Guid igrejaId)
    {
        return Fechamentos.Where(fechamento => fechamento.IgrejaId == igrejaId && !fechamento.Reaberto);
    }
}
