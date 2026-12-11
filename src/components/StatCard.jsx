/** One dashboard statistic: a label, a number, and a short note. */
import './StatCard.css'

export default function StatCard({ label, value, note, tone = 'neutral' }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-note">{note}</p>
    </article>
  )
}
