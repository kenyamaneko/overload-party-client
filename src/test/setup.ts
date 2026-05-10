import '@testing-library/jest-dom/vitest'

// vitest 4 は globalThis.localStorage を空オブジェクト ({}) で stub するため、
// jsdom の Storage interface (getItem/setItem 等) が存在せず zustand store init で
// localStorage.getItem 呼び出しが TypeError になる。テスト import より先に
// in-memory mock で強制上書きする。
const localStorageMemory: Record<string, string> = {}
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => localStorageMemory[key] ?? null,
    setItem: (key: string, value: string) => { localStorageMemory[key] = value },
    removeItem: (key: string) => { delete localStorageMemory[key] },
    clear: () => { for (const k of Object.keys(localStorageMemory)) delete localStorageMemory[k] },
    key: (i: number) => Object.keys(localStorageMemory)[i] ?? null,
    get length() { return Object.keys(localStorageMemory).length },
  },
  writable: true,
  configurable: true,
})
