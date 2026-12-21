/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "hash" in the single-file build, so routes work when opened from disk. */
  readonly VITE_ROUTER?: 'hash';
}
