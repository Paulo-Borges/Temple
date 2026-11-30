import { useUsuarioLogado } from "../api/autenticacao";
import { useAutenticacao } from "../autenticacao/ContextoDeAutenticacao";

// O nome de quem está logado (vindo do /me) e o botão de sair.
export function MenuDoUsuario() {
  const { sair } = useAutenticacao();
  const usuario = useUsuarioLogado();

  return (
    <div className="flex items-center gap-3 text-sm">
      {usuario.isSuccess && (
        <span className="font-medium">{usuario.data.nome}</span>
      )}
      <button
        type="button"
        onClick={() => {
          sair("usuario");
        }}
        className="rounded-md border border-white/40 px-3 py-1 font-medium hover:bg-white/10"
      >
        Sair
      </button>
    </div>
  );
}
