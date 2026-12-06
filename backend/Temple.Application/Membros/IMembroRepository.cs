using Temple.Application.Aniversariantes;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Persistencia;
using Temple.Domain.Entities;

namespace Temple.Application.Membros;

public interface IMembroRepository
{
    Task<Membro?> ObterPorIdAsync(Guid id, CancellationToken cancellationToken);

    
    // O nome de cada membro, numa consulta só (para listas que mostram o nome).
    Task<IReadOnlyDictionary<Guid, string>> ObterNomesAsync(IReadOnlyCollection<Guid> ids, CancellationToken cancellationToken);

     Task<ResultadoPaginado<Membro>> ListarAsync(ListarMembrosRequest filtro, EscopoDeAcesso escopo, CancellationToken cancellationToken);

        Task<IReadOnlyList<AniversarianteDoMes>> ListarAniversariantesAsync(int mes, Guid? igrejaId, EscopoDeAcesso escopo, CancellationToken cancellationToken);
    void Adicionar(Membro membro);
}
