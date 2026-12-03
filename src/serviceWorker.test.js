import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8')
function worker({offline=false}={}) {
  const handlers={}, store=new Map()
  const cache={addAll:vi.fn(async paths=>paths.forEach(path=>store.set(path,new Response(path)))),match:vi.fn(async path=>store.get(path))}
  const caches={open:vi.fn(async()=>cache),keys:vi.fn(async()=>['unrelated-cache','waxhaw-connect-old','waxhaw-connect-test']),delete:vi.fn(async()=>true)}
  const fetch=vi.fn(async request=>{if(offline)throw Error('offline');return new Response(request.url || request)})
  const self={__BUILD_ID:'test',__PRECACHE:['/town-preview.html','/assets/MapScene-test.js'],location:{origin:'https://example.com'},addEventListener:(name,fn)=>{handlers[name]=fn},skipWaiting:vi.fn(),clients:{claim:vi.fn()}}
  runInNewContext(source,{self,caches,fetch,URL,Response,importScripts:vi.fn()})
  const dispatch=async(name,props={})=>{let result;handlers[name]({...props,waitUntil:p=>{result=p},respondWith:p=>{result=p}});return await result}
  return {cache,caches,fetch,store,self,dispatch}
}
const request=(path,mode='navigate')=>({url:'https://example.com'+path,method:'GET',mode})
describe('offline demo cache',()=>{
  it('installs all emitted assets, including the lazy scene',async()=>{
    const w=worker();await w.dispatch('install')
    expect(w.cache.addAll.mock.calls[0][0]).toContain('/assets/MapScene-test.js')
    expect(w.self.skipWaiting).toHaveBeenCalledOnce()
  })
  it('keeps the correct preview offline, including query parameters',async()=>{
    const w=worker({offline:true});await w.dispatch('install')
    expect(await (await w.dispatch('fetch',{request:request('/town-preview.html?view=home')})).text()).toBe('/town-preview.html')
    expect(await (await w.dispatch('fetch',{request:request('/events')})).text()).toBe('/')
  })
  it('serves cached 3D without a network request and never replaces missing JS with HTML',async()=>{
    const w=worker({offline:true});await w.dispatch('install')
    expect(await (await w.dispatch('fetch',{request:request('/assets/MapScene-test.js','cors')})).text()).toBe('/assets/MapScene-test.js')
    expect(w.fetch).not.toHaveBeenCalled()
    w.store.delete('/assets/MapScene-test.js')
    await expect(w.dispatch('fetch',{request:request('/assets/MapScene-test.js','cors')})).rejects.toThrow('offline')
  })
  it('leaves API requests alone and cleans up only its own old caches',async()=>{
    const w=worker();expect(await w.dispatch('fetch',{request:request('/api/profile','cors')})).toBeUndefined()
    expect(w.fetch).not.toHaveBeenCalled()
    await w.dispatch('activate')
    expect(w.caches.delete.mock.calls).toEqual([['waxhaw-connect-old']])
  })
})
