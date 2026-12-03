import { GEOCODED } from './places.js'
import { parseEventTime, todayISO } from './eventUtils.js'

// Coordinates are data, not modelled scenery. Public landmark footprints:
// OpenStreetMap contributors (ODbL), retrieved 2026-11-26. Town Hall uses the
// existing Census geocode. Addresses are checked against the town/library sites.
// Display offsets separate adjacent models while preserving their geography.
export const MAP_LANDMARKS = [
  { id: 'downtown', name: 'Downtown · Main Street', short: 'Main Street', kind: 'downtown', lat: 34.92485, lng: -80.7444, position: [1.6, 2.8], labelOffset: [0, 25], area: true, aliases: ['Downtown Waxhaw', 'Downtown Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/our-town/downtown' },
  { id: 'water-tower', name: 'Waxhaw Water Tower', short: 'Water tower', kind: 'tower', lat: 34.92578, lng: -80.743978, position: [2.3, 1.25], labelOffset: [35, -6], aliases: ['Waxhaw Water Tower', 'Community Corner', '115 McDonald Street, Waxhaw, NC 28173', '116 McDonald Street, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/home/showpublisheddocument/382/637522330657930000' },
  { id: 'town-hall', name: 'Waxhaw Town Hall', short: 'Town Hall', kind: 'hall', ...GEOCODED['4218 Waxhaw-Marvin Road, Waxhaw, NC 28173'], position: [-5.7, -4.2], labelOffset: [0, 22], aliases: ['Waxhaw Town Hall', '4218 Waxhaw-Marvin Road, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/government' },
  { id: 'library', name: 'Southwest Regional Library', short: 'Southwest Library', kind: 'library', lat: 34.9687629, lng: -80.7424405, position: [1.05, -7.1], labelOffset: [0, -24], aliases: ['Southwest Regional Library', '1720 Cuthbertson Road, Waxhaw, NC 28173', '1515 Cuthbertson Road, Waxhaw, NC 28173'], source: 'https://www.uclnc.org/about-us/location-hours', coordinateSource: 'https://www.openstreetmap.org/way/1385660146' },
  { id: 'downtown-park', name: 'Waxhaw Downtown Park', short: 'Downtown Park', kind: 'park', lat: 34.9218993, lng: -80.7449102, position: [1.2, 5.4], labelOffset: [0, 23], aliases: ['Waxhaw Downtown Park', '301 Givens Street, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/government/departments/parks-and-recreation/parks-facilities-trails/downtown-park', coordinateSource: 'https://www.openstreetmap.org/way/1422942190' },
  { id: 'town-creek', name: 'Town Creek Park', short: 'Town Creek Park', kind: 'park', lat: 34.9438814, lng: -80.7719672, position: [-4.5, -2], labelOffset: [36, 8], aliases: ['Town Creek Park', '4240 Waxhaw-Marvin Road, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/government/departments/parks-and-recreation/parks-facilities-trails/town-creek-park', coordinateSource: 'https://www.openstreetmap.org/way/825209378' },
  { id: 'nesbit', name: 'Harvey Clay Nesbit Park', short: 'H.C. Nesbit Park', kind: 'sports', lat: 34.9405517, lng: -80.7765792, position: [-7.4, -.7], labelOffset: [-20, 19], aliases: ['Harvey Clay Nesbit Park', 'H.C. Nesbit Park', '1304 H.C. Nesbit Park Drive, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/government/departments/parks-and-recreation/parks-facilities-trails/h-c-nesbit-park', coordinateSource: 'https://www.openstreetmap.org/way/825199515' },
  { id: 'barnes', name: 'David G. Barnes Children’s Park', short: 'Barnes Park', kind: 'small-park', lat: 34.9240165, lng: -80.7451752, position: [-.15, 4], labelOffset: [-35, 15], aliases: ['David G. Barnes Park', "David G. Barnes Children's Park", '209 West South Main Street, Waxhaw, NC 28173'], source: 'https://www.waxhaw.com/residents/new-residents/things-to-do', coordinateSource: 'https://www.openstreetmap.org/way/526329850' },
]

// Shared by filter chips, list labels, and lights. Text never uses glow colors.
export const EVENT_CATEGORY_STYLES = {
  Civic: { color: '#3465ba', tint: '#e9effa' },
  Family: { color: '#aa4b23', tint: '#f9ece0' },
  Music: { color: '#7850ad', tint: '#f0eafa' },
  Festival: { color: '#905323', tint: '#f5ecd9' },
  Learning: { color: '#087277', tint: '#e3f2f0' },
  Wellness: { color: '#aa3864', tint: '#fae8ef' },
  Volunteering: { color: '#3b7345', tint: '#e7f1e5' },
  Sports: { color: '#7d5d06', tint: '#f4efd6' },
  'Arts & Culture': { color: '#994879', tint: '#f5e9f1' },
}
export const categoryStyle = category => EVENT_CATEGORY_STYLES[category] || { color: '#496451', tint: '#e8eee6' }
export const DATE_RANGES = ['All', 'This week', 'This month']
const DAY = 86400000
const dateNumber = iso => Date.parse(`${iso}T12:00:00Z`)

export function filterMapEvents(events, { category = 'All', range = 'All', query = '', today = todayISO() } = {}) {
  const now = new Date(`${today}T12:00:00Z`)
  let end = '9999-12-31'
  if (range === 'This week') {
    now.setUTCDate(now.getUTCDate() + (7 - now.getUTCDay()) % 7)
    end = now.toISOString().slice(0, 10)
  } else if (range === 'This month') {
    end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).toISOString().slice(0, 10)
  }
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  return events.filter(event => {
    const haystack = `${event.title} ${event.location} ${event.category} ${event.description || ''}`.toLocaleLowerCase()
    return /^\d{4}-\d{2}-\d{2}$/.test(event.date || '') && Number.isFinite(dateNumber(event.date)) && event.date >= today && event.date <= end &&
      (category === 'All' || event.category === category) && terms.every(term => haystack.includes(term))
  }).sort((a, b) => a.date.localeCompare(b.date) || (parseEventTime(a.time)?.start ?? 1440) - (parseEventTime(b.time)?.start ?? 1440) || a.title.localeCompare(b.title))
}

export function eventBrightness(event, today = todayISO()) {
  const days = Math.max(0, (dateNumber(event.date) - dateNumber(today)) / DAY)
  return Number.isFinite(days) ? Math.max(.22, 1 / (1 + days / 14)) : .22
}

const normalize = text => String(text || '').toLowerCase().replace(/\broad\b/g, 'rd').replace(/\bstreet\b/g, 'st').replace(/[^a-z0-9]/g, '')
export const withinMap = point => point && Number.isFinite(point.lat) && Number.isFinite(point.lng) && point.lat >= 34.912 && point.lat <= 34.982 && point.lng >= -80.795 && point.lng <= -80.722

/** Log compression gives downtown room without putting the northern library downtown. */
export function geographicPosition({ lat, lng }) {
  const east = (lng + 80.7444) * 91.2
  const north = (lat - 34.92485) * 111.2
  return [1.6 + Math.sign(east) * 3 * Math.log1p(Math.abs(east) / .45), 2.8 - Math.sign(north) * 4.3 * Math.log1p(Math.abs(north) / .55)]
}

export function eventPlace(event, geocoded = GEOCODED) {
  if (!event || event.confidentialLocation) return null
  const address = normalize(event.address)
  const location = normalize(event.location)
  const venueName = normalize(String(event.location || '').split(',')[0])
  const landmark = MAP_LANDMARKS.find(place => place.aliases.some(alias => {
    const name = normalize(alias)
    return (address && address === name) || location === name || venueName === name
  }))
  if (landmark) return landmark
  const entry = Object.entries(geocoded).find(([key]) => normalize(key) === (address || location))
  if (!entry || !withinMap(entry[1])) return null
  const point = entry[1]
  // Treat the same geocoded venue as one place even if its address has aliases.
  return { id: `point-${point.lat.toFixed(4)}-${point.lng.toFixed(4)}`, name: event.location || event.address, ...point, position: geographicPosition(point) }
}

export function groupEventsByPlace(events, today = todayISO()) {
  const groups = new Map()
  const unlocated = []
  for (const event of events) {
    const place = eventPlace(event)
    if (!place) { unlocated.push(event); continue }
    if (!groups.has(place.id)) groups.set(place.id, { ...place, events: [] })
    groups.get(place.id).events.push(event)
  }
  return { groups: [...groups.values()].map(group => {
    const sorted = filterMapEvents(group.events, { today })
    return { ...group, events: sorted, categories: [...new Set(sorted.map(event => event.category))], brightness: Math.max(...sorted.map(event => eventBrightness(event, today))) }
  }).filter(group => group.events.length), unlocated }
}

export function formatEventDate(event, options = {}) {
  return new Date(`${event.date}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', ...options })
}

// The DOM marker layer and R3F camera use the same orthographic projection.
// No Three.js import here: filters/list/fallback work without the 3D bundle.
export const MAP_CAMERA = { position: [13, 22, 27], target: [-1, 0, -.5] }
const unit = v => { const length = Math.hypot(...v); return v.map(value => value / length) }
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0)
export function mapFrustum(aspect) {
  const height = Math.max(16, 23 / Math.max(aspect, .1))
  return { height, width: height * Math.max(aspect, .1) }
}
export function projectMapPoint(position, aspect = 1.4, elevation = 1.3) {
  const forward = unit(MAP_CAMERA.target.map((value, i) => value - MAP_CAMERA.position[i]))
  const right = unit(cross(forward, [0, 1, 0]))
  const up = cross(right, forward)
  const relative = [position[0] - MAP_CAMERA.target[0], elevation, position[1] - MAP_CAMERA.target[2]]
  const { width, height } = mapFrustum(aspect)
  return { left: `${50 + dot(relative, right) / width * 100}%`, top: `${50 - dot(relative, up) / height * 100}%` }
}
