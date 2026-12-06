namespace Temple.Application.Certificados;

public static class NumerosDeCertificado
{
    // O número do certificado do registro, ou null se ele ainda não tem certificado.
    public static int? NumeroDe(this IReadOnlyDictionary<Guid, int> numeros, Guid registroId)
    {
        return numeros.TryGetValue(registroId, out int numero) ? numero : null;
    }
}