import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="notfound">
      <h1>404</h1>
      <p>Wrong turn — this page doesn&apos;t exist.</p>
      <Link to="/" className="btn btn--primary">
        Back to the garage
      </Link>
    </section>
  )
}
