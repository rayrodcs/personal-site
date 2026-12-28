import { Guestbook } from '../components/Neighborhood'
import { FiArrowUp, FiArrowUpRight } from 'react-icons/fi'
import { mailtoLink, profileLinks } from '../data/profileLinks'

export function Contact() {
  return (
    <footer id="contact">
      <div className="split">
        <h2>Contact</h2>
        <div>
          <a className="email" href={mailtoLink}>{profileLinks.email}</a>
          <div className="profiles">
            <a href={profileLinks.github}>GitHub <FiArrowUpRight aria-hidden /></a>
            <a href={profileLinks.linkedin}>LinkedIn <FiArrowUpRight aria-hidden /></a>
            <a href={profileLinks.resume} target="_blank" rel="noreferrer">Résumé <FiArrowUpRight aria-hidden /></a>
            <Guestbook contact />
            <a href="/privacy.html">Privacy</a>
          </div>
        </div>
      </div>
      <a className="action" href="#home">Back to the street <FiArrowUp aria-hidden /></a>
    </footer>
  )
}
