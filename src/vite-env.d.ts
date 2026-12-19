/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_WEB3FORMS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const process:
  | {
      readonly env?: {
        readonly NEXT_PUBLIC_WEB3FORMS_KEY?: string;
      };
    }
  | undefined;
