// @vitest-environment jsdom
import React from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { FamilyProvider } from './FamilyContext.jsx'
import FamilyPage from './FamilyPage.jsx'
import KidsPage from './KidsPage.jsx'
import { FAMILY_KEY } from './familyData.js'
import { PlaceDetails, TOWN_PLACES } from './MapPlaces.jsx'
const mount = child => render(<MemoryRouter><FamilyProvider>{child}</FamilyProvider></MemoryRouter>)
beforeEach(()=>{localStorage.clear();sessionStorage.clear()})
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.useRealTimers()})
describe('family outing flow',()=>{
  it('adds, reorders, removes, and restores stops and the packing checklist',()=>{
    mount(<FamilyPage/>)
    fireEvent.click(screen.getByRole('button',{name:'Add A story, then another to outing'}))
    fireEvent.click(screen.getByRole('button',{name:'Add Take the playful route to outing'}))
    fireEvent.click(screen.getByRole('button',{name:'Move up: Take the playful route'}))
    expect(JSON.parse(localStorage.getItem(FAMILY_KEY)).stops).toEqual(['park','library'])
    fireEvent.click(screen.getByRole('checkbox',{name:'Water',exact:true}))
    cleanup();mount(<FamilyPage/>)
    const plan=within(screen.getByRole('complementary',{name:'Your family outing'}))
    expect(plan.getAllByRole('heading',{level:3}).map(n=>n.textContent)).toEqual(['Take the playful route','A story, then another'])
    expect(screen.getByRole('checkbox',{name:'Water',exact:true})).toBeChecked()
    fireEvent.click(plan.getByRole('button',{name:'Remove stop: Take the playful route'}))
    expect(JSON.parse(localStorage.getItem(FAMILY_KEY)).stops).toEqual(['library'])
  })
  it('saves a permanent map place into the same outing as activity ideas',()=>{
    mount(<><PlaceDetails places={TOWN_PLACES} selected="library" onSelect={()=>{}}/><FamilyPage/></>)
    fireEvent.click(screen.getByRole('button',{name:'Add to family outing'}))
    const plan=within(screen.getByRole('complementary',{name:'Your family outing'}))
    expect(plan.getByRole('heading',{name:'Southwest Regional Library'})).toBeVisible()
    expect(screen.getByRole('button',{name:'Added to outing'})).toHaveAttribute('aria-pressed','true')
  })
  it('handles a full outing and frees capacity when a stop is removed',()=>{
    localStorage.setItem(FAMILY_KEY,JSON.stringify({stops:['place:library','park','sketch','play','nature','make','games','questions']}))
    mount(<FamilyPage/>)
    expect(screen.getByRole('button',{name:'Add A story, then another to outing'})).toBeDisabled()
    fireEvent.click(screen.getByRole('button',{name:'Remove stop: Take the playful route'}))
    expect(screen.getByRole('button',{name:'Add A story, then another to outing'})).toBeEnabled()
  })
  it('reports unavailable browser storage while keeping this visit usable',()=>{
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked')})
    mount(<FamilyPage/>)
    fireEvent.click(screen.getByText('Make it yours'))
    expect(screen.getByText(/This browser cannot save preferences/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Add A story, then another to outing'}))
    expect(within(screen.getByRole('complementary',{name:'Your family outing'})).getByRole('heading',{name:'A story, then another'})).toBeVisible()
  })
})
describe('kids games',()=>{
  it('handles mismatches, repeated clicks, completion, and restart',()=>{
    vi.useFakeTimers()
    vi.spyOn(Math,'random').mockReturnValue(.999)
    mount(<KidsPage/>)
    fireEvent.click(screen.getByRole('button',{name:'Reveal card 1',exact:true}))
    fireEvent.click(screen.getByRole('button',{name:'Tree',exact:true}))
    expect(screen.getByRole('status')).toHaveTextContent(/Find its partner/)
    fireEvent.click(screen.getByRole('button',{name:'Reveal card 3',exact:true}))
    fireEvent.click(screen.getByRole('button',{name:'Reveal card 5',exact:true}))
    expect(screen.getByRole('button',{name:'Reveal card 5',exact:true})).toHaveTextContent('✳')
    act(()=>vi.advanceTimersByTime(1100))
    for(let i=1;i<=12;i++) fireEvent.click(screen.getByRole('button',{name:`Reveal card ${i}`,exact:true}))
    expect(screen.getByRole('status')).toHaveTextContent('All six pairs! You did it in 7 turns.')
    fireEvent.click(screen.getByRole('button',{name:'New game'}))
    expect(screen.getAllByRole('button',{name:/Reveal card/})).toHaveLength(12)
  })
  it('gives useful quiz feedback and completes a full round',()=>{
    vi.spyOn(Math,'random').mockReturnValue(.999)
    mount(<KidsPage/>)
    fireEvent.click(screen.getByRole('button',{name:'Town detective'}))
    for(const [i,answer] of ['B The water tower','B Enjoy it where it grows','C Taking your litter home','A Invite them and explain the rules','B Weather and opening hours'].entries()) {
      fireEvent.click(screen.getByRole('button',{name:answer,exact:true}))
      expect(screen.getByRole('status')).toHaveTextContent(i===0?'Let’s learn together.':'You got it!')
      fireEvent.click(screen.getByRole('button',{name:i===4?'Finish':'Next question',exact:true}))
    }
    expect(screen.getByText(/4 of 5 on your first try/)).toBeVisible()
    fireEvent.click(screen.getByRole('button',{name:'Play again'}))
    expect(screen.getByRole('heading',{name:'Where could you see a town meeting?'})).toBeVisible()
  })
  it('finishes a discovery hunt and lets children restart without an account',()=>{
    vi.spyOn(Math,'random').mockReturnValue(.999)
    mount(<KidsPage/>)
    fireEvent.click(screen.getByRole('button',{name:'Discovery hunt'}))
    for(const label of ['A circle','Something green','A kind action','A pattern','A little shadow','Something soft','A bird or its song','Something you can count','A new-to-you detail'])fireEvent.click(screen.getByRole('button',{name:label,exact:true}))
    expect(screen.getByRole('status')).toHaveTextContent('Nine little discoveries.')
    fireEvent.click(screen.getByRole('button',{name:'Start again'}))
    expect(screen.queryByRole('button',{name:'A circle'})).toBeNull()
    expect(screen.getByRole('button',{name:'A shiny surface'})).toHaveAttribute('aria-pressed','false')
  })
})

it('deals entirely new memory pairs on replay and on return',()=>{
  mount(<KidsPage/>)
  const ids = () => JSON.parse(sessionStorage.getItem('waxhaw-round-memory'))
  const original = ids()
  fireEvent.click(screen.getByRole('button',{name:'New game'}))
  const second = ids()
  expect(second).toHaveLength(6)
  expect(second.some(id => original.includes(id))).toBe(false)
  cleanup(); mount(<KidsPage/>)
  expect(ids().some(id => second.includes(id))).toBe(false)
})

it('restores daily progress and rotates all three clues at Waxhaw midnight',()=>{
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2027-01-01T04:59:30Z'))
  function open() {
    mount(<KidsPage/>)
    fireEvent.click(screen.getByRole('button',{name:'Daily hunt'}))
  }
  const buttons = () => [...document.querySelectorAll('.daily-board button')]
  open()
  const first = buttons().map(b=>b.textContent)
  buttons().forEach(b=>fireEvent.click(b))
  cleanup();open()
  expect(screen.getByRole('status')).toHaveTextContent('You found all three!')
  act(()=>vi.advanceTimersByTime(60000))
  expect(buttons().every(b=>!first.includes(b.textContent) && b.getAttribute('aria-pressed')==='false')).toBe(true)
  expect(screen.getByText('0/3')).toBeVisible()
})
