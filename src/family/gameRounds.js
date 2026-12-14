export function shuffle(items, random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Each pool contains at least twice the round size.
export function draw(pool, count, previous = [], random = Math.random) {
  return shuffle(pool.filter(item => !previous.includes(item.id)), random).slice(0, count)
}

export function quizRound(pool, previous) {
  return draw(pool, 5, previous).map(q => {
    const order = shuffle([0, 1, 2])
    return { ...q, choices: order.map(i => q.choices[i]), choicesEs: order.map(i => q.choicesEs[i]), answer: order.indexOf(q.answer) }
  })
}

const clues = [
  ['A tree with a fork in its trunk','Un árbol con el tronco dividido'],
  ['A cloud shaped like an animal','Una nube con forma de animal'],
  ['A bird resting on a branch','Un pájaro en una rama'],
  ['Two shades of green on one plant','Dos tonos de verde en una planta'],
  ['A leaf with a jagged edge','Una hoja con borde dentado'],
  ['A reflection in water','Un reflejo en el agua'],
  ['A spiral in nature','Una espiral en la naturaleza'],
  ['A flower with five petals','Una flor de cinco pétalos'],
  ['A place where neighbors can sit together','Un lugar donde los vecinos pueden sentarse juntos'],
  ['A sign with a picture instead of words','Un letrero con un dibujo en vez de palabras'],
  ['A building with a clock','Un edificio con un reloj'],
  ['A path that curves','Un camino con curvas'],
  ['A place to share books','Un lugar para compartir libros'],
  ['A ramp beside some steps','Una rampa junto a unas escaleras'],
  ['Art on a wall','Arte en una pared'],
  ['A bridge people can walk across','Un puente peatonal'],
  ['Something that rolls without an engine','Algo que rueda sin motor'],
  ['A shadow longer than the object','Una sombra más larga que el objeto'],
  ['A rectangle inside a rectangle','Un rectángulo dentro de otro'],
  ['Three things in a straight line','Tres cosas en línea recta'],
  ['Something woven','Algo tejido'],
  ['A roof shaped like a triangle','Un techo triangular'],
  ['A pattern made of bricks','Un patrón de ladrillos'],
]
// Three independent rotations keep consecutive days distinct across year boundaries.
export function dailyHunt(today) {
  const day = Math.floor(Date.parse(today + 'T12:00:00Z') / 86400000)
  return [day % 8, 8 + (day * 3 + Math.floor(day / 8)) % 8, 16 + day % 7]
    .map(i => ({ id: String(i), en: clues[i][0], es: clues[i][1] }))
}
