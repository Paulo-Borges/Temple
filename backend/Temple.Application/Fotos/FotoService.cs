using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Comum.Persistencia;
using Temple.Application.Membros;
using Temple.Domain.Entities;
using Temple.Domain.Enums;
using Temple.Domain.Exceptions;

namespace Temple.Application.Fotos;

public sealed class FotoService(
    IFotoRepository fotoRepository,
    IMembroRepository membroRepository,
    IUnitOfWork unitOfWork,
    ProvedorDeEscopo provedorDeEscopo,
    IConferidorDeImagem conferidorDeImagem,
    TimeProvider timeProvider)
{
    // Envia a primeira foto ou troca a que já existe: o membro tem uma foto só.
    public async Task EnviarAsync(Guid membroId, byte[] conteudo, CancellationToken cancellationToken)
    {
        Membro membro = await ObterMembroAsync(membroId, cancellationToken);
        FotoDoMembro? fotoAtual = await fotoRepository.ObterPorMembroAsync(membro.Id, cancellationToken);
        DateTimeOffset agora = timeProvider.GetLocalNow();

        if (fotoAtual is null)
        {
            fotoRepository.Adicionar(FotoDoMembro.Enviar(membro, conteudo, agora));
        }
        else
        {
            fotoAtual.Substituir(membro, conteudo, agora);
        }

        // As regras do domínio passaram. Se a imagem não puder ser lida, a exceção sai
        // antes do SalvarAlteracoesAsync: nada é gravado.
        if (!conferidorDeImagem.ConsegueLer(conteudo))
        {
            throw new DomainException("Não foi possível ler a imagem. Envie outra foto.");
        }

        await unitOfWork.SalvarAlteracoesAsync(cancellationToken);
    }

    public async Task<FotoResponse> ObterAsync(Guid membroId, CancellationToken cancellationToken)
    {
        Membro membro = await ObterMembroAsync(membroId, cancellationToken);
        FotoDoMembro? foto = await fotoRepository.ObterPorMembroAsync(membro.Id, cancellationToken);

        if (foto is null)
        {
            throw new NaoEncontradoException("O membro ainda não tem foto.");
        }

        return new FotoResponse(foto.Conteudo, TipoDeConteudo(foto.Formato));
    }

    private static string TipoDeConteudo(FormatoDaFoto formato)
    {
        return formato switch
        {
            FormatoDaFoto.Jpeg => "image/jpeg",
            FormatoDaFoto.Png => "image/png",
            _ => throw new ArgumentOutOfRangeException(nameof(formato), formato, "Formato de foto sem tipo definido.")
        };
    }

    private async Task<Membro> ObterMembroAsync(Guid id, CancellationToken cancellationToken)
    {
        Membro? membro = await membroRepository.ObterPorIdAsync(id, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (membro is null || !escopo.AlcancaMembro(membro))
        {
            throw new NaoEncontradoException($"Membro '{id}' não encontrado.");
        }

        return membro;
    }
}
