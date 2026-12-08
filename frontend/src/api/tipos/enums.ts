// Os enums do C# chegam da API como texto ("Pastor", "Diacono"), porque o
// Program.cs liga o JsonStringEnumConverter. O número do enum nunca é enviado.
//
// Cada enum vira três coisas:
// 1. uma lista "as const", que existe em tempo de execução (para um <select>);
// 2. um tipo derivado da lista, que só existe na compilação;
// 3. os rótulos para exibir na tela, com acento.
// A ordem da lista é a mesma do enum no C#.

export const PERFIS = [
  "Pastor",
  "Tesoureiro",
  "Secretario",
  "Lider",
  "LiderVaroes",
  "LiderIrmas",
  "LiderJovens",
  "LiderCriancas",
  "Funcionario",
  "Cozinheira",
] as const;

export type Perfil = (typeof PERFIS)[number];

// Os nomes das permissões, os mesmos do Permissoes.cs do backend. Só os nomes:
// quem tem cada permissão vem pronto no /me, e o front não repete a matriz.
export const PERMISSOES = [
  "Igrejas.Ver",
  "Igrejas.Gerenciar",
  "Membros.Ver",
  "Membros.Gerenciar",
  "Membros.Promover",
  "Usuarios.Gerenciar",
  "Aniversariantes.Ver",
  "Certificados.Emitir",
  "Registros.Gerenciar",
  "Financeiro.Lancar",
  "Financeiro.Estornar",
  "Financeiro.FecharMes",
  "Financeiro.ReabrirMes",
] as const;

// "Igrejas.Ver" | "Igrejas.Gerenciar" | ...: um nome de permissão errado não compila.
export type Permissao = (typeof PERMISSOES)[number];

export const ROTULOS_DE_PERFIL: Record<Perfil, string> = {
  Pastor: "Pastor",
  Tesoureiro: "Tesoureiro",
  Secretario: "Secretário",
  Lider: "Líder",
  LiderVaroes: "Líder dos Varões",
  LiderIrmas: "Líder das Irmãs",
  LiderJovens: "Líder dos Jovens",
  LiderCriancas: "Líder das Crianças",
  Funcionario: "Funcionário",
  Cozinheira: "Cozinheira",
};

export const TIPOS_DE_CARGO = [
  "Membro",
  "Cooperador",
  "Diacono",
  "Presbitero",
  "Evangelista",
  "Missionario",
  "Pastor",
] as const;

export type TipoCargo = (typeof TIPOS_DE_CARGO)[number];

export const ROTULOS_DE_CARGO: Record<TipoCargo, string> = {
  Membro: "Membro",
  Cooperador: "Cooperador",
  Diacono: "Diácono",
  Presbitero: "Presbítero",
  Evangelista: "Evangelista",
  Missionario: "Missionário",
  Pastor: "Pastor",
};

export const GRUPOS_DE_MEMBRO = [
  "Varoes",
  "Irmas",
  "Jovens",
  "Criancas",
] as const;

export type GrupoMembro = (typeof GRUPOS_DE_MEMBRO)[number];

export const ROTULOS_DE_GRUPO: Record<GrupoMembro, string> = {
  Varoes: "Varões",
  Irmas: "Irmãs",
  Jovens: "Jovens",
  Criancas: "Crianças",
};

// Os enums do financeiro (Módulo 5B), na mesma ordem do C#.

export const TIPOS_DE_LANCAMENTO = [
  "Dizimo",
  "Oferta",
  "OutraEntrada",
  "Despesa",
] as const;

export type TipoLancamento = (typeof TIPOS_DE_LANCAMENTO)[number];

export const ROTULOS_DE_TIPO_DE_LANCAMENTO: Record<TipoLancamento, string> = {
  Dizimo: "Dízimo",
  Oferta: "Oferta",
  OutraEntrada: "Outra entrada",
  Despesa: "Despesa",
};

export const NATUREZAS_DE_LANCAMENTO = ["Entrada", "Saida"] as const;

export type NaturezaLancamento = (typeof NATUREZAS_DE_LANCAMENTO)[number];

export const FORMAS_DE_PAGAMENTO = [
  "Dinheiro",
  "Pix",
  "Cartao",
  "Transferencia",
] as const;

export type FormaPagamento = (typeof FORMAS_DE_PAGAMENTO)[number];

export const ROTULOS_DE_FORMA_DE_PAGAMENTO: Record<FormaPagamento, string> = {
  Dinheiro: "Dinheiro",
  Pix: "Pix",
  Cartao: "Cartão",
  Transferencia: "Transferência",
};

export const CATEGORIAS_DE_DESPESA = [
  "Agua",
  "Energia",
  "Aluguel",
  "Manutencao",
  "Salarios",
  "Missoes",
  "Material",
  "Outras",
] as const;

export type CategoriaDespesa = (typeof CATEGORIAS_DE_DESPESA)[number];

export const ROTULOS_DE_CATEGORIA: Record<CategoriaDespesa, string> = {
  Agua: "Água",
  Energia: "Energia",
  Aluguel: "Aluguel",
  Manutencao: "Manutenção",
  Salarios: "Salários",
  Missoes: "Missões",
  Material: "Material",
  Outras: "Outras",
};
