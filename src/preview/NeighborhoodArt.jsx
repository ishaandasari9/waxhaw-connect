import React from 'react'

// Small local illustrations share the map's materials and colors. Decorative
// only: the adjacent text carries every label and action.
const colors = { ink: '#345342', leaf: '#76955b', lightLeaf: '#a5b980', clay: '#b96949', peach: '#e7b48c', paper: '#f8efd8', gold: '#e9ba64', blue: '#7b9c9a' }

function Tree({ x, y, scale = 1, autumn = false }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0 0V-38" stroke="#8d7350" strokeWidth="5"/><path d="m0-70 18 9 7 23-14 16-25-5-8-21 9-17Z" fill={autumn ? '#d5af65' : colors.leaf}/><path d="m0-70 0 48-14-5-8-21 9-17Z" fill={autumn ? '#bd944e' : '#5d8051'}/></g>
}

export function CategoryMark({ kind = 'community', className = '' }) {
  const book = kind === 'education' || kind === 'jobs'
  const park = kind === 'community'
  const basket = kind === 'basic-needs'
  const home = kind === 'housing' || kind === 'families' || kind === 'children'
  return <svg className={`category-drawing ${className}`} viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
    <ellipse cx="49" cy="78" rx="33" ry="8" fill="#344f3a" opacity=".1"/>
    {book ? <><path d="m15 27 31-7 34 11-3 39-31 7-33-12Z" fill="#b96949"/><path d="m16 25 30-7 32 11-3 36-30 6-31-11Z" fill="#f8efd8"/><path d="m45 22-1 45M23 34l13-3m-14 12 13-3m-14 12 13-3m17-13 18 6m-18 4 17 6" stroke="#9e9c77" strokeWidth="2" strokeLinecap="round"/><path d="m54 24 9 3-2 25-4-6-5 3Z" fill="#688c76"/></> : park ? <><Tree x={59} y={76} scale={.78}/><path d="m16 59 25 6 11-5-26-7Z" fill="#c68a5d"/><path d="M18 61v14m25-8v14M20 55v-9m21 14v-9" stroke="#526849" strokeWidth="4"/><path d="m17 42 28 8v9l-28-8Z" fill="#d4a575"/></> : basket ? <><path d="m16 43 62 1-8 31-45 2Z" fill="#cc955a"/><path d="m22 45 51 2-6 23-39 2Z" fill="#e8ba78"/><path d="M29 43c0-26 35-26 35 1" stroke="#916442" strokeWidth="5"/><path d="m40 51-3 16m16-16-1 16m-26-7 40-2" stroke="#aa7847" strokeWidth="2"/><path d="M29 42c-9-14-4-21 3-19s11 14 4 23" fill="#76955b"/><ellipse cx="56" cy="40" rx="11" ry="12" fill="#b96949"/><path d="m55 29 5-7" stroke="#557443" strokeWidth="3"/></> : home ? <><path d="m19 40 30-19 28 19-3 31-26 11-28-15Z" fill="#e7b48c"/><path d="m48 42 29-2-3 31-26 11Z" fill="#c58c65"/><path d="m11 40 35-24 39 24-10 6-28-18-27 18Z" fill="#597d64"/><path d="m43 56 13-4v27l-13 4Z" fill="#42634f"/><path d="m25 49 10-4v12l-10 4Zm37 0 8-3v12l-8 3Z" fill="#fae8ba"/></> : kind === 'transportation' ? <><path d="m18 31 45-10 15 14v35L32 81 18 66Z" fill="#7b9c9a"/><path d="m23 35 16-4v16l-16 4Zm22-5 18-4v16l-18 4Z" fill="#ecedd5"/><path d="m65 29 8 8v14l-8-8Z" fill="#385b50"/><ellipse cx="31" cy="72" rx="6" ry="8" fill="#345342"/><ellipse cx="66" cy="64" rx="6" ry="8" fill="#345342"/></> : <><path d="M49 73C33 61 17 49 20 35s19-19 29-6c10-13 27-8 29 6s-14 26-29 38Z" fill="#c67961"/><path d="M29 54c-5 9-1 17 10 19l18 5 17-13" stroke="#ebc6a0" strokeWidth="10" strokeLinecap="round"/><path d="M37 45h24m-12-12v24" stroke="#f7e5c8" strokeWidth="6" strokeLinecap="round"/></>}
  </svg>
}

