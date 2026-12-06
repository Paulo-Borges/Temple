using Temple.Domain.Entities;

namespace Temple.Application.Lancamentos;

public static class LancamentoMapeamento
{
        // O nome vem de fora: o lançamento guarda só o id do membro.
    public static LancamentoResponse ParaResponse(this Lancamento lancamento, string? nomeDoMembro)
    {
        return new LancamentoResponse(
            lancamento.Id,
            lancamento.IgrejaId,
            lancamento.Tipo,
            lancamento.Natureza,
            lancamento.MembroId,
            nomeDoMembro,
            lancamento.Categoria,
            lancamento.Data,
            lancamento.Valor,
            lancamento.FormaPagamento,
            lancamento.Descricao,
            lancamento.RegistradoPorId,
            lancamento.RegistradoPorNome,
            lancamento.RegistradoEm,
            lancamento.Estornado,
            lancamento.MotivoDoEstorno,
            lancamento.EstornadoPorId,
            lancamento.EstornadoPorNome,
            lancamento.EstornadoEm);
    }
}