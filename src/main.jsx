import { registerServiceWorker } from './registerServiceWorker.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
/* Fonts ship with the site instead of loading from Google: the offline demo
   keeps its typography, and no visitor's IP reaches a third party. */
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource-variable/newsreader'
import './styles.css'
import './preview/neighborhood.css'
import './preview/experience.css'
import './frontend/site.css'
import './family/family.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)

registerServiceWorker()

if (import.meta.env.DEV && new URLSearchParams(location.search).has('audit')) import('./preview/a11y-dev.js')
