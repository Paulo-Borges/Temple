using Microsoft.EntityFrameworkCore;
using Temple.Application.Certificados;
using Temple.Domain.Entities;

namespace Temple.Infrastructure.Persistence.Repositorios;

internal sealed class CertificadoRepository(TempleDbContext context) : ICertificadoRepository
{
    public Task<CertificadoEmitido?> ObterPorNumeroAsync(int numero, CancellationToken cancellationToken)
    {
        return context.CertificadosEmitidos
            .AsNoTracking()
            .FirstOrDefaultAsync(certificado => certificado.Numero == numero, cancellationToken);
    }

    public Task<bool> ExisteParaPromocaoAsync(Guid historicoCargoId, CancellationToken cancellationToken)
    {
        return context.CertificadosEmitidos
            .AnyAsync(certificado => certificado.HistoricoCargoId == historicoCargoId, cancellationToken);
    }

        public Task<bool> ExisteParaBatismoAsync(Guid batismoId, CancellationToken cancellationToken)
    {
        return context.CertificadosEmitidos
            .AnyAsync(certificado => certificado.BatismoId == batismoId, cancellationToken);
    }

    public Task<bool> ExisteParaApresentacaoAsync(Guid apresentacaoCriancaId, CancellationToken cancellationToken)
    {
        return context.CertificadosEmitidos
            .AnyAsync(certificado => certificado.ApresentacaoCriancaId == apresentacaoCriancaId, cancellationToken);
    }

       public async Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDasPromocoesAsync(IReadOnlyCollection<Guid> historicoCargoIds, CancellationToken cancellationToken)
    {
        List<CertificadoEmitido> certificados = await context.CertificadosEmitidos
            .AsNoTracking()
            .Where(certificado => certificado.HistoricoCargoId != null && historicoCargoIds.Contains(certificado.HistoricoCargoId.Value))
            .ToListAsync(cancellationToken);

        return NumerosPorRegistro(certificados, certificado => certificado.HistoricoCargoId);
    }

    public async Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDosBatismosAsync(IReadOnlyCollection<Guid> batismoIds, CancellationToken cancellationToken)
    {
        List<CertificadoEmitido> certificados = await context.CertificadosEmitidos
            .AsNoTracking()
            .Where(certificado => certificado.BatismoId != null && batismoIds.Contains(certificado.BatismoId.Value))
            .ToListAsync(cancellationToken);

        return NumerosPorRegistro(certificados, certificado => certificado.BatismoId);
    }

    public async Task<IReadOnlyDictionary<Guid, int>> ObterNumerosDasApresentacoesAsync(IReadOnlyCollection<Guid> apresentacaoCriancaIds, CancellationToken cancellationToken)
    {
        List<CertificadoEmitido> certificados = await context.CertificadosEmitidos
            .AsNoTracking()
            .Where(certificado => certificado.ApresentacaoCriancaId != null && apresentacaoCriancaIds.Contains(certificado.ApresentacaoCriancaId.Value))
            .ToListAsync(cancellationToken);

        return NumerosPorRegistro(certificados, certificado => certificado.ApresentacaoCriancaId);
    }

    public void Adicionar(CertificadoEmitido certificado)
    {
        context.CertificadosEmitidos.Add(certificado);
    }

    // Monta "id do registro → número do certificado". O registro vem como Guid?, e o
    // pattern matching (is Guid id) só deixa passar quem tem valor, sem o operador !.
    private static Dictionary<Guid, int> NumerosPorRegistro(List<CertificadoEmitido> certificados, Func<CertificadoEmitido, Guid?> registro)
    {
        Dictionary<Guid, int> numeros = [];

        foreach (CertificadoEmitido certificado in certificados)
        {
            if (registro(certificado) is Guid id)
            {
                numeros[id] = certificado.Numero;
            }
        }

        return numeros;
    }
}