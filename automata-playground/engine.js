/**
 * Automata Engine - Core simulation logic
 * High-performance cellular automata with multiple rule sets
 */

export class AutomataEngine {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    
    // Grid state
    this.width = 0;
    this.height = 0;
    this.cellSize = 4;
    this.cols = 0;
    this.rows = 0;
    this.grid = null;
    this.nextGrid = null;
    this.trailGrid = null;
    
    // Simulation state
    this.running = false;
    this.targetFPS = 15;
    this.frameInterval = 1000 / this.targetFPS;
    this.lastStepTime = 0;
    this.generation = 0;
    this.population = 0;
    
    // Visual settings
    this.showTrails = true;
    this.showGrid = true;
    this.showParticles = true;
    this.trailDecay = 0.92;
    
    // Brush settings
    this.brushType = 'alive';
    this.brushSize = 1;
    this.isDrawing = false;
    this.lastDrawPos = null;
    
    // Color scheme
    this.colorScheme = 'emerald';
    this.colors = this.getColorScheme('emerald');
    
    // Particle system
    this.particles = [];
    this.maxParticles = 500;
    
    // Rules
    this.rules = this.defineRules();
    this.currentRule = this.rules[0];
    
    // Performance
    this.needsFullRender = true;
    
    // Callbacks
    this.onStatsUpdate = null;
  }
  
  // ============================================
  // Rule Definitions
  // ============================================
  
  defineRules() {
    return [
      {
        id: 'life',
        name: 'Game of Life',
        icon: this.createLifeIcon(),
        description: "Conway's classic",
        step: this.stepLife.bind(this),
        states: 2,
        colors: { 0: 'dead', 1: 'alive' }
      },
      {
        id: 'highlife',
        name: 'HighLife',
        icon: this.createHighLifeIcon(),
        description: 'B36/S23 - replicators!',
        step: this.stepHighLife.bind(this),
        states: 2,
        colors: { 0: 'dead', 1: 'alive' }
      },
      {
        id: 'daynight',
        name: 'Day & Night',
        icon: this.createDayNightIcon(),
        description: 'B3678/S34678 - symmetric',
        step: this.stepDayNight.bind(this),
        states: 2,
        colors: { 0: 'dead', 1: 'alive' }
      },
      {
        id: 'wireworld',
        name: 'Wireworld',
        icon: this.createWireworldIcon(),
        description: 'Electronics simulation',
        step: this.stepWireworld.bind(this),
        states: 4,
        colors: { 0: 'empty', 1: 'head', 2: 'tail', 3: 'wire' }
      },
      {
        id: 'langton',
        name: "Langton's Ant",
        icon: this.createLangtonIcon(),
        description: 'Single ant, complex behavior',
        step: this.stepLangton.bind(this),
        states: 2,
        colors: { 0: 'white', 1: 'black' },
        special: true
      },
      {
        id: 'brian',
        name: "Brian's Brain",
        icon: this.createBrianIcon(),
        description: 'B2/S/3 - neural patterns',
        step: this.stepBrian.bind(this),
        states: 3,
        colors: { 0: 'dead', 1: 'dying', 2: 'alive' }
      },
      {
        id: 'seeds',
        name: 'Seeds',
        icon: this.createSeedsIcon(),
        description: 'B2/S - explosive growth',
        step: this.stepSeeds.bind(this),
        states: 2,
        colors: { 0: 'dead', 1: 'alive' }
      },
      {
        id: 'maze',
        name: 'Maze',
        icon: this.createMazeIcon(),
        description: 'B3/S12345 - labyrinthine',
        step: this.stepMaze.bind(this),
        states: 2,
        colors: { 0: 'dead', 1: 'alive' }
      }
    ];
  }
  
  // ============================================
  // Icon Generators (SVG)
  // ============================================
  
  createLifeIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<rect x="5" y="5" width="4" height="4" fill="currentColor" rx="1"/><rect x="11" y="5" width="4" height="4" fill="currentColor" rx="1" opacity="0.4"/><rect x="17" y="5" width="4" height="4" fill="currentColor" rx="1"/><rect x="5" y="11" width="4" height="4" fill="currentColor" rx="1"/><rect x="11" y="11" width="4" height="4" fill="currentColor" rx="1"/><rect x="17" y="11" width="4" height="4" fill="currentColor" rx="1" opacity="0.4"/><rect x="5" y="17" width="4" height="4" fill="currentColor" rx="1"/><rect x="11" y="17" width="4" height="4" fill="currentColor" rx="1" opacity="0.4"/><rect x="17" y="17" width="4" height="4" fill="currentColor" rx="1"/>`;
    return svg;
  }
  
  createHighLifeIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.4"/><circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="6" cy="6" r="2" fill="currentColor" opacity="0.6"/><circle cx="18" cy="18" r="2" fill="currentColor" opacity="0.6"/><circle cx="18" cy="6" r="2" fill="currentColor" opacity="0.6"/><circle cx="6" cy="18" r="2" fill="currentColor" opacity="0.6"/>`;
    return svg;
  }
  
  createDayNightIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15"/><path d="M12 2a10 10 0 0 1 7.1 16.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.5"/><circle cx="17" cy="17" r="2" fill="currentColor"/><circle cx="7" cy="7" r="2" fill="currentColor" opacity="0.4"/>`;
    return svg;
  }
  
  createWireworldIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<path d="M3 12h18M12 3v18" stroke="currentColor" stroke-width="1.5" opacity="0.3"/><circle cx="12" cy="12" r="3" fill="#ff4757"/><circle cx="12" cy="12" r="1.5" fill="#ff6b7a"/><circle cx="8" cy="12" r="2" fill="#74b9ff"/><circle cx="16" cy="12" r="2" fill="#a29bfe"/>`;
    return svg;
  }
  
  createLangtonIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<rect x="3" y="3" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1" opacity="0.2"/><polygon points="12,6 15,12 12,15 9,12" fill="currentColor"/><circle cx="6" cy="6" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="18" cy="18" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="18" cy="6" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="6" cy="18" r="1.5" fill="currentColor" opacity="0.5"/>`;
    return svg;
  }
  
  createBrianIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1" opacity="0.2"/><circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.3"/><circle cx="8" cy="8" r="2" fill="#00d4aa"/><circle cx="16" cy="16" r="2" fill="#ff4757"/><circle cx="16" cy="8" r="2" fill="#74b9ff"/><circle cx="8" cy="16" r="2" fill="#fdcb6e"/>`;
    return svg;
  }
  
  createSeedsIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<circle cx="12" cy="12" r="2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="5.5" y1="5.5" x2="8" y2="8"/><line x1="16" y1="16" x2="18.5" y2="18.5"/><line x1="16" y1="8" x2="18.5" y2="5.5"/><line x1="8" y1="16" x2="5.5" y2="18.5"/></g>`;
    return svg;
  }
  
  createMazeIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = `<rect x="3" y="3" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" rx="2"/><path d="M7 7h10M7 11h6M13 11v6M7 15h10M11 7v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/><circle cx="10" cy="10" r="1.5" fill="currentColor"/><circle cx="14" cy="14" r="1.5" fill="currentColor" opacity="0.5"/>`;
    return svg;
  }
  
  // ============================================
  // Initialization
  // ============================================
  
  init() {
    this.resize();
    this.clear();
    this.setupInput();
  }
  
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.scale(dpr, dpr);
    
    const cssWidth = window.innerWidth;
    const cssHeight = window.innerHeight - 120;
    this.cols = Math.floor(cssWidth / this.cellSize);
    this.rows = Math.floor(cssHeight / this.cellSize);
    
    this.allocateGrids();
    this.needsFullRender = true;
  }
  
  allocateGrids() {
    const size = this.cols * this.rows;
    this.grid = new Uint8Array(size);
    this.nextGrid = new Uint8Array(size);
    this.trailGrid = new Float32Array(size);
  }
  
  idx(x, y) {
    return y * this.cols + x;
  }
  
  // ============================================
  // Input Handling
  // ============================================
  
  setupInput() {
    this.canvas.addEventListener('mousedown', (e) => this.startDraw(e));
    this.canvas.addEventListener('mousemove', (e) => this.draw(e));
    this.canvas.addEventListener('mouseup', () => this.endDraw());
    this.canvas.addEventListener('mouseleave', () => this.endDraw());
    
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.startDraw({ clientX: touch.clientX, clientY: touch.clientY });
    }, { passive: false });
    
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.draw({ clientX: touch.clientX, clientY: touch.clientY });
    }, { passive: false });
    
    this.canvas.addEventListener('touchend', () => this.endDraw());
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  
  getGridPos(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = Math.floor((clientX - rect.left) / this.cellSize);
    const y = Math.floor((clientY - rect.top) / this.cellSize);
    return { x, y };
  }
  
  startDraw(e) {
    if (e.button === 2) return;
    this.isDrawing = true;
    const pos = this.getGridPos(e.clientX, e.clientY);
    this.drawAt(pos.x, pos.y);
    this.lastDrawPos = pos;
  }
  
  draw(e) {
    if (!this.isDrawing) return;
    const pos = this.getGridPos(e.clientX, e.clientY);
    
    if (this.lastDrawPos) {
      const dx = pos.x - this.lastDrawPos.x;
      const dy = pos.y - this.lastDrawPos.y;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      
      for (let i = 0; i <= dist; i++) {
        const t = dist === 0 ? 0 : i / dist;
        const ix = Math.round(this.lastDrawPos.x + dx * t);
        const iy = Math.round(this.lastDrawPos.y + dy * t);
        this.drawAt(ix, iy);
      }
    } else {
      this.drawAt(pos.x, pos.y);
    }
    
    this.lastDrawPos = pos;
  }
  
  endDraw() {
    this.isDrawing = false;
    this.lastDrawPos = null;
  }
  
  drawAt(x, y) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
    
    const i = this.idx(x, y);
    let value = 0;
    
    switch (this.brushType) {
      case 'alive': value = 1; break;
      case 'dead': value = 0; break;
      case 'wire': value = this.currentRule.id === 'wireworld' ? 3 : 1; break;
      case 'head': value = this.currentRule.id === 'wireworld' ? 1 : 1; break;
      case 'tail': value = this.currentRule.id === 'wireworld' ? 2 : 0; break;
      case 'ant': value = 1; break;
    }
    
    const radius = Math.floor(this.brushSize / 2);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= radius + 0.5) {
            this.grid[this.idx(nx, ny)] = value;
            this.trailGrid[this.idx(nx, ny)] = 1.0;
          }
        }
      }
    }
    
    if (this.showParticles && value > 0) {
      this.spawnParticles(x, y, value);
    }
    
    this.needsFullRender = true;
  }
  
  // ============================================
  // Simulation Steps
  // ============================================
  
  tick(now) {
    if (this.running && now - this.lastStepTime >= this.frameInterval) {
      this.step();
      this.lastStepTime = now;
    }
    this.render();
  }
  
  step() {
    this.currentRule.step();
    this.generation++;
    this.countPopulation();
    this.swapGrids();
    this.needsFullRender = true;
    
    if (this.onStatsUpdate) {
      this.onStatsUpdate(this.generation, this.population);
    }
  }
  
  swapGrids() {
    const temp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = temp;
  }
  
  countPopulation() {
    let count = 0;
    for (let i = 0; i < this.grid.length; i++) {
      if (this.grid[i] > 0) count++;
    }
    this.population = count;
  }
  
  // ---- Game of Life (B3/S23) ----
  stepLife() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        let neighbors = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = (x + dx + cols) % cols;
            const ny = (y + dy + rows) % rows;
            neighbors += grid[this.idx(nx, ny)];
          }
        }
        
        const cell = grid[i];
        if (cell) {
          nextGrid[i] = (neighbors === 2 || neighbors === 3) ? 1 : 0;
        } else {
          nextGrid[i] = (neighbors === 3) ? 1 : 0;
        }
      }
    }
  }
  
  // ---- HighLife (B36/S23) ----
  stepHighLife() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        let neighbors = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = (x + dx + cols) % cols;
            const ny = (y + dy + rows) % rows;
            neighbors += grid[this.idx(nx, ny)];
          }
        }
        
        const cell = grid[i];
        if (cell) {
          nextGrid[i] = (neighbors === 2 || neighbors === 3) ? 1 : 0;
        } else {
          nextGrid[i] = (neighbors === 3 || neighbors === 6) ? 1 : 0;
        }
      }
    }
  }
  
  // ---- Day & Night (B3678/S34678) ----
  stepDayNight() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        let neighbors = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = (x + dx + cols) % cols;
            const ny = (y + dy + rows) % rows;
            neighbors += grid[this.idx(nx, ny)];
          }
        }
        
        const cell = grid[i];
        if (cell) {
          nextGrid[i] = (neighbors === 3 || neighbors === 4 || neighbors === 6 || neighbors === 7 || neighbors === 8) ? 1 : 0;
        } else {
          nextGrid[i] = (neighbors === 3 || neighbors === 6 || neighbors === 7 || neighbors === 8) ? 1 : 0;
        }
      }
    }
  }
  
  // ---- Wireworld ----
  stepWireworld() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        const cell = grid[i];
        
        if (cell === 0) {
          nextGrid[i] = 0;
        } else if (cell === 1) {
          nextGrid[i] = 2;
        } else if (cell === 2) {
          nextGrid[i] = 3;
        } else if (cell === 3) {
          let heads = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = (x + dx + cols) % cols;
              const ny = (y + dy + rows) % rows;
              if (grid[this.idx(nx, ny)] === 1) heads++;
            }
          }
          nextGrid[i] = (heads === 1 || heads === 2) ? 1 : 3;
        }
      }
    }
  }
  // ---- Langton's Ant ----
  stepLangton() {
    if (!this.ant) {
      this.ant = {
        x: Math.floor(this.cols / 2),
        y: Math.floor(this.rows / 2),
        dir: 0
      };
    }
    
    const { grid, nextGrid, cols, rows } = this;
    nextGrid.set(grid);
    
    const i = this.idx(this.ant.x, this.ant.y);
    const cell = grid[i];
    
    if (cell === 0) {
      this.ant.dir = (this.ant.dir + 1) % 4;
      nextGrid[i] = 1;
    } else {
      this.ant.dir = (this.ant.dir + 3) % 4;
      nextGrid[i] = 0;
    }
    
    switch (this.ant.dir) {
      case 0: this.ant.y = (this.ant.y - 1 + rows) % rows; break;
      case 1: this.ant.x = (this.ant.x + 1) % cols; break;
      case 2: this.ant.y = (this.ant.y + 1) % rows; break;
      case 3: this.ant.x = (this.ant.x - 1 + cols) % cols; break;
    }
  }
  
  // ---- Brian's Brain ----
  stepBrian() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        const cell = grid[i];
        
        if (cell === 2) {
          nextGrid[i] = 1;
        } else if (cell === 1) {
          nextGrid[i] = 0;
        } else {
          let alive = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = (x + dx + cols) % cols;
              const ny = (y + dy + rows) % rows;
              if (grid[this.idx(nx, ny)] === 2) alive++;
            }
          }
          nextGrid[i] = (alive === 2) ? 2 : 0;
        }
      }
    }
  }
  
  // ---- Seeds (B2/S) ----
  stepSeeds() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        let neighbors = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = (x + dx + cols) % cols;
            const ny = (y + dy + rows) % rows;
            neighbors += grid[this.idx(nx, ny)];
          }
        }
        
        const cell = grid[i];
        if (cell) {
          nextGrid[i] = 0;
        } else {
          nextGrid[i] = (neighbors === 2) ? 1 : 0;
        }
      }
    }
  }
  
  // ---- Maze (B3/S12345) ----
  stepMaze() {
    const { grid, nextGrid, cols, rows } = this;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        let neighbors = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = (x + dx + cols) % cols;
            const ny = (y + dy + rows) % rows;
            neighbors += grid[this.idx(nx, ny)];
          }
        }
        
        const cell = grid[i];
        if (cell) {
          nextGrid[i] = (neighbors >= 1 && neighbors <= 5) ? 1 : 0;
        } else {
          nextGrid[i] = (neighbors === 3) ? 1 : 0;
        }
      }
    }
  }
  // ============================================
  // Rendering
  // ============================================
  
  render() {
    const { ctx, cols, rows, cellSize, canvas } = this;
    const cssWidth = canvas.width / (window.devicePixelRatio || 1);
    const cssHeight = canvas.height / (window.devicePixelRatio || 1);
    
    ctx.fillStyle = `rgb(${this.colors.bg.r}, ${this.colors.bg.g}, ${this.colors.bg.b})`;
    ctx.fillRect(0, 0, cssWidth, cssHeight);
    
    if (this.showTrails) {
      for (let i = 0; i < this.trailGrid.length; i++) {
        this.trailGrid[i] *= this.trailDecay;
        if (this.grid[i] > 0) this.trailGrid[i] = 1.0;
      }
    }
    
    this.drawCells(cssWidth, cssHeight);
    
    if (this.showGrid) {
      this.drawGridLines(cssWidth, cssHeight);
    }
    
    if (this.showParticles) {
      this.drawParticles(cssWidth, cssHeight);
    }
    
    if (this.currentRule.id === 'langton' && this.ant) {
      this.drawAnt(cssWidth, cssHeight);
    }
  }
  
  drawCells(cssWidth, cssHeight) {
    const { ctx, grid, trailGrid, cols, rows, cellSize, colors, currentRule } = this;
    const showTrails = this.showTrails;
    
    const states = new Map();
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = this.idx(x, y);
        const cell = grid[i];
        if (cell === 0 && (!showTrails || trailGrid[i] < 0.02)) continue;
        
        const trail = trailGrid[i];
        const key = `${cell}-${Math.floor(trail * 10)}`;
        
        if (!states.has(key)) states.set(key, []);
        states.get(key).push({ x, y, trail });
      }
    }
    
    for (const [key, cells] of states) {
      const [stateStr, trailStr] = key.split('-');
      const state = parseInt(stateStr);
      const trailLevel = parseInt(trailStr) / 10;
      
      ctx.fillStyle = this.getCellColor(state, trailLevel);
      
      for (const { x, y } of cells) {
        const px = x * cellSize;
        const py = y * cellSize;
        const size = Math.max(1, cellSize - (this.showGrid ? 1 : 0));
        ctx.fillRect(px, py, size, size);
      }
    }
  }
  
  getCellColor(state, trail = 1.0) {
    const { colors, currentRule } = this;
    
    if (state === 0) {
      if (trail > 0) {
        const c = colors.trail;
        return `rgba(${c.r}, ${c.g}, ${c.b}, ${trail * 0.3})`;
      }
      return `rgb(${colors.bg.r}, ${colors.bg.g}, ${colors.bg.b})`;
    }
    
    const colorKey = currentRule.colors[state] || 'alive';
    const c = colors[colorKey];
    
    if (trail < 1.0) {
      return `rgba(${c.r}, ${c.g}, ${c.b}, ${0.3 + trail * 0.7})`;
    }
    return `rgb(${c.r}, ${c.g}, ${c.b})`;
  }
  
  drawGridLines(cssWidth, cssHeight) {
    const { ctx, cols, rows, cellSize, colors } = this;
    
    ctx.strokeStyle = `rgba(${colors.grid.r}, ${colors.grid.g}, ${colors.grid.b}, 0.15)`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    
    for (let x = 0; x <= cols; x++) {
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, cssHeight);
    }
    for (let y = 0; y <= rows; y++) {
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(cssWidth, y * cellSize);
    }
    ctx.stroke();
  }
  
  drawParticles(cssWidth, cssHeight) {
    const { ctx, particles, cellSize, colors } = this;
    const now = performance.now();
    
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = (now - p.born) / p.life;
      
      if (age >= 1) {
        particles.splice(i, 1);
        continue;
      }
      
      const alpha = (1 - age) * p.alpha;
      const size = p.size * (1 - age * 0.5);
      const x = p.x * cellSize + cellSize / 2;
      const y = p.y * cellSize + cellSize / 2;
      
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgb(${p.color.r}, ${p.color.g}, ${p.color.b})`;
      ctx.beginPath();
      ctx.arc(x + p.vx * age * 30, y + p.vy * age * 30, Math.max(0.5, size), 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.globalAlpha = 1;
  }
  spawnParticles(x, y, state) {
    if (this.particles.length >= this.maxParticles) return;
    
    const { colors, currentRule } = this;
    const colorKey = currentRule.colors[state] || 'alive';
    const baseColor = colors[colorKey];
    
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 1.5;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1 + Math.random() * 2,
        life: 300 + Math.random() * 500,
        born: performance.now(),
        alpha: 0.4 + Math.random() * 0.4,
        color: {
          r: Math.min(255, Math.max(0, baseColor.r + Math.floor((Math.random() - 0.5) * 40))),
          g: Math.min(255, Math.max(0, baseColor.g + Math.floor((Math.random() - 0.5) * 40))),
          b: Math.min(255, Math.max(0, baseColor.b + Math.floor((Math.random() - 0.5) * 40)))
        }
      });
    }
  }
  
  drawAnt(cssWidth, cssHeight) {
    const { ctx, ant, cellSize, colors } = this;
    const x = ant.x * cellSize + cellSize / 2;
    const y = ant.y * cellSize + cellSize / 2;
    const size = cellSize * 0.6;
    
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ant.dir * Math.PI / 2);
    
    ctx.fillStyle = `rgb(${colors.ant.r}, ${colors.ant.g}, ${colors.ant.b})`;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, size * 0.4);
    ctx.lineTo(-size * 0.6, size * 0.4);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = `rgba(${colors.ant.r}, ${colors.ant.g}, ${colors.ant.b}, 0.5)`;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
  
  // ============================================
  // Public API
  // ============================================
  
  getRules() {
    return this.rules.map(r => ({ id: r.id, name: r.name, icon: r.icon }));
  }
  
  setRule(ruleId) {
    const rule = this.rules.find(r => r.id === ruleId);
    if (rule) {
      this.currentRule = rule;
      this.clear();
      if (ruleId === 'langton') {
        this.ant = null;
      }
    }
  }
  
  setBrush(brushId) {
    this.brushType = brushId;
  }
  
  setBrushSize(size) {
    this.brushSize = Math.max(1, Math.floor(size));
  }
  
  setTargetFPS(fps) {
    this.targetFPS = fps;
    this.frameInterval = 1000 / fps;
  }
  
  setTrails(enabled) {
    this.showTrails = enabled;
    if (!enabled) {
      this.trailGrid.fill(0);
    }
  }
  
  setGrid(enabled) {
    this.showGrid = enabled;
  }
  
  setParticles(enabled) {
    this.showParticles = enabled;
    if (!enabled) {
      this.particles = [];
    }
  }
  
  togglePlay() {
    this.running = !this.running;
  }
  
  clear() {
    this.grid.fill(0);
    this.nextGrid.fill(0);
    this.trailGrid.fill(0);
    this.particles = [];
    this.generation = 0;
    this.population = 0;
    this.ant = null;
    this.needsFullRender = true;
    if (this.onStatsUpdate) {
      this.onStatsUpdate(0, 0);
    }
  }
  
  randomize(density = 0.3) {
    for (let i = 0; i < this.grid.length; i++) {
      this.grid[i] = Math.random() < density ? 1 : 0;
      if (this.grid[i]) this.trailGrid[i] = 1;
    }
    this.needsFullRender = true;
  }
  
  requestRender() {
    this.needsFullRender = true;
  }
  // ============================================
  // Color Schemes
  // ============================================
  
  getColorScheme(id) {
    const schemes = {
      emerald: {
        bg: { r: 10, g: 15, b: 26 },
        alive: { r: 0, g: 212, b: 170 },
        trail: { r: 0, g: 180, b: 140 },
        grid: { r: 100, g: 150, b: 200 },
        ant: { r: 255, g: 200, b: 50 },
        empty: { r: 30, g: 40, b: 60 },
        head: { r: 255, g: 71, b: 87 },
        tail: { r: 255, g: 150, b: 50 },
        wire: { r: 100, g: 180, b: 255 },
        dying: { r: 255, g: 180, b: 50 },
        white: { r: 220, g: 220, b: 230 },
        black: { r: 20, g: 30, b: 45 }
      },
      neon: {
        bg: { r: 5, g: 5, b: 15 },
        alive: { r: 255, g: 0, b: 128 },
        trail: { r: 200, g: 0, b: 100 },
        grid: { r: 100, g: 50, b: 150 },
        ant: { r: 0, g: 255, b: 200 },
        empty: { r: 20, g: 10, b: 40 },
        head: { r: 0, g: 255, b: 128 },
        tail: { r: 255, g: 100, b: 200 },
        wire: { r: 128, g: 0, b: 255 },
        dying: { r: 255, g: 200, b: 0 },
        white: { r: 255, g: 200, b: 255 },
        black: { r: 10, g: 0, b: 20 }
      },
      amber: {
        bg: { r: 20, g: 15, b: 5 },
        alive: { r: 255, g: 165, b: 0 },
        trail: { r: 200, g: 130, b: 0 },
        grid: { r: 150, g: 100, b: 30 },
        ant: { r: 255, g: 220, b: 100 },
        empty: { r: 40, g: 30, b: 10 },
        head: { r: 255, g: 100, b: 0 },
        tail: { r: 255, g: 200, b: 50 },
        wire: { r: 200, g: 150, b: 0 },
        dying: { r: 200, g: 150, b: 0 },
        white: { r: 255, g: 240, b: 200 },
        black: { r: 30, g: 20, b: 5 }
      },
      monochrome: {
        bg: { r: 18, g: 18, b: 20 },
        alive: { r: 255, g: 255, b: 255 },
        trail: { r: 180, g: 180, b: 180 },
        grid: { r: 80, g: 80, b: 85 },
        ant: { r: 255, g: 255, b: 255 },
        empty: { r: 30, g: 30, b: 35 },
        head: { r: 255, g: 255, b: 255 },
        tail: { r: 200, g: 200, b: 200 },
        wire: { r: 150, g: 150, b: 150 },
        dying: { r: 150, g: 150, b: 150 },
        white: { r: 255, g: 255, b: 255 },
        black: { r: 0, g: 0, b: 0 }
      },
      ocean: {
        bg: { r: 5, g: 15, b: 30 },
        alive: { r: 0, g: 200, b: 255 },
        trail: { r: 0, g: 150, b: 200 },
        grid: { r: 30, g: 80, b: 120 },
        ant: { r: 255, g: 200, b: 50 },
        empty: { r: 10, g: 25, b: 50 },
        head: { r: 0, g: 255, b: 200 },
        tail: { r: 0, g: 180, b: 255 },
        wire: { r: 50, g: 150, b: 255 },
        dying: { r: 100, g: 200, b: 255 },
        white: { r: 200, g: 240, b: 255 },
        black: { r: 0, g: 10, b: 20 }
      },
      sunset: {
        bg: { r: 25, g: 10, b: 15 },
        alive: { r: 255, g: 90, b: 50 },
        trail: { r: 200, g: 70, b: 40 },
        grid: { r: 120, g: 40, b: 30 },
        ant: { r: 255, g: 220, b: 100 },
        empty: { r: 40, g: 15, b: 20 },
        head: { r: 255, g: 60, b: 30 },
        tail: { r: 255, g: 140, b: 60 },
        wire: { r: 200, g: 80, b: 40 },
        dying: { r: 255, g: 160, b: 80 },
        white: { r: 255, g: 220, b: 200 },
        black: { r: 30, g: 5, b: 10 }
      }
    };
    
    return schemes[id] || schemes.emerald;
  }
  
  applyColorScheme(schemeId) {
    this.colorScheme = schemeId;
    this.colors = this.getColorScheme(schemeId);
    this.needsFullRender = true;
  }
}
