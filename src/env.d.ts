/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the "Ask about me" Worker. When empty, the assistant is not shown. */
  readonly VITE_ASK_API?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
