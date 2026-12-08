using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.ValueObjects;

namespace Temple.Tests.Exemplos;

// Os dados de exemplo num lugar só: cada teste monta o cenário e muda só o que importa para ele.
internal static class Dados
{
    // Um "hoje" fixo: o resultado não depende do dia em que o teste roda.
    public static readonly DateOnly Hoje = new(2026, 6, 15);

    public static readonly DateTimeOffset Agora = new(2026, 6, 15, 10, 0, 0, TimeSpan.Zero);

    public static Endereco Endereco()
    {
        return new Endereco("Rua das Oliveiras", "100", null, "Centro", "São Paulo", "SP", "01001-000");
    }

    public static Igreja Matriz()
    {
        return Igreja.CriarMatriz("Igreja Sede", "11.222.333/0001-81", "(11) 3000-0000", new DateOnly(1990, 1, 1), true, Endereco(), Hoje);
    }

    public static Igreja MatrizDesativada()
    {
        return Igreja.CriarMatriz("Igreja Fechada", "11.222.333/0002-62", "(11) 3000-0001", new DateOnly(1990, 1, 1), false, Endereco(), Hoje);
    }

    public static Membro Membro(Igreja igreja)
    {
        return Membro(igreja, new DateOnly(1990, 5, 20), TipoCargo.Membro);
    }

    public static Membro Membro(Igreja igreja, DateOnly dataNascimento, TipoCargo cargo)
    {
        return new Membro("Ana Souza", dataNascimento, Endereco(), igreja, cargo, null, Hoje);
    }
}