using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Temple.Infrastructure.Persistence;

namespace Temple.Tests.Integracao.Infraestrutura;

// Um banco só desta execução dos testes: criado com as migrations no começo e
// apagado no fim. O servidor é o LocalDB na máquina e um SQL Server na CI.
internal sealed class BancoDeTeste
{
    // Na CI, a variável de ambiente aponta para o SQL Server do GitHub Actions.
    private const string VariavelDoServidor = "TEMPLE_TESTES_SQLSERVER";
    private const string ServidorLocal = @"Server=(localdb)\MSSQLLocalDB;Trusted_Connection=True;TrustServerCertificate=True";

    private const string PrefixoDosBancos = "TempleTestes_";

    private readonly string _servidor;

    private BancoDeTeste(string servidor, string nome)
    {
        _servidor = servidor;
        Nome = nome;
    }

    public string Nome { get; }

    public string StringDeConexao => new SqlConnectionStringBuilder(_servidor) { InitialCatalog = Nome }.ConnectionString;

    public static BancoDeTeste Novo()
    {
        string? daCi = Environment.GetEnvironmentVariable(VariavelDoServidor);
        string servidor = string.IsNullOrWhiteSpace(daCi) ? ServidorLocal : daCi;

        // A data no nome diz de quando ele é; o pedaço do Guid evita colisão entre execuções.
        string nome = $"{PrefixoDosBancos}{DateTime.UtcNow:yyyyMMddHHmmss}_{Guid.NewGuid():N}"[..48];

        return new BancoDeTeste(servidor, nome);
    }

    public async Task CriarAsync(CancellationToken cancellationToken)
    {
        await EsperarOServidorAsync(cancellationToken);
        await ApagarSobrasAsync(cancellationToken);

        // As mesmas migrations da API: o banco de teste tem o esquema de verdade.
        await using TempleDbContext contexto = CriarContexto();
        await contexto.Database.MigrateAsync(cancellationToken);
    }

    public async Task ApagarAsync()
    {
        // O pool guarda conexões abertas com o banco, e um banco em uso não é apagado.
        SqlConnection.ClearAllPools();

        await using TempleDbContext contexto = CriarContexto();
        await contexto.Database.EnsureDeletedAsync();
    }

    private TempleDbContext CriarContexto()
    {
        DbContextOptions<TempleDbContext> opcoes = new DbContextOptionsBuilder<TempleDbContext>()
            .UseSqlServer(StringDeConexao)
            .Options;

        return new TempleDbContext(opcoes);
    }

    // O LocalDB liga na primeira conexão, e o SQL Server da CI demora a aceitar a
    // primeira: tenta por até um minuto antes de desistir.
    private async Task EsperarOServidorAsync(CancellationToken cancellationToken)
    {
        DateTime limite = DateTime.UtcNow.AddMinutes(1);

        while (true)
        {
            try
            {
                await using SqlConnection conexao = new(_servidor);
                await conexao.OpenAsync(cancellationToken);

                return;
            }
            catch (SqlException) when (DateTime.UtcNow < limite)
            {
                await Task.Delay(TimeSpan.FromSeconds(2), cancellationToken);
            }
        }
    }

    // Uma execução interrompida (Ctrl+C, o processo encerrado) não chega a apagar o
    // banco dela. Os que têm mais de uma hora são sobras: saem aqui.
    private async Task ApagarSobrasAsync(CancellationToken cancellationToken)
    {
        await using SqlConnection conexao = new(_servidor);
        await conexao.OpenAsync(cancellationToken);

        List<string> sobras = [];

        await using (SqlCommand consulta = new(
            "SELECT name FROM sys.databases WHERE name LIKE @prefixo AND create_date < DATEADD(HOUR, -1, GETDATE())",
            conexao))
        {
            consulta.Parameters.AddWithValue("@prefixo", PrefixoDosBancos.Replace("_", "[_]", StringComparison.Ordinal) + "%");

            await using SqlDataReader leitor = await consulta.ExecuteReaderAsync(cancellationToken);

            while (await leitor.ReadAsync(cancellationToken))
            {
                sobras.Add(leitor.GetString(0));
            }
        }

        foreach (string sobra in sobras)
        {
            // O nome vem do próprio servidor e tem só letras, números e "_"; o QUOTENAME
            // protege o comando mesmo assim.
            await using SqlCommand apagar = new(
                "DECLARE @sql nvarchar(max) = N'ALTER DATABASE ' + QUOTENAME(@nome) + N' SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE ' + QUOTENAME(@nome); EXEC (@sql);",
                conexao);
            apagar.Parameters.AddWithValue("@nome", sobra);
            await apagar.ExecuteNonQueryAsync(cancellationToken);
        }
    }
}