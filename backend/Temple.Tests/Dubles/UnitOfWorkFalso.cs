using Temple.Application.Comum.Persistencia;

namespace Temple.Tests.Dubles;

// Não grava nada: só conta quantas vezes o serviço pediu para salvar.
internal sealed class UnitOfWorkFalso : IUnitOfWork
{
    public int VezesQueSalvou { get; private set; }

    public Task SalvarAlteracoesAsync(CancellationToken cancellationToken)
    {
        VezesQueSalvou++;

        return Task.CompletedTask;
    }
}
