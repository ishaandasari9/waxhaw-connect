import { registerServiceWorker } from '../registerServiceWorker.js'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Box } from 'lucide-react'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource-variable/newsreader'
// The isolated design preview shares the directory and event data.
import Preview from '../preview/Preview.jsx'
import '../preview/preview.css'
import './town-preview.css'
import '../preview/neighborhood.css'
import '../preview/experience.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div className="town-concept">
      <div className="concept-bar">
        <span><Box size={14} aria-hidden="true" /><strong>Design preview</strong><span className="concept-name"> / Explore + Local Guide</span></span>
        <nav aria-label="Compare design concepts"><a href="/neighborhood-preview.html">Neighborhood board <ArrowUpRight size={13} aria-hidden="true" /></a><a href="/">Current site <ArrowUpRight size={13} aria-hidden="true" /></a></nav>
      </div>
      <Preview />
    </div>
  </React.StrictMode>,
)

registerServiceWorker()

if (import.meta.env.DEV && new URLSearchParams(location.search).has('audit')) import('../preview/a11y-dev.js')
