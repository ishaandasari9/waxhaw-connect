import { useEffect, useState } from 'react'
import { Check, Leaf, House, Shapes, Trophy } from 'lucide-react'
import { dailyHunt } from './gameRounds.js'

const key = 'waxhaw-daily-hunt-v1'
const icons = [Leaf, House, Shapes]
export default function DailyHunt({ today, language }) {
  const l = (en, es) => language === 'es' ? es : en
  const clues = dailyHunt(today)
  const [found, setFound] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (saved?.today === today && Array.isArray(saved.found))
        return clues.map(c => c.id).filter(id => saved.found.includes(id))
    } catch { /* Storage is optional. */ }
    return []
  })
  const [saved, setSaved] = useState(true)
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify({ today, found })); setSaved(true) }
    catch { setSaved(false) }
  }, [today, found])
  const date = new Date(today + 'T12:00:00Z').toLocaleDateString(language, { month:'long', day:'numeric', timeZone:'UTC' })
  return <div className="kids-game">
    <div className="game-heading">
      <div><span className="feature-kicker">{date}</span>
        <h2>{l('Daily scavenger hunt','Búsqueda del día')}</h2>
        <p>{l('Find these in your neighborhood with a grown-up, through a window, or in a picture book. Tap each discovery.', 'Busca estas cosas en tu barrio con un adulto, desde la ventana o en un libro ilustrado. Marca cada descubrimiento.')}</p>
      </div>
      <span className="game-score">{found.length}/3</span>
    </div>
    <div className="discovery-board daily-board">{clues.map(({id,en,es}, i) => {
      const active = found.includes(id)
      const Icon = active ? Check : icons[i]
      return <button key={id} aria-pressed={active} onClick={() => setFound(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id])}>
        <Icon size={36}/><strong>{l(en,es)}</strong>
      </button>
    })}</div>
    <div className="game-footer"><p role="status">{found.length === 3 && <><Trophy size={20}/> {l('You found all three!','¡Encontraste las tres cosas!')} </>}
      {saved ? l('Progress saved here. New clues at midnight in Waxhaw.', 'Progreso guardado aquí. Nuevas pistas a medianoche en Waxhaw.') : l('Progress lasts until you leave this game.', 'El progreso dura hasta que salgas del juego.')}</p></div>
  </div>
}
