// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import EventExplorer from './EventExplorer.jsx'
vi.mock('./MapScene.jsx', () => ({default: () => <div data-testid="scene"/>}))
const items = [
  {id:'council',title:'Town council',date:'2026-12-08',time:'6:30 PM',category:'Civic',location:'Waxhaw Town Hall',description:'Public council meeting.',sourceUrl:'https://www.waxhaw.com'},
  {id:'planning',title:'Planning board',date:'2026-12-10',time:'6:30 PM',category:'Civic',location:'Waxhaw Town Hall',description:'Planning meeting.',sourceUrl:'https://www.waxhaw.com'},
  {id:'parade',title:'Christmas parade',date:'2026-12-13',time:'3:00 PM',category:'Family',location:'Downtown Waxhaw',description:'Parade through downtown.',sourceUrl:'https://www.waxhaw.com'},
  {id:'unmapped',title:'Community class',date:'2026-12-12',time:'10:00 AM',category:'Learning',location:'Venue TBA',description:'A class for neighbors.',sourceUrl:'https://www.waxhaw.com'},
]
beforeEach(()=>{
  vi.stubGlobal('ResizeObserver',class {observe(){} disconnect(){}})
  vi.stubGlobal('IntersectionObserver',class {observe(){} disconnect(){}})
  vi.stubGlobal('requestAnimationFrame',fn=>fn())
  Element.prototype.scrollIntoView=vi.fn()
})
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const mount = props => render(<EventExplorer events={items} today="2026-12-07" onDownload={vi.fn()} {...props}/>)
const locations = () => within(screen.getByRole('group',{name:'Event locations'}))
const rows = () => within(document.getElementById('map-event-list'))
describe('synchronized accessible event finder',()=>{
  it('opens a grouped light in the list, then highlights a different event from the list',()=>{
    mount()
    const hall=locations().getByRole('button',{name:/Waxhaw Town Hall: 2 events/})
    fireEvent.click(hall)
    expect(rows().getByRole('button',{name:/Civic: Town council/})).toHaveAttribute('aria-expanded','true')
    fireEvent.click(rows().getByRole('button',{name:/Family: Christmas parade/}))
    expect(locations().getByRole('button',{name:/Downtown.*Christmas parade/})).toHaveAttribute('aria-pressed','true')
    expect(hall).toHaveAttribute('aria-pressed','false')
  })
  it('uses identical category/search/date filters and clears a hidden selection',()=>{
    mount()
    fireEvent.click(locations().getByRole('button',{name:/Waxhaw Town Hall/}))
    fireEvent.click(screen.getByRole('button',{name:'Family',exact:true}))
    expect(locations().getAllByRole('button')).toHaveLength(1)
    expect(rows().getByRole('status')).toHaveTextContent('1 event')
    expect(rows().queryByText('Town council')).not.toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox'),{target:{value:'missing'}})
    expect(locations().queryAllByRole('button')).toHaveLength(0)
    expect(rows().getByText('No events match just yet.')).toBeVisible()
    fireEvent.click(screen.getByRole('button',{name:'Show all upcoming events'}))
    fireEvent.click(screen.getByRole('button',{name:'This week',exact:true}))
    expect(rows().getByRole('status')).toHaveTextContent('4 events')
    expect(locations().getByRole('button',{name:/Waxhaw Town Hall/})).toHaveAttribute('aria-pressed','false')
  })
  it('offers dismissible focus labels and keeps unmapped details accessible',()=>{
    mount({reducedMotion:true})
    const hall=locations().getByRole('button',{name:/Waxhaw Town Hall/})
    fireEvent.focus(hall)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Town council')
    fireEvent.keyDown(hall,{key:'Escape'})
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    fireEvent.click(rows().getByRole('button',{name:/Learning: Community class/}))
    expect(screen.getByText(/Location not mapped/)).toBeVisible()
    expect(document.querySelector('.event-map-stage')).toHaveAttribute('data-reduced-motion','true')
    fireEvent.click(screen.getByRole('button',{name:'Night view'}))
    expect(screen.getByRole('button',{name:'Night view'})).toHaveAttribute('aria-pressed','true')
  })
  it('does not load 3D until the map enters the viewport',()=>{
    mount()
    expect(screen.queryByTestId('scene')).not.toBeInTheDocument()
    expect(rows().getAllByRole('button')).toHaveLength(4)
  })
})

it('keeps 15 different buildings at a shared venue and preserves designs under filtering',()=>{
  const events = Array.from({length:15},(_,i)=>({...items[0],id:'e'+i,title:'Meeting '+i}))
  mount({events})
  const street = screen.getByRole('group',{name:'Event buildings'})
  expect(new Set([...street.querySelectorAll('svg')].map(el=>el.dataset.building)).size).toBe(15)
  const last = within(street).getByRole('button',{name:'Meeting 14'})
  const design = last.querySelector('svg').dataset.building
  fireEvent.click(last)
  expect(document.querySelector('.map-light .event-building').dataset.building).toBe(design)
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'Meeting 14'}})
  expect(document.querySelector('.map-light .event-building').dataset.building).toBe(design)
})
