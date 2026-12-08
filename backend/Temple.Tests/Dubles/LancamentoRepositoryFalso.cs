using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Persistencia;
using Temple.Application.Lancamentos;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

// O fechamento só pergunta a data do primeiro lançamento: o teste a informa direto.
internal sealed class LancamentoRepositoryFalso : ILancamentoRepository
{
    public DateOnly? DataDoPrimeiroLancamento { get; set; }

    public Task<DateOnly?> ObterDataDoPrimeiroLancamentoAsync(Guid igrejaId, CancellationToken cancellationToken)
    {
        return Task.FromResult(DataDoPrimeiroLancamento);
    }

    // O que os testes não usam falha alto: se um dia o serviço passar a chamar, o teste avisa.
    public Task<Lancamento?> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não busca lançamentos.");
    }

    public Task<ResultadoPaginado<Lancamento>> ListarAsync(ListarLancamentosRequest filtro, EscopoDeAcesso escopo, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não lista lançamentos.");
    }

    public void Adicionar(Lancamento lancamento)
    {
        throw new NotSupportedException("Este dublê não grava lançamentos.");
    }
}
