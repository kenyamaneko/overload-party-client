/// <reference types="vite/client" />

declare module '*.ks?raw' {
  const content: string
  export default content
}

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  /** 本番ビルドでは必須。ローカル開発では省略でき、その場合は localhost に接続する */
  readonly VITE_WS_HOST?: string
  /** 本番ビルドでは必須。ローカル開発では省略でき、その場合は localhost に接続する */
  readonly VITE_API_BASE_URL?: string
  readonly VITE_APP_VERSION: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
