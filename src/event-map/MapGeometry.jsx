import React, { createContext, useContext, useEffect, useMemo } from 'react'
import { CanvasTexture, Shape, SRGBColorSpace } from 'three'
import { MAP_LANDMARKS } from '../eventMapData.js'

const SeasonPalette = createContext('off')
const seasonalTrees = { winter: '#a7c9c3', spring: '#78ad7a', summer: '#548861', autumn: '#c38a4f' }
const seasonalGround = { winter: '#d9e4d9', spring: '#b1cf9e', summer: '#a3c181', autumn: '#c6b28b' }

function Box({ at = [0, 0, 0], size, color, rotation, emissive }) {
  return <mesh position={at} rotation={rotation} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.9} emissive={emissive || '#000000'} emissiveIntensity={emissive ? .65 : 0} /></mesh>
}
function Cylinder({ at, args, color, rotation }) {
  return <mesh position={at} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={args} /><meshStandardMaterial color={color} roughness={.9} /></mesh>
}
function Tree({ x, z, scale = 1, shade = '#6f8655', pine = false }) {
  const season = useContext(SeasonPalette)
  shade = seasonalTrees[season] || shade
  return <group position={[x, .1, z]} scale={scale}>
    <Cylinder at={[0, .3, 0]} args={[.06, .09, .65, 7]} color="#80684a" />
    {pine ? <>{[.65,.95,1.2].map((y,i)=><mesh key={y} position={[0,y,0]} castShadow><coneGeometry args={[.44-i*.1,.65,7]}/><meshStandardMaterial color={shade} roughness={1}/></mesh>)}</> : <><mesh position={[0, .83, 0]} scale={[.9, 1.25, .85]} castShadow><icosahedronGeometry args={[.48, 1]} /><meshStandardMaterial color={shade} roughness={1} /></mesh><mesh position={[-.22, .68, .09]} castShadow><icosahedronGeometry args={[.3, 1]} /><meshStandardMaterial color={shade} roughness={1} /></mesh></>}
  </group>
}
function Route({ points, color = '#dbcfb7', width = .3, y = .09 }) {
  return <group>{points.slice(1).map((end, i) => {
    const start = points[i], dx = end[0] - start[0], dz = end[1] - start[1]
    return <Box key={i} at={[(end[0]+start[0])/2, y, (end[1]+start[1])/2]} size={[width, .025, Math.hypot(dx, dz)]} color={color} rotation={[0, Math.atan2(dx, dz), 0]} />
  })}</group>
}
function Building({ x, z, color = '#c38d68', width = 1.3, height = 1.3, night, civic = false, awning = '#416956' }) {
  const glass = night ? '#e7c078' : '#496d61'
  return <group position={[x, .1, z]}>
    <Box at={[0, height/2, 0]} size={[width, height, .9]} color={color} />
    <Box at={[0, height+.04, 0]} size={[width+.1, .13, 1]} color="#eee3ca" />
    <Box at={[0, height+.12, 0]} size={[width-.12, .03, .76]} color="#7b7d68" />
    <Box at={[0,height-.12,.47]} size={[width+.04,.09,.07]} color="#efdbb3" />
    <Box at={[0,.11,.52]} size={[width+.16,.1,.23]} color="#dac5a2" />
    {[-1, 1].map(side => <group key={side}>
      <Box at={[side*width*.31, height*.68, .46]} size={[.24, .35, .03]} color="#eee6d1" />
      <Box at={[side*width*.31, height*.68, .48]} size={[.17, .27, .025]} color={glass} emissive={night ? glass : null} />
      <Box at={[side*width*.29, .31, .48]} size={[.28, .4, .03]} color={glass} emissive={night ? glass : null} />
    </group>)}
    <Box at={[0, .3, .48]} size={[.22, .53, .05]} color="#315246" />
    {!civic && <><Box at={[0, .65, .65]} size={[width+.05, .09, .42]} color={awning} rotation={[.16, 0, 0]} />{[-.4,-.2,0,.2,.4].filter(x=>Math.abs(x)<width/2).map(x => <Box key={x} at={[x, .703, .65]} size={[.07, .018, .4]} color="#efe7cf" rotation={[.16,0,0]} />)}<Box at={[0,.9,.48]} size={[width*.55,.16,.04]} color="#f4dfae"/><Box at={[width*.32,height+.24,-.22]} size={[.18,.28,.18]} color={color}/></>}
    {civic && <><Box at={[0,.95,.72]} size={[width*.7,.1,.55]} color="#e8ddc4" />{[-.5,.5].map(x=><Cylinder key={x} at={[x,.5,.87]} args={[.045,.06,.9,8]} color="#ede4cf" />)}</>}
  </group>
}
function Tower({ position }) {
  const sign = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#f2e9ce'; ctx.fillRect(0,0,512,128)
    ctx.fillStyle = '#364d40'; ctx.font = 'bold 70px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WAXHAW',256,68)
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; return texture
  }, [])
  useEffect(() => () => sign.dispose(), [sign])
  return <group position={[position[0], .1, position[1]]}>
    {[-.3,.3].flatMap(x=>[-.3,.3].map(z=><Cylinder key={`${x}-${z}`} at={[x,.94,z]} args={[.035,.055,1.9,8]} color="#e9e1cc" />))}
    {[.5,1,1.5].map(y=><group key={y}><Box at={[0,y,.3]} size={[.68,.035,.035]} color="#c0b89e" /><Box at={[0,y,-.3]} size={[.68,.035,.035]} color="#c0b89e" /><Box at={[-.3,y,0]} size={[.035,.035,.68]} color="#c0b89e" /><Box at={[.3,y,0]} size={[.035,.035,.68]} color="#c0b89e" /></group>)}
    <Cylinder at={[0,2.08,0]} args={[.48,.45,.7,24]} color="#eae4d2" />
    <Cylinder at={[0,2.48,0]} args={[0,.5,.18,24]} color="#eae4d2" />
    <Cylinder at={[0,1.72,0]} args={[.49,.49,.05,24]} color="#b4ac93" />
    <mesh position={[.13,2.08,.47]} rotation={[0,.3,0]}><planeGeometry args={[.9,.25]}/><meshStandardMaterial map={sign} roughness={1}/></mesh>
    {[-1,1].map(side=><Box key={side} at={[0,.95,side*.31]} size={[.035,1.8,.035]} rotation={[0,0,side*.35]} color="#c8bfa7"/>)}
  </group>
}
function Park({ place }) {
  const season = useContext(SeasonPalette)
  const [x,z] = place.position
  const small = place.kind === 'small-park'
  const sport = place.kind === 'sports'
  return <group position={[x, 0, z]}>
    <GroundPatch points={small ? [[-.6,-.5],[.6,-.5],[.7,.45],[-.7,.5]] : [[-1.5,-.9],[1.1,-1.05],[1.65,-.3],[1.3,.95],[-1.4,1]]} color={seasonalGround[season] || (sport ? '#99b575' : '#94b77b')} y={.08}/>
    {sport ? <>
      <Box at={[0,.12,0]} size={[1.5,.025,.95]} color="#789960" />
      {[-.75,.75].map(x=><Box key={x} at={[x,.145,0]} size={[.035,.015,.95]} color="#eeedcb" />)}
      {[-.48,.48].map(z=><Box key={z} at={[0,.145,z]} size={[1.5,.015,.035]} color="#eeedcb" />)}
      <Box at={[0,.145,0]} size={[.025,.015,.95]} color="#eeedcb" />
      {[-.73,.73].map(x=><group key={x} position={[x,.16,0]}><Box at={[0,.17,-.2]} size={[.035,.35,.035]} color="#f4eacb"/><Box at={[0,.17,.2]} size={[.035,.35,.035]} color="#f4eacb"/><Box at={[0,.34,0]} size={[.035,.035,.43]} color="#f4eacb"/></group>)}
    </> : <>
      <Route points={[[-.7,.5],[-.3,.2],[.35,.1],[.8,-.45]]} width={.17} color="#e8dbc0" y={.13} />
      {!small && <group position={[.5,.12,-.3]}><Cylinder at={[0,.05,0]} args={[.38,.4,.1,8]} color="#d7c8a8" />{[-.22,.22].flatMap(x=>[-.22,.22].map(z=><Cylinder key={`${x}-${z}`} at={[x,.35,z]} args={[.025,.03,.55,6]} color="#eadfc4" />))}<Cylinder at={[0,.72,0]} args={[0,.52,.3,8]} color="#bb7953" /></group>}
    </>}
    <Tree x={small ? -.4 : -.9} z={-.45} scale={small ? .55 : .8} /><Tree x={small ? .4 : 1} z={.5} scale={small ? .6 : .7} />
    {!small && <><Tree x={-1.3} z={.7} scale={.7} shade="#4d855e"/><Tree x={1.3} z={-.6} scale={.65} shade="#c59a56"/><Bench x={-.5} z={.7}/><Flowers x={1.15} z={.2}/></>}
    {small && <group position={[0,.12,0]}><Box at={[0,.3,0]} size={[.45,.04,.1]} color="#e6b768"/><Cylinder at={[0,.15,0]} args={[.04,.06,.3,6]} color="#9b6550"/></group>}
  </group>
}

