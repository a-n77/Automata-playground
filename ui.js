/**
 * UI Controller - Handles all UI interactions and updates
 */

export class UIController {
  constructor(engine) {
    this.engine = engine;
    
    this.onRuleChange = null;
    this.onBrushChange = null;
    this.onBrushSizeChange = null;
    this.onSpeedChange = null;
    this.onToggleTrails = null;
    this.onToggleGrid = null;
    this.onToggleParticles = null;
    this.onColorSchemeChange = null;
    this.onPlayPause = null;
    this.onStep = null;
    this.onClear = null;
    this.onRandom = null;
    this.onPreset = null;
    this.onThemeToggle = null;
    this.onFullscreenToggle = null;
    
    this.elements = {};
    this.activeRule = 'life';
    this.activeBrush = 'alive';
    this.activeColorScheme = 'emerald';
    this.toastTimeout = null;
  }
  
  init() {
    this.cacheElements();
    this.buildRuleGrid();
    this.buildBrushGrid();
    this.buildColorPresets();
    this.bindEvents();
    this.updateSpeedDisplay();
    this.updateBrushSizeDisplay();
    this.setActiveRule(this.activeRule);
    this.setActiveBrush(this.activeBrush);
    this.setActiveColorScheme(this.activeColorScheme);
  }
  
  cacheElements() {
    this.elements = {
      ruleGrid: document.getElementById('rule-grid'),
      brushGrid: document.getElementById('brush-grid'),
      colorPresets: document.getElementById('color-presets'),
      speedSlider: document.getElementById('speed-slider'),
      speedValue: document.getElementById('speed-value'),
      brushSize: document.getElementById('brush-size'),
      brushSizeValue: document.getElementById('brush-size-value'),
      toggleTrails: document.getElementById('toggle-trails'),
      toggleGrid: document.getElementById('toggle-grid'),
      toggleParticles: document.getElementById('toggle-particles'),
      btnPlay: document.getElementById('btn-play'),
      btnStep: document.getElementById('btn-step'),
      btnClear: document.getElementById('btn-clear'),
      btnRandom: document.getElementById('btn-random'),
      btnPreset1: document.getElementById('btn-preset-1'),
      btnPreset2: document.getElementById('btn-preset-2'),
      btnPreset3: document.getElementById('btn-preset-3'),
      statGen: document.getElementById('stat-gen'),
      statPop: document.getElementById('stat-pop'),
      statFps: document.getElementById('stat-fps'),
      themeToggle: document.getElementById('theme-toggle'),
      fullscreenToggle: document.getElementById('fullscreen-toggle'),
      sidePanel: document.getElementById('side-panel'),
      toast: document.getElementById('toast')
    };
  }
  
  buildRuleGrid() {
    const rules = this.engine.getRules();
    const grid = this.elements.ruleGrid;
    grid.innerHTML = '';
    
    rules.forEach((rule, index) => {
      const btn = document.createElement('button');
      btn.className = 'rule-btn';
      btn.dataset.rule = rule.id;
      btn.title = rule.description;
      btn.innerHTML = '';
      btn.appendChild(rule.icon.cloneNode(true));
      const nameSpan = document.createElement('span');
      nameSpan.className = 'rule-name';
      nameSpan.textContent = rule.name;
      btn.appendChild(nameSpan);
      
      if (index < 8) {
        const hint = document.createElement('kbd');
        hint.style.cssText = 'font-size:0.55rem;opacity:0.5;margin-top:2px;font-family:var(--font-mono);';
        hint.textContent = index + 1;
        btn.appendChild(hint);
      }
      
      grid.appendChild(btn);
    });
  }
  
  buildBrushGrid() {
    const brushes = [
      { id: 'alive', label: '●', title: 'Alive/On' },
      { id: 'dead', label: '○', title: 'Dead/Off' },
      { id: 'wire', label: '⎓', title: 'Wire (Wireworld)' },
      { id: 'head', label: '⚡', title: 'Electron Head' },
      { id: 'tail', label: '∼', title: 'Electron Tail' },
      { id: 'ant', label: '▲', title: 'Ant' }
    ];
    
    const grid = this.elements.brushGrid;
    grid.innerHTML = '';
    
    brushes.forEach(brush => {
      const btn = document.createElement('button');
      btn.className = 'brush-btn';
      btn.dataset.brush = brush.id;
      btn.title = brush.title;
      btn.textContent = brush.label;
      grid.appendChild(btn);
    });
  }
  
