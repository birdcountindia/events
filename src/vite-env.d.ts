/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_SOURCE?: 'mock' | 'api';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_REFERENCE_DATE?: string;
  readonly VITE_MOCK_LATENCY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Species photo filenames, generated from public/ by the plugin in vite.config.ts. */
declare module 'virtual:species-photos' {
  /** Public URL of the 480x320 thumbnail folder. */
  export const THUMB_DIR: string;
  /** Public URL of the 960x640 full-size folder. */
  export const FULL_DIR: string;
  /** Filenames present in both folders, e.g. "Yellow-bellied Fairy-Fantail.jpg". */
  export const FILES: string[];
}
