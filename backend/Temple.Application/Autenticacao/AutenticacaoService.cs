using FluentValidation;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Membros;
using Temple.Domain.Entities;
using Temple.Domain.Enums;

namespace Temple.Application.Autenticacao;

public sealed class AutenticacaoService(
    IServicoDeIdentidade servicoDeIdentidade,
    IGeradorDeToken geradorDeToken,
     IMembroRepository membroRepository,
    PerfisAtuais perfisAtuais,
    IValidator<LoginRequest> loginValidator)
{
    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        await loginValidator.ValidateAndThrowAsync(request, cancellationToken);

        UsuarioAutenticado? usuario = await servicoDeIdentidade.ValidarCredenciaisAsync(request.Email, request.Senha, cancellationToken);

        if (usuario is null || await TemMembroDesativadoAsync(usuario, cancellationToken))
        {
            throw new NaoAutorizadoException("E-mail ou senha inválidos.");
        }

        return geradorDeToken.Gerar(usuario);
    }

    public async Task<UsuarioLogadoResponse> ObterUsuarioLogadoAsync(Guid usuarioId, CancellationToken cancellationToken)
    {
        UsuarioAutenticado? usuario = await servicoDeIdentidade.ObterPorIdAsync(usuarioId, cancellationToken);

        if (usuario is null)
        {
            throw new NaoAutorizadoException("O usuário do token não existe mais.");
        }

        // Os mesmos perfis que valem nas policies (10.1): o membro desativado aparece sem nenhum.
        IReadOnlyList<Perfil> perfis = await perfisAtuais.ObterAsync(usuario.Id, cancellationToken);

        return new UsuarioLogadoResponse(
            usuario.Id,
            usuario.Nome,
            usuario.Email,
            usuario.MembroId,
            perfis,
            Permissoes.DosPerfis(perfis));


    }

        private async Task<bool> TemMembroDesativadoAsync(UsuarioAutenticado usuario, CancellationToken cancellationToken)
    {
        if (usuario.MembroId is not Guid membroId)
        {
            return false;
        }

        Membro? membro = await membroRepository.ObterPorIdAsync(membroId, cancellationToken);

        return membro is null || !membro.Ativo;
    }
}
