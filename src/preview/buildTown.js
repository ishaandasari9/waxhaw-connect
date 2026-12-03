import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// A small architectural model inspired by Waxhaw, rather than a geographic map.
// Every piece is local geometry; the scene requires no external models or textures.
export function buildTown() {
  const town = new THREE.Group()
  const materials = new Map()
  const textures = []
  const mat = (color) => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .86 }))
    return materials.get(color)
  }
  const colors = { cream: '#e4ddc9', trim: '#f1ead8', green: '#315849', dark: '#213e34', leaf: '#66845a', clay: '#b56845', brick: '#a95d45', gold: '#cea967', road: '#c8c2ae', glass: '#3e6158' }
  function mesh(geometry, color, x, y, z, parent = town) {
    const item = new THREE.Mesh(geometry, typeof color === 'string' ? mat(color) : color)
    item.position.set(x, y, z)
    item.castShadow = true
    item.receiveShadow = true
    parent.add(item)
    return item
  }
  function box(w, h, d, color, x, y, z, parent = town, radius = 0) {
    return mesh(radius ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d), color, x, y, z, parent)
  }
  function cylinder(r1, r2, h, color, x, y, z, parent = town, segments = 16) {
    return mesh(new THREE.CylinderGeometry(r1, r2, h, segments), color, x, y, z, parent)
  }
  function beam(a, b, radius, color, parent = town) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b)
    const beamMesh = cylinder(radius, radius, start.distanceTo(end), color, 0, 0, 0, parent, 8)
    beamMesh.position.copy(start.clone().add(end).multiplyScalar(.5))
    beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(start).normalize())
    return beamMesh
  }
  function lettering(text, w, h, x, y, z, bg = colors.green, ink = colors.trim, parent = town) {
    const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 192
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 768, 192)
    ctx.fillStyle = ink; ctx.font = '600 66px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(text, 384, 104, 708)
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; textures.push(texture)
    return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture, roughness: .9 }), x, y, z, parent)
  }

  box(12.8, .52, 10.5, colors.cream, 0, -.28, 0, town, .15)
  box(12.62, .10, 10.32, '#a4ad7e', 0, .01, 0, town, .08)
  // Main Street, sidewalks, plaza and the rail line.
  box(12.4, .04, 1.42, colors.road, 0, .095, .75)
  box(12.4, .10, .35, colors.trim, 0, .13, -.12)
  box(12.4, .10, .35, colors.trim, 0, .13, 1.61)
  box(.8, .04, 8.9, '#e2dbc8', .15, .10, -.1)
  box(4.75, .035, 3.2, '#d3cfb5', 3.2, .105, -2.05)
  box(12.45, .045, .95, '#a89d86', 0, .11, 3.83)
  for (let i = -6; i <= 6; i += .33) box(.12, .07, .82, '#776b57', i, .16, 3.83)
  for (const z of [3.55, 4.1]) box(12.55, .065, .065, '#626b60', 0, .205, z)
  for (let i = -5.8; i < 6; i += 1.2) box(.52, .01, .045, '#eee6ce', i, .121, .76)
  for (let i = 0; i < 5; i++) box(.55, .016, .14, colors.trim, .15, .13, .24 + i * .25)

  function storefront(x, z, w, h, color, name, awning) {
    const building = new THREE.Group(); town.add(building); building.position.set(x, .15, z)
    box(w, h, 1.65, color, 0, h / 2, 0, building, .025)
    box(w + .13, .14, 1.8, colors.trim, 0, h + .025, 0, building)
    box(w - .14, .06, 1.45, '#686b59', 0, h + .115, 0, building)
    for (const side of [-1, 1]) box(.11, .26, 1.8, color, side * w / 2, h + .15, 0, building)
    box(w, .20, .15, color, 0, h + .20, -.79, building)
    box(w + .06, .12, 1.73, colors.trim, 0, 1.19, 0, building)
    const columns = w > 1.8 ? 3 : 2
    for (let i = 0; i < columns; i++) {
      const px = -w * .33 + i * w * .66 / (columns - 1)
      for (let row = 1.63; row < h - .23; row += .88) {
        box(.40, .64, .08, colors.trim, px, row, .849, building)
        box(.28, .49, .04, colors.glass, px, row, .899, building)
        box(.32, .035, .025, colors.trim, px, row, .926, building)
        box(.49, .065, .14, colors.trim, px, row - .36, .875, building)
      }
    }
    for (const px of [-w * .29, w * .29]) {
      box(w * .32, .75, .075, colors.trim, px, .55, .858, building)
      box(w * .27, .65, .03, colors.glass, px, .55, .908, building)
    }
    box(.32, .86, .06, colors.dark, 0, .48, .917, building)
    box(.026, .06, .025, colors.gold, .10, .42, .954, building)
    const canopy = box(w + .08, .10, .68, awning, 0, 1.09, 1.075, building)
    canopy.rotation.x = .17
    box(w + .08, .16, .055, awning, 0, .99, 1.39, building)
    for (let i = -w / 2; i < w / 2; i += .28) {
      const stripe = box(.12, .014, .68, colors.trim, i, 1.147, 1.075, building); stripe.rotation.x = .17
    }
    lettering(name, w * .84, .23, 0, 1.40, .862, color, colors.trim, building)
    box(.25, .4, .28, color, w * .3, h + .3, -.42, building)
    return building
  }
  storefront(-4.65, -1.33, 1.7, 2.55, '#af7256', 'MAIN STREET', colors.green)
  storefront(-2.78, -1.40, 1.8, 3.2, '#a45c42', 'THE COMMONS', colors.green)
  storefront(-.82, -1.38, 1.82, 2.75, '#c0946f', 'NEIGHBORS', '#a6563c')

  // Water tower: tank, cap, trestle, cross braces and readable town name.
  const tower = new THREE.Group(); tower.position.set(3.8, .12, -3.0); town.add(tower)
  for (const x of [-.53, .53]) for (const z of [-.53, .53]) {
    beam([x * 1.5, 0, z * 1.5], [x, 3.9, z], .053, colors.trim, tower)
    cylinder(.12, .15, .14, '#acaa8e', x * 1.5, .06, z * 1.5, tower)
  }
  for (let y = .8; y < 3.3; y += 1) {
    const r = .80 - y * .065
    for (const z of [-r, r]) {
      beam([-r, y, z], [r, y, z], .025, colors.trim, tower)
      beam([-r, y, z], [r - .06, y + .9, z - Math.sign(z) * .06], .019, colors.trim, tower)
      beam([r, y, z], [-r + .06, y + .9, z - Math.sign(z) * .06], .019, colors.trim, tower)
    }
    for (const x of [-r, r]) beam([x, y, -r], [x, y + .9, r], .022, colors.trim, tower)
  }
  cylinder(.78, .72, .97, '#eee8d5', 0, 4.02, 0, tower, 48)
  cylinder(.80, .80, .08, '#bcaf94', 0, 3.55, 0, tower, 48)
  cylinder(.83, .83, .075, '#c7bda5', 0, 4.52, 0, tower, 48)
  cylinder(.03, .86, .31, colors.trim, 0, 4.69, 0, tower, 48)
  cylinder(.025, .025, .22, colors.cream, 0, 4.95, 0, tower)
  lettering('WAXHAW', 1.28, .35, 0, 4.03, .767, '#eee8d5', colors.green, tower)

  // Small community building and a pitched roof.
  const library = new THREE.Group(); library.position.set(3.75, .14, 2.62); town.add(library)
  box(2.32, 1.25, 1.33, colors.cream, 0, .625, 0, library)
  const roofShape = new THREE.Shape().moveTo(-1.3, 0).lineTo(0, .77).lineTo(1.3, 0).closePath()
  const roof = mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 1.62, bevelEnabled: false }), colors.clay, 0, 1.30, -.81, library)
  for (let i = -.7; i < .8; i += .17) {
    beam([-1.3, 1.32, i], [0, 2.08, i], .013, '#965439', library)
    beam([0, 2.08, i], [1.3, 1.32, i], .013, '#965439', library)
  }
  box(2.55, .12, .65, colors.trim, 0, 1.24, .87, library)
  for (const x of [-.95, -.42, .42, .95]) cylinder(.045, .055, 1.1, colors.trim, x, .62, 1.01, library)
  for (const x of [-.73, .73]) box(.34, .55, .04, colors.glass, x, .72, .69, library)
  box(.43, .91, .05, colors.green, 0, .51, .695, library)
  box(2.55, .14, .65, colors.cream, 0, .14, .98, library)
  lettering('COMMUNITY HOUSE', 1.67, .17, 0, 1.18, 1.204, colors.trim, colors.dark, library)

  // Octagonal bandstand in the park.
  const gazebo = new THREE.Group(); gazebo.position.set(2.1, .12, -1.0); town.add(gazebo)
  cylinder(.73, .77, .15, colors.cream, 0, .07, 0, gazebo, 8)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    cylinder(.027, .027, .86, colors.trim, Math.cos(a) * .59, .58, Math.sin(a) * .59, gazebo, 8)
  }
  cylinder(0, .91, .56, colors.clay, 0, 1.27, 0, gazebo, 8)
  cylinder(.07, .09, .18, colors.trim, 0, 1.61, 0, gazebo, 8)
  cylinder(0, .14, .16, colors.green, 0, 1.78, 0, gazebo, 8)

  function tree(x, z, scale = 1, variant = 0) {
    const t = new THREE.Group(); t.position.set(x, .15, z); t.scale.setScalar(scale); town.add(t)
    cylinder(.065, .10, .83, '#786d4e', 0, .4, 0, t, 7)
    const leafColor = ['#526e45', '#6e8051', '#395d45', '#8a925d'][variant % 4]
    const crown = mesh(new THREE.IcosahedronGeometry(.53, 2), leafColor, 0, 1.04, 0, t)
    crown.scale.set(1, 1.25, 1)
    mesh(new THREE.IcosahedronGeometry(.35, 1), leafColor, -.28, .91, .11, t)
    mesh(new THREE.IcosahedronGeometry(.34, 1), leafColor, .25, 1.00, .04, t)
  }
  const trees = [[-5.8,-3.5,1.2],[-4.7,-3.8,1.35],[-3.45,-3.65,1.05],[-2.3,-3.8,1.3],[-1.1,-3.8,1.05],[.3,-4,1.2],[1.55,-3.7,.95],[5.4,-4,1.35],[5.55,-2.6,1.05],[5.5,-1.2,1.2],[-5.6,2.45,1.25],[-4.3,2.55,1.1],[-2.5,2.55,.85],[-1.2,2.5,1.05],[.45,2.8,.75],[5.8,2.1,.9],[-5.7,-.25,.65],[.6,-2.4,.75]]
  trees.forEach(([x,z,s], i) => tree(x,z,s,i))

  function bench(x, z, rotation = 0) {
    const g = new THREE.Group(); g.position.set(x,.16,z); g.rotation.y = rotation; town.add(g)
    for (const x of [-.31, .31]) {
      box(.045,.24,.31,colors.dark,x,.12,0,g)
      box(.045,.37,.045,colors.dark,x,.29,-.14,g)
    }
    for (let i=0;i<3;i++) box(.85,.055,.075,colors.clay,0,.27,-.09+i*.085,g)
    box(.85,.20,.04,colors.clay,0,.43,-.14,g)
  }
  bench(1.5, 2.4); bench(4.9,-1,Math.PI/2); bench(-3.5,2.1)
  for (const x of [-5.6,-3.6,-1.5,1,3.3,5.6]) {
    cylinder(.024,.04,1.03,colors.dark,x,.64,1.67,town,8)
    cylinder(.13,.08,.035,colors.dark,x,1.16,1.67,town,8)
    mesh(new THREE.SphereGeometry(.095,10,8),'#f3e7b9',x,1.26,1.67)
    cylinder(0,.135,.12,colors.dark,x,1.38,1.67,town,8)
  }
  // Low garden hedges, flower beds and human-scale details.
  for (let i=0;i<10;i++) {
    const x=-5.65+i*.32
    mesh(new THREE.IcosahedronGeometry(.17,1),'#697a47',x,.27,4.69)
    mesh(new THREE.IcosahedronGeometry(.06,0), i%2 ? '#d7b264':'#b97458',x,.42,4.68)
  }
  for (const [x,z,c] of [[-3.1,.07,colors.clay],[-2.6,.1,colors.green],[1.1,1.9,colors.clay],[3.9,1.7,'#cba664'],[-4.8,1.65,colors.green]]) {
    cylinder(.055,.07,.26,c,x,.38,z,town,8)
    mesh(new THREE.SphereGeometry(.065,8,8),'#d7b99a',x,.58,z)
    for (const dx of [-.027,.027]) cylinder(.022,.022,.17,colors.dark,x+dx,.19,z,town,6)
  }
  // Town monument along the tracks.
  box(1.74,.62,.16,colors.green,.05,.45,4.5,town,.04)
  lettering('WAXHAW',1.51,.34,.05,.47,4.585)
  const marker = cylinder(.14,.14,.05,colors.clay,2.1,1.94,-1,town,24)
  marker.visible=false
  return { town, materials, textures, marker }
}
