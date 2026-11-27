import SocialIcon from '../components/SocialIcon.jsx'
import { BRAND_JP, SOCIALS, brandAsset } from '../lib/brand.js'

export default function About() {
  return (
    <section className="aw-about">
      <img
        className="aw-about__badge"
        src={brandAsset('atsiworks-badge.jpg')}
        alt="The round AtsiWorks badge"
        width="512"
        height="512"
      />
      <div>
        <p className="aw-eyebrow">
          About <span className="jp">{BRAND_JP}</span>
        </p>
        <h1>AtsiWorks</h1>
        <p>
          AtsiWorks is a sim racing garage: this is where the gear that goes into the rig gets
          designed and tested, from digital dashboards to Arduino button boxes and pedals.
        </p>
        <p>
          Alongside the builds runs a Greek-language sim racing podcast, with its own tool that
          analyses every episode and suggests how to make the next one better.
        </p>
        <h2>What you&apos;ll find here</h2>
        <ul>
          <li>
            <strong>Dashboard</strong>: a car instrument cluster with a simulation you drive.
          </li>
          <li>
            <strong>Lab</strong>: design and test Arduino sim racing hardware.
          </li>
          <li>
            <strong>Podcast</strong>: episode analysis and presentation coaching.
          </li>
          <li>
            <strong>Desk</strong>: the garage in first person.
          </li>
        </ul>
        <h2>Find us</h2>
        <div className="aw-about__socials">
          {SOCIALS.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener">
              <SocialIcon id={s.id} size={18} />
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
