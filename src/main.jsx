// Boot loader: the 3D experience is opt-in. Nothing heavy parses or executes
// until the visitor chooses the sculpture or scrolls past the cover gate.
// The dynamic import keeps Three.js out of the critical path entirely.
function loadApp() {
  window.removeEventListener('hero-gate-open-scene', loadApp)
  import('./app-entry.jsx')
}

window.addEventListener('hero-gate-open-scene', loadApp, { once: true })
