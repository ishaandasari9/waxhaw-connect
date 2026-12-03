import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, MoveHorizontal, RotateCcw, RotateCw, Sun, Moon, Leaf, MapPin } from 'lucide-react'
import * as THREE from 'three'
import { buildTown } from './buildTown.js'

export default function Town({ reducedMotion, onExplore }) {
  const host = useRef(null)
  const api = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [evening, setEvening] = useState(false)
  const motion = useRef(reducedMotion)
  useEffect(() => { motion.current = reducedMotion; api.current?.render() }, [reducedMotion])
  useEffect(() => {
    const container = host.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) }
    catch { setFailed(true); return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.35
    renderer.setClearColor(0xf7f5ef, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-9, 9, 7, -7, .1, 100)
    camera.position.set(13, 11, 17)
    camera.lookAt(0, 1.35, 0)
    const ambient = new THREE.HemisphereLight('#fff7e4', '#7b846c', 3.2); scene.add(ambient)
    const sun = new THREE.DirectionalLight('#fff1d5', 4.2)
    sun.position.set(-5, 12, 7); sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: .1, far: 40 })
    sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 4
    scene.add(sun)
    const { town, textures } = buildTown(); scene.add(town)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.ShadowMaterial({ opacity: .13 }))
    shadow.rotation.x = -Math.PI/2; shadow.position.y = -.58; shadow.receiveShadow = true; scene.add(shadow)
    let targetAngle = -.08, pointerOffset = 0, frame = 0, visible = true, disposed = false
    town.rotation.y = targetAngle
    const render = () => {
      frame = 0
      if (disposed || !visible || document.hidden) return
      const target = targetAngle + pointerOffset
      town.rotation.y = motion.current ? targetAngle : THREE.MathUtils.lerp(town.rotation.y, target, .12)
      renderer.render(scene, camera)
      if (!motion.current && Math.abs(town.rotation.y - target) > .00015) frame = requestAnimationFrame(render)
    }
    const requestRender = () => { if (!frame && !disposed) frame = requestAnimationFrame(render) }
    const resize = () => {
      const width = container.clientWidth, height = container.clientHeight
      if (!width || !height) return
      const aspect = width / height
      const viewHeight = Math.max(12.4, 17 / aspect)
      camera.left = -viewHeight * aspect / 2; camera.right = viewHeight * aspect / 2
      camera.top = viewHeight / 2; camera.bottom = -viewHeight / 2
      camera.updateProjectionMatrix(); renderer.setSize(width, height); requestRender()
    }
    const pointerMove = (event) => {
      if (event.pointerType !== 'mouse' || motion.current) return
      const rect = container.getBoundingClientRect()
      pointerOffset = ((event.clientX - rect.left) / rect.width - .5) * .10
      requestRender()
    }
    const pointerLeave = () => { pointerOffset = 0; requestRender() }
    const contextLost = (event) => { event.preventDefault(); setFailed(true) }
    const visibilityChange = () => { if (!document.hidden) requestRender() }
    const observer = new ResizeObserver(resize); observer.observe(container)
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) requestRender() }); intersection.observe(container)
    container.addEventListener('pointermove', pointerMove)
    container.addEventListener('pointerleave', pointerLeave)
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    document.addEventListener('visibilitychange', visibilityChange)
    api.current = {
      rotate: (direction, instant = false) => { targetAngle += direction * .27; pointerOffset = 0; if (instant || motion.current) town.rotation.y = targetAngle; requestRender() },
      reset: (instant = false) => { targetAngle = -.08; if (instant || motion.current) town.rotation.y = targetAngle; requestRender() },
      light: (night) => {
        sun.color.set(night ? '#ffb873' : '#fff1d5'); sun.intensity = night ? 2.8 : 4.2
        ambient.color.set(night ? '#c0cbd9' : '#fff7e4'); ambient.intensity = night ? 1.7 : 3.2
        renderer.toneMappingExposure = night ? 1.05 : 1.35
        requestRender()
      },
      render: requestRender,
    }
    resize(); setReady(true)
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect(); api.current = null
      container.removeEventListener('pointermove', pointerMove); container.removeEventListener('pointerleave', pointerLeave)
      document.removeEventListener('visibilitychange', visibilityChange)
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      const geometries = new Set(), materials = new Set()
      scene.traverse((obj) => { if (obj.geometry) geometries.add(obj.geometry); if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => materials.add(m)) })
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose())
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])
  function changeLight() { setEvening(value => { api.current?.light(!value); return !value }) }
  return <div className={`town-stage ${evening ? 'town-stage--evening' : ''}`}>
    <div className="town-corner"><span className="tiny-star">✳</span> A SMALL TOWN. A BIG HEART.</div>
    <div ref={host} className="town-canvas" role="img" aria-label="Interactive architectural miniature inspired by Waxhaw, with downtown storefronts, a water tower, trees and a community house." />
    {failed && <div className="town-fallback"><Leaf size={56}/><h3>Rooted in community.</h3><p>Discover the people and places that make Waxhaw home.</p><button className="text-link" onClick={() => onExplore('community')}>Explore community resources <ArrowUpRight size={18}/></button></div>}
    {!ready && !failed && <div className="town-loading" role="status">Putting the town together…</div>}
    {ready && !failed && <>
      <button className="town-pin town-pin--park" onClick={() => onExplore('community')}><span><Leaf size={14}/></span> Room to explore <ArrowUpRight size={13}/></button>
      <button className="town-pin town-pin--main" onClick={() => onExplore('education')}><span><MapPin size={14}/></span> Places to connect <ArrowUpRight size={13}/></button>
      <div className="town-controls"><span><MoveHorizontal size={14}/> A different perspective</span><div><button aria-label="Turn town left" onClick={e => api.current?.rotate(-1, e.detail === 0)}><RotateCcw size={16}/></button><button aria-label="Reset town view" onClick={e => api.current?.reset(e.detail === 0)}>Reset</button><button aria-label="Turn town right" onClick={e => api.current?.rotate(1, e.detail === 0)}><RotateCw size={16}/></button><i/><button aria-label={evening ? 'Show town in daylight' : 'Show town at golden hour'} aria-pressed={evening} onClick={changeLight}>{evening ? <Moon size={16}/> : <Sun size={17}/>}</button></div></div>
    </>}
    <span className="town-caption">AN ILLUSTRATED WAXHAW, NC · NOT A MAP</span>
  </div>
}
