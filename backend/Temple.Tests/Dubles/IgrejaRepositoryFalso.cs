using Temple.Application.Comum.Acesso;
using Temple.Application.Igrejas;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

internal sealed class IgrejaRepositoryFalso : IIgrejaRepository
{
    public List<Igreja> Igrejas { get; } = [];

    public Task<Igreja?> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return Task.FromResult(Igrejas.FirstOrDefault(igreja => igreja.Id == id));
    }

    public void Adicionar(Igreja igreja)
    {
        Igrejas.Add(igreja);
    }

    public Task<IReadOnlyList<Igreja>> ListarAsync(bool? ativa, EscopoDeAcesso escopo, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não lista igrejas.");
    }

    public Task<bool> ExisteComCnpjAsync(string cnpj, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não confere CNPJ.");
    }
}
