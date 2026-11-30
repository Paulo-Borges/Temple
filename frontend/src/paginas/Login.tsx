import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { FieldError } from "react-hook-form";
import { Navigate, useLocation } from "react-router";
import { z } from "zod";
import { esquemaDoLogin, fazerLogin } from "../api/autenticacao";
import type { LoginRequest } from "../api/autenticacao";
import { mensagemDoErro } from "../api/erros";
import { useAutenticacao } from "../autenticacao/ContextoDeAutenticacao";

const esquemaDoEstado = z.object({
  de: z.string().startsWith("/"),
});

// O state da navegação vem como any do React Router. Aqui ele é tratado como unknown
// e conferido: se não for o que a RotaProtegida mandou, o destino é o início.
function destinoDepoisDoLogin(estado: unknown): string {
  const resultado = esquemaDoEstado.safeParse(estado);

  return resultado.success ? resultado.data.de : "/";
}

const classeDoCampo =
  "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-temple-azul focus:ring-1 focus:ring-temple-azul focus:outline-none aria-invalid:border-red-500";

export function Login() {
  const { sessao, sessaoExpirou, entrar } = useAutenticacao();
  const localizacao = useLocation();
  const destino = destinoDepoisDoLogin(localizacao.state);

  // O zodResolver liga o esquema ao formulário: os erros do Zod viram os erros dos campos.
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(esquemaDoLogin),
    defaultValues: { email: "", senha: "" },
  });

  // useMutation: para chamadas que mudam algo (POST, PUT). Não roda sozinha; roda no mutate.
  const login = useMutation({
    mutationFn: fazerLogin,
    onSuccess: (resposta) => {
      entrar(resposta);
    },
  });

  // Só é chamada pelo handleSubmit quando o esquema aprovou os dados.
  function enviar(dados: LoginRequest) {
    login.mutate(dados);
  }

  // Com a sessão aberta (inclusive logo depois do entrar), não há o que fazer aqui.
  if (sessao !== null) {
    return <Navigate to={destino} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-800">
      <main className="w-full max-w-sm">
        <h1 className="text-center text-3xl font-bold tracking-tight text-temple-azul">
          Temple
        </h1>
        <p className="mt-1 text-center text-sm text-slate-600">
          Entre para acessar o sistema.
        </p>

        {sessaoExpirou && !login.isError && (
          <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Sua sessão expirou. Entre de novo.
          </p>
        )}

        {login.isError && (
          <p
            role="alert"
            className="mt-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {mensagemDoErro(login.error)}
          </p>
        )}

        {/* noValidate: quem valida é o Zod, com as mensagens em português. */}
        <form
          noValidate
          onSubmit={handleSubmit(enviar)}
          className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              aria-invalid={errors.email !== undefined}
              aria-describedby="erro-do-email"
              className={classeDoCampo}
              {...register("email")}
            />
            <MensagemDoCampo id="erro-do-email" erro={errors.email} />
          </div>

          <div>
            <label htmlFor="senha" className="block text-sm font-medium">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              aria-invalid={errors.senha !== undefined}
              aria-describedby="erro-da-senha"
              className={classeDoCampo}
              {...register("senha")}
            />
            <MensagemDoCampo id="erro-da-senha" erro={errors.senha} />
          </div>

          <button
            type="submit"
            disabled={login.isPending}
            className="w-full rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90 disabled:opacity-60"
          >
            {login.isPending ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </main>
    </div>
  );
}

type MensagemDoCampoProps = {
  id: string;
  erro: FieldError | undefined;
};

function MensagemDoCampo({ id, erro }: MensagemDoCampoProps) {
  if (erro === undefined || erro.message === undefined) {
    return null;
  }

  return (
    <p id={id} className="mt-1 text-sm text-red-700">
      {erro.message}
    </p>
  );
}
