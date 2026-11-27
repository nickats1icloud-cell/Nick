import { NavLink } from 'react-router-dom'
import { brandAsset } from '../lib/brand.js'

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <NavLink to="/" className="navbar__brand" aria-label="AtsiWorks — αρχική">
          <img src={brandAsset('atsiworks-mark.webp')} alt="" width="60" height="24" />
          <span className="navbar__word">
            Atsi<b>Works</b>
          </span>
        </NavLink>
        <nav className="navbar__links">
          <NavLink to="/" end>
            Αρχική
          </NavLink>
          <NavLink to="/dashboard">Καντράν</NavLink>
          <NavLink to="/lab">Εργαστήριο</NavLink>
          <NavLink to="/podcast">Podcast</NavLink>
          <NavLink to="/desk">Γραφείο</NavLink>
          <NavLink to="/about">Σχετικά</NavLink>
        </nav>
      </div>
    </header>
  )
}
