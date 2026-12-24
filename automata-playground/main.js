/**
 * Automata Playground - Main Entry Point
 * Cellular automata playground with multiple rule sets, visual effects, and smooth performance
 */

import { AutomataEngine } from './engine.js';
import { UIController } from './ui.js';
import { Presets } from './presets.js';
import { ColorSchemes } from './colors.js';

// ============================================
// Global State & Initialization
// ============================================

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

// Initialize core systems
const engine = new AutomataEngine(canvas, ctx);
const ui = new UIController(engine);
const presets = new Presets(engine);
const colors = new ColorSchemes(engine);

// Wire up UI callbacks
ui.onRuleChange = (ruleId) => engine.setRule(ruleId);
ui.onBrushChange = (brushId) => engine.setBrush(brushId);
ui.onBrushSizeChange = (size) => engine.setBrushSize(size);
ui.onSpeedChange = (fps) => engine.setTargetFPS(fps);
ui.onToggleTrails = (enabled) => engine.setTrails(enabled);
ui.onToggleGrid = (enabled) => engine.setGrid(enabled);
ui.onToggleParticles = (enabled) => engine.setParticles(enabled);
ui.onColorSchemeChange = (schemeId) => colors.applyScheme(schemeId);
ui.onPlayPause = () => {
  engine.togglePlay();
  ui.setPlayState(engine.running);
};
ui.onStep = () => engine.step();
ui.onClear = () => engine.clear();
ui.onRandom = () => engine.randomize();
ui.onPreset = (presetId) => presets.load(presetId);
ui.onThemeToggle = () => toggleTheme();
ui.onFullscreenToggle = () => toggleFullscreen();

// Engine callbacks
engine.onStatsUpdate = (gen, pop) => ui.updateStats(gen, pop);

// Initialize
engine.init();
ui.init();
colors.init();
presets.init();

// Set initial play state
ui.setPlayState(engine.running);

// Theme handling
function toggleTheme() {
  const html = document.documentElement;
  const isLight = html.getAttribute('data-theme') === 'light';
  html.setAttribute('data-theme', isLight ? 'dark' : 'light');
  localStorage.setItem('theme', isLight ? 'dark' : 'light');
  engine.requestRender(); // Re-render with new colors
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

initTheme();

// Fullscreen handling
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  
  switch (e.code) {
    case 'Space':
      e.preventDefault();
      engine.togglePlay();
      break;
    case 'KeyR':
      engine.randomize();
      break;
    case 'KeyC':
      engine.clear();
      break;
    case 'KeyS':
      engine.step();
      break;
    case 'KeyT':
      toggleTheme();
      break;
    case 'KeyF':
      toggleFullscreen();
      break;
    case 'Digit1':
    case 'Digit2':
    case 'Digit3':
    case 'Digit4':
    case 'Digit5':
    case 'Digit6':
    case 'Digit7':
    case 'Digit8':
      const ruleIndex = parseInt(e.code.slice(-1)) - 1;
      const rules = engine.getRules();
      if (rules[ruleIndex]) {
        engine.setRule(rules[ruleIndex].id);
        ui.setActiveRule(rules[ruleIndex].id);
      }
      break;
  }
});

// Handle resize
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => engine.resize(), 100);
});

// Mobile panel toggle (if needed)
if (window.innerWidth <= 768) {
  const panel = document.getElementById('side-panel');
  // Could add a toggle button here if needed
  panel.classList.add('open');
}

// Performance monitoring
let lastFrameTime = performance.now();
let frameCount = 0;
let fps = 0;

function updateFPS(now) {
  frameCount++;
  if (now - lastFrameTime >= 1000) {
    fps = Math.round(frameCount * 1000 / (now - lastFrameTime));
    frameCount = 0;
    lastFrameTime = now;
    ui.updateFPS(fps);
  }
}

// Main render loop
function renderLoop(now) {
  updateFPS(now);
  engine.tick(now);
  requestAnimationFrame(renderLoop);
}

requestAnimationFrame(renderLoop);

// Export for debugging
window.__AUTOMATA__ = { engine, ui, presets, colors };

console.log('%c🎮 Automata Playground', 'font-size: 20px; font-weight: bold; color: #00d4aa;');
console.log('%cClick/drag to draw · Space to play/pause · R for random · C to clear · 1-8 for rules', 'color: #8b98b0;');