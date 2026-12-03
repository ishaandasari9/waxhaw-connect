import { describe, it, expect } from 'vitest'
import { OrthographicCamera, Vector3 } from 'three'
import { eventBrightness, eventPlace, filterMapEvents, groupEventsByPlace, MAP_CAMERA, MAP_LANDMARKS, mapFrustum, projectMapPoint } from './eventMapData.js'
import { expandEvents } from './eventUtils.js'
import { events } from './data.js'

const event = (id, date, extra = {}) => ({ id, title: id, date, time: '6:30 PM', category: 'Civic', location: 'Waxhaw Town Hall', ...extra })
describe('event finder dates and search', () => {
  it('uses the end of Sunday for this week across a year boundary', () => {
    const rows = [event('past','2026-12-30'),event('today','2026-12-31'),event('sun','2027-01-03'),event('mon','2027-01-04')]
    expect(filterMapEvents(rows,{today:'2026-12-31',range:'This week'}).map(e=>e.id)).toEqual(['today','sun'])
    expect(filterMapEvents(rows,{today:'2027-01-03',range:'This week'}).map(e=>e.id)).toEqual(['sun'])
  })
  it('uses calendar month boundaries including leap day', () => {
    const rows = [event('feb','2028-02-29'),event('mar','2028-03-01')]
    expect(filterMapEvents(rows,{today:'2028-02-28',range:'This month'}).map(e=>e.id)).toEqual(['feb'])
  })
  it('combines search, category and dates, then orders clock times', () => {
    const rows = [event('later','2026-12-08',{time:'7:00 PM'}),event('early','2026-12-08',{time:'9:00 AM'}),event('excluded','2026-12-08',{category:'Family'}),event('invalid',undefined)]
    expect(filterMapEvents(rows,{today:'2026-12-01',category:'Civic',query:' WAXHAW hall ',range:'This month'}).map(e=>e.id)).toEqual(['early','later'])
  })
  it('keeps recurring meetings available after the original seed dates', () => {
    const expanded = expandEvents(events,{today:'2026-11-26'})
    const rows = filterMapEvents(expanded,{today:'2026-11-26'})
    expect(rows.filter(e=>e.recurrence || e.id.includes('2026-12')).length).toBeGreaterThan(0)
  })
})
describe('trustworthy map locations', () => {
  it('groups known venue aliases and preserves every event and category', () => {
    const rows = [event('meeting','2026-12-08'),event('class','2026-12-10',{category:'Learning',location:'Waxhaw Town Hall, 4218 Waxhaw-Marvin Road'}),event('parade','2026-12-13',{location:'Downtown Waxhaw',category:'Family'})]
    const {groups} = groupEventsByPlace(rows,'2026-12-01')
    expect(groups).toHaveLength(2)
    expect(groups[0].events.map(e=>e.id)).toEqual(['meeting','class'])
    expect(groups[0].categories).toEqual(['Civic','Learning'])
  })
  it('never invents pins for ZIP centers, confidential or out-of-area venues', () => {
    expect(eventPlace({location:'Waxhaw, NC 28173'})).toBeNull()
    expect(eventPlace({location:'Waxhaw Town Hall Annex'})).toBeNull()
    expect(eventPlace({location:'Waxhaw Town Hall',confidentialLocation:true})).toBeNull()
    expect(eventPlace({address:'123 Main St'}, {'123 Main St':{lat:35.2,lng:-80.8}})).toBeNull()
    expect(groupEventsByPlace([event('unknown','2026-12-08',{location:'TBA'})],'2026-12-01').unlocated).toHaveLength(1)
  })
  it('maps the corrected library address and exact known geocodes', () => {
    expect(eventPlace({address:'1720 Cuthbertson Road, Waxhaw, NC 28173'}).id).toBe('library')
    const place = eventPlace({address:'123 Main Street'}, {'123 Main Street':{lat:34.925,lng:-80.744}})
    expect(place.position.every(Number.isFinite)).toBe(true)
  })
  it('preserves the north/south and east/west relationships of landmarks', () => {
    const get = id => MAP_LANDMARKS.find(p=>p.id===id)
    expect(get('library').position[1]).toBeLessThan(get('town-hall').position[1])
    expect(get('town-hall').position[0]).toBeLessThan(get('downtown').position[0])
    expect(get('downtown-park').position[1]).toBeGreaterThan(get('downtown').position[1])
  })
})
describe('event lights', () => {
  it('dims with distance in days without vanishing, including the DST boundary', () => {
    const today='2026-10-31'
    const values=['2026-10-31','2026-11-01','2026-11-30','2027-06-01'].map(date=>eventBrightness({date},today))
    expect(values[0]).toBe(1)
    for(let i=1;i<values.length;i++) expect(values[i]).toBeLessThan(values[i-1])
    expect(values.at(-1)).toBeGreaterThanOrEqual(.22)
  })
  it('projects accessible DOM markers onto the same pixel as the 3D camera', () => {
    for(const aspect of [358/310,768/400,804/440]) {
      const {width,height}=mapFrustum(aspect)
      const camera=new OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,100)
      camera.position.set(...MAP_CAMERA.position);camera.lookAt(...MAP_CAMERA.target);camera.updateMatrixWorld()
      for(const place of MAP_LANDMARKS) {
        const p=new Vector3(place.position[0],1.3,place.position[1]).project(camera)
        const screen=projectMapPoint(place.position,aspect)
        expect(parseFloat(screen.left)).toBeCloseTo((p.x+1)*50,5)
        expect(parseFloat(screen.top)).toBeCloseTo((1-p.y)*50,5)
      }
    }
  })
})
