import React, { useEffect, useLayoutEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, CanvasTexture, PCFShadowMap, SRGBColorSpace } from 'three'
import MapGeometry from './MapGeometry.jsx'
import { categoryStyle, MAP_CAMERA, mapFrustum } from '../eventMapData.js'

function CameraAndLifecycle({ onReady, onFailure }) {
  const { camera, size, gl, invalidate } = useThree()
  useLayoutEffect(() => {
    const { width, height } = mapFrustum(size.width / size.height)
    camera.left = -width/2; camera.right = width/2; camera.top = height/2; camera.bottom = -height/2
    camera.position.set(...MAP_CAMERA.position); camera.lookAt(...MAP_CAMERA.target)
    camera.updateProjectionMatrix(); invalidate()
  }, [camera, size.width, size.height, invalidate])
  useEffect(() => {
    gl.domElement.setAttribute('aria-hidden', 'true')
    const lost = event => { event.preventDefault(); onFailure() }
    gl.domElement.addEventListener('webglcontextlost', lost)
    onReady()
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onReady, onFailure])
  // A dev-only observation point for checking that the demand renderer idles.
  useFrame(() => {
    if (import.meta.env.DEV) gl.domElement.dataset.renderCount = String(Number(gl.domElement.dataset.renderCount || 0) + 1)
  })
  return null
}

function EventLights({ groups, selectedId, night }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')
    const glow = ctx.createRadialGradient(32,32,0,32,32,32)
    glow.addColorStop(0,'rgba(255,255,255,1)'); glow.addColorStop(.2,'rgba(255,255,255,.65)'); glow.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle = glow; ctx.fillRect(0,0,64,64)
    const result = new CanvasTexture(canvas); result.colorSpace = SRGBColorSpace
    return result
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return groups.map(group => {
    const selected = group.events.some(event => event.id === selectedId)
    const color = categoryStyle(group.events.find(event=>event.id===selectedId)?.category || group.events[0].category).color
    const energy = group.brightness
    return <group key={group.id} position={[group.position[0],1.3,group.position[1]]}>
      <sprite scale={[night ? 2.2 : 1.4, night ? 2.2 : 1.4, 1]}><spriteMaterial map={texture} color={color} opacity={.25+energy*.75} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
      <mesh><sphereGeometry args={[selected ? .19 : .14,12,8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={(night ? 4 : 1)*energy} toneMapped={false} /></mesh>
      {night && <pointLight color={color} intensity={3*energy} distance={3} decay={2} />}
      {selected && <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.12,0]}><ringGeometry args={[.38,.46,32]} /><meshBasicMaterial color={color} transparent opacity={.85} toneMapped={false} /></mesh>}
    </group>
  })
}

export default function MapScene({ groups, selectedId, night, visible, onReady, onFailure, season }) {
  return <Canvas orthographic frameloop={visible ? 'demand' : 'never'} dpr={[1,1.5]} shadows={{ type: PCFShadowMap }}
    camera={{ position: MAP_CAMERA.position, near: .1, far: 100 }}
    gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    fallback={<span>Use the event list to explore every event.</span>}>
    <CameraAndLifecycle onReady={onReady} onFailure={onFailure} />
    <hemisphereLight args={[night ? '#bacde2' : '#fff5df', night ? '#25322a' : '#879269', night ? .85 : 1.7]} />
    <directionalLight color={night ? '#a8bdd6' : '#fff0d4'} intensity={night ? 1 : 2.3} position={[-7,17,12]} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={15} shadow-camera-bottom={-15} shadow-normalBias={.035} />
    <MapGeometry night={night} season={season} />
    <EventLights groups={groups} selectedId={selectedId} night={night} />
  </Canvas>
}
