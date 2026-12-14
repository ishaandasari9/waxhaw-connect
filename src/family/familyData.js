import { MAP_LANDMARKS } from '../eventMapData.js'

export const FAMILY_KEY = 'waxhaw-family-v1'
export const INTERESTS = [
  { id: 'outdoors', label: 'Fresh air', es: 'Aire libre', icon: 'TreePine' },
  { id: 'learning', label: 'Curious minds', es: 'Mentes curiosas', icon: 'BookOpen' },
  { id: 'creative', label: 'Make & create', es: 'Crear', icon: 'Palette' },
  { id: 'together', label: 'Time together', es: 'Tiempo juntos', icon: 'Heart' },
]
export const SEASONS = {
  winter: { label: 'Winter', es: 'Invierno', title: 'Little moments. Warm memories.', titleEs: 'Pequeños momentos. Lindos recuerdos.', note: 'Find a cozy corner, make something together, or take the scenic way home.', noteEs: 'Busquen un rincón acogedor, creen algo juntos o exploren el pueblo.', symbol: '❄', activity: 'Make a paper snowflake together.', activityEs: 'Hagan un copo de nieve de papel.' },
  spring: { label: 'Spring', es: 'Primavera', title: 'A fresh season of discovery.', titleEs: 'Una temporada para descubrir.', note: 'Follow your curiosity outside. There’s a whole neighborhood to rediscover.', noteEs: 'Salgan a explorar. Hay un vecindario entero por redescubrir.', symbol: '✿', activity: 'Sketch three different leaves without picking them.', activityEs: 'Dibujen tres hojas distintas sin arrancarlas.' },
  summer: { label: 'Summer', es: 'Verano', title: 'Big little adventures await.', titleEs: 'Les esperan pequeñas aventuras.', note: 'Make room for library afternoons, park stops, and a little more together time.', noteEs: 'Disfruten tardes en la biblioteca, parques y más tiempo juntos.', symbol: '☀', activity: 'Invent a new sidewalk-chalk game.', activityEs: 'Inventen un juego con tiza en la acera.' },
  autumn: { label: 'Autumn', es: 'Otoño', title: 'Good days, closer to home.', titleEs: 'Buenos días cerca de casa.', note: 'Colorful walks, creative afternoons, and familiar places with a new perspective.', noteEs: 'Paseos de colores, tardes creativas y lugares conocidos con otra mirada.', symbol: '❋', activity: 'Find five fall colors on a walk together.', activityEs: 'Busquen cinco colores de otoño durante un paseo.' },
  off: { label: 'Every season', es: 'Todo el año', title: 'Your town. Your kind of day.', titleEs: 'Su pueblo. Su tipo de día.', note: 'Explore a little. Connect a little. Find the things that make this place yours.', noteEs: 'Exploren, conecten y descubran lo que hace especial este lugar.', symbol: '✳', activity: 'Draw your favorite place in your neighborhood.', activityEs: 'Dibujen su lugar favorito del vecindario.' },
}
// Fixed-date moments recur annually; these are creative prompts, not scheduled events.
export function seasonalContext(today, preference = 'auto', celebrations = true) {
  const [, m, d] = today.split('-').map(Number)
  const automatic = [12,1,2].includes(m) ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'
  const id = preference === 'auto' ? automatic : Object.hasOwn(SEASONS, preference) ? preference : automatic
  let moment = null
  if (celebrations && preference === 'auto') {
    if (m === 12) moment = { label: 'A season of giving', es: 'Una temporada para compartir', idea: 'Make a thank-you card for someone who helps your community.', ideaEs: 'Hagan una tarjeta para alguien que ayuda a la comunidad.' }
    else if (m === 1 && d <= 7) moment = { label: 'Hello, new year', es: 'Hola, año nuevo', idea: 'Choose one new place to explore together this year.', ideaEs: 'Elijan un lugar nuevo para explorar este año.' }
    else if (m === 2 && d >= 7 && d <= 14) moment = { label: 'A little extra kindness', es: 'Un poco más de amabilidad', idea: 'Leave a kind note for someone in your household.', ideaEs: 'Dejen una nota amable para alguien en casa.' }
    else if (m === 4 && d >= 18 && d <= 22) moment = { label: 'Earth Day, every day', es: 'Día de la Tierra', idea: 'Spot three ways to use less water at home.', ideaEs: 'Busquen tres formas de ahorrar agua en casa.' }
    else if (m === 7 && d <= 4) moment = { label: 'Fourth of July week', es: 'Semana del 4 de julio', idea: 'Create a red, white, and blue paper garland.', ideaEs: 'Creen una guirnalda de papel roja, blanca y azul.' }
    else if (m === 10 && d >= 20) moment = { label: 'Hello, Halloween', es: 'Hola, Halloween', idea: 'Design a friendly paper pumpkin with a silly face.', ideaEs: 'Diseñen una calabaza de papel con una cara divertida.' }
    else if (m === 11 && d >= 15 && d <= 30) moment = { label: 'A little gratitude', es: 'Un poco de gratitud', idea: 'Share three small things you are thankful for.', ideaEs: 'Compartan tres cosas por las que sienten gratitud.' }
  }
  return { id, ...SEASONS[id], moment }
}
export const ACTIVITIES = [
  { id: 'library', title: 'A story, then another', es: 'Una historia y otra más', description: 'Let everyone choose a book at Southwest Regional Library.', descriptionEs: 'Que cada persona elija un libro en la biblioteca Southwest.', interest: 'learning', setting: 'inside', minutes: 45, placeId: 'library', icon: 'BookOpen' },
  { id: 'park', title: 'Take the playful route', es: 'Un paseo para jugar', description: 'Leave room to wander and play at Downtown Park.', descriptionEs: 'Dejen tiempo para pasear y jugar en Downtown Park.', interest: 'outdoors', setting: 'outside', minutes: 60, placeId: 'downtown-park', icon: 'TreePine' },
  { id: 'sketch', title: 'Your town, on paper', es: 'Su pueblo en papel', description: 'Sketch the water tower together. Every version is a good one.', descriptionEs: 'Dibujen juntos la torre de agua. Cada versión es buena.', interest: 'creative', setting: 'outside', minutes: 20, placeId: 'water-tower', icon: 'Palette' },
  { id: 'play', title: 'A small park adventure', es: 'Una aventura en el parque', description: 'Make a little time for Barnes Children’s Park.', descriptionEs: 'Disfruten un rato en el parque infantil Barnes.', interest: 'together', setting: 'outside', minutes: 30, placeId: 'barnes', icon: 'Heart' },
  { id: 'nature', title: 'Five things to notice', es: 'Cinco cosas para observar', description: 'Look for a bird, a leaf, a shadow, a cloud, and a new color at Town Creek Park.', descriptionEs: 'Busquen un pájaro, una hoja, una sombra, una nube y un color en Town Creek Park.', interest: 'outdoors', setting: 'outside', minutes: 30, placeId: 'town-creek', icon: 'Leaf' },
  { id: 'make', title: 'The kitchen-table studio', es: 'Un estudio en la mesa', description: 'Use scrap paper to invent a new building for your imaginary town.', descriptionEs: 'Inventen un edificio para un pueblo imaginario con papel usado.', interest: 'creative', setting: 'inside', minutes: 20, icon: 'Scissors' },
  { id: 'games', title: 'A little friendly teamwork', es: 'Un poco de trabajo en equipo', description: 'Try a memory game in Kids Club. Take turns and solve it together.', descriptionEs: 'Prueben el juego de memoria del Club infantil y resuélvanlo juntos.', interest: 'together', setting: 'inside', minutes: 15, icon: 'Gamepad2' },
  { id: 'questions', title: 'Ask a big little question', es: 'Una pequeña gran pregunta', description: 'Pick something you wonder about, then look for a book about it.', descriptionEs: 'Elijan algo que les dé curiosidad y busquen un libro sobre ello.', interest: 'learning', setting: 'inside', minutes: 30, placeId: 'library', icon: 'Lightbulb' },
]
export function recommendActivities({ interests = [], setting = 'any', duration = 'any' } = {}) {
  return ACTIVITIES.filter(a => (setting === 'any' || a.setting === setting) && (duration === 'any' || a.minutes <= Number(duration)))
    .map((a, index) => ({ ...a, rank: interests.includes(a.interest) ? 1 : 0, index }))
    .sort((a,b) => b.rank - a.rank || a.index - b.index)
}
export function resolveStop(id) {
  if (id.startsWith('place:')) {
    const place = MAP_LANDMARKS.find(p => p.id === id.slice(6))
    return place ? { id, title: place.name, es: place.name, minutes: 30, placeId: place.id } : null
  }
  return ACTIVITIES.find(a => a.id === id) || null
}
export const DEFAULT_FAMILY = { interests: [], season: 'auto', celebrations: true, stops: [], packed: [] }
export const PACKING = ['Water', 'Weather-ready layers', 'A snack', 'Check opening hours']
export function cleanFamily(value) {
  const input = value && typeof value === 'object' ? value : {}
  return {
    interests: [...new Set(Array.isArray(input.interests) ? input.interests : [])].filter(id => INTERESTS.some(i => i.id === id)),
    season: input.season === 'auto' || Object.hasOwn(SEASONS, input.season) ? input.season : 'auto',
    celebrations: input.celebrations !== false,
    stops: [...new Set(Array.isArray(input.stops) ? input.stops : [])].filter(id => typeof id === 'string' && resolveStop(id)).slice(0, 8),
    packed: [...new Set(Array.isArray(input.packed) ? input.packed : [])].filter(id => PACKING.includes(id)),
  }
}
