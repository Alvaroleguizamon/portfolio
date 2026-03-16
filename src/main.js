import './style.css'

// ── HTML ─────────────────────────────────────────────────────────────
document.querySelector('#app').innerHTML = `
  <!-- Navbar -->
  <nav>
    <span class="nav-logo">al.dev</span>
    <ul class="nav-links">
      <li><a href="#hero">Inicio</a></li>
      <li><a href="#pokemon">Batalla</a></li>
    </ul>
  </nav>

  <!-- Hero -->
  <section id="hero">
    <p class="hero-tag">Disponible para proyectos</p>

    <h1 class="hero-name">
      Alvaro<br>
      <span>Leguizamon</span>
    </h1>

    <p class="hero-subtitle">Web Developer</p>

    <div class="skills">
      <span class="skill-chip">HTML</span>
      <span class="skill-chip">CSS</span>
      <span class="skill-chip">JavaScript</span>
      <span class="skill-chip">React</span>
      <span class="skill-chip">Node.js</span>
      <span class="skill-chip">Git</span>
    </div>

    <p class="hero-desc">
      Construyo experiencias web modernas, rápidas y accesibles.
      Me apasiona el código limpio, el diseño cuidado y resolver
      problemas reales a través de la tecnología.
    </p>

    <div class="hero-actions">
      <a href="#pokemon" class="btn-primary">Ver Batalla</a>
      <a href="mailto:alvaro@example.com" class="btn-ghost">Contactar</a>
    </div>

    <span class="scroll-hint">scroll</span>
  </section>

  <!-- Pokemon Section -->
  <section id="pokemon">
    <p class="section-label">Mini proyecto</p>
    <h2 class="section-title">Batalla Pokémon</h2>
    <p class="section-desc">
      Generá dos Pokémon aleatorios y que peleen. ¡Los stats reales
      de la PokéAPI deciden el ganador!
    </p>

    <!-- Arena -->
    <div class="battle-arena">
      <!-- Card 1 -->
      <div class="battle-slot">
        <div class="pokemon-card" id="card-1">${placeholderHTML('¿Quién será?')}</div>
        <button class="btn-surprise" id="btn-1">✦ Sorpréndeme</button>
      </div>

      <!-- VS / resultado -->
      <div class="vs-col">
        <div class="vs-badge" id="vs-badge">VS</div>
      </div>

      <!-- Card 2 -->
      <div class="battle-slot">
        <div class="pokemon-card" id="card-2">${placeholderHTML('¿Y este?')}</div>
        <button class="btn-surprise" id="btn-2">✦ Sorpréndeme</button>
      </div>
    </div>

    <!-- Battle button -->
    <button class="btn-battle" id="btn-battle" disabled>
      ⚔ Batallar
    </button>

    <!-- Result banner -->
    <div class="battle-result hidden" id="battle-result"></div>
  </section>

  <!-- Footer -->
  <footer>
    <p class="footer-text">© 2026 Alvaro Leguizamon. Construido con Vite + Vanilla JS.</p>
    <ul class="footer-links">
      <li><a href="https://github.com" target="_blank" rel="noopener">GitHub</a></li>
      <li><a href="https://linkedin.com" target="_blank" rel="noopener">LinkedIn</a></li>
    </ul>
  </footer>
`

// ── Helpers ───────────────────────────────────────────────────────────
const TOTAL = 898

function placeholderHTML(text) {
  return `
    <div class="pokemon-placeholder">
      <svg class="pokeball-icon" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="46" stroke="currentColor" stroke-width="4"/>
        <path d="M4 50 H96" stroke="currentColor" stroke-width="4"/>
        <circle cx="50" cy="50" r="14" stroke="currentColor" stroke-width="4"/>
        <circle cx="50" cy="50" r="6" fill="currentColor"/>
      </svg>
      <p class="placeholder-text">${text}</p>
    </div>
  `
}

function spinnerHTML() {
  return `<div class="spinner"></div>`
}

function typeClass(t) {
  return `type-badge type-${t}`
}

function statBar(label, value, max = 255) {
  const pct = Math.round((value / max) * 100)
  return `
    <div class="stat-row">
      <span class="stat-label">${label}</span>
      <div class="stat-bar-bg">
        <div class="stat-bar-fill" style="width:${pct}%" data-value="${value}"></div>
      </div>
      <span class="stat-value">${value}</span>
    </div>
  `
}

function renderCard(el, poke) {
  const typeBadges = poke.types.map(t => `<span class="${typeClass(t)}">${t}</span>`).join('')
  const stats = [
    { label: 'HP',  value: poke.stats.hp },
    { label: 'ATK', value: poke.stats.attack },
    { label: 'DEF', value: poke.stats.defense },
    { label: 'SPD', value: poke.stats.speed },
  ].map(s => statBar(s.label, s.value)).join('')

  el.innerHTML = `
    <span class="pokemon-number">#${String(poke.id).padStart(3, '0')}</span>
    <div class="pokemon-img-wrap">
      <img class="pokemon-img" src="${poke.image}" alt="${poke.name}" loading="lazy" />
    </div>
    <p class="pokemon-name">${poke.name}</p>
    <div class="pokemon-types">${typeBadges}</div>
    <div class="pokemon-stats">${stats}</div>
  `
  el.classList.add('loaded')
  el.classList.remove('loser', 'winner')
}

