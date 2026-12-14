import { describe, expect, it } from 'vitest'
import { ACTIVITIES, cleanFamily, recommendActivities, seasonalContext } from './familyData.js'

describe('calendar-aware family discovery', () => {
  it.each([['2026-12-31','winter'],['2027-01-01','winter'],['2027-03-01','spring'],['2027-06-01','summer'],['2027-09-01','autumn']])('follows the local date %s across year and season boundaries', (date, season) => {
    expect(seasonalContext(date).id).toBe(season)
  })
  it('lets families disable celebrations or preview a season independently', () => {
    expect(seasonalContext('2026-12-25').moment.label).toBe('A season of giving')
    expect(seasonalContext('2026-12-25','auto',false).moment).toBeNull()
    expect(seasonalContext('2026-12-25','summer')).toMatchObject({id:'summer',moment:null})
    expect(seasonalContext('2026-12-25','off')).toMatchObject({id:'off',moment:null})
  })
  it('ranks interests only within the selected time and setting', () => {
    const ideas = recommendActivities({interests:['creative'],setting:'inside',duration:'20'})
    expect(ideas.map(a=>a.id)).toEqual(['make','games'])
    expect(ideas[0].rank).toBe(1)
    expect(recommendActivities({setting:'outside',duration:'15'})).toEqual([])
  })
  it('recovers from invalid local data and only restores known places and activities', () => {
    expect(cleanFamily({interests:['outdoors','outdoors','unknown'],season:'constructor',stops:[null,7,'place:library','bad','park','park'],packed:['Water','Water','bad']})).toEqual({interests:['outdoors'],season:'auto',celebrations:true,stops:['place:library','park'],packed:['Water']})
    expect(cleanFamily(null).stops).toEqual([])
    expect(cleanFamily({stops:[...ACTIVITIES.map(a=>a.id),'place:library']}).stops).toHaveLength(8)
  })
})
