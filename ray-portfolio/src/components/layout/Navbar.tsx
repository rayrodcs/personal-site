import { profileLinks } from '../../data/profileLinks'

export function Navbar() {
  return (
    <nav aria-label="Main">
      <a href="#home" className="mark" aria-label="Ray Rodriguez home">
        <img src="/neighborhood/rr.webp" width="320" height="137" alt="RR" />
      </a>
      <a href="#work">Work</a>
      <a href="#about">About</a>
      <a href={profileLinks.resume} target="_blank" rel="noreferrer">Résumé</a>
      <a href="#contact">Contact</a>
    </nav>
  )
}
