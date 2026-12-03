import { ArrowRight, CalendarDays, MapPin, Plus } from 'lucide-react'
import { upcomingEvents } from '../eventUtils'

// The preview's links navigate to existing pages without changing app routing.
function Link({ to, children, ...props }) {
  return <a href={to} {...props}>{children}</a>
}

export const neighborhoodCopy = {
  en: {
    eyebrow: 'A neighborhood board for Waxhaw & nearby',
    hello: 'What’s good,', town: 'Waxhaw?',
    intro: 'Find a helping hand, something to do, or a place to belong. Get to know what’s right around you.',
    browse: 'Find local resources', calendar: 'See what’s on', popular: 'Try:',
    board: 'On the board', featured: 'A date for your calendar', next: 'Coming up next',
    details: 'Take a look', allEvents: 'Full calendar', post: 'Got something planned?', postLink: 'Post it here',
    empty: 'There’s room on the board.', emptyIntro: 'Have a gathering, class, or neighborhood event to share?',
    topicsEyebrow: 'A little help finding your way', topics: 'What brings you by?',
    topicsIntro: 'Everyday essentials, new possibilities, and places to connect.',
    guideEyebrow: 'Let’s figure it out', guide: 'Not sure where to start?',
    guideIntro: 'A few simple questions can point you toward the right local support.', guideLink: 'Help me find my way',
    resource: 'A helping hand nearby', location: 'Keep it close to home',
    locationIntro: 'Add your ZIP code to see how far away things are.',
    urgentLink: 'All urgent help',
  },
  es: {
    eyebrow: 'Un tablón para Waxhaw y sus alrededores',
    hello: '¿Qué hay de nuevo,', town: 'Waxhaw?',
    intro: 'Encuentre apoyo, algo que hacer o un lugar donde sentirse parte de la comunidad. Descubra lo que tiene cerca.',
    browse: 'Buscar recursos locales', calendar: 'Ver qué hay', popular: 'Pruebe:',
    board: 'En el tablón', featured: 'Una fecha para su calendario', next: 'Próximamente',
    details: 'Ver detalles', allEvents: 'Todo el calendario', post: '¿Está organizando algo?', postLink: 'Compártalo aquí',
    empty: 'Hay espacio en el tablón.', emptyIntro: '¿Tiene una reunión, clase o evento del vecindario para compartir?',
    topicsEyebrow: 'Una ayuda para orientarse', topics: '¿Qué busca hoy?',
    topicsIntro: 'Lo esencial, nuevas oportunidades y lugares para conectar.',
    guideEyebrow: 'Busquemos juntos', guide: '¿No sabe por dónde empezar?',
    guideIntro: 'Unas preguntas sencillas le ayudarán a encontrar el apoyo local adecuado.', guideLink: 'Ayúdeme a encontrar apoyo',
    resource: 'Una mano amiga cerca', location: 'Encuentre opciones cerca de casa',
    locationIntro: 'Ingrese su código postal para ver las distancias.',
    urgentLink: 'Toda la ayuda urgente',
  },
}

export function eventAnchor(id) {
  return `event-${id}`
}

function EventDate({ event, language }) {
  const date = new Date(`${event.date}T12:00:00`)
  return <time dateTime={event.date}>
    <span>{date.toLocaleDateString(language, { month: 'short' })}</span>
    <strong>{date.getDate()}</strong>
    <span>{date.toLocaleDateString(language, { weekday: 'short' })}</span>
  </time>
}

export default function NeighborhoodBoard({ events, language, categories }) {
  const text = neighborhoodCopy[language]
  const upcoming = upcomingEvents(events).sort((a, b) => a.date.localeCompare(b.date))
  // Feature the next community activity when available; meetings remain in the
  // chronological list. Every notice comes from the existing, moderated feed.
  const featured = upcoming.find((event) => event.category !== 'Civic') || upcoming[0]
  const next = upcoming.filter((event) => event.id !== featured?.id).slice(0, 2)
  const eventLink = (event) => event.sourceUrl || '/events'

  return <aside className="neighborhood-board" aria-labelledby="board-title">
    <div className="board-heading"><h2 id="board-title">{text.board}</h2><span aria-hidden="true">↘</span></div>
    {featured ? <>
      <Link className="board-poster" to={eventLink(featured)}>
        <div className="board-poster__top"><span>{text.featured}</span><CalendarDays aria-hidden="true" /></div>
        <div className="board-poster__body">
          <EventDate event={featured} language={language} />
          <div><span className="board-poster__category">{categories[featured.category] || featured.category}</span><h3>{featured.title}</h3></div>
        </div>
        <div className="board-poster__place"><MapPin size={15} aria-hidden="true" /><span>{featured.location}</span></div>
        <div className="board-poster__footer"><span>{featured.time}</span><strong>{text.details} <ArrowRight size={17} aria-hidden="true" /></strong></div>
      </Link>
      {next.length > 0 && <div className="board-agenda">
        <span className="board-agenda__label">{text.next}</span>
        {next.map((event) => <Link className="board-agenda__event" key={event.id} to={eventLink(event)}>
          <EventDate event={event} language={language} />
          <div><h3>{event.title}</h3><span>{event.time}</span></div><ArrowRight size={17} aria-hidden="true" />
        </Link>)}
        <Link className="board-agenda__all" to="/events">{text.allEvents}<ArrowRight size={16} aria-hidden="true" /></Link>
      </div>}
    </> : <div className="board-empty"><CalendarDays aria-hidden="true" /><h3>{text.empty}</h3><p>{text.emptyIntro}</p></div>}
    <div className="board-post"><span>{text.post}</span><Link to="/events/new">{text.postLink}<Plus size={16} aria-hidden="true" /></Link></div>
  </aside>
}