// ── State ─────────────────────────────────────────────────────────────
const pokemon = { 1: null, 2: null }

// ── DOM refs ──────────────────────────────────────────────────────────
const card1      = document.getElementById('card-1')
const card2      = document.getElementById('card-2')
const btn1       = document.getElementById('btn-1')
const btn2       = document.getElementById('btn-2')
const btnBattle  = document.getElementById('btn-battle')
const resultEl   = document.getElementById('battle-result')
const vsBadge    = document.getElementById('vs-badge')

// ── Fetch ─────────────────────────────────────────────────────────────
async function fetchPokemon(slot) {
  const card = slot === 1 ? card1 : card2
  const btn  = slot === 1 ? btn1  : btn2

  btn.disabled = true
  card.classList.remove('loaded', 'winner', 'loser')
  card.innerHTML = spinnerHTML()
  resultEl.classList.add('hidden')
  vsBadge.textContent = 'VS'
  vsBadge.className = 'vs-badge'
  btnBattle.disabled = true

  const id = Math.floor(Math.random() * TOTAL) + 1

  try {
    const res  = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
    if (!res.ok) throw new Error()
    const data = await res.json()

    const statsMap = {}
    data.stats.forEach(s => { statsMap[s.stat.name] = s.base_stat })

    pokemon[slot] = {
      id:    data.id,
      name:  data.name,
      types: data.types.map(t => t.type.name),
      image: data.sprites.other['official-artwork'].front_default || data.sprites.front_default,
      stats: {
        hp:      statsMap['hp']      || 0,
        attack:  statsMap['attack']  || 0,
        defense: statsMap['defense'] || 0,
        speed:   statsMap['speed']   || 0,
        total:   data.stats.reduce((acc, s) => acc + s.base_stat, 0),
      },
    }

    renderCard(card, pokemon[slot])
  } catch {
    card.innerHTML = `<div class="pokemon-placeholder"><p class="placeholder-text">Error. Intentá de nuevo.</p></div>`
    pokemon[slot] = null
  } finally {
    btn.disabled = false
    if (pokemon[1] && pokemon[2]) btnBattle.disabled = false
  }
}

// ── Battle logic ──────────────────────────────────────────────────────
function simulateBattle(p1, p2) {
  // Round-based simulation: attacker alternates, speed determines who goes first
  let hp1 = p1.stats.hp * 2
  let hp2 = p2.stats.hp * 2
  const first = p1.stats.speed >= p2.stats.speed ? 1 : 2
  let turn = first
  let rounds = 0

  while (hp1 > 0 && hp2 > 0 && rounds < 200) {
    if (turn === 1) {
      const dmg = Math.max(1, p1.stats.attack - Math.floor(p2.stats.defense * 0.4))
      hp2 -= dmg
    } else {
      const dmg = Math.max(1, p2.stats.attack - Math.floor(p1.stats.defense * 0.4))
      hp1 -= dmg
    }
    turn = turn === 1 ? 2 : 1
    rounds++
  }

  if (hp1 === hp2) return 'draw'
  return hp1 > hp2 ? 'p1' : 'p2'
}

function doBattle() {
  const p1 = pokemon[1]
  const p2 = pokemon[2]
  if (!p1 || !p2) return

  btnBattle.disabled = true
  resultEl.classList.add('hidden')

  // Brief shake animation before result
  card1.classList.add('shake')
  card2.classList.add('shake')

  setTimeout(() => {
    card1.classList.remove('shake')
    card2.classList.remove('shake')

    const outcome = simulateBattle(p1, p2)

    if (outcome === 'draw') {
      vsBadge.textContent = '🤝'
      vsBadge.className = 'vs-badge draw'
      resultEl.innerHTML = `<span class="result-emoji">🤝</span> ¡Empate épico! Los dos son igual de poderosos.`
      resultEl.className = 'battle-result draw-result'
    } else {
      const winner = outcome === 'p1' ? p1 : p2
      const loserCard  = outcome === 'p1' ? card2 : card1
      const winnerCard = outcome === 'p1' ? card1 : card2

      winnerCard.classList.add('winner')
      loserCard.classList.add('loser')
      vsBadge.textContent = '🏆'
      vsBadge.className = 'vs-badge win'

      resultEl.innerHTML = `
        <span class="result-emoji">🏆</span>
        <strong style="text-transform:capitalize">${winner.name}</strong> gana la batalla
        <span class="result-stats">
          (Total stats: ${p1.stats.total} vs ${p2.stats.total})
        </span>
      `
      resultEl.className = 'battle-result win-result'
    }

    resultEl.classList.remove('hidden')
    btnBattle.disabled = false
  }, 800)
}

// ── Events ────────────────────────────────────────────────────────────
btn1.addEventListener('click', () => fetchPokemon(1))
btn2.addEventListener('click', () => fetchPokemon(2))
btnBattle.addEventListener('click', doBattle)
