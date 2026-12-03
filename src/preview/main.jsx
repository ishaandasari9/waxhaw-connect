import { registerServiceWorker } from '../registerServiceWorker.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource-variable/newsreader'
import Preview from './Preview.jsx'
import './preview.css'
import '../preview/neighborhood.css'
import '../preview/experience.css'

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><Preview /></React.StrictMode>)

registerServiceWorker()
