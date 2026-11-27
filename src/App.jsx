import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Podcast from './pages/Podcast.jsx'
import SimLab from './pages/SimLab.jsx'
import WiringLab from './pages/WiringLab.jsx'
import Desk from './pages/Desk.jsx'
import AtsiWorks from './pages/AtsiWorks.jsx'
import NotFound from './pages/NotFound.jsx'

// Το admin φορτώνεται μόνο όταν ανοίξει (κρατά μικρό το αρχικό bundle).
const AtsiAdmin = lazy(() => import('./pages/AtsiAdmin.jsx'))

export default function App() {
  return (
    <Routes>
      {/* Το site AtsiWorks σε full screen: δικό του κέλυφος, χωρίς Navbar/Footer. */}
      <Route
        path="atsiworks/admin"
        element={
          <Suspense fallback={null}>
            <AtsiAdmin />
          </Suspense>
        }
      />
      <Route path="atsiworks/*" element={<AtsiWorks />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="podcast" element={<Podcast />} />
        <Route path="lab" element={<SimLab />} />
        <Route path="lab/wiring" element={<WiringLab />} />
        <Route path="desk" element={<Desk />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
