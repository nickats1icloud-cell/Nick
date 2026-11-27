import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AtsiSite from '../components/atsiworks/AtsiSite.jsx'

/**
 * Το site AtsiWorks σε όλο το παράθυρο (εκτός του Layout του Nick).
 * «Lean back» = επιστροφή στη σκηνή του γκαράζ, στην ίδια σελίδα του site.
 */
export default function AtsiWorks() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const path = pathname.replace(/^\/?atsiworks\/?/, '').replace(/\/$/, '')

  useEffect(() => {
    const prev = document.title
    document.title = 'AtsiWorks | アツィワークス'
    return () => {
      document.title = prev
    }
  }, [])

  const leanBack = () => navigate('/desk', { state: { sitePath: path, skipBoot: true } })

  return (
    <div className="aws-page">
      <AtsiSite
        mode="full"
        path={path}
        go={(p) => navigate(`/atsiworks${p ? `/${p}` : ''}`)}
        onGarage={leanBack}
      />
    </div>
  )
}
