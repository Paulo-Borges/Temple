using Temple.Application.Autenticacao;

namespace Temple.Tests.Dubles;

// Os usuários "cadastrados" do teste, no lugar do ASP.NET Identity.
internal sealed class ServicoDeIdentidadeFalso : IServicoDeIdentidade
{
    public List<UsuarioAutenticado> Usuarios { get; } = [];

    public Task<UsuarioAutenticado?> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return Task.FromResult(Usuarios.FirstOrDefault(usuario => usuario.Id == id));
    }

    public Task<UsuarioAutenticado?> ValidarCredenciaisAsync(string email, string senha, CancellationToken cancellationToken)
    {
        throw new NotSupportedException("Este dublê não faz login.");
    }
}
