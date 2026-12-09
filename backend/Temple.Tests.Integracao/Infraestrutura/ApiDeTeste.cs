using System.Security.Cryptography;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Temple.Infrastructure.Identidade;

// Uma API só para a execução inteira: o banco e o servidor sobem uma vez, e todas
// as classes de teste recebem a mesma instância pelo construtor.
[assembly: AssemblyFixture(typeof(Temple.Tests.Integracao.Infraestrutura.ApiDeTeste))]

namespace Temple.Tests.Integracao.Infraestrutura;

// A API de verdade (o Program.cs inteiro: autenticação, policies, limite do login,
// tratador de erros) rodando em memória, com um banco de teste no lugar do TempleDb.
public sealed class ApiDeTeste : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string EmailDoPastor = "pastor@integracao.test";

    private readonly BancoDeTeste _banco = BancoDeTeste.Novo();

    // Senhas e chave sorteadas a cada execução: nada fixo no código para alguém copiar.
    public string SenhaDoPastor { get; } = SenhasDeTeste.Nova();

    private readonly string _chaveDoJwt = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Nem Development (sem o seed de exemplo e sem o Pastor do user-secrets) nem Production.
        builder.UseEnvironment("Testes");

        // UseSetting entra antes de o Program.cs ler a configuração (o ObterObrigatorio
        // roda logo no começo, antes do Build).
        builder.UseSetting("ConnectionStrings:TempleDb", _banco.StringDeConexao);
        builder.UseSetting("Jwt:Chave", _chaveDoJwt);

        builder.ConfigureServices(servicos => servicos.AddSingleton<IStartupFilter, EnderecoDoCliente>());
    }

    // Roda uma vez, antes do primeiro teste.
    public async ValueTask InitializeAsync()
    {
        // O banco precisa existir antes de a API subir: o Program.cs cria os perfis do
        // Identity logo na partida.
        await _banco.CriarAsync(TestContext.Current.CancellationToken);

        // O "Services" sobe a API; o Pastor entra pelo mesmo caminho do Development.
        await Services.CriarPastorInicialAsync("Pastor de Teste", EmailDoPastor, SenhaDoPastor);
    }

    // Roda uma vez, depois do último teste: derruba a API e apaga o banco.
    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _banco.ApagarAsync();
    }
}