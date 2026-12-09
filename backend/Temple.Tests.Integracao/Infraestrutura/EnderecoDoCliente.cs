using System.Net;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Primitives;

namespace Temple.Tests.Integracao.Infraestrutura;

// No servidor de teste (TestServer) não há rede, e toda requisição chega sem IP.
// O limite do login (10.1) conta por endereço: sem isto, todos os testes dividiriam
// as mesmas 5 tentativas. Cada cliente de teste manda o seu endereço neste
// cabeçalho, e este filtro o coloca na conexão, antes de todo o resto.
internal sealed class EnderecoDoCliente : IStartupFilter
{
    public const string Cabecalho = "X-Endereco-Do-Teste";

    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> proximo)
    {
        return aplicacao =>
        {
            aplicacao.Use(async (contexto, seguir) =>
            {
                if (contexto.Request.Headers.TryGetValue(Cabecalho, out StringValues valor)
                    && IPAddress.TryParse(valor.ToString(), out IPAddress? endereco))
                {
                    contexto.Connection.RemoteIpAddress = endereco;
                }

                await seguir(contexto);
            });

            proximo(aplicacao);
        };
    }
}