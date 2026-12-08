using FluentValidation;
using Temple.Application.Autenticacao;
using Temple.Application.Certificados;
using Temple.Application.Comum;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Comum.Persistencia;
using Temple.Application.Igrejas;
using Temple.Domain.Entities;

namespace Temple.Application.Membros;

public sealed class MembroService(
    IMembroRepository membroRepository,
    IIgrejaRepository igrejaRepository,
    ICertificadoRepository certificadoRepository,
    IUnitOfWork unitOfWork,
    IServicoDeIdentidade servicoDeIdentidade,
    ProvedorDeEscopo provedorDeEscopo,
    IUsuarioAtual usuarioAtual,
    TimeProvider timeProvider,
    IValidator<CriarMembroRequest> criarMembroValidator,
    IValidator<AtualizarMembroRequest> atualizarMembroValidator,
    IValidator<PromoverCargoRequest> promoverCargoValidator,
    IValidator<ListarMembrosRequest> listarMembrosValidator)
{
    public async Task<MembroResponse> CriarAsync(CriarMembroRequest request, CancellationToken cancellationToken)
    {
        await criarMembroValidator.ValidateAndThrowAsync(request, cancellationToken);

        Igreja igreja = await ObterIgrejaAsync(request.IgrejaId, cancellationToken);
         EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (!escopo.AlcancaIgreja(igreja.Id))
        {
            throw new NaoEncontradoException($"Igreja '{request.IgrejaId}' não encontrada.");
        }
        Membro membro = request.ParaMembro(igreja, DateOnly.FromDateTime(timeProvider.GetLocalNow().DateTime));

        membroRepository.Adicionar(membro);
        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);

        return membro.ParaResponse();
    }

    public async Task<MembroResponse> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro membro = await ObterEntidadeAsync(id, cancellationToken);

        return membro.ParaResponse();
    }

        public async Task<MembroResponse> ObterMeuCadastroAsync(Guid usuarioId, CancellationToken cancellationToken)
    {
        UsuarioAutenticado? usuario = await servicoDeIdentidade.ObterPorIdAsync(usuarioId, cancellationToken);

        if (usuario is null)
        {
            throw new NaoAutorizadoException("O usuário do token não existe mais.");
        }

        if (usuario.MembroId is not Guid membroId)
        {
            throw new NaoEncontradoException("O seu usuário não está vinculado a um cadastro de membro.");
        }

                // O próprio cadastro não passa pelo escopo: qualquer perfil pode ver o seu.
        Membro? membro = await membroRepository.ObterPorIdAsync(membroId, cancellationToken);

        if (membro is null)
        {
            throw new NaoEncontradoException($"Membro '{membroId}' não encontrado.");
        }

        return membro.ParaResponse();
    }


    public async Task<PaginaResponse<MembroResponse>> ListarAsync(ListarMembrosRequest filtro, CancellationToken cancellationToken)
    {
        await listarMembrosValidator.ValidateAndThrowAsync(filtro, cancellationToken);

                EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        ResultadoPaginado<Membro> resultado = await membroRepository.ListarAsync(filtro, escopo, cancellationToken);

        List<MembroResponse> itens = resultado.Itens
            .Select(membro => membro.ParaResponse())
            .ToList();

        int totalPaginas = (resultado.TotalItens + filtro.TamanhoPagina - 1) / filtro.TamanhoPagina;

        return new PaginaResponse<MembroResponse>(itens, filtro.Pagina, filtro.TamanhoPagina, resultado.TotalItens, totalPaginas);
    }

    public async Task<MembroResponse> AtualizarAsync(Guid id, AtualizarMembroRequest request, CancellationToken cancellationToken)
    {
        await atualizarMembroValidator.ValidateAndThrowAsync(request, cancellationToken);

        Membro membro = await ObterEntidadeAsync(id, cancellationToken);

        membro.AlterarNome(request.Nome);
        membro.AlterarEndereco(request.Endereco.ParaEndereco());
        membro.AlterarGrupo(request.Grupo);

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);

        return membro.ParaResponse();
    }

    public async Task AtivarAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro membro = await ObterEntidadeAsync(id, cancellationToken);
        Igreja igreja = await ObterIgrejaAsync(membro.IgrejaId, cancellationToken);

        membro.Ativar(igreja);

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);
    }

    public async Task DesativarAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro membro = await ObterEntidadeAsync(id, cancellationToken);

        membro.Desativar();

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);
    }

        public async Task<MembroResponse> PromoverCargoAsync(Guid id, PromoverCargoRequest request, CancellationToken cancellationToken)
    {
        await promoverCargoValidator.ValidateAndThrowAsync(request, cancellationToken);

        Membro membro = await ObterEntidadeAsync(id, cancellationToken);
        UsuarioAutenticado? autor = await servicoDeIdentidade.ObterPorIdAsync(usuarioAtual.Id, cancellationToken);

        if (autor is null)
        {
            throw new NaoAutorizadoException("O usuário do token não existe mais.");
        }

        membro.PromoverCargo(request.NovoCargo, request.DataPromocao, request.Observacao, autor.Id, autor.Nome, timeProvider.GetLocalNow());

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);

        return membro.ParaResponse();
    }

    public async Task<IReadOnlyList<HistoricoCargoResponse>> ListarHistoricoDeCargosAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro membro = await ObterEntidadeAsync(id, cancellationToken);

            IReadOnlyDictionary<Guid, int> numeros = await certificadoRepository.ObterNumerosDasPromocoesAsync(
            membro.HistoricoCargos.Select(historico => historico.Id).ToList(),
            cancellationToken);

        return membro.HistoricoCargos
            .OrderBy(historico => historico.DataPromocao)
            .ThenBy(historico => historico.RegistradoEm)
            .Select(historico => historico.ParaResponse(numeros.NumeroDe(historico.Id)))
            .ToList();
    }

       private async Task<Membro> ObterEntidadeAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro? membro = await membroRepository.ObterPorIdAsync(id, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (membro is null || !escopo.AlcancaMembro(membro))
        {
            throw new NaoEncontradoException($"Membro '{id}' não encontrado.");
        }

        return membro;
    }

    private async Task<Igreja> ObterIgrejaAsync(Guid igrejaId, CancellationToken cancellationToken)
    {
        Igreja? igreja = await igrejaRepository.ObterPorIdAsync(igrejaId, cancellationToken);

        if (igreja is null)
        {
            throw new NaoEncontradoException($"Igreja '{igrejaId}' não encontrada.");
        }

        return igreja;
    }
}
