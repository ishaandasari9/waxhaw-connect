import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bike, Bus, Sun, Moon, House, Cloud, Cat, Dog, Trees, Fish, Apple, Bell, Bird, BookOpen, Check, Compass, Flower2, Gamepad2, Heart, Leaf, Lightbulb, RotateCcw, Search, Sparkles, Star, TreePine, Trophy } from 'lucide-react'
import { useFamily } from './FamilyContext.jsx'

import DailyHunt from './DailyHunt.jsx'
import { draw, quizRound, shuffle } from './gameRounds.js'

function useRound(name, generate) {
  const key = 'waxhaw-round-' + name
  const [round, setRound] = useState(() => {
    let previous
    try { previous = JSON.parse(sessionStorage.getItem(key)) } catch { /* Optional storage */ }
    return generate(Array.isArray(previous) ? previous : [])
  })
  const ids = [...new Set(round.map(item => item.id))]
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(ids)) } catch { /* Replay still works in memory. */ }
  }, [round])
  return [round, () => setRound(generate(ids))]
}

const MEMORY = [
  { id: 'tree', label: 'Tree', es: 'Árbol', Icon: TreePine }, { id: 'book', label: 'Book', es: 'Libro', Icon: BookOpen },
  { id: 'bird', label: 'Bird', es: 'Pájaro', Icon: Bird }, { id: 'flower', label: 'Flower', es: 'Flor', Icon: Flower2 },
  { id: 'heart', label: 'Heart', es: 'Corazón', Icon: Heart }, { id: 'star', label: 'Star', es: 'Estrella', Icon: Star },
  ...[
    ['Bike','Bici',Bike], ['Bus','Autobús',Bus], ['Sun','Sol',Sun], ['Moon','Luna',Moon],
    ['House','Casa',House], ['Cloud','Nube',Cloud], ['Cat','Gato',Cat], ['Dog','Perro',Dog],
    ['Forest','Bosque',Trees], ['Fish','Pez',Fish], ['Apple','Manzana',Apple], ['Bell','Campana',Bell],
  ].map(([label,es,Icon]) => ({ id:label.toLowerCase(), label, es, Icon })),
]
export function shuffledCards(random = Math.random, previous = []) {
  const pairs = draw(MEMORY, 6, previous, random)
  return shuffle(pairs.flatMap(item => ['a','b'].map(side => ({ ...item, key:item.id + side }))), random)
}
function MemoryGame({ language }) {
  const l = (en,es) => language === 'es' ? es : en
  const [cards, deal] = useRound('memory', ids => shuffledCards(Math.random, ids))
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [turns, setTurns] = useState(0)
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function reveal(index) {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(cards[index].id)) return
    const next = [...flipped,index]; setFlipped(next)
    if (next.length === 2) {
      setTurns(n=>n+1)
      if (cards[next[0]].id === cards[next[1]].id) { setMatched(m=>[...m,cards[index].id]); setMessage(l('A match! Nice noticing.', '¡Una pareja! Muy bien.')); setFlipped([]) }
      else { setMessage(l('Two different friends. Try again!', 'Dos amigos distintos. ¡Prueba otra vez!')); timer.current = setTimeout(()=>setFlipped([]),1100) }
    } else setMessage(l(`You found a ${cards[index].label.toLowerCase()}. Find its partner.`, `Encontraste: ${cards[index].es}. Busca su pareja.`))
  }
  function reset() { clearTimeout(timer.current); deal(); setFlipped([]); setMatched([]); setTurns(0); setMessage('') }
  return <div className="kids-game"><div className="game-heading"><div><h2>{l('Neighborhood match', 'Parejas del vecindario')}</h2><p>{l('Turn over two cards. Find the six pairs, at your own pace.', 'Da vuelta a dos cartas. Encuentra las seis parejas, a tu ritmo.')}</p></div><span className="game-score">{matched.length}/6 {l('pairs', 'parejas')}</span></div>
    <div className="memory-board">{cards.map((card,index)=>{ const open = flipped.includes(index) || matched.includes(card.id); const Icon = card.Icon; return <button key={card.key} className={`memory-card ${open ? 'is-revealed' : ''} ${matched.includes(card.id) ? 'is-matched' : ''}`} aria-label={open ? `${l(card.label,card.es)}${matched.includes(card.id) ? l(', matched', ', emparejada') : ''}` : l(`Reveal card ${index+1}`, `Revelar carta ${index+1}`)} aria-disabled={matched.includes(card.id) || flipped.length === 2 || flipped.includes(index)} onClick={()=>reveal(index)}>{open ? <><Icon size={34}/><span>{l(card.label,card.es)}</span>{matched.includes(card.id)&&<Check className="memory-check" size={15}/>}</> : <span className="card-back" aria-hidden="true">✳</span>}</button> })}</div>
    <div className="game-footer"><p role="status">{matched.length === 6 ? l(`All six pairs! You did it in ${turns} turns.`, `¡Seis parejas! Lo lograste en ${turns} turnos.`) : message || l('Pick any card to begin.', 'Elige cualquier carta para empezar.')}</p><button onClick={reset}><RotateCcw size={17}/>{l('New game', 'Juego nuevo')}</button></div>
  </div>
}
const QUESTIONS = [
  { question: 'Where would you go to borrow a book?', es: '¿Dónde irías a pedir prestado un libro?', choices: ['The library', 'The water tower', 'A sports field'], choicesEs: ['La biblioteca', 'La torre de agua', 'Una cancha'], answer: 0, fact: 'Libraries are places to read, learn, and discover new stories.', factEs: 'Las bibliotecas son lugares para leer, aprender y descubrir historias.' },
  { question: 'You spot a wildflower in the park. What’s a kind choice?', es: 'Ves una flor silvestre en el parque. ¿Qué puedes hacer?', choices: ['Pull it out', 'Enjoy it where it grows', 'Step on it'], choicesEs: ['Arrancarla', 'Disfrutarla donde crece', 'Pisarla'], answer: 1, fact: 'Leaving flowers in place helps pollinators and lets the next person enjoy them.', factEs: 'Dejar las flores en su lugar ayuda a los polinizadores y permite que otros las disfruten.' },
  { question: 'What helps everyone enjoy a shared park?', es: '¿Qué ayuda a todos a disfrutar un parque?', choices: ['Leaving wrappers behind', 'Keeping every toy', 'Taking your litter home'], choicesEs: ['Dejar envoltorios', 'Quedarse con todo', 'Llevarte tu basura'], answer: 2, fact: 'Small acts of care make our shared places nicer for everyone.', factEs: 'Los pequeños gestos de cuidado mejoran nuestros espacios compartidos.' },
  { question: 'Someone is new to your game. What could you do?', es: 'Alguien es nuevo en tu juego. ¿Qué podrías hacer?', choices: ['Invite them and explain the rules', 'Hide the game', 'Ignore them'], choicesEs: ['Invitarle y explicar las reglas', 'Esconder el juego', 'Ignorarle'], answer: 0, fact: 'A friendly invitation can help someone feel at home.', factEs: 'Una invitación amable puede hacer que alguien se sienta como en casa.' },
  { question: 'Before a family outing, what should you check?', es: 'Antes de un paseo familiar, ¿qué hay que revisar?', choices: ['Only your favorite color', 'Weather and opening hours', 'How fast you can run'], choicesEs: ['Solo tu color favorito', 'El clima y los horarios', 'Qué tan rápido corres'], answer: 1, fact: 'A little planning helps everyone have a more comfortable day.', factEs: 'Planear un poco ayuda a todos a tener un día más cómodo.' },
  ...[
    ['Where could you see a town meeting?', '¿Dónde podrías ver una reunión municipal?', ['Town hall','A birdhouse','A swing'], ['El ayuntamiento','Una casita de pájaros','Un columpio'], 'Town meetings give neighbors a voice.', 'Las reuniones dan voz a los vecinos.'],
    ['Which visitor carries pollen between flowers?', '¿Qué visitante lleva polen de flor en flor?', ['A bee','A fish','A turtle'], ['Una abeja','Un pez','Una tortuga'], 'Pollen sticks to a bee’s tiny hairs.', 'El polen se pega al pelo de las abejas.'],
    ['What can help a wheelchair reach a doorway?', '¿Qué ayuda a llegar a una puerta en silla de ruedas?', ['A ramp','A ladder','A fence'], ['Una rampa','Una escalera','Una cerca'], 'Ramps help people move between levels.', 'Las rampas ayudan a subir y bajar.'],
    ['What does a water tower store?', '¿Qué se guarda en una torre de agua?', ['Water','Books','Mail'], ['Agua','Libros','Cartas'], 'A high tank helps water flow through pipes.', 'Un tanque elevado ayuda al agua a fluir por las tuberías.'],
    ['Who could help you find a book?', '¿Quién puede ayudarte a buscar un libro?', ['A librarian','A pilot','A baker'], ['Una bibliotecaria','Un piloto','Un panadero'], 'Librarians help readers discover stories.', 'El personal de la biblioteca ayuda a descubrir historias.'],
    ['What might grow from an acorn?', '¿Qué puede crecer de una bellota?', ['An oak','A rose','A carrot'], ['Un roble','Una rosa','Una zanahoria'], 'An acorn holds an oak seed.', 'La bellota contiene la semilla de un roble.'],
    ['Where can neighbors grow vegetables together?', '¿Dónde pueden cultivar verduras juntos los vecinos?', ['A community garden','A bus stop','A pool'], ['Un huerto comunitario','Una parada de autobús','Una piscina'], 'Gardeners can share tools and harvests.', 'Se pueden compartir herramientas y cosechas.'],
    ['What helps you find a trail on a map?', '¿Qué te ayuda a encontrar un sendero en un mapa?', ['The map key','A shopping list','A recipe'], ['La leyenda','Una lista de compras','Una receta'], 'The key explains symbols and colors.', 'La leyenda explica los símbolos y colores.'],
    ['What is a mural?', '¿Qué es un mural?', ['Art on a wall','A dance','A train ticket'], ['Arte en una pared','Un baile','Un billete de tren'], 'Murals can tell the story of a neighborhood.', 'Los murales pueden contar la historia de un barrio.'],
    ['Which item could you reuse on a picnic?', '¿Qué puedes reutilizar en un pícnic?', ['A cloth napkin','A banana peel','A used tissue'], ['Una servilleta de tela','Una cáscara de plátano','Un pañuelo de papel usado'], 'Wash the napkin for your next outing.', 'Lava la servilleta para la próxima salida.'],
  ].map(([question,es,choices,choicesEs,fact,factEs]) => ({question,es,choices,choicesEs,fact,factEs,answer:0})),
].map((item,id) => ({...item,id}))
function TownQuiz({ language }) {
  const l=(en,es)=>language==='es'?es:en
  const [index,setIndex]=useState(0), [answer,setAnswer]=useState(null), [correct,setCorrect]=useState(0)
  const [questions, nextRound] = useRound('quiz', ids => quizRound(QUESTIONS, ids))
  const q=questions[index]
  if (!q) return <div className="quiz-complete"><Trophy size={60}/><h2>{l('You’re a neighborhood thinker!', '¡Conoces tu vecindario!')}</h2><p>{l(`${correct} of ${questions.length} on your first try. Every question is a chance to learn.`, `${correct} de ${questions.length} al primer intento. Cada pregunta es una oportunidad para aprender.`)}</p><button className="button button--primary" onClick={()=>{nextRound();setIndex(0);setCorrect(0);setAnswer(null)}}><RotateCcw size={18}/>{l('Play again', 'Jugar otra vez')}</button></div>
  return <div className="kids-game quiz-game"><div className="game-heading"><span className="feature-kicker">{l(`QUESTION ${index+1} OF ${questions.length}`, `PREGUNTA ${index+1} DE ${questions.length}`)}</span><Lightbulb size={26}/></div><div className="quiz-progress" aria-hidden="true">{questions.map((_,i)=><span className={i<=index?'is-filled':''} key={i}/>)}</div><h2>{l(q.question,q.es)}</h2><div className="quiz-answers">{q.choices.map((choice,i)=><button key={choice} disabled={answer!==null} className={answer!==null && i===q.answer ? 'is-correct' : answer===i ? 'is-incorrect' : ''} onClick={()=>{setAnswer(i);if(i===q.answer)setCorrect(n=>n+1)}}><span>{String.fromCharCode(65+i)}</span>{' '}{language==='es'?q.choicesEs[i]:choice}{answer!==null&&i===q.answer&&<Check size={20}/>}</button>)}</div>{answer!==null&&<div className="quiz-feedback"><p role="status"><strong>{answer===q.answer?l('You got it! ', '¡Muy bien! '):l('Let’s learn together. ', 'Aprendamos juntos. ')}</strong>{l(q.fact,q.factEs)}</p><button className="button button--primary" onClick={()=>{setIndex(n=>n+1);setAnswer(null)}}>{index===questions.length-1?l('Finish', 'Terminar'):l('Next question', 'Siguiente pregunta')}</button></div>}</div>
}
const MISSIONS = [
  ['A circle', 'Un círculo', 'circle'], ['Something green', 'Algo verde', 'green'], ['A kind action', 'Una acción amable', 'heart'],
  ['A pattern', 'Un patrón', 'pattern'], ['A little shadow', 'Una sombra', 'shadow'], ['Something soft', 'Algo suave', 'soft'],
  ['A bird or its song', 'Un pájaro o su canto', 'bird'], ['Something you can count', 'Algo que puedas contar', 'count'], ['A new-to-you detail', 'Un detalle nuevo', 'detail'],
  ['A shiny surface','Algo brillante','shine'], ['Something striped','Algo con rayas','stripe'], ['Two matching things','Dos cosas iguales','twins'],
  ['Something with wheels','Algo con ruedas','wheels'], ['A curved line','Una línea curva','curve'], ['A tiny triangle','Un triángulo pequeño','triangle'],
  ['A sound that repeats','Un sonido que se repite','echo'], ['Something that opens','Algo que se abre','open'], ['Something made of wood','Algo de madera','wood'],
  ['A letter from your name','Una letra de tu nombre','letter'], ['Something transparent','Algo transparente','clear'], ['An animal in a picture','Un animal en una foto','animal'],
  ['Something round and blue','Algo redondo y azul','blue'], ['Something taller than you','Algo más alto que tú','tall'], ['A zigzag','Un zigzag','zigzag'],
  ['A square corner','Una esquina cuadrada','corner'], ['Something with dots','Algo con lunares','dots'], ['Something that moves','Algo que se mueve','motion'],
].map(([en,es,id],i) => ({ en,es,id,symbol:['○','✿','♡','▦','◐','☁','♫','123','✧','✦','▤','◉◉','◎','∿','△','♪','◫','♧','Aa','◇','♞','●','↕','ϟ','∟','∴','➜'][i] }))
function DiscoveryGame({ language }) {
  const l=(en,es)=>language==='es'?es:en
  const [missions, newHunt] = useRound('hunt', ids => draw(MISSIONS,9,ids))
  const [found,setFound]=useState([])
  return <div className="kids-game"><div className="game-heading"><div><h2>{l('The little discovery hunt', 'La pequeña búsqueda')}</h2><p>{l('Look around at home, or explore outside with a grown-up. Tap what you notice.', 'Mira a tu alrededor en casa o explora afuera con un adulto. Marca lo que encuentres.')}</p></div><span className="game-score">{found.length}/9</span></div><div className="discovery-board">{missions.map(({en,es,id,symbol})=><button key={id} aria-pressed={found.includes(id)} onClick={()=>setFound(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id])}><span className={`mission-art mission-${id}`} aria-hidden="true">{found.includes(id)?<Check size={30}/>:symbol}</span><strong>{l(en,es)}</strong></button>)}</div><div className="game-footer"><p role="status">{found.length===9?l('Nine little discoveries. Your neighborhood is full of surprises!', '¡Nueve descubrimientos! Tu vecindario está lleno de sorpresas.'):l('No timer. No rush. Just notice something new.', 'Sin reloj ni prisa. Solo descubre algo nuevo.')}</p><button onClick={()=>{newHunt();setFound([])}}><RotateCcw size={17}/>{l('Start again', 'Empezar de nuevo')}</button></div></div>
}
export default function KidsPage({ language='en' }) {
  const l=(en,es)=>language==='es'?es:en
  const [game,setGame]=useState('memory')
  const { season, today }=useFamily()
  const games=[['memory',l('Memory match','Memoria'),Gamepad2],['quiz',l('Town detective','Detective'),Lightbulb],['hunt',l('Discovery hunt','Descubrimientos'),Search],['daily',l('Daily hunt','Reto diario'),Leaf]]
  return <div className="kids-page wrap"><header className="kids-welcome"><div><span className="feature-kicker"><Sparkles size={18}/>{l('WELCOME TO KIDS CLUB', 'BIENVENIDOS AL CLUB INFANTIL')}</span><h1>{l('Little explorers.', 'Pequeños exploradores.')}<br/><span>{l('Big discoveries.', 'Grandes descubrimientos.')}</span></h1><p>{l('A little curiosity can take you a long way. Pick a game and see what you find.', 'La curiosidad te puede llevar lejos. Elige un juego y descubre algo nuevo.')}</p></div><div className="kids-mascot" aria-hidden="true"><div className="mascot-spark">✦</div><div className="mascot-face"><span/><span/><i/></div><span className="mascot-hand">✌</span></div></header>
    <div className="kids-workspace"><div className="kids-play-area"><div className="kids-game-tabs" role="group" aria-label={l('Choose a game','Elige un juego')}>{games.map(([id,label,Icon])=><button key={id} aria-pressed={game===id} onClick={()=>setGame(id)}><Icon size={19}/>{label}</button>)}</div><div key={game} className="game-surface">{game==='memory'?<MemoryGame language={language}/>:game==='quiz'?<TownQuiz language={language}/>:game==='daily'?<DailyHunt key={today} today={today} language={language}/>:<DiscoveryGame language={language}/>}</div></div>
    <aside className="kids-side"><section className="kids-mission"><span className="mission-symbol" aria-hidden="true">{season.symbol}</span><span className="feature-kicker">{l('OFF-SCREEN MINI MISSION','UNA MISIÓN SIN PANTALLA')}</span><h2>{season.moment?l(season.moment.idea,season.moment.ideaEs):l(season.activity,season.activityEs)}</h2><p>{l('Invite someone in your family to join in. The best part is doing it together.', 'Invita a alguien de tu familia. Lo mejor es hacerlo juntos.')}</p></section><section className="kids-grownups"><Heart size={23}/><h2>{l('A note for grown-ups','Para los adultos')}</h2><p>{l('These games have no ads, chat, purchases, or child accounts. Only daily hunt progress is saved on this device. Explore outdoor activities together.', 'Estos juegos no tienen anuncios, chat, compras ni cuentas infantiles. Solo se guarda el progreso del reto diario en este dispositivo. Exploren juntos las actividades al aire libre.')}</p><Link to="/family">{l('Plan some family time','Planear tiempo en familia')}</Link></section><Link className="kids-exit" to="/"><Compass size={18}/>{l('Back to the neighborhood','Volver al vecindario')}</Link></aside></div>
  </div>
}
