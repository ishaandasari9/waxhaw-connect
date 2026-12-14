import { createContext, useContext, useEffect, useState } from 'react'
import { todayISO } from '../eventUtils.js'
import { cleanFamily, FAMILY_KEY, seasonalContext } from './familyData.js'

const FamilyContext = createContext(null)
function readFamily() { try { return cleanFamily(JSON.parse(localStorage.getItem(FAMILY_KEY))) } catch { return cleanFamily(null) } }
export function FamilyProvider({ children }) {
  const [preferences, setPreferences] = useState(readFamily)
  const [today, setToday] = useState(todayISO)
  const [stored, setStored] = useState(true)
  useEffect(() => {
    try { localStorage.setItem(FAMILY_KEY, JSON.stringify(preferences)); setStored(true) } catch { setStored(false) }
  }, [preferences])
  useEffect(() => {
    const refresh = () => setToday(todayISO())
    const clock = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    const sync = e => { if (e.key === FAMILY_KEY || e.key === null) setPreferences(readFamily()) }
    window.addEventListener('storage', sync)
    return () => { clearInterval(clock); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('storage', sync) }
  }, [])
  const update = patch => setPreferences(current => cleanFamily({ ...current, ...patch }))
  const toggleStop = id => setPreferences(current => cleanFamily({ ...current, stops: current.stops.includes(id) ? current.stops.filter(s => s !== id) : [...current.stops, id] }))
  return <FamilyContext.Provider value={{ preferences, update, toggleStop, stored, today, season: seasonalContext(today, preferences.season, preferences.celebrations) }}>{children}</FamilyContext.Provider>
}
export const useFamily = () => useContext(FamilyContext)
