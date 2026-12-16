import { useEffect, useState } from 'react'
import { echo, initialize } from './wasm'

export default function App() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [result, setResult] = useState<string | null>(null)

  useEffect(() => {
    initialize().then(() => setStatus('ready'), () => setStatus('error'))
  }, [])

  return (
    <main>
      <header>
        <span className="brand">Cryptopals</span>
        <span className="status" role="status" data-state={status}>
          {status === 'ready' ? 'Wasm ready' : status === 'loading' ? 'Loading Wasm…' : 'Wasm unavailable'}
        </span>
      </header>
      <h1>Rust echo</h1>
      <p>Send text to Rust and see what comes back. Everything runs in your browser.</p>
      {status === 'error' && (
        <p role="alert">WebAssembly couldn’t load. Reload the page to try again.</p>
      )}
      <form onSubmit={event => {
        event.preventDefault()
        const input = new FormData(event.currentTarget).get('input')
        if (status === 'ready' && typeof input === 'string') setResult(echo(input))
      }}>
        <label htmlFor="input">Input</label>
        <textarea id="input" name="input" rows={3} defaultValue="Příliš 🦀"
          disabled={status !== 'ready'} onChange={() => setResult(null)} />
        <button disabled={status !== 'ready'}>Run echo <span aria-hidden="true">→</span></button>
      </form>
      <label htmlFor="result">Rust output</label>
      <output id="result" htmlFor="input">
        {result === null ? <span>Waiting for input…</span> :
          result === '' ? <span>Empty string</span> : result}
      </output>
    </main>
  )
}
