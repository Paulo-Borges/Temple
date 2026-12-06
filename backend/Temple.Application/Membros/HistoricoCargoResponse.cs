using Temple.Domain.Enums;

namespace Temple.Application.Membros;

public sealed record HistoricoCargoResponse(
    Guid Id,
    TipoCargo CargoAnterior,
    TipoCargo CargoNovo,
    DateOnly DataPromocao,
    bool Rebaixamento,
    string? Observacao,
    Guid? PromovidoPorId,
    string? PromovidoPorNome,
    DateTimeOffset? RegistradoEm,
    int? NumeroDoCertificado);
