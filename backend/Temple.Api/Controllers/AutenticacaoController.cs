using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Temple.Api.Autorizacao;
using Temple.Api.Configuracao;
using Temple.Application.Autenticacao;

namespace Temple.Api.Controllers;

[ApiController]
[Route("api/autenticacao")]
public sealed class AutenticacaoController(AutenticacaoService autenticacaoService) : ControllerBase
{
    [AllowAnonymous]
    [EnableRateLimiting(LimiteDoLogin.Politica)]
    [HttpPost("login")]
    [ProducesResponseType<LoginResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<HttpValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        LoginResponse resposta = await autenticacaoService.LoginAsync(request, cancellationToken);

        return Ok(resposta);
    }

    [HttpGet("me")]
    [ProducesResponseType<UsuarioLogadoResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UsuarioLogadoResponse>> ObterUsuarioLogado(CancellationToken cancellationToken)
    {
        UsuarioLogadoResponse usuario = await autenticacaoService.ObterUsuarioLogadoAsync(User.ObterIdDoUsuario(), cancellationToken);

        return Ok(usuario);
    }
}
