namespace Temple.Application.Carteirinhas;

// Tudo o que a carteirinha precisa, já em texto (e a foto em bytes): o gerador só cuida do layout.
public sealed record DadosDaCarteirinha(
    string NomeDaIgreja,
    byte[] Foto,
    string NomeDoMembro,
    string Cargo,
    string DataDeBatismo);
