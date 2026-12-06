using Temple.Domain.Entities;

namespace Temple.Application.Batismos;

public static class BatismoMapeamento
{
        // O número vem de fora: o certificado não faz parte da entidade Batismo.
    public static BatismoResponse ParaResponse(this Batismo batismo, int? numeroDoCertificado)
    {
        return new BatismoResponse(
            batismo.Id,
            batismo.MembroId,
            batismo.DataBatismo,
            batismo.Oficiante,
            batismo.Local,
            numeroDoCertificado);
    }
}