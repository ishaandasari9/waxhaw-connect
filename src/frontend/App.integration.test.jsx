// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'

const backend = vi.hoisted(() => ({ user: null, events: [], publish: vi.fn() }))
vi.mock('../backend', () => ({
  isBackendConfigured: true,
  subscribeToAuth: callback => { callback(backend.user); return () => {} },
  subscribeToCommunityEvents: callback => { callback(backend.events); return () => {} },
  loadProfile: async () => ({ok: true, profile: {name: 'Test Neighbor', interests: ['Family'], personalized: true}}),
  publishCommunityEvent: (...args) => backend.publish(...args),
  removeCommunityEvent: vi.fn(), reportCommunityEvent: vi.fn(), saveProfile: vi.fn(),
  createAccount: vi.fn(), signInWithEmail: vi.fn(), signOutCurrentUser: vi.fn(),
}))
vi.mock('../event-map/MapScene.jsx', () => ({ default: () => <div data-testid="3d-scene"/> }))
const familyEvent = {id:'community-family',title:'Neighborhood picnic',date:'2026-12-20',time:'12:00 PM',category:'Family',location:'Waxhaw Town Hall',description:'Bring a picnic.',sourceUrl:'https://www.waxhaw.com/',communitySubmitted:true,organizerId:'other-neighbor',organizer:'Community group',status:'published'}
const mount = (path='/') => render(<MemoryRouter initialEntries={[path]}><App/></MemoryRouter>)
beforeEach(() => {
  localStorage.clear(); sessionStorage.clear()
  backend.user = null; backend.events = [familyEvent]; backend.publish.mockReset()
  vi.useFakeTimers({toFake:['Date']}); vi.setSystemTime(new Date('2026-12-03T17:00:00Z'))
  vi.stubGlobal('ResizeObserver', class {observe(){} disconnect(){}})
  vi.stubGlobal('IntersectionObserver', class {observe(){} disconnect(){}})
  window.matchMedia = vi.fn(() => ({matches:false,addEventListener(){},removeEventListener(){}}))
  window.scrollTo = vi.fn(); Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => {cleanup();vi.useRealTimers();vi.unstubAllGlobals()})

describe('the approved frontend on the original app routes', () => {
  it('renders the design at / and keeps search, filters, selection and saves across views', async () => {
    mount('/?ec=Family')
    expect(screen.getByRole('heading',{name:/Good information/})).toBeVisible()
    expect(screen.queryByRole('group',{name:'Illustrated event map of Waxhaw'})).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:/Family: Neighborhood picnic/}))
    fireEvent.click(screen.getByRole('button',{name:'Save to plan',exact:true}))
    fireEvent.click(screen.getByRole('button',{name:'Explore',exact:true}))
    expect(screen.getByRole('group',{name:'Illustrated event map of Waxhaw'})).toBeVisible()
    expect(screen.getByRole('button',{name:'Family',exact:true})).toHaveAttribute('aria-pressed','true')
    expect(screen.getByRole('button',{name:/Family: Neighborhood picnic/})).toHaveAttribute('aria-expanded','true')
    expect(screen.getByRole('button',{name:'Saved to plan'})).toHaveAttribute('aria-pressed','true')
    fireEvent.click(screen.getByRole('link',{name:'Saved 1',exact:true}))
    expect(screen.getByRole('heading',{name:'Neighborhood picnic'})).toBeVisible()
    expect(JSON.parse(localStorage.getItem('waxhaw-saved-events'))[0].id).toBe(familyEvent.id)
  })
  it('searches community events as well as resources through the main router', () => {
    mount()
    fireEvent.change(screen.getByLabelText('Search resources and events'),{target:{value:'picnic'}})
    fireEvent.submit(screen.getByLabelText('Search resources and events').closest('form'))
    expect(screen.getByRole('heading',{name:'Find your next step.'})).toBeVisible()
    expect(screen.getByRole('button',{name:/Family: Neighborhood picnic/})).toBeVisible()
    expect(screen.queryByRole('button',{name:/Civic: Waxhaw Board/})).not.toBeInTheDocument()
  })
  it('retains recommendations after auth loads, with chronological and map alternatives', async () => {
    backend.user = {uid:'neighbor-1',email:'test@example.com',name:'Test Neighbor'}
    mount('/events')
    await waitFor(() => expect(screen.getByRole('button',{name:'For you',exact:true})).toHaveAttribute('aria-pressed','true'))
    const rows = () => within(document.getElementById('map-event-list')).getAllByRole('button',{name: /^(Family|Civic):/})
    expect(rows()[0]).toHaveAccessibleName(/Neighborhood picnic|Christmas Parade/)
    expect(screen.getAllByText(/Because you like family/).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button',{name:'All events',exact:true}))
    expect(rows()[0]).toHaveAccessibleName(/Board of Commissioners Regular Meeting/)
    fireEvent.click(screen.getByRole('button',{name:'Explore',exact:true}))
    expect(rows()[0]).toHaveAccessibleName(/Board of Commissioners Regular Meeting/)
    expect(screen.getByRole('link',{name:'Post an event'})).toHaveAttribute('href','/events/new')
    expect(screen.getByRole('link',{name:/Plan an event/})).toHaveAttribute('href','/events/plan')
  })
  it('keeps the real authenticated posting form and backend submission', async () => {
    backend.user = {uid:'neighbor-1',email:'test@example.com',name:'Test Neighbor'}
    backend.publish.mockResolvedValue({ok:true})
    mount('/events/new')
    const title = await screen.findByLabelText('Event title')
    fireEvent.change(title,{target:{value:'Integration test gathering'}})
    fireEvent.change(screen.getByLabelText(/^Description/),{target:{value:'A neighborhood event for everyone.'}})
    fireEvent.change(screen.getByLabelText('Date'),{target:{value:'2026-12-22'}})
    fireEvent.change(screen.getByLabelText('Starts'),{target:{value:'18:00'}})
    fireEvent.change(screen.getByLabelText('Location'),{target:{value:'Waxhaw Town Hall'}})
    fireEvent.submit(title.closest('form'))
    await waitFor(() => expect(backend.publish).toHaveBeenCalledWith(expect.objectContaining({id:'neighbor-1'}),expect.objectContaining({title:'Integration test gathering',category:'Family',location:'Waxhaw Town Hall'})))
    await waitFor(() => expect(screen.getByRole('link',{name:'Post an event'})).toBeVisible())
  })
  it('retains saved community events that have no optional website after reload', () => {
    backend.events = [{...familyEvent, sourceUrl: ''}]
    mount('/events')
    fireEvent.click(screen.getByRole('button',{name:/Family: Neighborhood picnic/}))
    fireEvent.click(screen.getByRole('button',{name:'Save to plan',exact:true}))
    cleanup()
    mount('/saved')
    expect(screen.getByRole('heading',{name:'Neighborhood picnic'})).toBeVisible()
    expect(screen.getByRole('link',{name:'Event link'})).toHaveAttribute('href','/events?event=community-family')
  })
  it('keeps sign-in gating and Spanish navigation in the production shell', () => {
    mount('/events/new')
    expect(screen.getByRole('link',{name:/Sign in or create/})).toHaveAttribute('href','/login?returnTo=%2Fevents%2Fnew')
    fireEvent.click(screen.getByRole('button',{name:'Cambiar a español'}))
    expect(document.documentElement.lang).toBe('es')
    expect(screen.getByRole('button',{name:'Guía local'})).toBeVisible()
  })
})
