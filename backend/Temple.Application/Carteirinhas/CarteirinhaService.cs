using System.Globalization;
using Temple.Application.Batismos;
using Temple.Application.Certificados;
using Temple.Application.Comum.Acesso;
using Temple.Application.Comum.Excecoes;
using Temple.Application.Fotos;
using Temple.Application.Igrejas;
using Temple.Application.Membros;
using Temple.Domain.Entities;
using Temple.Domain.Exceptions;

namespace Temple.Application.Carteirinhas;

public sealed class CarteirinhaService(
    IMembroRepository membroRepository,
    IBatismoRepository batismoRepository,
    IFotoRepository fotoRepository,
    IIgrejaRepository igrejaRepository,
    ProvedorDeEscopo provedorDeEscopo,
    IGeradorDeCarteirinhaPdf geradorDeCarteirinha)
{
    private static readonly CultureInfo PortuguesDoBrasil = new("pt-BR");

    // Gerada na hora, como o recibo: não há número nem registro de emissão.
    public async Task<CarteirinhaPdf> EmitirAsync(Guid membroId, CancellationToken cancellationToken)
    {
        Membro? membro = await membroRepository.ObterPorIdAsync(membroId, cancellationToken);
        EscopoDeAcesso escopo = await provedorDeEscopo.ObterAsync(cancellationToken);

        if (membro is null || !escopo.AlcancaMembro(membro))
        {
            throw new NaoEncontradoException($"Membro '{membroId}' não encontrado.");
        }

        if (!membro.Ativo)
        {
            throw new DomainException("Membro desativado não recebe carteirinha.");
        }

        Batismo? batismo = await batismoRepository.ObterPorMembroAsync(membro.Id, cancellationToken);

        if (batismo is null)
        {
            throw new DomainException("A carteirinha é só para membros batizados. Registre o batismo antes de emitir.");
        }

        FotoDoMembro? foto = await fotoRepository.ObterPorMembroAsync(membro.Id, cancellationToken);

        if (foto is null)
        {
            throw new DomainException("Envie a foto do membro antes de emitir a carteirinha.");
        }

        Igreja? igreja = await igrejaRepository.ObterPorIdAsync(membro.IgrejaId, cancellationToken);

        if (igreja is null)
        {
            throw new InvalidOperationException($"A igreja '{membro.IgrejaId}' do membro não existe.");
        }

        DadosDaCarteirinha dados = new(
            igreja.Nome,
            foto.Conteudo,
            membro.Nome,
            TextosDoCertificado.NomeDoCargo(membro.CargoAtual),
            batismo.DataBatismo.ToString("dd/MM/yyyy", PortuguesDoBrasil));

        byte[] conteudo = geradorDeCarteirinha.Gerar(dados);

        return new CarteirinhaPdf($"carteirinha-{membro.Matricula:D6}.pdf", conteudo);
    }
}
