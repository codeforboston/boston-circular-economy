/// <reference types="vite/client" />

// Shim for TypeDoc compilation — Vite provides these at runtime
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
