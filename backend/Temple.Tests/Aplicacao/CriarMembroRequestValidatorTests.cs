using FluentValidation.TestHelper;
using Microsoft.Extensions.Time.Testing;
using Temple.Application.Comum;
using Temple.Application.Membros;
using Temple.Domain.Enums;

namespace Temple.Tests.Aplicacao;

public class CriarMembroRequestValidatorTests
{
    // Um relógio falso parado em 15/06/2026 às 10h: o validador acha que "hoje" é esse dia.
    private readonly FakeTimeProvider _relogio = new(new DateTimeOffset(2026, 6, 15, 10, 0, 0, TimeSpan.Zero));

    private static CriarMembroRequest Pedido(DateOnly dataNascimento)
    {
        EnderecoDto endereco = new("Rua das Oliveiras", "100", null, "Centro", "São Paulo", "SP", "01001-000");

        return new CriarMembroRequest("Ana Souza", dataNascimento, endereco, Guid.NewGuid(), TipoCargo.Membro, null);
    }

    [Fact]
    public void NascimentoHoje_EhValido()
    {
        CriarMembroRequestValidator validador = new(_relogio);

        TestValidationResult<CriarMembroRequest> resultado = validador.TestValidate(Pedido(new DateOnly(2026, 6, 15)));

        resultado.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void NascimentoAmanha_EhRecusado()
    {
        CriarMembroRequestValidator validador = new(_relogio);

        TestValidationResult<CriarMembroRequest> resultado = validador.TestValidate(Pedido(new DateOnly(2026, 6, 16)));

        resultado.ShouldHaveValidationErrorFor(pedido => pedido.DataNascimento);
    }

    // O mesmo validador, um dia depois: o relógio falso anda quando o teste manda.
    [Fact]
    public void QuandoORelogioAnda_ODiaSeguinteDeixaDeSerFuturo()
    {
        CriarMembroRequestValidator validador = new(_relogio);
        CriarMembroRequest pedido = Pedido(new DateOnly(2026, 6, 16));

        _relogio.Advance(TimeSpan.FromDays(1));

        validador.TestValidate(pedido).ShouldNotHaveValidationErrorFor(p => p.DataNascimento);
    }

    [Fact]
    public void NomeVazio_EhRecusado()
    {
        CriarMembroRequestValidator validador = new(_relogio);
        CriarMembroRequest pedido = Pedido(new DateOnly(1990, 5, 20)) with { Nome = "" };

        validador.TestValidate(pedido).ShouldHaveValidationErrorFor(p => p.Nome);
    }
}