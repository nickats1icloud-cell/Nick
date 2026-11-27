import { useEffect, useState } from 'react'
import { adminApi } from '../../../lib/atsiworks/api.js'

const ROLES = { admin: 'Admin — τα πάντα, και χρήστες', editor: 'Editor — περιεχόμενο & φωτογραφίες' }

/** Χρήστες & ρόλοι (μόνο admin): μέλη, προσκλήσεις. */
export default function AdminUsers({ notify, me }) {
  const [members, setMembers] = useState(null)
  const [invites, setInvites] = useState([])

  const load = () =>
    Promise.all([adminApi.members(), adminApi.invites()]).then(([m, i]) => {
      setMembers(m)
      setInvites(i)
    })
  useEffect(() => {
    load()
  }, [])

  const act = (fn, ok) => async () => {
    try {
      await fn()
      await load()
      notify(ok)
    } catch (e) {
      notify(e.message, 'bad')
    }
  }

  if (!members) return <p className="awa-muted">Φόρτωση…</p>

  return (
    <>
      <section className="awa-card">
        <h2>Μέλη</h2>
        <table className="awa-table">
          <tbody>
            {members.map((m) => (
              <tr key={m.user_id}>
                <td>
                  {m.email}
                  {m.user_id === me && <span className="awa-pill">εσύ</span>}
                </td>
                <td>
                  <select
                    value={m.role}
                    disabled={m.user_id === me}
                    onChange={(e) => act(() => adminApi.setRole(m.user_id, e.target.value), 'Ο ρόλος άλλαξε.')()}
                  >
                    {Object.keys(ROLES).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  {m.user_id !== me && (
                    <button
                      type="button"
                      className="awa-btn awa-btn--danger"
                      onClick={() =>
                        window.confirm(`Αφαίρεση πρόσβασης για ${m.email};`) &&
                        act(() => adminApi.removeMember(m.user_id), 'Η πρόσβαση αφαιρέθηκε.')()
                      }
                    >
                      Αφαίρεση
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="awa-muted awa-list">
          {Object.entries(ROLES).map(([r, d]) => (
            <li key={r}>{d}</li>
          ))}
        </ul>
      </section>

      <section className="awa-card">
        <h2>Πρόσκληση</h2>
        <p className="awa-muted">
          Γράψε το email του ατόμου. Μετά στείλε του τη διεύθυνση του admin: θα πατήσει «Δημιούργησε
          λογαριασμό» με αυτό το email και θα πάρει τον ρόλο αυτόματα.
        </p>
        <form
          className="awa-grid"
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            const email = fd.get('email')
            e.currentTarget.reset()
            act(() => adminApi.invite(email, fd.get('role')), `Η πρόσκληση για ${email} καταχωρήθηκε.`)()
          }}
        >
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Ρόλος
            <select name="role" defaultValue="editor">
              <option value="editor">editor</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <button className="awa-btn awa-btn--red" type="submit">
            Πρόσκληση
          </button>
        </form>
        {invites.length > 0 && (
          <table className="awa-table">
            <tbody>
              {invites.map((i) => (
                <tr key={i.email}>
                  <td>{i.email}</td>
                  <td>{i.role}</td>
                  <td>
                    <button
                      type="button"
                      className="awa-btn"
                      onClick={act(() => adminApi.cancelInvite(i.email), 'Η πρόσκληση ακυρώθηκε.')}
                    >
                      Ακύρωση
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
