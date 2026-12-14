export default function SeasonArt({ season = 'winter' }) {
  const snow = season === 'winter'
  const canopy = ({ winter: '#b5dbd5', spring: '#b0dabb', summer: '#86c3a2', autumn: '#ecac72', off: '#a6d0b7' })[season]
  return <svg className="season-art" viewBox="0 0 520 340" role="img" aria-label="A friendly miniature neighborhood with homes, trees, and the Waxhaw water tower">
    <ellipse cx="272" cy="285" rx="211" ry="37" fill="#152e3820"/>
    <path d="M50 207 269 117 482 211 267 311Z" fill="#b5d7c9"/>
    <path d="M50 207v16l217 101 215-97v-16L267 311Z" fill="#80aea0"/>
    <path d="m90 222 173-75 170 75-168 72Z" fill={snow ? '#eff5ec' : '#d8e7cc'}/>
    <path d="m117 250 194-82 22 11-191 82Z" fill="#adbdc2"/>
    <path d="m175 176 209 91 23-11-209-90Z" fill="#adbdc2"/>
    <path d="m128 250 193-82M188 174l207 88" stroke="#f4f5ed" strokeWidth="2" strokeDasharray="8 9"/>
    <g transform="translate(267 59)"><path d="M-27 59-35 155M28 59l8 96M-22 66l48 73M24 68l-50 71" fill="none" stroke="#3d7180" strokeWidth="5"/><ellipse cy="26" rx="39" ry="16" fill="#66a6b2"/><path d="M-39 26v38c0 22 78 22 78 0V26" fill="#80bec5"/><ellipse cy="26" rx="39" ry="16" fill="#b2dadd"/><path d="M-39 27Q0-19 39 27" fill={snow ? '#f4f7ee' : '#4f919e'}/><path d="M-22 49h43" stroke="#e9f7f1" strokeWidth="6"/><circle cy="53" r="6" fill="#eff7eb"/></g>
    <g transform="translate(135 177)"><path d="M-37-9 0-27 37-9v48L0 57-37 39Z" fill="#e8c189"/><path d="M0-27v84l37-18V-9Z" fill="#d7a76e"/><path d="m-45-12 45-42 45 42L0 10Z" fill={snow ? '#f6f6ef' : '#e18374'}/><path d="M-23 9-9 16v18l-14-7Z" fill="#628f99"/><path d="m10 23 14-7v28l-14 7Z" fill="#557984"/></g>
    <g transform="translate(357 212)"><path d="m-40-20 42-20 43 19v44L2 44-40 24Z" fill="#b6bce4"/><path d="M2-40v84l43-21v-44Z" fill="#8f9ac4"/><path d="m-47-20 49-37 50 36L2 1Z" fill={snow ? '#f6f6ef' : '#668395'}/><path d="M-29 0-15 7v17l-14-7Zm20 10 10 4v17l-10-5Z" fill="#eef4e7"/><path d="m17 13 13-6v23l-13 6Z" fill="#4c657f"/></g>
    {[[82,196],[201,260],[422,208],[350,145],[190,151]].map(([x,y],i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M0-10V17" stroke="#59786c" strokeWidth="6"/><path d="m-19-9 19-48 19 48Z" fill={canopy}/><path d="m-23 1 23-41L23 1Z" fill={canopy}/>{snow && <path d="m-8-29 8-22 8 22Z" fill="#f3f6ef"/>}</g>)}
    <g fill="#f1c56d"><circle cx="118" cy="96" r="5"/><circle cx="403" cy="104" r="4"/><path d="m374 44 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/></g>
    {snow && <g fill="#f1f8f5">{[[160,68],[337,48],[448,153],[220,99],[86,144],[332,108]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3"/>)}</g>}
    <g transform="translate(252 253)"><circle cy="-14" r="6" fill="#774d3b"/><path d="M-7-5H7v16H-7Z" fill="#d77461"/><path d="M-4 11v10m8-10v10" stroke="#3c5d6c" strokeWidth="4"/></g>
    <g transform="translate(274 259)"><circle cy="-8" r="5" fill="#b68159"/><path d="M-6 0H6v12H-6Z" fill="#557aa1"/><path d="M-3 12v8m6-8v8" stroke="#3c5d6c" strokeWidth="3"/></g>
  </svg>
}
