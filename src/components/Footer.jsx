import { Link } from 'react-router-dom'
import { BRAND_JP, INSTAGRAM_HANDLE, INSTAGRAM_URL, brandAsset } from '../lib/brand.js'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="footer__stripe" aria-hidden="true" />
      <div className="container footer__inner">
        <Link to="/" className="footer__brand" aria-label="AtsiWorks — αρχική">
          <img src={brandAsset('atsiworks-logo.webp')} alt="" width="150" height="109" loading="lazy" />
        </Link>
        <div className="footer__meta">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="footer__ig">
            {INSTAGRAM_HANDLE}
          </a>
          <span>
            © {year} AtsiWorks <span className="jp">{BRAND_JP}</span>
          </span>
        </div>
      </div>
    </footer>
  )
}
