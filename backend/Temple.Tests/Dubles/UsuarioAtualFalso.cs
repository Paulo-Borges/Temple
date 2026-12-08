using Temple.Application.Comum.Acesso;

namespace Temple.Tests.Dubles;

// Quem está "logado" no teste: na API, esse id vem do token.
internal sealed class UsuarioAtualFalso(Guid id) : IUsuarioAtual
{
    public Guid Id { get; } = id;
}