function GroundPatch({ points, color, y = .04, depth = 0 }) {
  const shape = useMemo(() => { const s = new Shape(); points.forEach(([x,z],i)=>i ? s.lineTo(x,-z) : s.moveTo(x,-z)); s.closePath(); return s }, [points])
  return <mesh position={[0,y,0]} rotation={[-Math.PI/2,0,0]} receiveShadow castShadow={depth > 0}>{depth ? <extrudeGeometry args={[shape,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.15,bevelThickness:.12}]} /> : <shapeGeometry args={[shape]}/>}<meshStandardMaterial color={color} roughness={1}/></mesh>
}
function Bench({ x, z }) { return <group position={[x,.12,z]}><Box at={[0,.18,0]} size={[.42,.07,.18]} color="#b9754b"/><Box at={[0,.33,-.07]} size={[.42,.18,.04]} color="#b9754b"/>{[-.15,.15].map(x=><Box key={x} at={[x,.1,0]} size={[.035,.2,.15]} color="#47614c"/>)}</group> }
function Flowers({ x, z }) { return <group position={[x,.1,z]}><Cylinder at={[0,.08,0]} args={[.15,.1,.16,7]} color="#b57450"/>{[-.08,0,.08].map((n,i)=><mesh key={n} position={[n,.25,i%2*.08]}><icosahedronGeometry args={[.09,0]}/><meshStandardMaterial color={['#f3bb57','#e5916a','#e6c97e'][i]}/></mesh>)}</group> }
function Lamp({ x, z, night }) { return <group position={[x,.1,z]}><Cylinder at={[0,.43,0]} args={[.025,.045,.86,7]} color="#375e50"/><Box at={[0,.9,0]} size={[.15,.2,.15]} color="#f7d58b" emissive={night ? '#ffd78c' : null}/><Cylinder at={[0,1.03,0]} args={[0,.13,.12,6]} color="#375e50"/></group> }
function House({ x, z, color, roof, rotate = 0 }) { return <group position={[x,.12,z]} rotation={[0,rotate,0]}><Box at={[0,.34,0]} size={[.75,.68,.7]} color={color}/><Cylinder at={[0,.82,0]} args={[.6,.6,.85,3]} rotation={[0,0,Math.PI/2]} color={roof}/><Box at={[0,.23,.36]} size={[.17,.4,.025]} color="#375b51"/><Box at={[.23,.4,.36]} size={[.16,.19,.025]} color="#eee2b9"/></group> }
function Car({ x, z, color, rotation = Math.PI/2 }) { return <group position={[x,.22,z]} rotation={[0,rotation,0]}><Box at={[0,.12,0]} size={[.3,.19,.65]} color={color}/><Box at={[0,.25,-.03]} size={[.25,.16,.31]} color={color}/><Box at={[0,.26,.14]} size={[.21,.11,.02]} color="#597f7d"/>{[-.16,.16].flatMap(x=>[-.19,.19].map(z=><Cylinder key={`${x},${z}`} at={[x,.03,z]} args={[.075,.075,.04,10]} rotation={[0,0,Math.PI/2]} color="#384b41"/>))}</group> }
function Footbridge() { return <group position={[2.65,.1,3]}><Box at={[0,.65,0]} size={[.4,.1,1.65]} color="#b79765"/>{[-.23,.23].map(x=><group key={x}><Box at={[x,.88,0]} size={[.04,.05,1.7]} color="#d5c199"/>{[-.7,-.35,0,.35,.7].map(z=><Box key={z} at={[x,.76,z]} size={[.035,.3,.035]} color="#d5c199"/>)}</group>)}{[-.6,.6].map(z=><Box key={z} at={[0,.33,z]} size={[.15,.65,.12]} color="#8e7653"/>)}</group> }
function Train() { return <group position={[-6.5,.24,3.33]} rotation={[0,.04,0]}><Box at={[0,.22,0]} size={[1.2,.35,.36]} color="#31756c"/><Box at={[.32,.51,0]} size={[.38,.3,.36]} color="#31756c"/><Box at={[.32,.55,.19]} size={[.23,.15,.015]} color="#d9e5cd"/><Box at={[-.15,.3,.19]} size={[.6,.09,.025]} color="#e8bf65"/><Box at={[-1.22,.25,0]} size={[1,.46,.38]} color="#b97146"/>{[-1.5,-1,-.4,.4].flatMap(x=>[-.2,.2].map(z=><Cylinder key={`${x},${z}`} at={[x,.03,z]} args={[.09,.09,.05,10]} rotation={[Math.PI/2,0,0]} color="#374f41"/>))}</group> }
function Neighbor({ x, z, color }) { return <group position={[x,.15,z]}><Cylinder at={[0,.15,0]} args={[.055,.075,.23,7]} color={color}/><mesh position={[0,.32,0]}><icosahedronGeometry args={[.07,1]}/><meshStandardMaterial color="#b78762"/></mesh></group> }

