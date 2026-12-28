import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { loadVisits, VisitTotal } from './visits'
import { FaSpotify } from 'react-icons/fa6'
import { FiMessageSquare, FiSend, FiX } from 'react-icons/fi'

type Track = { id: string, title: string, artist: string }
type Playback = { status: 'playing', track: Track } | { status: 'idle' | 'unavailable' | 'disconnected' }
type Note = { id: string, name: string, text: string, time: number }
const when = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// Fetch immediately on return, never overlap slow requests or poll a hidden tab.
function useFeed<T>(source: string | (() => Promise<T>), interval: number, enabled: boolean, revision = 0) {
  const [value, setValue] = useState<T>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let timer: number
    let request: AbortController | undefined
    function stop() {
      window.clearTimeout(timer)
      request?.abort()
    }
    async function poll() {
      stop()
      if (document.hidden) return
      const controller = new AbortController()
      request = controller
      try {
        let data: T
        if (typeof source === 'function') data = await source()
        else {
          const response = await fetch(source, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) })
          if (!response.ok) throw Error()
          data = await response.json()
        }
        if (!controller.signal.aborted) {
          setValue(data)
          setFailed(false)
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(poll, interval)
      }
    }
    void poll()
    document.addEventListener('visibilitychange', poll)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', poll)
    }
  }, [source, interval, enabled, revision])
  return { value, failed }
}

export function VisitProvider({ children }: { children: ReactNode }) {
  const { value } = useFeed(loadVisits, 60000, true)
  return <VisitTotal value={value}>{children}</VisitTotal>
}

export function Listening({ active }: { active: boolean }) {
  const { value, failed } = useFeed<Playback>('/api/spotify', 15000, active)
  if (!failed && value?.status === 'playing') {
    const { id, title, artist } = value.track
    return <a className="listening playing" href={'https://open.spotify.com/track/' + id}
      aria-label={'Ray is listening to ' + title + ' by ' + artist + ' on Spotify'}
      title={title + ' — ' + artist + ' on Spotify'} target="_blank" rel="noreferrer">
      <FaSpotify aria-hidden />
      <span className="song"><strong>{title}</strong><span>{artist}</span></span>
      <span className="levels" aria-hidden="true"><i /><i /><i /><i /></span>
    </a>
  }
  return <span className="listening">
    <FaSpotify aria-hidden />
    {failed || value?.status === 'unavailable' ? 'Spotify unavailable'
      : value?.status === 'disconnected' ? 'Spotify offline' : value ? 'Spotify idle' : 'Spotify'}
  </span>
}

export function Guestbook({ contact = false }: { contact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const heading = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState('')
  const [posted, setPosted] = useState<Note>()
  const { value, failed } = useFeed<{ comments: Note[] }>('/api/guestbook', 5000, open, posted?.time)
  const notes = value?.comments ?? []
  const visible = posted && !notes.some(n => n.id === posted.id) && (!notes.length || posted.time > notes[0].time)
    ? [posted, ...notes] : notes

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim() || posting) return
    setPosting(true)
    setError('')
    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, text }), signal: AbortSignal.timeout(12000),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Please try again.')
        return
      }
      setPosted(data.comment)
      setText('')
      list.current?.scrollTo(0, 0)
    } catch {
      setError('Couldn’t confirm your post. Check the guestbook before trying again.')
    } finally {
      setPosting(false)
    }
  }

  return <>
    <button className={contact ? 'action' : 'chat-button'} aria-haspopup="dialog"
      onClick={() => { dialog.current?.showModal(); setOpen(true) }}>
      <FiMessageSquare aria-hidden />{contact ? 'Guestbook' : 'Chat'}
    </button>
    <dialog className="guestbook" ref={dialog} aria-labelledby={heading}
      onClose={() => setOpen(false)} onKeyDown={event => event.stopPropagation()}
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div className="book">
        <header>
          <h2 id={heading}>Neighborhood<br />guestbook</h2>
          <button aria-label="Close guestbook" onClick={() => dialog.current?.close()}><FiX /></button>
        </header>
        <div className="book-info">
          <span>Public chat · <a href="/privacy.html" rel="noreferrer" target="_blank"
            aria-label="Privacy (opens in a new tab)">Privacy</a></span>
          <span className={value && !failed ? 'connected' : ''}>{failed ? 'Reconnecting…' : value ? 'Live' : 'Connecting…'}</span>
        </div>
        <ol className="notes" ref={list} aria-label="Latest comments" aria-live="polite" tabIndex={0}>
          {visible.map(note => <li key={note.id}>
            <strong>{note.name}</strong>
            <time dateTime={new Date(note.time).toISOString()}>{when.format(note.time)}</time>
            <p dir="auto">{note.text}</p>
          </li>)}
          {!visible.length && <li className="empty">{failed ? 'Can’t reach the guestbook. Retrying…'
            : value ? 'Be the first to say hello to the block.' : 'Checking for notes…'}</li>}
        </ol>
        <form onSubmit={submit}>
          <label>Name <span>(optional)</span>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={24}
              autoComplete="nickname" placeholder="Guest" disabled={posting} />
          </label>
          <label>Message
            <textarea value={text} required maxLength={240} rows={2} placeholder="Leave a note…"
              onChange={e => setText(e.target.value)} disabled={posting} />
          </label>
          <p className="book-error" role="alert">{error}</p>
          <div className="book-send">
            <span>{text.length} / 240</span>
            <button type="submit" className="action" disabled={posting || !text.trim()}>
              {posting ? 'Posting…' : 'Post publicly'} <FiSend aria-hidden />
            </button>
          </div>
        </form>
      </div>
    </dialog>
  </>
}
