import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Search, HandHeart, CalendarDays, Bookmark, MapPin, Phone, Check, X, Menu, ChevronDown, ShieldCheck, Accessibility, Plus, ExternalLink, Compass, List, Printer } from 'lucide-react'
import { categories, resources, events } from '../data.js'
import { expandEvents, buildIcs } from '../eventUtils.js'
import EventExplorer, { useTownToday } from '../event-map/EventExplorer.jsx'
import { categoryStyle, filterMapEvents } from '../eventMapData.js'
import { CategoryMark, LittleScene, TrailLine, TownSkyline } from './NeighborhoodArt.jsx'
import { MODE_KEY, matchesResource, usePreviewRoute, useSavedPlan } from './experienceState.js'
import { GuideHome, GuidedFinder, UrgentSupport, SourcesPage } from './GuidePages.jsx'

const featuredCategories = ['basic-needs', 'families', 'health', 'education', 'community']
const categoryNames = { 'basic-needs': 'Food & essentials', families: 'Family support', health: 'Health & wellbeing', education: 'Learning & discovery', community: 'Parks & community' }
const resourceTints = { 'basic-needs': '#f4dfb8', families: '#e8d7c4', health: '#eadbd3', education: '#dbe5ce', community: '#dce6ce', children: '#f1e0bf', housing: '#e9dbca', transportation: '#d5e5de', jobs: '#e9dfc6', 'older-adults': '#e7ded1' }
const localDate = value => new Date(`${value}T12:00:00`)
function Flower({ className = '' }) {
  return <svg className={`flower ${className}`} viewBox="0 0 48 48" fill="none" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="24" cy="11.8" rx="3.5" ry="9.5" fill="currentColor" transform={`rotate(${i * 45} 24 24)`}/>)}<circle cx="24" cy="24" r="3" fill="currentColor"/></svg>
}
function useReducedMotion() {
  const [system, setSystem] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [manual, setManual] = useState(() => { try { return localStorage.getItem('waxhaw-preview-motion') === 'reduced' } catch { return false } })
  useEffect(() => { const media = window.matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setSystem(media.matches); media.addEventListener('change', update); return () => media.removeEventListener('change', update) }, [])
  useEffect(() => { try { localStorage.setItem('waxhaw-preview-motion', manual ? 'reduced' : 'full') } catch { /* The setting still works for this session. */ } }, [manual])
  return [system || manual, manual, setManual]
}
export default function Preview() {
  const [route, updateRoute] = usePreviewRoute()
  const { view, mode, query, category } = route
  const [menu, setMenu] = useState(false)
  const [toast, setToast] = useState('')
  const { saved, savedEvents, toggleSave, toggleEvent } = useSavedPlan(setToast)
  const [reducedMotion, manualMotion, setManualMotion] = useReducedMotion()
  const content = useRef(null)
  const menuButton = useRef(null)
  const mounted = useRef(false)
  const today = useTownToday()
  const upcoming = useMemo(() => filterMapEvents(expandEvents(events, { today }), { today }), [today])
  const eventState = { query: route.eventQuery, category: route.eventCategory, range: route.range, selectedId: route.selectedId, placeId: route.placeId }
  const setQuery = query => updateRoute({ query })
  const setCategory = category => updateRoute({ category, resourceId: '' })
  useEffect(() => { document.documentElement.dataset.previewMotion = reducedMotion ? 'reduced' : 'full' }, [reducedMotion])
  useEffect(() => {
    const titles = { home: 'Your local guide', resources: 'Community resources', events: 'Community calendar', saved: 'Your saved plan', search: 'Search results', finder: 'Guided finder', urgent: 'Urgent support', about: 'Sources and approach' }
    document.title = `${titles[view]} · Waxhaw Connect`
    if (mounted.current) { window.scrollTo({ top: 0, behavior: 'instant' }); content.current?.focus({ preventScroll: true }) }
    mounted.current = true
  }, [view])
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 3500); return () => clearTimeout(timer) } }, [toast])
  const navigate = (next, options = {}) => {
    setMenu(false)
    updateRoute({ view: next, ...options }, true)
    if (next === view) { window.scrollTo({ top: 0, behavior: 'instant' }); content.current?.focus({ preventScroll: true }) }
  }
  const browse = category => navigate('resources', { category, query: '', resourceId: '' })
  const visitResource = resourceId => navigate('resources', { resourceId, query: resources.find(item => item.id === resourceId)?.name || '', category: 'all' })
  function changeMode(mode) {
    updateRoute({ mode })
    try { localStorage.setItem(MODE_KEY, mode) } catch { setToast('View changed for this visit. Your browser could not remember it.') }
  }
  function changeEvents(patch) {
    const keys = { category: 'eventCategory', query: 'eventQuery' }
    updateRoute(Object.fromEntries(Object.entries(patch).map(([key, value]) => [keys[key] || key, value || ''])))
  }
  function downloadEvent(event) {
    const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = `${event.id}.ics`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    setToast('Calendar file downloaded.')
  }
  const directoryProps = { saved, toggleSave, query, setQuery, category, setCategory, openId: route.resourceId, setOpenId: resourceId => updateRoute({ resourceId }), onBrowse: () => navigate('resources', { query: '', category: 'all', resourceId: '' }) }
  const explorer = <EventExplorer events={upcoming} today={today} onDownload={downloadEvent} reducedMotion={reducedMotion} mode={mode} state={eventState} onStateChange={changeEvents} savedEvents={savedEvents} onToggleSave={toggleEvent} onVisitResource={visitResource}/>
  const search = <div className="map-home-search"><label className="search-invitation" htmlFor="hero-search">Search resources and events</label><form className="search-form" role="search" onSubmit={e => { e.preventDefault(); navigate('search', { category: 'all', resourceId: '' }) }}><Search size={21} aria-hidden="true"/><input id="hero-search" placeholder="Try food, library, or a town meeting" value={query} onChange={e => setQuery(e.target.value)}/><button aria-label="Search Waxhaw"><ArrowRight size={23}/></button></form><div className="quick-links"><span>Try a shortcut:</span><button onClick={() => browse('basic-needs')}>Food & essentials</button><button onClick={() => browse('families')}>Family support</button><button onClick={() => navigate('events')}>Find an event</button></div></div>
  return <div className={`neighborhood-theme mode-${mode}`}>
    <a className="skip" href="#preview-main">Skip to content</a>
    <div className="urgent-first"><div className="wrap"><strong>Need urgent help?</strong><a href="tel:911">Emergency <b>911</b></a><a href="tel:988">Crisis support <b>988</b></a><a href="tel:7042837233">Turning Point · Domestic violence <b>704-283-7233</b></a></div></div>
    <header className="header"><div className="wrap header-inner">
      <button className="brand" aria-label="Waxhaw Connect home" onClick={() => navigate('home')}><img className="flower" src="/icon.svg?v=community1" width="42" height="42" alt=""/><span>waxhaw<span className="brand-light"> connect</span><small>YOUR NEIGHBORHOOD, CONNECTED.</small></span></button>
      <nav aria-label="Main navigation" className={menu ? 'nav is-open' : 'nav'} id="preview-navigation" onKeyDown={e => { if (e.key === 'Escape') { setMenu(false); menuButton.current?.focus() } }}>
        <button aria-current={view === 'resources' ? 'page' : undefined} className={view === 'resources' ? 'active' : ''} onClick={() => navigate('resources')}>Resources</button>
        <button aria-current={view === 'events' ? 'page' : undefined} className={view === 'events' ? 'active' : ''} onClick={() => navigate('events')}>What’s on</button>
        <button aria-current={view === 'about' ? 'page' : undefined} onClick={() => navigate('about')}>Our community</button>
      </nav>
      <div className="header-actions"><button className="save-nav" aria-label={`Saved plan, ${saved.length + savedEvents.length} saved`} onClick={() => navigate('saved')}><Bookmark size={18}/><span>{saved.length + savedEvents.length || 'Saved'}</span></button><button className="pill pill--dark support-nav" onClick={() => navigate('finder')}>Find support <ArrowUpRight size={15}/></button><button ref={menuButton} className="menu-toggle icon-button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="preview-navigation" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></div>
    </div><div className="experience-bar"><div className="wrap"><span className="experience-context">{mode === 'guide' ? 'The local directory, at your pace.' : 'A little town. A lot to discover.'}</span><div className="mode-switch" role="group" aria-label="Website view"><button aria-pressed={mode === 'guide'} onClick={() => changeMode('guide')}><List size={16}/><span>Local Guide</span></button><button aria-pressed={mode === 'explore'} onClick={() => changeMode('explore')}><Compass size={16}/><span>Explore</span></button></div></div></div></header>
    <main id="preview-main" ref={content} tabIndex={-1}>
      {view === 'home' ? mode === 'guide' ? <GuideHome search={search} browse={browse} navigate={navigate}>{explorer}</GuideHome> : <>
        <section className="map-home-intro wrap" aria-labelledby="home-title">
          <div className="welcome-copy"><span className="welcome-kicker"><span aria-hidden="true">✳</span> A LITTLE LOCAL KNOW-HOW</span><h1 id="home-title">Your town. <span>A little <em>closer.</em></span></h1><p>Good company. Everyday support. And a few plans worth stepping out for.</p></div>
          {search}
        </section>
        {explorer}
        <section className="neighborhood-paths" aria-labelledby="path-title"><div className="wrap"><div className="path-heading"><span className="eyebrow">PICK YOUR NEXT TURN</span><h2 id="path-title">There’s more around the corner.</h2></div><div className="path-options"><TrailLine/>
          <button onClick={() => browse('community')}><span className="path-picture"><CategoryMark kind="community"/></span><span className="path-copy"><strong>Find your people</strong><small>Parks, programs, and places to gather.</small><span>Explore the community <ArrowUpRight size={16}/></span></span></button>
          <button onClick={() => navigate('resources')}><span className="path-picture"><CategoryMark kind="basic-needs"/></span><span className="path-copy"><strong>A hand with the everyday</strong><small>Food, family care, and practical support.</small><span>Find local resources <ArrowUpRight size={16}/></span></span></button>
          <button onClick={() => navigate('events')}><span className="path-picture"><CategoryMark kind="families"/></span><span className="path-copy"><strong>Make a day of it</strong><small>Meetings, gatherings, and good company.</small><span>See what’s on <ArrowUpRight size={16}/></span></span></button>
        </div></div></section>
        <section className="neighborhood-resources wrap" aria-labelledby="start-title"><div className="resource-introduction"><span className="eyebrow">THE LOCAL DIRECTORY</span><h2 id="start-title">Useful things.<br/><em>Close to home.</em></h2><p>Start with what you need. We’ll point you toward people and places that can help.</p><button className="text-link" onClick={() => navigate('resources')}>Browse all {resources.length} resources <ArrowUpRight size={18}/></button><LittleScene/><span className="illustration-caption">A little local knowledge goes a long way.</span></div>
          <div className="resource-menu">{featuredCategories.map(id => { const cat = categories.find(c => c.id === id); const count = resources.filter(r => r.category === id).length; return <button key={id} onClick={() => browse(id)} style={{ '--resource-tint': resourceTints[id] }}><span className="resource-menu-art"><CategoryMark kind={id}/></span><span className="resource-menu-copy"><strong>{categoryNames[id]}</strong><small>{cat.blurb}</small></span><span className="resource-menu-count">{count} {count === 1 ? 'place' : 'places'}</span><ArrowUpRight className="resource-menu-arrow" size={21}/></button> })}<div className="directory-note"><ShieldCheck size={19}/><p>Every resource links to its original source.<br/><strong>Check with the provider before you go.</strong></p></div></div>
        </section>
        <section className="neighborhood-guide wrap" aria-labelledby="guide-title"><div className="guide-illustration"><LittleScene kind="guide"/><span className="guide-stamp">A GOOD<br/>FIRST STEP <ArrowUpRight size={17}/></span></div><div className="guide-copy"><span className="eyebrow">LET’S FIND A STARTING POINT</span><h2 id="guide-title">You don’t need<br/>the perfect <em>search.</em></h2><p>A few quick questions can help you find the right support for you or someone you care about.</p><button className="pill pill--dark" onClick={() => navigate('finder')}>Help me find my way <ArrowUpRight size={18}/></button><span className="guide-reassurance"><ShieldCheck size={14}/> No account. Your answers stay in your browser.</span></div></section>
      </> : view === 'events' ? <><section className="listing-page wrap"><ListingHeader view="events"/></section>{explorer}</> : view === 'finder' ? <GuidedFinder renderResources={items => <Directory {...directoryProps} items={items} hideFilters query="" category="all"/>}/> : view === 'urgent' ? <UrgentSupport/> : view === 'about' ? <SourcesPage upcomingCount={upcoming.length}/> : view === 'search' ? <section className="listing-page wrap"><div className="search-results-title"><span className="eyebrow">SEARCH WAXHAW</span><h1>Find your next step.</h1>{search}</div><SearchResults query={query} upcoming={upcoming} directoryProps={directoryProps} onDownload={downloadEvent} savedEvents={savedEvents} toggleEvent={toggleEvent}/></section> : view === 'saved' ? <section className="listing-page wrap"><ListingHeader view="saved"/><div className="plan-heading"><p>Kept on this device. Events are grouped by date; this isn’t a travel route.</p><button className="text-link" onClick={() => window.print()}><Printer size={17}/> Print plan</button></div><h2 className="saved-section-title">Events you’ve kept <span>{savedEvents.length}</span></h2><SavedEvents items={savedEvents} today={today} onDownload={downloadEvent} toggleEvent={toggleEvent} navigate={navigate}/><h2 className="saved-section-title">Useful resources <span>{saved.length}</span></h2><Directory {...directoryProps} savedOnly/></section> : <section className="listing-page wrap"><ListingHeader view={view}/><Directory {...directoryProps}/></section>}

    </main>
    <section className="urgent-note"><div className="wrap"><HandHeart size={22}/><span><strong>Some things can’t wait.</strong> Immediate support is always within reach.</span><button onClick={() => navigate('urgent')}>Find urgent help <ArrowUpRight size={16}/></button></div></section>
    <footer id="our-community">{mode === 'explore' && <TownSkyline/>}<div className="wrap footer-top"><div><button className="brand" onClick={() => navigate('home')}><img className="flower" src="/icon.svg?v=community1" width="42" height="42" alt=""/><span>waxhaw connect</span></button><p>Made for our neighbors.<br/>And anyone finding their feet here.</p><span className="footer-location"><MapPin size={14}/> Waxhaw, North Carolina & neighboring communities</span></div><div className="footer-links"><button onClick={() => navigate('resources')}>Find resources</button><button onClick={() => navigate('events')}>Explore events</button><button onClick={() => navigate('about')}>Our sources & story</button><button onClick={() => navigate('urgent')}>Urgent support</button></div></div><div className="wrap footer-bottom"><span>An independent student community project.</span><button className="motion-control" aria-pressed={manualMotion} onClick={() => setManualMotion(!manualMotion)}><Accessibility size={15}/>{manualMotion ? 'Motion reduced' : 'Reduce motion'}</button><span>MADE FOR THE PLACE WE CALL HOME <Flower/></span></div></footer>
    <div className={`toast ${toast ? 'toast-visible' : ''}`} role="status" aria-live="polite"><Check size={17}/>{toast}</div>
  </div>
}

