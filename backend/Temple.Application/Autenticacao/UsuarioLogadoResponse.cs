using Temple.Domain.Enums;

namespace Temple.Application.Autenticacao;

public sealed record UsuarioLogadoResponse(
    Guid Id,
    string Nome,
    string Email,
     Guid? MembroId,
    IReadOnlyList<Perfil> Perfis,
    // O que o usuário pode fazer, calculado no backend: o front só consulta a lista.
    IReadOnlyList<string> Permissoes);
