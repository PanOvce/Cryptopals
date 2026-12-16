import { useEffect, useRef, useState } from 'react'
import { sets, diagnostic, type Challenge } from './challenges'
import { echo, initialize, runChallenge } from './wasm'

const paths = {
  link: 'M14 4h6v6M20 4 10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  terminal: 'm4 6 6 6-6 6m9 0h7',
  flask: 'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  play: 'M6 4v16l13-8Z',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  check: 'm4 12 5 5L20 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  switch: 'm7 9 5-5 5 5m-10 6 5 5 5-5',
  close: 'M6 6l12 12M6 18 18 6',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill={name === 'play' ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}

const number = (id: number) => String(id).padStart(2, '0')
function selected() {
  const match = /^#challenge-(\d+)$/.exec(location.hash)
  const id = match ? Number(match[1]) : 1
  const group = sets.find(set => set.challenges.some(item => item.id === id)) ?? sets[0]
  const challenge = id === 0 ? diagnostic : group.challenges.find(item => item.id === id) ?? group.challenges[0]
  return { group, challenge }
}

function SetPicker({ active, passed }: { active: typeof sets[number], passed: Set<number> }) {
  const panel = useRef<HTMLDialogElement>(null)

  return <>
    <button className="picker" aria-haspopup="dialog" onClick={() => {
      panel.current?.showModal()
      panel.current?.querySelector<HTMLAnchorElement>('[aria-current]')?.focus()
    }}>
      <Icon name="layers" />
      <span><b>Set {number(active.id)}</b>{active.title}</span>
      <Icon name="switch" />
    </button>
    <dialog ref={panel} aria-labelledby="sets-title" onClick={event => {
      if (event.target === event.currentTarget) panel.current?.close()
    }}>
      <div className="set-browser">
        <div className="set-heading">
          <h2 id="sets-title"><Icon name="layers" />Challenge sets</h2>
          <button aria-label="Close challenge sets" onClick={() => panel.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sets">
          {sets.map(set => {
            const count = set.challenges.filter(item => passed.has(item.id)).length
            return <a key={set.id} href={'#challenge-' + set.challenges[0].id}
              aria-current={set === active ? 'true' : undefined}
              onClick={() => panel.current?.close()}>
              <b>Set {number(set.id)}</b>
              {set === active && <Icon name="check" />}
              <span>{set.title}</span>
              <small>{count} / {set.challenges.length} passed</small>
            </a>
          })}
        </div>
      </div>
    </dialog>
  </>
}

export default function App() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [{ group, challenge }, select] = useState(selected)
  const { challenges } = group
  const [menu, setMenu] = useState(false)
  const [passed, setPassed] = useState(new Set<number>())
  const passedCount = challenges.filter(item => passed.has(item.id)).length

  useEffect(() => {
    initialize().then(() => setStatus('ready'), () => setStatus('error'))
    function navigate() {
      select(selected())
      window.scrollTo(0, 0)
      setMenu(false)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return <>
    <header>
      <button className="menu" aria-label="Toggle challenges" aria-expanded={menu}
        onClick={() => setMenu(!menu)}><Icon name="menu" /></button>
      <a className="brand" href="#challenge-1">
        <svg width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor"
          strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
          <path d="M35 11 20 3 5 11v18l15 8 15-8"/>
          <path d="M13 25V15l7-4 8 4v7l-8 4v-8M20 26v11"/>
        </svg>
        <span>Crypto<b>pals</b></span>
      </a>
      <span className="status" role="status" data-state={status}>
        {status === 'ready' ? 'Wasm ready' : status === 'loading' ? 'Loading Wasm…' : 'Wasm unavailable'}
      </span>
      <a className="source" href="https://github.com/PanOvce/Cryptopals" target="_blank" rel="noreferrer">
        GitHub <Icon name="link" />
      </a>
    </header>
    <div className="layout">
      <aside className={menu ? 'open' : ''}>
        <SetPicker key={challenge.id} active={group} passed={passed} />
        <div className="progress" aria-hidden="true">
          {challenges.map(item => <span key={item.id} className={passed.has(item.id) ? 'passed' : undefined} />)}
        </div>
        <small>{passedCount} of {challenges.length} passed this session</small>
        <nav aria-label="Challenges">
          {[...challenges, diagnostic].map(item =>
            <a key={item.id} href={'#challenge-' + item.id} onClick={() => setMenu(false)}
              aria-current={item === challenge ? 'page' : undefined}>
              {item.id === 0 ? <Icon name="code" /> : passed.has(item.id)
                ? <span aria-label="Passed"><Icon name="check" /></span> : <b>{number(item.id)}</b>}
              {item.title}
            </a>)}
        </nav>
      </aside>
      <main>
        <div className="intro">
          <div className="eyebrow">
            <span>{challenge.id ? 'Challenge ' + number(challenge.id) : 'Diagnostics'}</span>
            <span className="bits" aria-hidden="true">
              {challenge.id.toString(2).padStart(8, '0').split('').map((bit, index) =>
                <span key={index} data-bit={bit}>{bit}</span>)}
            </span>
          </div>
          <h1>{challenge.title}</h1>
          <p>{challenge.description}</p>
          {challenge.id > 0 && <a href={'https://cryptopals.com/sets/' + group.id + '/challenges/' + challenge.id + (group.id === 8 ? '.txt' : '')}
            target="_blank" rel="noreferrer">View original challenge <Icon name="link" /></a>}
        </div>
        {status === 'error' && <p role="alert">WebAssembly couldn’t load. Reload the page to try again.</p>}
        <Runner key={challenge.id} challenge={challenge} ready={status === 'ready'}
          record={success => setPassed(previous => {
            const next = new Set(previous)
            if (success) next.add(challenge.id)
            else next.delete(challenge.id)
            return next
          })} />
      </main>
    </div>
  </>
}

type Result = { output: string, matches: boolean } | { error: string } | null

function Runner({ challenge, ready, record }: {
  challenge: Challenge, ready: boolean, record: (success: boolean) => void
}) {
  const [custom, setCustom] = useState(false)
  const [draft, setDraft] = useState({ input: '', parameter: '', expected: '' })
  const [result, setResult] = useState<Result>(null)
  const { id, inputLabel, parameterLabel, outputLabel } = challenge
  const { input, parameter, expected } = custom ? draft : challenge

  function run() {
    if (!ready) return
    try {
      const output = id ? runChallenge(id, input, parameter ?? '') : echo(input)
      if (output === undefined) {
        setResult({ error: 'Not implemented yet. Add challenge ' + id + ' to run_challenge in crates/cryptopals-core/src/lib.rs.' })
      } else {
        setResult({ output, matches: output === (id ? expected : input) })
      }
      if (id && !custom) record(output !== undefined && output === expected)
    } catch (error) {
      setResult({ error: String(error) })
      if (id && !custom) record(false)
    }
  }

  function field(key: keyof typeof draft, label: string, format: string, value: string) {
    return <label>{label} {format && <small>{format}</small>}
      <textarea rows={key === 'parameter' ? 1 : Math.max(2, Math.min(7, Math.ceil(value.length / 70)))}
        disabled={!ready} readOnly={!!id && !custom} spellCheck={false} value={value}
        onChange={event => {
          setResult(null)
          setDraft({ ...draft, [key]: event.target.value })
          setCustom(true)
        }} />
    </label>
  }

  const state = !result ? 'Idle' : 'error' in result ? 'Unavailable' : result.matches ? 'Passed' : 'Failed'
  return <>
    <form onSubmit={event => { event.preventDefault(); run() }}
      onKeyDown={event => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          if (!event.repeat) run()
        }
      }}>
      <div className="row">
        <h2><Icon name="flask" />Test case</h2>
        {id > 0 && <div className="switch">
          {[false, true].map(mode => <button key={String(mode)} type="button" aria-pressed={mode === custom}
            onClick={() => { setCustom(mode); setResult(null) }}>{mode ? 'Custom' : challenge.selfTest ? 'Self-test' : 'Example'}</button>)}
        </div>}
      </div>
      {challenge.selfTest && !custom ? (
        <p className="hint">Run your Rust check with empty inputs. Return <code>ok</code> only if the check passes,
          or return an error explaining what failed.</p>
      ) : <>
        {field('input', 'Input', inputLabel, input)}
        {parameterLabel && field('parameter', parameterLabel, '', parameter ?? '')}
        {id > 0 && field('expected', 'Expected output', outputLabel, expected)}
      </>}
      <div className="actions">
        <button className="run" disabled={!ready} aria-keyshortcuts="Control+Enter Meta+Enter">
          <Icon name="play" />Run {id ? 'challenge' : 'echo'}
        </button>
        <kbd>Ctrl + Enter</kbd>
      </div>
    </form>
    <section aria-live="polite">
      <div className="row">
        <h2><Icon name="terminal" />Rust output</h2>
        <span className="badge" data-state={state}>{state}</span>
      </div>
      <output>{!result ? <span className="prompt">Waiting for a run…</span> : 'error' in result
        ? <span role="alert">{result.error}</span>
        : <>{result.output || <em>Empty string</em>}</>}</output>
    </section>
  </>
}