function ListingHeader({ view }) {
  const saved = view === 'saved'
  const calendar = view === 'events'
  return <div className="listing-title neighborhood-listing-title"><div><span className="welcome-kicker">{calendar ? 'THE COMMUNITY CALENDAR' : saved ? 'YOUR OWN LITTLE LOCAL LIST' : 'THE LOCAL DIRECTORY'}</span><h1>{calendar ? <>Good plans.<br/><em>Better company.</em></> : saved ? <>Keep a good<br/>thing <em>close.</em></> : <>A little help.<br/><em>Right around here.</em></>}</h1><p>{calendar ? 'Make room for something local. Find a date, bring a neighbor, and check the details before you go.' : saved ? 'Keep useful resources and upcoming events together. Your plan travels with you between both views.' : 'Useful places, helpful people, and support for everyday life. Start with a name or a need.'}</p></div><LittleScene kind={calendar ? 'calendar' : saved ? 'guide' : 'street'}/></div>
}

function Directory({ saved, toggleSave, query, setQuery, category, setCategory, savedOnly, onBrowse, openId, setOpenId, items = resources, hideFilters = false }) {
  const filtered = items.filter(resource => {
    if (savedOnly) return saved.includes(resource.id)
    return (category === 'all' || resource.category === category) && matchesResource(resource, query)
  })
  return <>{!savedOnly && !hideFilters && <div className="directory-toolbar"><div className="directory-search"><Search size={19}/><label htmlFor="directory-search" className="sr-only">Search resources</label><input id="directory-search" placeholder="Search by need, name, or keyword" value={query} onChange={e => setQuery(e.target.value)}/>{query && <button className="icon-button" aria-label="Clear search" onClick={() => setQuery('')}><X size={17}/></button>}</div><div className="category-select"><label className="sr-only" htmlFor="category">Resource category</label><select id="category" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(cat => <option key={cat.id} value={cat.id}>{categoryNames[cat.id] || cat.label}</option>)}</select><ChevronDown size={16}/></div></div>}
    <div className="results-caption" role="status"><span>{filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}{category !== 'all' && !savedOnly ? ` · ${categoryNames[category] || categories.find(c => c.id === category)?.label}` : ''}</span><span><ShieldCheck size={14}/> Original sources linked</span></div>
    <div className="directory-list">{filtered.map(resource => { const open = openId === resource.id; return <article className={`resource-row ${open ? 'is-expanded' : ''}`} key={resource.id} style={{ '--resource-tint': resourceTints[resource.category] || '#e1e5cf' }}>
      <span className="resource-symbol"><CategoryMark kind={resource.category}/></span><div className="resource-main"><span className="resource-kicker">{categoryNames[resource.category] || categories.find(c => c.id === resource.category)?.label}<span>·</span>{resource.cost}</span><h2><button aria-expanded={open} aria-controls={`details-${resource.id}`} onClick={() => setOpenId(open ? '' : resource.id)}>{resource.name}</button></h2><p>{resource.description}</p><span className="resource-location"><MapPin size={14}/>{resource.location}</span><p className="print-resource-contact">{resource.phone} · {resource.hours}<br/>{resource.sourceUrl}</p>
      {open && <div className="resource-details" id={`details-${resource.id}`}><p>{resource.details}</p><dl><div><dt>Hours</dt><dd>{resource.hours}</dd></div><div><dt>Languages</dt><dd>{resource.languages.join(' · ')}</dd></div><div><dt>Who it serves</dt><dd>{resource.audiences.join(' · ')}</dd></div><div><dt>Accessibility</dt><dd>{resource.accessibility.join(' · ')}</dd></div></dl><div className="resource-contact"><a className="pill pill--dark" href={`tel:${resource.phone.replace(/[^\d]/g, '')}`}><Phone size={15}/>{resource.phone}</a><a className="text-link" href={resource.sourceUrl} target="_blank" rel="noreferrer">Visit official source <ArrowUpRight size={17}/></a></div><small className="verified-note"><ShieldCheck size={14}/> Information checked {resource.verified}. Confirm current hours and eligibility with the provider.</small></div>}
      </div><div className="resource-actions"><button className={saved.includes(resource.id) ? 'icon-button is-saved' : 'icon-button'} aria-label={`${saved.includes(resource.id) ? 'Unsave' : 'Save'} ${resource.name}`} aria-pressed={saved.includes(resource.id)} onClick={() => toggleSave(resource.id)}><Bookmark size={20} fill={saved.includes(resource.id) ? 'currentColor' : 'none'}/></button><button className="row-expand icon-button" aria-label={`${open ? 'Hide' : 'Show'} details for ${resource.name}`} aria-expanded={open} aria-controls={`details-${resource.id}`} onClick={() => setOpenId(open ? '' : resource.id)}>{open ? <X size={20}/> : <ArrowUpRight size={21}/>}</button></div>
    </article> })}</div>
    {!filtered.length && <div className="empty-state"><Flower/><h2>{savedOnly ? 'Keep a good thing close.' : 'Let’s try another way.'}</h2><p>{savedOnly ? 'Tap the bookmark on a resource to save it here.' : 'Try a broader word, such as food, housing, or family, or explore all resources.'}</p><button className="pill pill--dark" onClick={() => { setQuery(''); setCategory('all'); onBrowse() }}>{savedOnly ? 'Explore resources' : 'Show all resources'}<ArrowRight size={16}/></button></div>}
  </>
}
function EventCard({ event, onDownload, saved = false, onToggleSave, past = false }) {
  const [expanded, setExpanded] = useState(false)
  const date = localDate(event.date)
  const color = categoryStyle(event.category)
  return <article className={`calendar-entry ${expanded ? 'is-expanded' : ''}`} style={{ '--event-color': color.color, '--event-tint': color.tint }}>
    <div className="calendar-date"><span>{date.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>{date.getDate()}</strong><span>{date.toLocaleDateString('en-US', { month: 'short' })}</span></div>
    <div className="calendar-entry-copy"><span className="calendar-category"><i aria-hidden="true"/>{event.category}{past && <strong className="past-event">Past event</strong>}</span><h3><button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`calendar-detail-${event.id}`}>{event.title}</button></h3><p>{event.time}</p><span className="event-place"><MapPin size={14}/>{event.location}</span>
      {expanded && <div className="event-more" id={`calendar-detail-${event.id}`}><p>{event.description}</p><p className="event-accessibility">{event.accessibility}</p><a className="text-link" href={event.sourceUrl} target="_blank" rel="noreferrer">Official event details <ExternalLink size={14}/></a></div>}
      <div className="calendar-entry-actions"><button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`calendar-detail-${event.id}`}>{expanded ? 'Close details' : 'Event details'}<ChevronDown size={16}/></button><button aria-label={`Add ${event.title} to calendar`} onClick={() => onDownload(event)}><Plus size={16}/> Calendar</button>{onToggleSave && <button aria-pressed={saved} onClick={() => onToggleSave(event)}><Bookmark size={16}/>{saved ? 'Remove from plan' : 'Save to plan'}</button>}</div>
    </div>
  </article>
}
function SearchResults({ query, upcoming, directoryProps, onDownload, savedEvents, toggleEvent }) {
  const matching = filterMapEvents(upcoming, { query })
  return <><div className="result-group-heading"><h2>Resources</h2><span>Organizations, programs & services</span></div><Directory {...directoryProps} category="all" hideFilters/><div className="result-group-heading"><h2>Events</h2><span>{matching.length} upcoming {matching.length === 1 ? 'match' : 'matches'}</span></div>{matching.length ? <div className="search-event-results">{matching.map(event => <EventCard key={event.id} event={event} onDownload={onDownload} saved={savedEvents.some(item => item.id === event.id)} onToggleSave={toggleEvent}/>)}</div> : <p className="quiet-empty">No upcoming events match this search. Try a place name or a broader word.</p>}</>
}
function SavedEvents({ items, today, onDownload, toggleEvent, navigate }) {
  const months = [...items].sort((a,b) => a.date.localeCompare(b.date)).reduce((groups, event) => { (groups[event.date] ||= []).push(event); return groups }, {})
  return items.length ? <div className="saved-agenda">{Object.entries(months).map(([date, rows]) => <section className="calendar-month" key={date}><div className="calendar-month-heading"><span>{localDate(date).toLocaleDateString('en-US', { year: 'numeric' })}</span><h3>{localDate(date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</h3></div><div>{rows.map(event => <EventCard key={event.id} event={event} saved past={event.date < today} onDownload={onDownload} onToggleSave={toggleEvent}/>)}</div></section>)}</div> : <div className="plan-empty"><CalendarDays size={26}/><p>A date worth keeping? Save an event from its details.</p><button className="text-link" onClick={() => navigate('events')}>Find an event <ArrowRight size={17}/></button></div>
}
