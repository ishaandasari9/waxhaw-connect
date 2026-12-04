import { useCallback, useEffect, useRef, useState } from 'react'
import { categories, resources } from '../data.js'
import { DATE_RANGES } from '../eventMapData.js'

export const MODE_KEY = 'waxhaw-view-mode'
export const RESOURCE_KEY = 'waxhaw-saved'
export const EVENT_KEY = 'waxhaw-saved-events'
const views = ['home', 'resources', 'events', 'saved', 'search', 'finder', 'urgent', 'about']
export const routeDefaults = { view: 'home', mode: 'guide', query: '', category: 'all', eventQuery: '', eventCategory: 'All', range: 'All', selectedId: '', placeId: '', resourceId: '' }
const params = { query: 'q', eventQuery: 'eq', eventCategory: 'ec', selectedId: 'event', placeId: 'place', resourceId: 'resource' }
export function readRoute(url = new URL(window.location.href), storage) {
  let preference = 'guide'
  try { preference = (storage || window.localStorage).getItem(MODE_KEY) || preference } catch { /* Private browsing still works. */ }
  const next = { ...routeDefaults, mode: preference === 'explore' ? 'explore' : 'guide' }
  for (const key of Object.keys(next)) if (url.searchParams.has(params[key] || key)) next[key] = url.searchParams.get(params[key] || key)
  if (!views.includes(next.view)) next.view = 'home'
  if (!['guide', 'explore'].includes(next.mode)) next.mode = 'guide'
  if (!categories.some(c => c.id === next.category)) next.category = 'all'
  if (!DATE_RANGES.includes(next.range)) next.range = 'All'
  return next
}
export function routeUrl(route) {
  const url = new URL(window.location.href)
  url.hash = ''
  for (const [key, value] of Object.entries(route)) {
    const param = params[key] || key
    if (key === 'view' || key === 'mode' || value !== routeDefaults[key]) url.searchParams.set(param, value || '')
    else url.searchParams.delete(param)
  }
  return url
}
export function usePreviewRoute() {
  const [route, setRoute] = useState(() => readRoute())
  const current = useRef(route)
  useEffect(() => {
    history.replaceState(null, '', routeUrl(current.current))
    const pop = () => { current.current = readRoute(); setRoute(current.current) }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  const update = useCallback((patch, push = false) => {
    const next = { ...current.current, ...patch }
    const url = routeUrl(next)
    if (url.href !== window.location.href) history[push ? 'pushState' : 'replaceState'](null, '', url)
    current.current = next
    setRoute(next)
  }, [])
  return [route, update]
}
const readArray = key => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : [] } catch { return [] } }
export function readSavedResources() {
  return [...new Set([...readArray(RESOURCE_KEY), ...readArray('waxhaw-preview-saved')])].filter(id => resources.some(r => r.id === id))
}
export function validSavedEvent(event) {
  return event && typeof event.id === 'string' && typeof event.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(event.date) && Number.isFinite(Date.parse(`${event.date}T12:00:00Z`)) && typeof event.time === 'string' && typeof event.location === 'string' && (event.sourceUrl === '' || /^https?:\/\//.test(event.sourceUrl))
}
export function readSavedEvents() { return readArray(EVENT_KEY).filter(validSavedEvent) }
export function saveLocal(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false } }
export function useSavedPlan(notify) {
  const [saved, setSaved] = useState(readSavedResources)
  const [savedEvents, setSavedEvents] = useState(readSavedEvents)
  useEffect(() => {
    // Merge legacy preview saves once; never overwrite existing main-app saves.
    if (saveLocal(RESOURCE_KEY, readSavedResources())) { try { localStorage.removeItem('waxhaw-preview-saved') } catch { /* harmless */ } }
    const sync = e => { if (e.key === RESOURCE_KEY) setSaved(readSavedResources()); if (e.key === EVENT_KEY) setSavedEvents(readSavedEvents()) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function toggleSave(id) {
    const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id]
    setSaved(next)
    notify(saveLocal(RESOURCE_KEY, next) ? next.includes(id) ? 'Resource saved to your plan.' : 'Resource removed from your plan.' : 'Saved for this visit. This browser could not store your plan for later.')
  }
  function toggleEvent(event) {
    const has = savedEvents.some(item => item.id === event.id)
    const next = has ? savedEvents.filter(item => item.id !== event.id) : [...savedEvents, { ...event }]
    setSavedEvents(next)
    notify(saveLocal(EVENT_KEY, next) ? has ? 'Event removed from your plan.' : 'Event saved to your plan.' : 'Saved for this visit. This browser could not store your plan for later.')
  }
  return { saved, savedEvents, toggleSave, toggleEvent }
}
export function matchesResource(resource, query) {
  const text = [resource.name, resource.description, resource.details, resource.category, resource.location, ...resource.keywords, ...resource.audiences].join(' ').toLocaleLowerCase()
  return query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean).every(term => text.includes(term))
}
