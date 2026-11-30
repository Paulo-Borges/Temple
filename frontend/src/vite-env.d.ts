// Tipos das variáveis de ambiente (import.meta.env). Estas interfaces se juntam às
// do próprio Vite (declaration merging), por isso são interface e não type.

interface ViteTypeOptions {
  // Faz import.meta.env aceitar só as variáveis declaradas abaixo.
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly VITE_URL_DA_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
