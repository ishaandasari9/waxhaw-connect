import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Check, ChevronDown, ChevronUp, Clock3, Gamepad2, Heart, Leaf, Lightbulb, MapPin, Palette, Plus, Printer, Scissors, Settings2, Sparkles, TreePine, Trash2 } from 'lucide-react'
import { MAP_LANDMARKS } from '../eventMapData.js'
import { useFamily } from './FamilyContext.jsx'
import { INTERESTS, PACKING, recommendActivities, resolveStop, SEASONS } from './familyData.js'
export const FAMILY_ICONS = { BookOpen, TreePine, Palette, Heart, Leaf, Scissors, Gamepad2, Lightbulb }

export function InterestPicker({ language = 'en' }) {
  const { preferences, update } = useFamily()
  return <div className="family-interests" role="group" aria-label={language === 'es' ? 'Intereses familiares' : 'Family interests'}>{INTERESTS.map(interest => {
    const Icon = FAMILY_ICONS[interest.icon]
    const selected = preferences.interests.includes(interest.id)
    return <button key={interest.id} aria-pressed={selected} onClick={() => update({ interests: selected ? preferences.interests.filter(id => id !== interest.id) : [...preferences.interests, interest.id] })}><Icon size={18}/>{language === 'es' ? interest.es : interest.label}{selected && <Check size={15}/>}</button>
  })}</div>
}
export function ActivityCard({ activity, language = 'en' }) {
  const { preferences, toggleStop } = useFamily()
  const l = (en, es) => language === 'es' ? es : en
  const Icon = FAMILY_ICONS[activity.icon]
  const selected = preferences.stops.includes(activity.id)
  return <article className={`activity-card activity-${activity.interest}`}>
    <div className="activity-art" aria-hidden="true"><Icon strokeWidth={1.3}/><span/><i/></div>
    <div className="activity-body"><span className="activity-meta"><Clock3 size={14}/>{activity.minutes} min <span>·</span>{activity.setting === 'inside' ? l('Indoors', 'Interior') : l('Outdoors', 'Exterior')}</span><h3>{l(activity.title, activity.es)}</h3><p>{l(activity.description, activity.descriptionEs)}</p>
    <div className="activity-bottom"><span>{activity.rank ? l('Matches your interests', 'Según sus intereses') : l('A little inspiration', 'Un poco de inspiración')}</span><button disabled={!selected && preferences.stops.length >= 8} aria-pressed={selected} aria-label={`${selected ? l('Remove', 'Quitar') : l('Add', 'Añadir')} ${l(activity.title, activity.es)} ${l('to outing', 'al paseo')}`} onClick={() => toggleStop(activity.id)}>{selected ? <Check size={17}/> : <Plus size={17}/>} {selected ? l('Added', 'Añadido') : l('Add', 'Añadir')}</button></div></div>
  </article>
}
export function SeasonSettings({ language = 'en' }) {
  const { preferences, update, stored } = useFamily()
  const l = (en, es) => language === 'es' ? es : en
  return <details className="season-settings"><summary><Settings2 size={18}/>{l('Make it yours', 'A su manera')}<ChevronDown size={16}/></summary><div className="season-settings-content"><label htmlFor="season-choice">{l('Seasonal appearance', 'Apariencia de temporada')}<select id="season-choice" value={preferences.season} onChange={e => update({ season: e.target.value })}><option value="auto">{l('Follow the calendar', 'Seguir el calendario')}</option>{Object.entries(SEASONS).map(([id,s])=><option key={id} value={id}>{id === 'off' ? l('Seasonal styling off', 'Sin estilo de temporada') : l(s.label,s.es)}</option>)}</select></label><label className="family-check"><input type="checkbox" checked={preferences.celebrations} onChange={e=>update({ celebrations: e.target.checked })}/>{l('Include holiday & community moments', 'Incluir momentos festivos y comunitarios')}</label><p>{l('Your choices stay on this device. No account needed.', 'Sus preferencias quedan en este dispositivo. No necesita una cuenta.')}</p>{!stored && <p role="status">{l('This browser cannot save preferences. Your choices will last for this visit.', 'Este navegador no puede guardar preferencias. Se mantendrán durante esta visita.')}</p>}</div></details>
}

