import React, { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Bookmark, CalendarPlus, Check, ChevronDown, MapPin, Moon, Search, Sun, X } from 'lucide-react'
import { categoryStyle, EVENT_CATEGORY_STYLES, DATE_RANGES, eventPlace, filterMapEvents, formatEventDate, groupEventsByPlace, MAP_LANDMARKS, projectMapPoint } from '../eventMapData.js'
import { todayISO } from '../eventUtils.js'
import EventBuilding, { assignBuildings } from './EventBuilding.jsx'
import './event-map.css'
import { PlaceControls, PlaceMarkers, PlaceDetails, TOWN_PLACES } from '../family/MapPlaces.jsx'
import { useFamily } from '../family/FamilyContext.jsx'

const MapScene = lazy(() => import('./MapScene.jsx'))

export function useTownToday() {
  const [today, setToday] = useState(todayISO)
  useEffect(() => {
    const update = () => setToday(todayISO())
    const timer = setInterval(update, 60000)
    document.addEventListener('visibilitychange', update)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', update) }
  }, [])
  return today
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function MapView({ buildings, groups, selectedId, onSelect, reducedMotion, onVisitResource, language }) {
  const [placeCategory, setPlaceCategory] = useState('all')
  const [layer, setLayer] = useState('both')
  const [selectedPlace, setSelectedPlace] = useState('')
  const family = useFamily()
  const places = TOWN_PLACES.filter(p => placeCategory === 'all' || p.category === placeCategory)
  const visibleGroups = layer === 'places' ? [] : groups
  const stage = useRef(null)
  const [aspect, setAspect] = useState(1.4)
  const [visible, setVisible] = useState(false)
  const [visited, setVisited] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [night, setNight] = useState(false)
  const [tip, setTip] = useState(null)
  const onReady = useCallback(() => setReady(true), [])
  const onFailure = useCallback(() => { setFailed(true); setReady(false) }, [])
  useEffect(() => {
    const element = stage.current
    const resize = new ResizeObserver(([entry]) => setAspect(entry.contentRect.width / entry.contentRect.height))
    resize.observe(element)
    if (!('IntersectionObserver' in window)) { setVisible(true); setVisited(true); return () => resize.disconnect() }
    const observer = new IntersectionObserver(([entry]) => { setVisible(entry.isIntersecting); if (entry.isIntersecting) setVisited(true) })
    observer.observe(element)
    return () => { resize.disconnect(); observer.disconnect() }
  }, [])
  return <div className="event-map-column">
    <PlaceControls category={placeCategory} setCategory={setPlaceCategory} layer={layer} setLayer={setLayer} language={language}/>
    <div className={`event-map-stage ${night ? 'is-night' : ''}`} role="group" ref={stage} data-season={family?.season.id || 'off'} data-reduced-motion={reducedMotion} aria-label="Illustrated event map of Waxhaw">
      <div className="map-topline"><span>WAXHAW, NORTH CAROLINA</span><button className="map-day-toggle" aria-pressed={night} aria-label="Night view" onClick={() => setNight(!night)}>{night ? <Moon size={17}/> : <Sun size={17}/>}<span>{night ? 'Night' : 'Day'}</span></button></div>
      <div className={`map-fallback ${ready ? 'is-hidden' : ''}`} aria-hidden="true"><div className="fallback-land"/><span className="fallback-rail"/></div>
      <div className="map-canvas" aria-hidden="true">
        {visited && !failed && <SceneBoundary onFailure={onFailure}><Suspense fallback={null}><MapScene season={family?.season.id} groups={visibleGroups} selectedId={selectedId} night={night} visible={visible} onReady={onReady} onFailure={onFailure}/></Suspense></SceneBoundary>}
      </div>
      <div className="map-landmarks" role="group" aria-label="Places to explore">{MAP_LANDMARKS.map(place => {
        const resourceId = place.id === 'library' ? 'southwest-library' : place.id === 'nesbit' ? 'waxhaw-parks' : null
        const style = { ...projectMapPoint(place.position, aspect, 0), '--label-x': `${place.labelOffset[0]}px`, '--label-y': `${place.labelOffset[1]}px` }
        return resourceId && onVisitResource ? <button key={place.id} className={`map-landmark map-landmark--${place.id} map-place-link`} style={style} onClick={() => onVisitResource(resourceId)} aria-label={`Explore ${place.short} resources`}>{place.short} <ArrowUpRight size={12}/></button> : <span aria-hidden="true" className={`map-landmark map-landmark--${place.id}`} key={place.id} style={style}>{place.short}</span>
      })}</div>
      {layer !== 'events' && <PlaceMarkers places={places} aspect={aspect} selected={selectedPlace} onSelect={setSelectedPlace} language={language}/>}
      <div className="map-light-layer" role="group" aria-label="Event locations">
        {visibleGroups.map(group => {
          const selected = group.events.some(event => event.id === selectedId)
          const event = group.events.find(item => item.id === selectedId) || group.events[0]
          const color = categoryStyle(event.category).color
          const colors = group.categories.map(name => categoryStyle(name).color)
          const ring = colors.length > 1 ? `conic-gradient(${colors.map((c, i) => `${c} ${i / colors.length * 100}% ${(i + 1) / colors.length * 100}%`).join(',')})` : color
          const label = `${group.name}: ${group.events.length} ${group.events.length === 1 ? 'event' : 'events'}. ${event.title}, ${formatEventDate(event)}. Open event details.`
          return <div key={group.id} className={`map-light-anchor ${selected ? 'is-selected' : ''}`} style={{ ...projectMapPoint(group.position, aspect), '--event-color': color, '--event-ring': ring, '--energy': group.brightness }} onMouseEnter={() => setTip(group.id)} onMouseLeave={() => setTip(null)}>
            <button className="map-light" aria-label={label} aria-pressed={selected} aria-controls={`map-event-${event.id}`} aria-describedby={tip === group.id ? `map-tip-${group.id}` : undefined} onFocus={() => setTip(group.id)} onBlur={() => setTip(null)} onKeyDown={e => { if (e.key === 'Escape') { setTip(null); e.stopPropagation() } }} onClick={() => onSelect(event.id, true)}>
              <EventBuilding event={event} index={buildings.get(event.id)}/><span className="map-light-core" aria-hidden="true"/>{group.events.length > 1 && <span className="map-count" aria-hidden="true">{group.events.length}</span>}{selected && <Check className="map-selected-check" size={12} aria-hidden="true"/>}
            </button>
            {tip === group.id && <span className="map-tooltip" role="tooltip" id={`map-tip-${group.id}`}><strong>{event.title}</strong><span>{formatEventDate(event)} · {event.time}</span>{group.events.length > 1 && <span>+ {group.events.length - 1} more at {group.short || group.name}</span>}</span>}
          </div>
        })}
      </div>
      <span className="map-compass" role="img" aria-label="North points toward the upper right"><span aria-hidden="true">↗</span> N</span>
      <span className="map-scale-note">Illustrated map · distances compressed</span>
    </div>
    <div className="map-legend"><span><i className="legend-light" aria-hidden="true"/>Brighter = happening sooner</span><a href="#map-event-list">Browse the list <ChevronDown size={14}/></a></div>
    {visibleGroups.some(group => group.events.length > 1) && <div className="building-street" role="group" aria-label={language === 'es' ? 'Edificios de eventos' : 'Event buildings'}>
      {visibleGroups.flatMap(group => group.events.map(event =>
        <button key={event.id} aria-pressed={event.id === selectedId} onClick={() => onSelect(event.id,true)} title={event.title}>
          <EventBuilding event={event} index={buildings.get(event.id)}/>
          <span>{event.title}</span>
        </button>
      ))}
    </div>}
    {layer !== 'events' && <PlaceDetails places={places} selected={selectedPlace} onSelect={setSelectedPlace} language={language}/>}
    {failed && <p className="map-render-note" role="status">Showing the simple map. All events and controls are still available.</p>}
  </div>
}

export default function EventExplorer({ events, onDownload, reducedMotion = false, today = todayISO(), mode = 'explore', state, onStateChange, savedEvents = [], onToggleSave, onVisitResource, preserveOrder = false, renderEventMeta, renderEventActions, language = 'en', categoryLabels = {} }) {
  const l = (en, es) => language === 'es' ? es : en
  const [localState, setLocalState] = useState({ category: 'All', range: 'All', query: '', selectedId: null, placeId: '' })
  const active = state || localState
  const { category, range, query, selectedId, placeId = '' } = active
  const change = patch => onStateChange ? onStateChange(patch) : setLocalState(current => ({ ...current, ...patch }))
  const setCategory = category => change({ category, selectedId: '' })
  const setRange = range => change({ range, selectedId: '' })
  const setQuery = query => change({ query, selectedId: '' })
  const setSelectedId = selectedId => change({ selectedId })
  const showMap = mode === 'explore'
  const buildings = useMemo(() => assignBuildings(events, today), [events, today])
  const venues = useMemo(() => groupEventsByPlace(events, today).groups, [events, today])
  const rows = useRef(new Map())
  const categories = useMemo(() => [...new Set([...Object.keys(EVENT_CATEGORY_STYLES), ...events.map(event => event.category)])].sort(), [events])
  const filtered = useMemo(() => {
    const matches = filterMapEvents(events, { category, range, query, today }).filter(event => !placeId || eventPlace(event)?.id === placeId)
    if (!preserveOrder) return matches
    const ids = new Set(matches.map(event => event.id))
    return events.filter(event => ids.has(event.id))
  }, [events, category, range, query, today, placeId, preserveOrder])
  const { groups, unlocated } = useMemo(() => groupEventsByPlace(filtered, today), [filtered, today])
  const selected = filtered.some(event => event.id === selectedId) ? selectedId : null
  useEffect(() => { if (selectedId && !selected) setSelectedId(null) }, [selectedId, selected])
  function select(id, fromMap = false) {
    setSelectedId(id)
    if (fromMap) requestAnimationFrame(() => {
      const row = rows.current.get(id)
      row?.querySelector('.map-event-select')?.focus({ preventScroll: true })
      row?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
    })
  }
  function reset() { change({ category: 'All', range: 'All', query: '', selectedId: '', placeId: '' }) }
  return <section className={`event-explorer wrap ${showMap ? 'explorer-spatial' : 'explorer-editorial'}`} aria-labelledby="explore-title">
    <div className="explorer-heading"><div><span className="eyebrow">{l('THE COMMUNITY CALENDAR', 'EL CALENDARIO COMUNITARIO')}</span><h2 id="explore-title">{showMap ? l('Find your next favorite place.', 'Encuentre su próximo lugar favorito.') : l('Dates for your diary.', 'Fechas para su agenda.')}</h2></div><p>{showMap ? l('Colorful places. Local happenings. One connected town.', 'Lugares de colores y eventos locales. Un pueblo conectado.') : l('Town meetings, local gatherings, and reasons to get together.', 'Reuniones, encuentros y motivos para compartir.')}<br/>{l('Dates follow Eastern Time.', 'Las fechas siguen la hora del este.')}</p></div>
    <div className="explorer-controls">
      <div className="event-query"><Search size={18} aria-hidden="true"/><label htmlFor="map-event-search" className="sr-only">{l('Search events', 'Buscar eventos')}</label><input type="search" id="map-event-search" placeholder={l('Search events or places', 'Buscar eventos o lugares')} value={query} onChange={e => setQuery(e.target.value)}/>{query && <button aria-label="Clear event search" onClick={() => setQuery('')}><X size={17}/></button>}</div>
      <div className="map-date-filters" role="group" aria-label="Event date range">{DATE_RANGES.map(name => <button key={name} aria-pressed={range === name} onClick={() => setRange(name)}>{language === 'es' ? ({All: 'Todos', 'This week': 'Esta semana', 'This month': 'Este mes'}[name] || name) : name}</button>)}</div>
      <label className="event-venue-filter">{l('Location', 'Lugar')}<select value={placeId} onChange={e => change({ placeId: e.target.value, selectedId: '' })}><option value="">{l('All locations', 'Todos los lugares')}</option>{venues.map(venue => <option key={venue.id} value={venue.id}>{venue.name}</option>)}</select></label>
      <div className="map-category-filters" role="group" aria-label="Event categories">{['All', ...categories].map(name => <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)} style={{ '--category-color': categoryStyle(name).color, '--category-tint': categoryStyle(name).tint }}>{name !== 'All' && <span aria-hidden="true"/>}{name === 'All' ? (language === 'es' ? 'Todas las categorías' : 'All categories') : categoryLabels[name] || name}</button>)}</div>
    </div>
    <div className="explorer-layout">
      {showMap && <MapView buildings={buildings} groups={groups} selectedId={selected} onSelect={select} reducedMotion={reducedMotion} onVisitResource={onVisitResource} language={language}/>}
      <div className="map-event-list" role="region" id="map-event-list" tabIndex={-1} aria-labelledby="event-results-title">
        <div className="map-list-heading"><h3 id="event-results-title">{l('Upcoming events', 'Próximos eventos')}</h3><span role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? l('event', 'evento') : l('events', 'eventos')}</span></div>
        <div className="map-event-rows">{filtered.map(event => {
          const open = selected === event.id
          const place = eventPlace(event)
          const date = new Date(`${event.date}T12:00:00Z`)
          return <article id={`map-event-${event.id}`} key={event.id} ref={node => { if (node) rows.current.set(event.id, node); else rows.current.delete(event.id) }} className={`map-event-row ${open ? 'is-selected' : ''}`} style={{ '--category-color': categoryStyle(event.category).color, '--category-tint': categoryStyle(event.category).tint }}>
            <button className="map-event-select" aria-label={`${event.category}: ${event.title}. ${formatEventDate(event)}, ${event.time}. ${event.location}`} aria-expanded={open} aria-controls={`event-detail-${event.id}`} onClick={() => select(open ? null : event.id)}>
              <span className="map-event-date" aria-hidden="true"><span>{date.toLocaleDateString(language, { month: 'short', timeZone: 'UTC' })}</span><strong>{date.getUTCDate()}</strong>{showMap && <EventBuilding event={event} index={buildings.get(event.id)}/>}</span>
              <span className="map-event-summary"><span className="map-event-category"><i aria-hidden="true"/>{categoryLabels[event.category] || event.category}{open && <Check size={13} aria-label="Selected"/>}</span><strong>{event.title}</strong><span><span className="sr-only">{formatEventDate(event)}, </span>{event.time}</span><span className="event-venue"><MapPin size={12} aria-hidden="true"/>{event.location}</span></span><ChevronDown className="event-row-chevron" size={16} aria-hidden="true"/>
            </button>
            {renderEventMeta?.(event)}
            {open && <div className="map-event-detail" id={`event-detail-${event.id}`}><p>{language === 'es' && event.descriptionEs ? event.descriptionEs : event.description}</p>{event.address && !event.confidentialLocation && <p><strong>Where:</strong> {event.address}</p>}{!place ? <p className="map-location-note">Location not mapped. Check the organizer’s details for the venue.</p> : place.area && <p className="map-location-note">Light marks the downtown area. Check the organizer’s route and meeting point.</p>}{event.accessibility && <p>{language === 'es' && event.accessibilityEs ? event.accessibilityEs : event.accessibility}</p>}<div className="map-event-actions">{event.sourceUrl && <a href={event.sourceUrl} target="_blank" rel="noreferrer">{language === 'es' ? 'Detalles del evento' : 'Event details'} <ArrowUpRight size={15}/></a>}<button onClick={() => onDownload(event)}><CalendarPlus size={15}/> {l('Calendar', 'Calendario')}</button>{onToggleSave && <button aria-pressed={savedEvents.some(item => item.id === event.id)} onClick={() => onToggleSave(event)}><Bookmark size={15}/>{savedEvents.some(item => item.id === event.id) ? l('Saved to plan', 'Guardado en su plan') : l('Save to plan', 'Guardar en su plan')}</button>}{renderEventActions?.(event)}</div></div>}
          </article>
        })}</div>
        {!filtered.length && <div className="map-empty"><span aria-hidden="true">✳</span><h4>{l('No events match just yet.', 'No hay eventos que coincidan.')}</h4><p>{l('Try another date range, category, or search.', 'Pruebe otra fecha, categoría o búsqueda.')}</p><button onClick={reset}>{l('Show all upcoming events', 'Mostrar todos los próximos eventos')}</button></div>}
        {showMap && unlocated.length > 0 && <p className="map-unlocated">{unlocated.length} {unlocated.length === 1 ? 'event is' : 'events are'} listed without a map light because the venue is outside this view or isn’t confirmed.</p>}
      </div>
    </div>
    {showMap && onVisitResource && <div className="town-stops"><div><span className="eyebrow">ANOTHER STOP IN TOWN</span><p>Places to know, even when there isn’t an event.</p></div><button onClick={() => onVisitResource('southwest-library')}><span aria-hidden="true">01</span><span><strong>Southwest Library</strong><small>Books, study spaces & programs</small></span><ArrowUpRight size={18}/></button><button onClick={() => onVisitResource('waxhaw-parks')}><span aria-hidden="true">02</span><span><strong>Parks & greenways</strong><small>Outdoor spaces & recreation</small></span><ArrowUpRight size={18}/></button></div>}
    <details className="map-sources"><summary>About this map & our sources</summary><p>A hand-built, isometric view of Waxhaw. North is upper right; distances are compressed to show downtown and the northern landmarks together. Event lights use known venues; a downtown event marks an area, not an exact meeting point. Dates follow Eastern Time. “This week” ends Sunday; “This month” ends on the last day of the current month.</p><p>Landmark coordinates: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors (ODbL)</a> and the US Census geocoder. Addresses checked against town and library sources on November 26, 2026. Event sources are linked in each event.</p><ul>{MAP_LANDMARKS.map(place => <li key={place.id}><a href={place.source} target="_blank" rel="noreferrer">{place.name}</a>{place.coordinateSource && <> · <a href={place.coordinateSource} target="_blank" rel="noreferrer">Map location</a></>}</li>)}</ul></details>
  </section>
}
