using Temple.Application.Aniversariantes;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Persistencia;
using Temple.Application.Membros;
using Temple.Domain.Entities;

namespace Temple.Tests.Dubles;

// O ProvedorDeEscopo busca o membro ligado ao usuário para saber a igreja dele.
internal sealed class MembroRepositoryFalso : IMembroRepository
{
    public List<Membro> Membros { get; } = [];

    public Task<Membro?> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return Task.FromResult(Membros.FirstOrDefault(membro => membro.Id == id));
    }

    public void Adicionar(Membro membro)
    {
        Membros.Add(membro);
    }

    public Task<IReadOnlyDictionary<Guid, string>> ObterNomesAsync(IReadOnlyCollection<Guid> ids, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não busca nomes.");
    }

    public Task<ResultadoPaginado<Membro>> ListarAsync(ListarMembrosRequest filtro, EscopoDeAcesso escopo, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não lista membros.");
    }

    public Task<IReadOnlyList<AniversarianteDoMes>> ListarAniversariantesAsync(int mes, Guid? igrejaId, EscopoDeAcesso escopo, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não lista aniversariantes.");
    }
}