  buildColorPresets() {
    const schemes = [
      { id: 'emerald', color: '#00d4aa', name: 'Emerald' },
      { id: 'neon', color: '#ff0080', name: 'Neon' },
      { id: 'amber', color: '#ffa500', name: 'Amber' },
      { id: 'monochrome', color: '#ffffff', name: 'Mono' },
      { id: 'ocean', color: '#00c8ff', name: 'Ocean' },
      { id: 'sunset', color: '#ff5a32', name: 'Sunset' }
    ];
    
    const container = this.elements.colorPresets;
    container.innerHTML = '';
    
    schemes.forEach(scheme => {
      const btn = document.createElement('button');
      btn.className = 'color-preset';
      btn.dataset.scheme = scheme.id;
      btn.title = scheme.name;
      btn.style.background = scheme.color;
      container.appendChild(btn);
    });
  }
  
  bindEvents() {
    this.elements.ruleGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.rule-btn');
      if (btn) {
        this.setActiveRule(btn.dataset.rule);
        this.onRuleChange?.(btn.dataset.rule);
      }
    });
    
    this.elements.brushGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.brush-btn');
      if (btn) {
        this.setActiveBrush(btn.dataset.brush);
        this.onBrushChange?.(btn.dataset.brush);
      }
    });
    
    this.elements.colorPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.color-preset');
      if (btn) {
        this.setActiveColorScheme(btn.dataset.scheme);
        this.onColorSchemeChange?.(btn.dataset.scheme);
      }
    });
    
    this.elements.speedSlider.addEventListener('input', (e) => {
      const fps = parseInt(e.target.value);
      this.updateSpeedDisplay(fps);
      this.onSpeedChange?.(fps);
    });
    
    this.elements.brushSize.addEventListener('input', (e) => {
      const size = parseInt(e.target.value);
      this.updateBrushSizeDisplay(size);
      this.onBrushSizeChange?.(size);
    });
    
    this.elements.toggleTrails.addEventListener('change', (e) => {
      this.onToggleTrails?.(e.target.checked);
    });
    
    this.elements.toggleGrid.addEventListener('change', (e) => {
      this.onToggleGrid?.(e.target.checked);
    });
    
    this.elements.toggleParticles.addEventListener('change', (e) => {
      this.onToggleParticles?.(e.target.checked);
    });
    
    this.elements.btnPlay.addEventListener('click', () => this.onPlayPause?.());
    this.elements.btnStep.addEventListener('click', () => this.onStep?.());
    this.elements.btnClear.addEventListener('click', () => this.onClear?.());
    this.elements.btnRandom.addEventListener('click', () => this.onRandom?.());
    
    this.elements.btnPreset1.addEventListener('click', () => this.onPreset?.('gosper'));
    this.elements.btnPreset2.addEventListener('click', () => this.onPreset?.('pulsar'));
    this.elements.btnPreset3.addEventListener('click', () => this.onPreset?.('spaceships'));
    
    this.elements.themeToggle.addEventListener('click', () => this.onThemeToggle?.());
    this.elements.fullscreenToggle.addEventListener('click', () => this.onFullscreenToggle?.());
  }
  
  setActiveRule(ruleId) {
    this.activeRule = ruleId;
    document.querySelectorAll('.rule-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.rule === ruleId);
    });
  }
  
  setActiveBrush(brushId) {
    this.activeBrush = brushId;
    document.querySelectorAll('.brush-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.brush === brushId);
    });
  }
  
  setActiveColorScheme(schemeId) {
    this.activeColorScheme = schemeId;
    document.querySelectorAll('.color-preset').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scheme === schemeId);
    });
  }
  
  updateSpeedDisplay(fps) {
    const value = fps || parseInt(this.elements.speedSlider.value);
    this.elements.speedValue.textContent = `${value} FPS`;
  }
  
  updateBrushSizeDisplay(size) {
    const value = size || parseInt(this.elements.brushSize.value);
    this.elements.brushSizeValue.textContent = value;
  }
  
  updateStats(gen, pop) {
    this.elements.statGen.textContent = gen.toLocaleString();
    this.elements.statPop.textContent = pop.toLocaleString();
  }
  
  updateFPS(fps) {
    this.elements.statFps.textContent = fps;
  }
  
  setPlayState(playing) {
    this.elements.btnPlay.classList.toggle('playing', playing);
    const span = this.elements.btnPlay.querySelector('span');
    if (span) span.textContent = playing ? 'Pause' : 'Play';
  }
  
  showToast(message, duration = 2000) {
    const toast = this.elements.toast;
    toast.textContent = message;
    toast.classList.add('show');
    
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  }
}
