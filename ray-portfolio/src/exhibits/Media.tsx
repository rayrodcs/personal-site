import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { FiArrowRight, FiMaximize, FiPlay, FiX } from 'react-icons/fi'

export function Scene({ title, label, display, children }: {
  title: string, label: string, display: ReactNode, children: ReactNode
}) {
  return <div className="scene">
    <header><span className="field">{label}</span><h2>{title}</h2></header>
    <div className="equipment">{display}</div>
    <div className="notes">{children}</div>
  </div>
}

export function Next({ children, onClick }: { children: ReactNode, onClick: () => void }) {
  return <button className="action" onClick={onClick}>{children} <FiArrowRight aria-hidden /></button>
}

function Lightbox({ label, close, children }: { label: string, close: () => void, children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const box = dialog.current!
    box.showModal()
    return () => box.close()
  }, [])
  return <dialog ref={dialog} className="lightbox" aria-label={label} onCancel={close}>
    <header><span>{label}</span>
      <button className="action" onClick={close}><FiX aria-hidden /> Close</button>
    </header>
    {children}
  </dialog>
}

function Zoom({ label, src, alt, close }: { label: string, src: string, alt: string, close: () => void }) {
  const [zoom, scale] = useState(false)
  return <Lightbox label={label} close={close}>
    <div className={'pan' + (zoom ? ' zoomed' : '')}>
      <button onClick={() => scale(!zoom)} aria-label={zoom ? 'Fit image' : 'Zoom in'}>
        <img src={src} alt={alt} />
      </button>
    </div>
  </Lightbox>
}

export function Magnify({ name, label, alt }: { name: string, label: string, alt: string }) {
  const [open, show] = useState(false)
  return <>
    <button className="action" onClick={() => show(true)}><FiMaximize aria-hidden /> {label}</button>
    {open && <Zoom label={alt} alt={alt} src={'/exhibits/' + name + '.webp'} close={() => show(false)} />}
  </>
}

export function Capture({ name, alt, caption, portrait = false }: {
  name: string, alt: string, caption: string, portrait?: boolean
}) {
  const [open, expand] = useState(false)
  const [failed, fail] = useState('')
  const src = '/exhibits/' + name + '.webp'
  if (failed === src) return <div className="missing" role="status"><p>Image unavailable. {alt}</p>
    <button className="action" onClick={() => fail('')}>Retry image</button></div>
  return <figure>
    <button className={'capture' + (portrait ? ' builder' : '')} aria-label={'Enlarge image. ' + alt}
      onClick={() => expand(true)}>
      <img src={src} onError={() => fail(src)} alt={alt} />
    </button>
    <figcaption>{caption} <button className="action" onClick={() => expand(true)}>
      <FiMaximize aria-hidden /> Enlarge</button></figcaption>
    {open && <Zoom label={caption} src={src} alt={alt} close={() => expand(false)} />}
  </figure>
}

export function Clip({ name, label, description, still }: {
  name: string, label: string, description: string, still: boolean
}) {
  const [open, show] = useState(false)
  const [failed, fail] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (still) video.current?.pause()
  }, [still])
  return <>
    <button className="action" onClick={() => { fail(false); show(true) }}>
      <FiPlay aria-hidden /> {label}
    </button>
    {open && <Lightbox label={label} close={() => show(false)}>
      {failed ? <p role="alert">The recording couldn’t load.</p> :
        <video ref={video} src={'/exhibits/' + name + '.mp4'} controls muted playsInline autoPlay
          aria-label={label} aria-describedby="transcript" onError={() => fail(true)} />}
      <p id="transcript">Silent development recording. {description}</p>
    </Lightbox>}
  </>
}
