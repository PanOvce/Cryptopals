import init, { echo } from './wasm-pkg/cryptopals_wasm.js'

// Share initialization across React mounts, including Strict Mode in development.
let initialization: ReturnType<typeof init> | undefined
export function initialize() {
  return initialization ??= init()
}
export { echo }
