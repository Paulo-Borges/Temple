using System.Globalization;
using System.Net;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Net.Http.Headers;

namespace Temple.Api.Configuracao;

internal static class LimiteDoLogin
{
    public const string Politica = "Login";

    private const int TentativasPorJanela = 5;
    private static readonly TimeSpan Janela = TimeSpan.FromMinutes(1);

    // Até 5 tentativas de login por minuto vindas do mesmo endereço. Soma-se ao
    // bloqueio de conta do Identity: este segura quem tenta muitas contas.
    public static IServiceCollection AdicionarLimiteDoLogin(this IServiceCollection services)
    {
        return services.AddRateLimiter(opcoes =>
        {
            opcoes.AddPolicy(Politica, contexto => RateLimitPartition.GetFixedWindowLimiter(
                EnderecoDe(contexto),
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = TentativasPorJanela,
                    Window = Janela,
                    // Sem fila: a tentativa a mais é recusada na hora, e não guardada para depois.
                    QueueLimit = 0
                }));

            opcoes.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            opcoes.OnRejected = ResponderMuitasTentativasAsync;
        });
    }

    // Atrás de um proxy (Nginx, um balanceador), este é o endereço do proxy: aí
    // entra o UseForwardedHeaders, para ler o X-Forwarded-For.
    private static string EnderecoDe(HttpContext contexto)
    {
        return contexto.Connection.RemoteIpAddress is IPAddress endereco
            ? endereco.ToString()
            : "sem-endereco";
    }

    private static async ValueTask ResponderMuitasTentativasAsync(OnRejectedContext rejeicao, CancellationToken cancellationToken)
    {
        HttpContext contexto = rejeicao.HttpContext;

        // Retry-After: em quantos segundos a janela abre de novo.
        if (rejeicao.Lease.TryGetMetadata(MetadataName.RetryAfter, out TimeSpan espera))
        {
            contexto.Response.Headers[HeaderNames.RetryAfter] =
                ((int)Math.Ceiling(espera.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
        }

        IProblemDetailsService problemDetailsService = contexto.RequestServices.GetRequiredService<IProblemDetailsService>();

        await problemDetailsService.WriteAsync(new ProblemDetailsContext
        {
            HttpContext = contexto,
            ProblemDetails = new ProblemDetails
            {
                Status = StatusCodes.Status429TooManyRequests,
                Title = "Muitas requisições.",
                Detail = "Muitas tentativas de login. Aguarde um minuto e tente de novo."
            }
        });
    }
}