export function LittleScene({ kind = 'street', className = '' }) {
  if (kind === 'guide') return <svg className={`little-scene ${className}`} viewBox="0 0 360 260" fill="none" aria-hidden="true" focusable="false">
    <path d="m27 193 120-53 174 40-119 62Z" fill="#73905b" opacity=".2"/>
    <path d="m34 100 93-22 94 25 99-24-10 113-99 30-92-28-91 25Z" fill="#f5e9c8"/>
    <path d="m127 78 94 25-10 119-92-28Z" fill="#dfd7af"/>
    <path d="m56 183 53-36 53 26 42-48 70 24 28-36" stroke="#f8f2db" strokeWidth="12"/>
    <path d="m56 183 53-36 53 26 42-48 70 24 28-36" stroke="#bd8b5c" strokeWidth="2" strokeDasharray="3 8" strokeLinecap="round"/>
    <path d="M200 135V45" stroke="#85694a" strokeWidth="8"/>
    <path d="m158 46 82-5 15 14-14 15-83 5Z" fill="#527b60"/>
    <path d="m139 84 14-14 81 5v28l-81-4Z" fill="#c57a50"/>
    <path d="m176 59 43-3m-45 29 42 3" stroke="#f8efd8" strokeWidth="4" strokeLinecap="round"/>
    <Tree x={77} y={133} scale={.66}/><Tree x={280} y={196} scale={.8} autumn/>
    <path d="M149 192c0-14 18-14 18 0 0 6-9 17-9 17s-9-11-9-17Z" fill="#b96949"/><circle cx="158" cy="191" r="3" fill="#f8efd8"/>
  </svg>
  if (kind === 'calendar') return <svg className={`little-scene ${className}`} viewBox="0 0 360 250" fill="none" aria-hidden="true" focusable="false">
    <ellipse cx="185" cy="216" rx="126" ry="17" fill="#bba876" opacity=".25"/>
    <g transform="rotate(-8 185 125)"><path d="M92 46h183v159H92Z" fill="#d9bc89"/><path d="M84 37h183v159H84Z" fill="#f7edcf"/><path d="M84 37h183v41H84Z" fill="#b96949"/>{[115,155,195,235].map(x=><path key={x} d={`M${x} 27v27`} stroke="#385a44" strokeWidth="7" strokeLinecap="round"/>)}{[103,137,171].flatMap(y=>[114,153,192,231].map((x,i)=><rect key={`${x}-${y}`} x={x-9} y={y-9} width="18" height="18" rx="3" fill={y===137 && i===2 ? '#c57b51' : '#d9d9b8'}/>))}<path d="m184 135 7 7 11-14" stroke="#fbefce" strokeWidth="3" strokeLinecap="round"/></g><Tree x={298} y={206} scale={.8}/><path d="m47 187 21-10 29 13-24 12Z" fill="#d4a978"/><path d="m47 187 26 15v12l-26-15Z" fill="#bd8158"/>
  </svg>
  return <svg className={`little-scene ${className}`} viewBox="0 0 360 260" fill="none" aria-hidden="true" focusable="false">
    <path d="m24 193 153-69 163 68-153 56Z" fill="#b6c496"/>
    <path d="m39 194 140-57 143 57-140 45Z" fill="#d3c5a0"/>
    <path d="m52 194 125-49 122 50-122 42Z" fill="#e9d9b7"/>
    <path d="m85 96 83-29 75 33-4 87-80 32-74-35Z" fill="#c4825e"/>
    <path d="m85 96 74 31v92l-74-35Z" fill="#e3af82"/>
    <path d="m77 89 91-32 83 38-92 34Z" fill="#f3dfb7"/>
    <path d="m92 88 76-25 68 31-77 28Z" fill="#85937b"/>
    <path d="m112 122 17 7v25l-17-7Zm45 17 16-5v25l-16 6Zm39-14 17-7v25l-17 7Z" fill="#f6e5b6"/>
    <path d="m99 161 36 15v34l-36-15Z" fill="#597c65"/><path d="m172 174 19-7v39l-19 7Z" fill="#43664f"/>
    <path d="m91 148 68 27 76-28 13 17-89 33-80-33Z" fill="#638465"/>
    {[0,1,2,3].map(i=><path key={i} d={`m${99+i*17} ${151+i*6.8} 7 3-10 19-8-3Z`} fill="#f1dfb3"/>)}
    <Tree x={62} y={189} scale={1.05}/><Tree x={278} y={209} scale={1.25} autumn/>
    <path d="M299 151V97m-8 0h16l-2-16h-12Z" stroke="#52705a" strokeWidth="4"/><path d="m291 81 8-8 8 8" fill="#52705a"/>
    <path d="m207 220 25-10 18 6-24 10Z" fill="#a86945"/><path d="M212 219v13m24-13v10" stroke="#537054" strokeWidth="3"/>
  </svg>
}

export function TrailLine() {
  return <svg className="neighborhood-trail" viewBox="0 0 1000 85" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 43C160-37 220 130 370 51S650-20 730 38s190 38 270-2" stroke="currentColor" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round"/></svg>
}

export function TownSkyline() {
  return <svg className="town-skyline" viewBox="0 0 1440 115" fill="none" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path d="M0 115V99h120V65l34-23 32 23v34h73V57h53V38h38v61h44V69h73v30h120V85l20-14 20 14v14h153V71h60v28h112V51l40-28 40 28v48h102V76h71v23h167v16Z" fill="currentColor"/><path d="M1085 99V37m31 62V37m-40 14 47 35m0-35-47 35" stroke="currentColor" strokeWidth="5"/><path d="M1070 22q30-20 60 0v20h-60Z" fill="currentColor"/><path d="M63 101V71m663 30V54m525 47V62" stroke="currentColor" strokeWidth="6"/><path d="m63 26 22 35-10 18H51L41 61Zm663-15 24 36-11 20h-25l-10-20Zm525 6 23 38-10 18h-26l-9-18Z" fill="currentColor"/><path d="M146 80h15v19h-15m139-27h12v15h-12m128-1h12v13h-12m493-18h14v18h-14" fill="#eccd8a"/></svg>
}
