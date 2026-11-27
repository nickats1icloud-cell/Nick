import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import { BRAND_JP } from '../lib/brand.js'

/**
 * Σελίδες που θέλουν όλο το πλάτος και δεν μπαίνουν στο `.container` των 960px.
 * Ορίζουν μόνες τους το μέγιστο πλάτος και τα περιθώριά τους.
 */
const WIDE_ROUTES = ['/lab', '/lab/wiring', '/desk']

export default function Layout() {
  const { pathname } = useLocation()
  // Η αρχική είναι full-bleed (hero από άκρη σε άκρη)· ελέγχεται ακριβώς, γιατί
  // το '/' θα ταίριαζε με κάθε διαδρομή στο endsWith.
  const home = pathname === '/' || pathname === ''
  const wide = home || WIDE_ROUTES.some((r) => pathname === r || pathname.endsWith(r))

  return (
    <div className="app">
      {/* Κόκκινο «σκούπισμα» σε κάθε αλλαγή σελίδας — το key το ξαναπαίζει. */}
      <div key={pathname} className="wipe" aria-hidden="true">
        <span className="jp">{BRAND_JP}</span>
      </div>
      <Navbar />
      <main className={`app__main${home ? ' app__main--flush' : ''}`}>
        {wide ? <Outlet /> : <div className="container"><Outlet /></div>}
      </main>
      <Footer />
    </div>
  )
}
