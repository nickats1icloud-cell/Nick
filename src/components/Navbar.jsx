import { NavLink } from 'react-router-dom'
import { brandAsset } from '../lib/brand.js'

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <NavLink to="/" className="navbar__brand" aria-label="AtsiWorks home">
          <img src={brandAsset('atsiworks-mark.webp')} alt="" width="60" height="24" />
          <span className="navbar__word">
            Atsi<b>Works</b>
          </span>
        </NavLink>
        <nav className="navbar__links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/lab">Lab</NavLink>
          <NavLink to="/podcast">Podcast</NavLink>
          <NavLink to="/desk">Desk</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </div>
    </header>
  )
}
