using FluentValidation;
using Temple.Application.Autenticacao;
using Temple.Application.Comum;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Comum.Persistencia;
using Temple.Application.Fechamentos;
using Temple.Application.Igrejas;
using Temple.Application.Membros;
using Temple.Domain.Entities;

namespace Temple.Application.Lancamentos;

public sealed class LancamentoService(
    ILancamentoRepository lancamentoRepository,
    IFechamentoRepository fechamentoRepository,
    IIgrejaRepository igrejaRepository,
    IMembroRepository membroRepository,
    IUnitOfWork unitOfWork,
    ProvedorDeEscopo provedorDeEscopo,
    IServicoDeIdentidade servicoDeIdentidade,
    IUsuarioAtual usuarioAtual,
    TimeProvider timeProvider,
    IValidator<CriarDizimoRequest> dizimoValidator,
    IValidator<CriarOfertaRequest> ofertaValidator,
    IValidator<CriarOutraEntradaRequest> outraEntradaValidator,
    IValidator<CriarDespesaRequest> despesaValidator,
    IValidator<EstornarLancamentoRequest> estornoValidator,
    IValidator<ListarLancamentosRequest> listarValidator)
{

        public async Task<PaginaResponse<LancamentoResponse>> ListarAsync(ListarLancamentosRequest filtro, CancellationToken cancellationToken)
    {
        await listarValidator.ValidateAndThrowAsync(filtro, cancellationToken);

        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        ResultadoPaginado<Lancamento> resultado = await lancamentoRepository.ListarAsync(filtro, escopo, cancellationToken);

        // Os nomes dos membros da página, numa consulta só (sem o N+1).
        IReadOnlyDictionary<Guid, string> nomes = await ObterNomesDosMembrosAsync(resultado.Itens, cancellationToken);

        List<LancamentoResponse> itens = resultado.Itens
            .Select(lancamento => lancamento.ParaResponse(NomeDe(nomes, lancamento.MembroId)))
            .ToList();

        int totalPaginas = (resultado.TotalItens + filtro.TamanhoPagina - 1) / filtro.TamanhoPagina;

        return new PaginaResponse<LancamentoResponse>(itens, filtro.Pagina, filtro.TamanhoPagina, resultado.TotalItens, totalPaginas);
    }
    public async Task<LancamentoResponse> RegistrarDizimoAsync(CriarDizimoRequest request, CancellationToken cancellationToken)
    {
        await dizimoValidator.ValidateAndThrowAsync(request, cancellationToken);

        Igreja igreja = await ObterIgrejaAsync(request.IgrejaId, cancellationToken);
        Membro membro = await ObterMembroNoEscopoAsync(request.MembroId, cancellationToken);
        UsuarioAutenticado autor = await ObterAutorAsync(cancellationToken);

        DateOnly? ultimoDiaFechado = await ObterUltimoDiaFechadoAsync(igreja.Id, cancellationToken);
        Lancamento lancamento = Lancamento.Dizimo(
            igreja,
            membro,
            request.Data,
            request.Valor,
            request.FormaPagamento,
            request.Observacao,
            autor.Id,
            autor.Nome,
            ultimoDiaFechado,
            timeProvider.GetLocalNow());

                return await AdicionarAsync(lancamento, membro.Nome, cancellationToken);
    }

    public async Task<LancamentoResponse> RegistrarOfertaAsync(CriarOfertaRequest request, CancellationToken cancellationToken)
    {
        await ofertaValidator.ValidateAndThrowAsync(request, cancellationToken);

        Igreja igreja = await ObterIgrejaAsync(request.IgrejaId, cancellationToken);
        UsuarioAutenticado autor = await ObterAutorAsync(cancellationToken);

        // A oferta identificada aceita membro de qualquer igreja: basta existir.
        Membro? membro = null;

        if (request.MembroId is Guid membroId)
        {
            membro = await membroRepository.ObterPorIdAsync(membroId, cancellationToken);

            if (membro is null)
            {
                throw new NaoEncontradoException($"Membro '{membroId}' não encontrado.");
            }
        }

        DateOnly? ultimoDiaFechado = await ObterUltimoDiaFechadoAsync(igreja.Id, cancellationToken);

        Lancamento lancamento = Lancamento.Oferta(
            igreja,
            membro,
            request.Data,
            request.Valor,
            request.FormaPagamento,
            request.Observacao,
            autor.Id,
            autor.Nome,
            ultimoDiaFechado,
            timeProvider.GetLocalNow());

                // A oferta anônima não tem membro, e o nome vai como null.
        string? nomeDoMembro = membro is Membro identificado ? identificado.Nome : null;

        return await AdicionarAsync(lancamento, nomeDoMembro, cancellationToken);
    }

    public async Task<LancamentoResponse> RegistrarOutraEntradaAsync(CriarOutraEntradaRequest request, CancellationToken cancellationToken)
    {
        await outraEntradaValidator.ValidateAndThrowAsync(request, cancellationToken);

        Igreja igreja = await ObterIgrejaAsync(request.IgrejaId, cancellationToken);
        UsuarioAutenticado autor = await ObterAutorAsync(cancellationToken);

        DateOnly? ultimoDiaFechado = await ObterUltimoDiaFechadoAsync(igreja.Id, cancellationToken);

        Lancamento lancamento = Lancamento.OutraEntrada(
            igreja,
            request.Data,
            request.Valor,
            request.FormaPagamento,
            request.Descricao,
            autor.Id,
            autor.Nome,
            ultimoDiaFechado,
            timeProvider.GetLocalNow());

        return await AdicionarAsync(lancamento, nomeDoMembro: null, cancellationToken);
    }

    public async Task<LancamentoResponse> RegistrarDespesaAsync(CriarDespesaRequest request, CancellationToken cancellationToken)
    {
        await despesaValidator.ValidateAndThrowAsync(request, cancellationToken);

        Igreja igreja = await ObterIgrejaAsync(request.IgrejaId, cancellationToken);
        UsuarioAutenticado autor = await ObterAutorAsync(cancellationToken);

        DateOnly? ultimoDiaFechado = await ObterUltimoDiaFechadoAsync(igreja.Id, cancellationToken);

        Lancamento lancamento = Lancamento.Despesa(
            igreja,
            request.Categoria,
            request.Data,
            request.Valor,
            request.FormaPagamento,
            request.Descricao,
            autor.Id,
            autor.Nome,
            ultimoDiaFechado,
            timeProvider.GetLocalNow());

        return await AdicionarAsync(lancamento, nomeDoMembro: null, cancellationToken);
    }

    public async Task<LancamentoResponse> ObterPorIdAsync(Guid id, CancellationToken cancellationToken)
    {
        Lancamento lancamento = await ObterEntidadeAsync(id, cancellationToken);

        return await ParaResponseAsync(lancamento, cancellationToken);
    }

    public async Task<LancamentoResponse> EstornarAsync(Guid id, EstornarLancamentoRequest request, CancellationToken cancellationToken)
    {
        await estornoValidator.ValidateAndThrowAsync(request, cancellationToken);

        Lancamento lancamento = await ObterEntidadeAsync(id, cancellationToken);
        UsuarioAutenticado autor = await ObterAutorAsync(cancellationToken);

        DateOnly? ultimoDiaFechado = await ObterUltimoDiaFechadoAsync(lancamento.IgrejaId, cancellationToken);

        lancamento.Estornar(request.Motivo, autor.Id, autor.Nome, ultimoDiaFechado, timeProvider.GetLocalNow());

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);

        return await ParaResponseAsync(lancamento, cancellationToken);
    }

      // No cadastro, quem chama já carregou o membro e sabe o nome.
    private async Task<LancamentoResponse> AdicionarAsync(Lancamento lancamento, string? nomeDoMembro, CancellationToken cancellationToken)
    {
        lancamentoRepository.Adicionar(lancamento);
        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);

        return lancamento.ParaResponse(nomeDoMembro);
    }

    private async Task<LancamentoResponse> ParaResponseAsync(Lancamento lancamento, CancellationToken cancellationToken)
    {
        IReadOnlyDictionary<Guid, string> nomes = await ObterNomesDosMembrosAsync([lancamento], cancellationToken);

        return lancamento.ParaResponse(NomeDe(nomes, lancamento.MembroId));
    }

    // OfType<Guid>() deixa só os lançamentos com membro e já entrega Guid, e não Guid?.
    private async Task<IReadOnlyDictionary<Guid, string>> ObterNomesDosMembrosAsync(IEnumerable<Lancamento> lancamentos, CancellationToken cancellationToken)
    {
        List<Guid> ids = lancamentos
            .Select(lancamento => lancamento.MembroId)
            .OfType<Guid>()
            .Distinct()
            .ToList();

        if (ids.Count == 0)
        {
            return new Dictionary<Guid, string>();
        }

        return await membroRepository.ObterNomesAsync(ids, cancellationToken);
    }

    private static string? NomeDe(IReadOnlyDictionary<Guid, string> nomes, Guid? membroId)
    {
        return membroId is Guid id && nomes.TryGetValue(id, out string? nome) ? nome : null;
    }

    private async Task<Lancamento> ObterEntidadeAsync(Guid id, CancellationToken cancellationToken)
    {
        Lancamento? lancamento = await lancamentoRepository.ObterPorIdAsync(id, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (lancamento is null || !escopo.AlcancaIgreja(lancamento.IgrejaId))
        {
            throw new NaoEncontradoException($"Lançamento '{id}' não encontrado.");
        }

        return lancamento;
    }

    private async Task<Igreja> ObterIgrejaAsync(Guid id, CancellationToken cancellationToken)
    {
        Igreja? igreja = await igrejaRepository.ObterPorIdAsync(id, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (igreja is null || !escopo.AlcancaIgreja(igreja.Id))
        {
            throw new NaoEncontradoException($"Igreja '{id}' não encontrada.");
        }

        return igreja;
    }

    private async Task<Membro> ObterMembroNoEscopoAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro? membro = await membroRepository.ObterPorIdAsync(id, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (membro is null || !escopo.AlcancaMembro(membro))
        {
            throw new NaoEncontradoException($"Membro '{id}' não encontrado.");
        }

        return membro;
    }

    // Nulo quando a igreja não tem nenhum mês fechado.
    private async Task<DateOnly?> ObterUltimoDiaFechadoAsync(Guid igrejaId, CancellationToken cancellationToken)
    {
        FechamentoMensal? ultimoFechado = await fechamentoRepository.ObterUltimoAsync(igrejaId, cancellationToken);

        if (ultimoFechado is null)
        {
            return null;
        }

        return ultimoFechado.UltimoDia;
    }

    private async Task<UsuarioAutenticado> ObterAutorAsync(CancellationToken cancellationToken)
    {
        UsuarioAutenticado? autor = await servicoDeIdentidade.ObterPorIdAsync(usuarioAtual.Id, cancellationToken);

        if (autor is null)
        {
            throw new NaoAutorizadoException("O usuário do token não existe mais.");
        }

        return autor;
    }
}