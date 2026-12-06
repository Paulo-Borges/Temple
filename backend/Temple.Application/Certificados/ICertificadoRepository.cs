using Temple.Domain.Entities;

namespace Temple.Application.Certificados;

public interface ICertificadoRepository
{
    Task<CertificadoEmitido?> ObterPorNumeroAsync(int numero, CancellationToken cancellationToken);

    Task<bool> ExisteParaPromocaoAsync(Guid historicoCargoId, CancellationToken cancellationToken);

    Task<bool> ExisteParaBatismoAsync(Guid batismoId, CancellationToken cancellationToken);

    Task<bool> ExisteParaApresentacaoAsync(Guid apresentacaoCriancaId, CancellationToken cancellationToken);

    // O número do certificado de cada registro que já tem um. Quem não aparece no
    // dicionário ainda não tem certificado. Recebe vários ids para a lista toda
    // custar uma consulta só.
    Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDasPromocoesAsync(IReadOnlyCollection<Guid> historicoCargoIds, CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDosBatismosAsync(IReadOnlyCollection<Guid> batismoIds, CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDasApresentacoesAsync(IReadOnlyCollection<Guid> apresentacaoCriancaIds, CancellationToken cancellationToken);
    void Adicionar(CertificadoEmitido certificado);
}