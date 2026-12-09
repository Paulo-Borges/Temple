namespace Temple.Tests.Integracao.Infraestrutura;

internal static class SenhasDeTeste
{
    // Uma senha nova a cada chamada, que passa na regra do Identity (maiúscula,
    // minúscula, número e símbolo) e não existe fora desta execução.
    public static string Nova()
    {
        return $"Tt1!{Guid.NewGuid():N}";
    }
}