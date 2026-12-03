import { registerServiceWorker } from '../registerServiceWorker.js'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUpRight, Bookmark, Check, Compass, Languages, MapPin, Menu, Moon, Plus, Search, Sun, X } from 'lucide-react'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource-variable/newsreader'
import NeighborhoodBoard, { neighborhoodCopy } from './NeighborhoodBoard'
import { categories, events, resources } from '../data'
import { expandEvents } from '../eventUtils'
import './preview.css'

const eventCategoriesEs = { Music: 'Música', Family: 'Familia', Festival: 'Festival', Civic: 'Cívico', Learning: 'Aprendizaje', Wellness: 'Bienestar', Volunteering: 'Voluntariado', Sports: 'Deportes', 'Arts & Culture': 'Arte y cultura' }

function Brand() {
  return <a className="brand" href="/neighborhood-preview.html" aria-label="Waxhaw Connect home">
    <span className="brand-mark" aria-hidden="true">w<span>c</span></span>
    <span>Waxhaw <strong>Connect</strong><small>GOOD TO BE HERE.</small></span>
  </a>
}

function Preview() {
  const [language, setLanguage] = useState('en')
  const [dark, setDark] = useState(false)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const es = language === 'es'
  const text = neighborhoodCopy[language]
  const listings = expandEvents(events)
  const featured = resources.find((resource) => resource.id === 'common-heart')
  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [language, dark])

  return <>
    <a className="skip-link" href="#main">{es ? 'Saltar al contenido' : 'Skip to content'}</a>
    <div className="preview-banner"><span><i aria-hidden="true" />{es ? 'Vista previa del diseño' : 'Design preview'} <span className="preview-banner__direction">/ {es ? 'El tablón del vecindario' : 'The neighborhood board'}</span></span><a href="/">{es ? 'Ver sitio actual' : 'View current site'} <ArrowUpRight size={14} /></a></div>
    <div className="utility-bar wrap">
      <span><MapPin size={13} aria-hidden="true" /> Waxhaw, North Carolina <span className="utility-nearby">{es ? 'y sus alrededores' : '& the folks nearby'}</span></span>
      <div>
        <button onClick={() => setLanguage(es ? 'en' : 'es')}><Languages size={15} aria-hidden="true" />{es ? 'English' : 'Español'}</button>
        <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
        <a href="/login">{es ? 'Iniciar sesión' : 'Sign in'}<ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>
    </div>
    <header className="site-header wrap">
      <Brand />
      <button className="menu-toggle" aria-label={es ? 'Abrir navegación' : 'Toggle navigation'} aria-expanded={menu} aria-controls="preview-nav" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      <nav id="preview-nav" className={menu ? 'navigation is-open' : 'navigation'} aria-label={es ? 'Navegación principal' : 'Main navigation'}>
        <a href="/resources">{es ? 'Recursos' : 'Find resources'}</a>
        <a href="/events">{es ? 'Eventos' : 'What’s on'}</a>
        <a href="/about">{es ? 'Acerca de' : 'About us'}</a>
        <a className="saved-link" href="/saved"><Bookmark size={17} aria-hidden="true" />{es ? 'Guardados' : 'Saved'}</a>
        <a className="button button--dark" href="/events/new"><Plus size={17} aria-hidden="true" />{es ? 'Publicar un evento' : 'Post an event'}</a>
      </nav>
    </header>
    <main id="main">
      <section className="hero wrap" aria-labelledby="home-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="little-sun" aria-hidden="true">✳</span>{text.eyebrow}</span>
          <h1 id="home-title">{text.hello}<br /><em>{text.town}</em><span className="hello-spark" aria-hidden="true">✳</span></h1>
          <p>{text.intro}</p>
          <form className="hero-search" action="/resources" method="get" role="search">
            <label htmlFor="preview-search">{es ? '¿Qué está buscando?' : 'What are you looking for?'}</label>
            <div><Search size={21} aria-hidden="true" /><input id="preview-search" name="q" placeholder={es ? 'Comida, actividades, transporte…' : 'Food support, kids’ activities, a ride…'} value={query} onChange={(event) => setQuery(event.target.value)} /><button aria-label={es ? 'Buscar recursos' : 'Search resources'} type="submit"><ArrowRight size={23} /></button></div>
          </form>
          <div className="popular-searches"><span>{text.popular}</span>{(es ? [['Alimentos', 'food'], ['Familias', 'family'], ['Parques', 'park']] : [['Food & essentials', 'food'], ['For families', 'family'], ['Parks & outdoors', 'park']]).map(([label, term]) => <a key={term} href={`/resources?q=${term}`}>{label}</a>)}</div>
          <div className="hero-footer"><span className="neighbor-dots" aria-hidden="true"><i /><i /><i /></span><span>{es ? 'Un proyecto local. Para todos.' : 'Locally rooted. Open to everyone.'}</span></div>
        </div>
        <NeighborhoodBoard events={listings} language={language} categories={es ? eventCategoriesEs : {}} />
      </section>
      <div className="quick-strip"><div className="wrap quick-strip__inner"><span><span className="help-dot" aria-hidden="true" /> <strong>{es ? '¿Necesita ayuda ahora?' : 'Need a hand right now?'}</strong> <span>{es ? 'Hay apoyo disponible.' : 'You don’t have to figure it out alone.'}</span></span><a href="/urgent">{es ? 'Buscar ayuda urgente' : 'Find urgent support'}<ArrowRight size={17} aria-hidden="true" /></a></div></div>
      <section className="topics wrap" aria-labelledby="topics-title">
        <div className="topics-intro"><span className="eyebrow">{text.topicsEyebrow}</span><h2 id="topics-title">{text.topics}</h2><p>{text.topicsIntro}</p><a className="text-link" href="/resources">{es ? 'Ver todos los recursos' : 'All local resources'}<ArrowRight size={18} aria-hidden="true" /></a></div>
        <div className="topic-list">{categories.map((category, index) => <a key={category.id} href={`/resources?category=${category.id}`}><span className="topic-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span><strong>{es ? category.labelEs : category.label}</strong><small>{es ? category.blurbEs : category.blurb}</small></span><ArrowUpRight size={19} aria-hidden="true" /></a>)}</div>
      </section>
      <section className="community-notes wrap" aria-label={es ? 'Apoyo local' : 'Local support'}>
        <article className="guide-note"><div className="note-heading"><span className="eyebrow">{text.guideEyebrow}</span><Compass size={30} strokeWidth={1.5} aria-hidden="true" /></div><h2>{text.guide}</h2><p>{text.guideIntro}</p><a className="button button--dark" href="/finder">{text.guideLink}<ArrowRight size={18} aria-hidden="true" /></a><div className="note-bottom">{es ? 'Sin cuenta. A su ritmo.' : 'No account needed. Go at your own pace.'}</div></article>
        <article className="resource-note"><div className="note-heading"><span className="eyebrow">{text.resource}</span><span className="source-label"><Check size={14} aria-hidden="true" />{es ? 'Fuente verificada' : 'Verified source'}</span></div><h2>{featured.name}</h2><p>{es ? featured.descriptionEs : featured.description}</p><a className="text-link" href={`/resources/${featured.id}`}>{es ? 'Cómo obtener ayuda' : 'How to get help'}<ArrowRight size={18} aria-hidden="true" /></a><div className="note-bottom"><MapPin size={14} aria-hidden="true" />{featured.location}</div></article>
      </section>
      <div className="trust-note wrap"><Check size={17} aria-hidden="true" /><p>{es ? 'Información local con fuentes y fechas de revisión. Confirme los detalles con cada organización.' : 'Real local information, with sources and review dates. Check with each organization before you go.'}</p><a href="/about#sources">{es ? 'Nuestras fuentes' : 'Our sources'}<ArrowUpRight size={14} aria-hidden="true" /></a></div>
    </main>
    <footer><div className="wrap footer-inner"><Brand /><p>{es ? 'Un proyecto comunitario independiente creado por estudiantes.' : 'An independent, student-built community project.'}</p><a href="/about">{es ? 'Conozca el proyecto' : 'Meet the project'}<ArrowUpRight size={16} aria-hidden="true" /></a></div></footer>
  </>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Preview /></React.StrictMode>)

registerServiceWorker()
