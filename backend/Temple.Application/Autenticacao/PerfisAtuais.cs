using Temple.Application.Membros;
using Temple.Domain.Entities;
using Temple.Domain.Enums;

namespace Temple.Application.Autenticacao;

// Os perfis que valem agora, lidos do banco a cada requisição: uma mudança feita
// pelo Pastor passa a valer na próxima chamada, sem esperar o token vencer.
public sealed class PerfisAtuais(
    IServicoDeIdentidade servicoDeIdentidade,
    IMembroRepository membroRepository)
{
    public async Task<IReadOnlyList<Perfil>> ObterAsync(Guid usuarioId, CancellationToken cancellationToken)
    {
        UsuarioAutenticado? usuario = await servicoDeIdentidade.ObterPorIdAsync(usuarioId, cancellationToken);

        // O usuário foi apagado depois do login: o token ainda é válido, mas não vale mais nada.
        if (usuario is null)
        {
            return [];
        }

        // A mesma regra do login: membro desativado perde o acesso, agora também no meio da sessão.
        if (usuario.MembroId is Guid membroId)
        {
            Membro? membro = await membroRepository.ObterPorIdAsync(membroId, cancellationToken);

            if (membro is null || !membro.Ativo)
            {
                return [];
            }
        }

        return usuario.Perfis;
    }
}
