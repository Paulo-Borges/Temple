// A espera da primeira visita: o código da página ainda está chegando, e o
// layout ainda não existe. Depois disso, a barra do layout faz esse papel.
export function CarregandoOSistema() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <p role="status" className="text-sm text-slate-500">
        Carregando o Temple…
      </p>
    </div>
  );
}
