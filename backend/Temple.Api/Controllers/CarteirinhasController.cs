using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Temple.Application.Carteirinhas;
using Temple.Application.Comum.Acesso;

namespace Temple.Api.Controllers;

[ApiController]
[Authorize(Policy = Permissoes.EmitirCertificados)]
public sealed class CarteirinhasController(CarteirinhaService carteirinhaService) : ControllerBase
{
    private const string TipoPdf = "application/pdf";

    // GET: a carteirinha é gerada na hora e não grava nada, como o recibo.
    [HttpGet("api/membros/{membroId:guid}/carteirinha")]
    [ProducesResponseType<Stream>(StatusCodes.Status200OK, TipoPdf)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<FileContentResult> Emitir(Guid membroId, CancellationToken cancellationToken)
    {
        CarteirinhaPdf carteirinha = await carteirinhaService.EmitirAsync(membroId, cancellationToken);

        return File(carteirinha.Conteudo, TipoPdf, carteirinha.NomeDoArquivo);
    }
}
