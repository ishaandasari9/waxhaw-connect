import { categoryStyle, filterMapEvents, eventPlace } from '../eventMapData.js'

// Decorative silhouettes for events. Only the venue coordinates position a pin.
const roofs = [
  <g><path d="M3 22 24 10l21 12Z"/><path d="M24 10V2l10 3-10 3"/></g>,
  <g><path d="M3 23 24 5l21 18Z"/><circle cx="24" cy="16" r="3" fill="white"/></g>,
  <g><path d="M4 23Q6 6 24 6t20 17Z"/><path d="M20 19V12l8-2v7" fill="none" stroke="white" strokeWidth="2"/><circle cx="18" cy="19" r="2" fill="white"/><circle cx="26" cy="17" r="2" fill="white"/></g>,
  <g><path d="M2 23 24 3l22 20Z"/><path d="M13 23 24 3l11 20Z" fill="white"/></g>,
  <g><path d="M3 23V8l21 6 21-6v15Z"/><path d="M24 14v9" stroke="white" strokeWidth="2"/></g>,
  <g><path d="M5 23V13h9V5h20v8h9v10Z"/><path d="M24 8v12m-6-6h12" stroke="white" strokeWidth="4"/></g>,
  <g><path d="M3 23V14l11-8 10 8L34 6l11 8v9Z"/><path d="M24 14v9" stroke="white" strokeWidth="2"/></g>,
  <g><path d="M2 23V8Q24 22 46 8v15Z"/><path d="M9 7h30" strokeDasharray="4 4" strokeWidth="4"/></g>,
  <g><path d="M3 23V13h6V8h6V4h18v4h6v5h6v10Z"/><path d="m24 7 2 5 6 1-5 3 2 5-5-3-5 3 2-5-5-3 6-1Z" fill="#ffe28b"/></g>,
  <g><path d="M3 23V16h12V8l9-6 9 6v8h12v7Z"/><circle cx="24" cy="13" r="6" fill="white"/><path d="M24 9v4l4 2" fill="none" strokeWidth="2"/></g>,
  <g><path d="M2 23 9 9h30l7 14Z"/><path d="M15 10 12 23m12-13v13m9-13 3 13" stroke="white" strokeWidth="4"/></g>,
  <path d="M3 23V13L16 5v8L30 5v8L45 5v18Z"/>,
  <g><path d="M3 23 12 6h24l9 17Z"/><path d="M18 23V13l6-5 6 5v10Z" fill="#fff2cb"/></g>,
  <g><path d="M3 23V6h7v5h6V6h6v5h5V6h6v5h6V6h6v17Z"/><path d="M8 17h32" stroke="white" strokeWidth="2"/></g>,
  <g><path d="M3 23 45 4v19Z"/><path d="M24 18 40 11" stroke="white" strokeWidth="3"/></g>,
]
const preferred = ['Civic','Family','Music','Festival','Learning','Wellness','Volunteering','Sports','Arts & Culture']

export function assignBuildings(events, today) {
  const result = new Map()
  const upcoming = filterMapEvents(events, { today })
  const located = upcoming.filter(event => eventPlace(event))
  const unlocated = upcoming.filter(event => !eventPlace(event))
  const used = new Set()
  for (const event of [...located,...unlocated]) {
    if (used.size === roofs.length) used.clear()
    let index = Math.max(0, preferred.indexOf(event.category))
    while (used.has(index)) index = (index + 1) % roofs.length
    used.add(index)
    result.set(event.id, index)
  }
  return result
}

export default function EventBuilding({ index, event }) {
  const color = categoryStyle(event.category).color
  return <svg aria-hidden="true" className="event-building" viewBox="0 0 48 48" data-building={index}>
    <g stroke="#203c48" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M6 21H42V43H6Z" fill={['#ffdfad','#c1e6da','#f4c5ac','#d6defb','#fff3d4'][index%5]}/>
      <g fill={color}>{roofs[index]}</g>
      <path d="M4 44h40" strokeWidth="3" strokeLinecap="round"/>
      {index%3 === 0 ? <path d="M11 25v16m5-16v16m16-16v16m5-16v16" strokeWidth="3"/> :
        <path fill={color} d={index%3 === 1 ? 'M10 27h7v9h-7ZM31 27h7v9h-7Z' : 'M9 37V27h30v10Z'}/>}
      <path d="M20 43V32a4 4 0 0 1 8 0v11Z" fill={index%3 === 2 ? '#fff2c9' : color}/>
    </g>
  </svg>
}
