import { BookOpen, Building2, Check, ExternalLink, Flag, MapPin, Plus, Smile, TreePine, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MAP_LANDMARKS, projectMapPoint } from '../eventMapData.js'
import { useFamily } from './FamilyContext.jsx'

export const PLACE_CATEGORIES = [
  { id:'parks', label:'Parks & nature', es:'Parques y naturaleza', color:'#22785b', Icon:TreePine },
  { id:'play', label:'Playgrounds', es:'Juegos infantiles', color:'#bb573b', Icon:Smile },
  { id:'learning', label:'Learning', es:'Aprendizaje', color:'#326cc0', Icon:BookOpen },
  { id:'sports', label:'Sports', es:'Deportes', color:'#936b12', Icon:Trophy },
  { id:'landmarks', label:'Landmarks', es:'Lugares icónicos', color:'#8254b0', Icon:Flag },
  { id:'civic', label:'Town services', es:'Servicios municipales', color:'#08798a', Icon:Building2 },
]
const placeTypes = { downtown:'landmarks', 'water-tower':'landmarks', 'town-hall':'civic', library:'learning', 'downtown-park':'parks', 'town-creek':'parks', nesbit:'sports', barnes:'play' }
export const TOWN_PLACES = MAP_LANDMARKS.map(place=>({ ...place, category: placeTypes[place.id], style: PLACE_CATEGORIES.find(c=>c.id===placeTypes[place.id]) }))

export function PlaceControls({ category, setCategory, layer, setLayer, language }) {
  const l=(en,es)=>language==='es'?es:en
  return <div className="place-controls"><div className="place-toolbar"><span><MapPin size={17}/>{l('Your neighborhood, in color','Su vecindario, en color')}</span><div className="map-layers" role="group" aria-label={l('Map layers','Capas del mapa')}>{[['both',l('All','Todo')],['places',l('Places','Lugares')],['events',l('Events','Eventos')]].map(([id,label])=><button key={id} aria-pressed={layer===id} onClick={()=>setLayer(id)}>{label}</button>)}</div></div>{layer!=='events'&&<div className="place-category-chips" role="group" aria-label={l('Place categories','Categorías de lugares')}><button aria-pressed={category==='all'} onClick={()=>setCategory('all')}>{l('All places','Todos los lugares')}</button>{PLACE_CATEGORIES.map(c=><button style={{'--place-color':c.color}} key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}><span aria-hidden="true"/>{l(c.label,c.es)}</button>)}</div>}</div>
}
export function PlaceMarkers({ places, aspect, selected, onSelect, language }) {
  return <div className="town-place-layer" role="group" aria-label={language==='es'?'Lugares permanentes':'Permanent places'}>{places.map(place=>{
    const Icon=place.style.Icon
    return <button key={place.id} className="town-place-marker" style={{...projectMapPoint(place.position,aspect,.2),'--place-color':place.style.color}} aria-pressed={selected===place.id} aria-label={`${language==='es'?place.style.es:place.style.label}: ${place.name}`} aria-controls="town-place-detail" onClick={()=>onSelect(place.id)}><span><Icon size={15}/></span></button>
  })}</div>
}
export function PlaceDetails({ places, selected, onSelect, language }) {
  const l=(en,es)=>language==='es'?es:en
  const family=useFamily()
  const place=places.find(p=>p.id===selected)
  const id=place?`place:${place.id}`:''
  const saved=family?.preferences.stops.includes(id)
  return <div className="town-place-details"><div id="town-place-detail" aria-live="polite">{place&&<article className="place-detail-panel" style={{'--place-color':place.style.color}}><div className="place-detail-heading"><span className="place-detail-category"><place.style.Icon size={18}/>{l(place.style.label,place.style.es)}</span><button aria-label={l('Close place details','Cerrar detalles')} onClick={()=>onSelect('')}><X size={18}/></button></div><h3>{place.name}</h3><p>{l('A place to explore at your own pace. Check the official source for hours, facilities, and access.','Un lugar para explorar a su ritmo. Consulte la fuente oficial para horarios, instalaciones y acceso.')}</p><div className="place-detail-actions"><a href={place.source} target="_blank" rel="noreferrer"><ExternalLink size={15}/>{l('Official details','Detalles oficiales')}</a>{family&&<button disabled={!saved&&family.preferences.stops.length>=8} aria-pressed={saved} onClick={()=>family.toggleStop(id)}>{saved?<Check size={16}/>:<Plus size={16}/>} {saved?l('Added to outing','Añadido al paseo'):l('Add to family outing','Añadir al paseo')}</button>}{saved&&<Link to="/family">{l('View outing','Ver paseo')}</Link>}</div>{family?.preferences.stops.length>=8&&!saved&&<p>{l('Your outing has 8 stops. Remove one in the family planner to add this place.','Su paseo tiene 8 paradas. Quite una en el planificador para añadir este lugar.')}</p>}</article>}</div><details className="place-directory"><summary>{l(`Browse ${places.length} places as a list`,`Ver ${places.length} lugares en una lista`)}</summary><div>{places.map(p=><button key={p.id} aria-pressed={p.id===selected} onClick={()=>onSelect(p.id)}><span className="place-directory-dot" style={{background:p.style.color}} aria-hidden="true"/><span><strong>{p.short}</strong><small>{l(p.style.label,p.style.es)}</small></span><Plus size={15}/></button>)}</div></details></div>
}