export default function MapGeometry({ night, season = 'off' }) {
  const rail = [[-9.3,3.4],[-5,3.3],[0,3.1],[6,2.7],[9.3,2.4]]
  return <SeasonPalette.Provider value={season}><group>
    <GroundPatch points={[[-10.7,-5.5],[-8.5,-7.4],[-3,-8.6],[2.4,-8.9],[6.2,-7],[9.7,-3.5],[10.5,.8],[8.9,4.5],[5.6,7.3],[.7,7.9],[-4.8,6.6],[-9.7,3.9],[-11,-.5]]} color="#c9b493" y={-.5} depth={.42}/>
    <GroundPatch points={[[-10.7,-5.5],[-8.5,-7.4],[-3,-8.6],[2.4,-8.9],[6.2,-7],[9.7,-3.5],[10.5,.8],[8.9,4.5],[5.6,7.3],[.7,7.9],[-4.8,6.6],[-9.7,3.9],[-11,-.5]]} color={seasonalGround[season] || '#aac68b'} y={.045}/>
    <GroundPatch points={[[-10,-5.3],[-8,-6.8],[-6.9,-5.2],[-7,-2.8],[-9,-1.9],[-10.3,-3]]} color="#91ad7c"/>
    <GroundPatch points={[[4,-6.8],[6,-6.1],[8.8,-3.4],[7.4,-1],[5.7,-2.3]]} color="#a5bb8b"/>
    <GroundPatch points={[[-3,1.4],[4.8,.8],[5.5,4.6],[-3,4.8]]} color="#d9c49e"/>
    <Route points={[[-5.7,-5.1],[-5.7,-4.2],[-5,-3],[-4,-.5],[-1,1.6],[1,2.7]]} width={.62} color="#eee0bd"/>
    <Route points={[[1.6,3],[1.3,0],[.6,-3],[.3,-5.2],[1.05,-7.1],[2,-8.3]]} width={.58} color="#eee0bd"/>
    <Route points={[[-8,-5.1],[-5.7,-4.9],[-2,-4.9],[.3,-5.2],[3.5,-5.6]]} width={.25} />
    <Route points={[[-9.8,-5.2],[-8.4,-4.9],[-8,-3.8],[-6.8,-3.2],[-6.3,-2.3],[-5.4,-1.9],[-5.2,-1.2],[-5.8,-.5],[-6.9,.1],[-7,1.4],[-8.1,2.9],[-9.3,3.6]]} width={.52} color="#ddd7b7"/>
    <Route points={[[-9.8,-5.2],[-8.4,-4.9],[-8,-3.8],[-6.8,-3.2],[-6.3,-2.3],[-5.4,-1.9],[-5.2,-1.2],[-5.8,-.5],[-6.9,.1],[-7,1.4],[-8.1,2.9],[-9.3,3.6]]} width={.33} color="#6caaae" y={.12}/>
    <Route points={rail.map(([x,z])=>[x,z-.43])} width={.35} />
    <Route points={rail.map(([x,z])=>[x,z+.45])} width={.35} />
    <Route points={rail} width={.4} color="#ac9e82" y={.11} />
    {Array.from({length:61},(_,i)=>{const x=-9.3+i*.31;return <Box key={i} at={[x,.15,3.11-x*.05]} size={[.07,.045,.34]} color="#7a705b" />})}
    {[-.12,.12].map(offset=><Route key={offset} points={rail.map(([x,z])=>[x,z+offset])} width={.035} color="#59675c" y={.18} />)}
    <Route points={[[.8,3.5],[1,4.3],[1.2,5.4]]} width={.25} />
    {[-2.6,-1.3,0,1.3].map((x,i)=><Building key={x} x={x} z={1.8} width={1.14} height={[1.05,1.6,1.3,1.75][i]} color={['#b85c43','#d3a164','#ac5942','#d4b37d'][i]} awning={['#396c5b','#a5553d','#436c81','#47795b'][i]} night={night} />)}
    <Building x={4.2} z={1.7} width={1.2} height={1.2} color="#be835e" awning="#a55238" night={night} />
    <Building x={-2.1} z={4.3} width={.9} height={.9} color="#ccab72" night={night}/>
    <Tower position={MAP_LANDMARKS.find(p=>p.id==='water-tower').position} />
    <Building x={-5.7} z={-4.2} width={2.15} height={1.35} civic color="#c5a880" night={night} />
    <Building x={1.05} z={-7.1} width={2.4} height={.9} civic color="#c3ba97" night={night} />
    <Box at={[1.05,.12,-6.2]} size={[2.8,.07,.6]} color="#e7d8b4"/>
    <Box at={[-5.7,.12,-3.3]} size={[2.6,.08,.65]} color="#e7d8b4"/>
    <Route points={[[3,-5],[4.7,-4.1],[5.7,-2.4],[5.1,-.4],[3.3,.5]]} width={.32} color="#e5d7b3"/>
    <Route points={[[-4,4.1],[-3.4,5.7],[-1,6.3],[1.2,5.4]]} width={.25} color="#e5d7b3"/>
    {[[3.4,-4.5,'#ddbd89','#9d6752'],[4.7,-2.8,'#c9ab8b','#597267'],[3.7,-1.3,'#dbad86','#b07050'],[-3.4,5,'#ccab7a','#65745f'],[-1.5,6,'#dbb69b','#a97553']].map(([x,z,color,roof])=><House key={`${x},${z}`} x={x} z={z} color={color} roof={roof}/>)}
    <Car x={-3.9} z={2.8} color="#bc6c48"/><Car x={5.1} z={3.2} color="#e8bf65" rotation={-Math.PI/2}/><Car x={.65} z={-3.5} color="#779fa4" rotation={.1}/>
    {[[-2.9,2.5],[.2,2.5],[4.8,2.3],[-5,-3.3],[1.8,-6.2]].map(([x,z])=><Lamp key={`${x},${z}`} x={x} z={z} night={night}/>)}
    <Bench x={-1.4} z={2.45}/><Flowers x={-.5} z={2.45}/><Flowers x={3.5} z={2.2}/><Bench x={1.2} z={-6.15}/>
    {MAP_LANDMARKS.filter(p=>p.kind.includes('park') || p.kind==='sports').map(place=><Park key={place.id} place={place} />)}
    {/* Sparse trees leave the actual landmarks, roads and lights legible. */}
    {[[-8.8,-6.2],[-7.7,-7],[-4,-7],[-2,-6.9],[3.8,-7.5],[5,-6.5],[7,-5.7],[7.8,-3.2],[6,-1.5],[-9,1.2],[-8,3.9],[-6,5],[-3.5,6],[4.5,6],[6.5,5.2],[8.2,3.7],[-1.7,-2.8],[-2.1,-1.4],[4,-3.8],[-9,-4],[-9.2,-3],[-8.8,-2.4],[-7.2,-5.7],[-3,-6.7],[6,-5],[6.9,-4],[7.7,-2.5],[8,-1],[7.7,.2],[3.3,5.6],[4,6.4],[-4.3,5.8]].map(([x,z],i)=><Tree key={i} x={x} z={z} scale={.6+(i%4)*.16} pine={i%4===0} shade={['#47765c','#859857','#c5a15d','#638953'][i%4]} />)}
    <Footbridge/>
    <Train/>
    <Neighbor x={-.75} z={2.5} color="#bb6b42"/><Neighbor x={.35} z={5.7} color="#4b7995"/><Neighbor x={-.1} z={5.8} color="#d3a243"/>
  </group></SeasonPalette.Provider>
}
