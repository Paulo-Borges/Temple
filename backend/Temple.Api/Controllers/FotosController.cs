using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Temple.Application.Comum.Acesso;
using Temple.Application.Fotos;
using Temple.Domain.Entities;

namespace Temple.Api.Controllers;

[ApiController]
[Route("api/membros/{membroId:guid}/foto")]
public sealed class FotosController(FotoService fotoService) : ControllerBase
{
    // Um pouco acima dos 2 MB da foto, para caber o envelope do multipart.
    // Acima disso, o ASP.NET Core recusa antes de ler o corpo inteiro.
    private const int TamanhoMaximoDaRequisicao = FotoDoMembro.TamanhoMaximoEmBytes + (64 * 1024);

    // PUT: a foto do membro é uma só; enviar de novo substitui a anterior.
    [Authorize(Policy = Permissoes.GerenciarMembros)]
    [HttpPut]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(TamanhoMaximoDaRequisicao)]
    [RequestFormLimits(MultipartBodyLengthLimit = TamanhoMaximoDaRequisicao)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult> Enviar(Guid membroId, IFormFile foto, CancellationToken cancellationToken)
    {
        using MemoryStream memoria = new();
        await foto.CopyToAsync(memoria, cancellationToken);

        await fotoService.EnviarAsync(membroId, memoria.ToArray(), cancellationToken);

        return NoContent();
    }

    [Authorize(Policy = Permissoes.VerMembros)]
    [HttpGet]
    [ProducesResponseType<Stream>(StatusCodes.Status200OK, "image/jpeg", "image/png")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<FileContentResult> Obter(Guid membroId, CancellationToken cancellationToken)
    {
        FotoResponse foto = await fotoService.ObterAsync(membroId, cancellationToken);

        return File(foto.Conteudo, foto.TipoDeConteudo);
    }
}
