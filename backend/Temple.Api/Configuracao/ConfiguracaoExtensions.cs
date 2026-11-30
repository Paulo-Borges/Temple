namespace Temple.Api.Configuracao;

internal static class ConfiguracaoExtensions
{
    public static string ObterObrigatorio(this IConfiguration configuracao, string chave)
    {
        string? valor = configuracao[chave];

        if (string.IsNullOrWhiteSpace(valor))
        {
            throw new InvalidOperationException($"A configuração '{chave}' não foi definida.");
        }

        return valor;
    }

        public static string[] ObterListaOpcional(this IConfiguration configuracao, string chave)
    {
        string[]? valores = configuracao.GetSection(chave).Get<string[]>();

        if (valores is null)
        {
            return [];
        }

        return valores;
    }
}