export default function FamilyPage({ language = 'en' }) {
  const { preferences, update, toggleStop, season } = useFamily()
  const [setting, setSetting] = useState('any')
  const [duration, setDuration] = useState('any')
  const l = (en, es) => language === 'es' ? es : en
  const suggestions = recommendActivities({ interests: preferences.interests, setting, duration })
  const stops = preferences.stops.map(resolveStop).filter(Boolean)
  const move = (index, direction) => {
    const next = [...preferences.stops]
    ;[next[index], next[index + direction]] = [next[index + direction], next[index]]
    update({ stops: next })
  }
  return <div className="family-page wrap">
    <header className="feature-heading"><div><span className="feature-kicker"><Heart size={16}/>{l('THE FAMILY SPACE', 'EL ESPACIO FAMILIAR')}</span><h1>{l('A day that feels like you.', 'Un día a su manera.')}</h1><p>{l('Pick what you love. Put a few ideas together. Leave room for the unexpected.', 'Elijan lo que les gusta, reúnan algunas ideas y dejen espacio para lo inesperado.')}</p></div><SeasonSettings language={language}/></header>
    <div className="family-workspace"><section className="family-discover" aria-labelledby="family-discover-title"><div className="section-label"><h2 id="family-discover-title">{l('What’s your kind of fun?', '¿Qué les gusta hacer?')}</h2><span>{l('Choose any', 'Elijan varios')}</span></div><InterestPicker language={language}/>
      <div className="family-filters"><label>{l('Where', 'Dónde')}<select value={setting} onChange={e=>setSetting(e.target.value)}><option value="any">{l('Inside or outside', 'Interior o exterior')}</option><option value="inside">{l('Indoors', 'Interior')}</option><option value="outside">{l('Outdoors', 'Exterior')}</option></select></label><label>{l('Time per activity', 'Tiempo por actividad')}<select value={duration} onChange={e=>setDuration(e.target.value)}><option value="any">{l('No rush', 'Sin prisa')}</option><option value="20">{l('20 minutes or less', '20 minutos o menos')}</option><option value="30">{l('30 minutes or less', '30 minutos o menos')}</option><option value="60">{l('Up to an hour', 'Hasta una hora')}</option></select></label><span role="status">{suggestions.length} {l('ideas', 'ideas')}</span></div>
      <div className="family-activity-grid">{suggestions.map(activity=><ActivityCard key={activity.id} activity={activity} language={language}/>)}</div>
      {!suggestions.length && <div className="family-empty"><h3>{l('A little more room to explore?', '¿Un poco más de espacio para explorar?')}</h3><p>{l('Try a longer time or a different setting.', 'Prueben más tiempo u otro lugar.')}</p><button className="button button--secondary" onClick={()=>{setSetting('any');setDuration('any')}}>{l('Show every idea', 'Mostrar todas las ideas')}</button></div>}
      <p className="family-source-note">{l('These are self-guided activity ideas, not scheduled events. Check hours, access, and any fees with each venue. Time estimates exclude travel.', 'Son ideas de actividades, no eventos programados. Confirmen horarios, acceso y tarifas con cada lugar. Los tiempos no incluyen traslados.')}</p>
    </section><aside className="outing-panel" aria-labelledby="outing-title"><div className="outing-heading"><span className="outing-icon"><MapPin size={23}/></span><div><span className="feature-kicker">{l('MAKE A LITTLE PLAN', 'UN PEQUEÑO PLAN')}</span><h2 id="outing-title">{l('Your family outing', 'Su paseo familiar')}</h2></div></div>
      <p className="outing-count" role="status">{stops.length ? `${stops.length} ${stops.length === 1 ? l('stop','parada') : l('stops', 'paradas')} · ${stops.reduce((n,s)=>n+s.minutes,0)} ${l('min + travel', 'min + traslados')}` : l('A good day starts with one idea.', 'Un buen día empieza con una idea.')}</p>
      {stops.length ? <ol className="outing-stops">{stops.map((stop,index)=>{ const place = MAP_LANDMARKS.find(p=>p.id===stop.placeId); return <li key={stop.id}><span className="stop-number">{index+1}</span><div><h3>{l(stop.title,stop.es)}</h3><span>{stop.minutes} min · {place?.short || l('At home', 'En casa')}</span>{place && <a href={place.source} target="_blank" rel="noreferrer">{l('Check venue details', 'Consultar el lugar')}</a>}<div className="stop-controls"><button disabled={index===0} onClick={()=>move(index,-1)} aria-label={`${l('Move up', 'Subir')}: ${l(stop.title,stop.es)}`}><ChevronUp size={16}/></button><button disabled={index===stops.length-1} onClick={()=>move(index,1)} aria-label={`${l('Move down', 'Bajar')}: ${l(stop.title,stop.es)}`}><ChevronDown size={16}/></button><button onClick={()=>toggleStop(stop.id)} aria-label={`${l('Remove stop', 'Quitar parada')}: ${l(stop.title,stop.es)}`}><Trash2 size={15}/></button></div></div></li>})}</ol> : <div className="outing-empty"><span aria-hidden="true">✳</span><p>{l('Tap Add on an idea, or add a place from the town map.', 'Toquen Añadir en una idea o agreguen un lugar desde el mapa.')}</p><Link to="/?mode=explore#explore-title">{l('Explore the town map', 'Explorar el mapa')}</Link></div>}
      {stops.length >= 8 && <p role="status">{l('Your plan has 8 stops. Remove one to add another.', 'Su plan tiene 8 paradas. Quiten una para añadir otra.')}</p>}
      <fieldset className="packing-list"><legend>{l('Before you go', 'Antes de salir')}</legend>{PACKING.map((item,index)=><label key={item}><input type="checkbox" checked={preferences.packed.includes(item)} onChange={()=>update({ packed: preferences.packed.includes(item) ? preferences.packed.filter(i=>i!==item) : [...preferences.packed,item] })}/>{language === 'es' ? ['Agua', 'Ropa para el clima', 'Una merienda', 'Confirmar horarios'][index] : item}</label>)}</fieldset>
      <button className="button button--primary outing-print" disabled={!stops.length} onClick={()=>window.print()}><Printer size={17}/>{l('Print our plan', 'Imprimir el plan')}</button><Link className="outing-saved-link" to="/saved">{l('See saved events & resources', 'Ver eventos y recursos guardados')}</Link>
    </aside></div>
    <section className="family-season-note"><Sparkles size={28}/><div><span className="feature-kicker">{season.moment ? l(season.moment.label,season.moment.es) : l(`${season.label} inspiration`, `Inspiración de ${season.es.toLowerCase()}`)}</span><h2>{season.moment ? l(season.moment.idea,season.moment.ideaEs) : l(season.activity,season.activityEs)}</h2><p>{l('Something small to share, just because.', 'Algo pequeño para compartir, porque sí.')}</p></div><Link to="/kids" className="button button--secondary"><Gamepad2 size={19}/>{l('Visit Kids Club', 'Visitar el Club infantil')}</Link></section>
  </div>
}
