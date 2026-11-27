import { Link } from 'react-router-dom'
import SocialIcon from './SocialIcon.jsx'
import { BRAND_JP, SOCIALS, brandAsset } from '../lib/brand.js'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="footer__stripe" aria-hidden="true" />
      <div className="container footer__inner">
        <Link to="/" className="footer__brand" aria-label="AtsiWorks home">
          <img src={brandAsset('atsiworks-logo.webp')} alt="" width="150" height="109" loading="lazy" />
        </Link>
        <div className="footer__meta">
          <div className="footer__socials">
            {SOCIALS.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener" aria-label={`AtsiWorks on ${s.label}`} title={s.label}>
                <SocialIcon id={s.id} />
              </a>
            ))}
          </div>
          <span>
            © {year} AtsiWorks <span className="jp">{BRAND_JP}</span>
          </span>
        </div>
      </div>
    </footer>
  )
}
