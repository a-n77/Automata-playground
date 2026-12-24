/**
 * Presets - Predefined patterns for various rule sets
 */

export class Presets {
  constructor(engine) {
    this.engine = engine;
  }
  
  init() {}
  
  load(presetId) {
    this.engine.clear();
    
    switch (presetId) {
      case 'gosper':
        this.loadGosperGun();
        break;
      case 'pulsar':
        this.loadPulsar();
        break;
      case 'spaceships':
        this.loadSpaceships();
        break;
    }
    
    this.engine.requestRender();
  }
  
  loadGosperGun() {
    // Gosper Glider Gun for Game of Life
    const pattern = [
      [0, 2], [1, 0], [1, 1], [2, 11], [2, 12], [3, 10], [3, 13],
      [4, 0], [4, 1], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14],
      [5, 10], [5, 12], [5, 14], [5, 15], [5, 16], [6, 11], [6, 13],
      [7, 1], [7, 10], [7, 11], [7, 13], [7, 14], [7, 15], [7, 16],
      [8, 11], [8, 13], [9, 1], [9, 10], [9, 11], [9, 13], [9, 14],
      [10, 10], [10, 11], [10, 12], [11, 0], [11, 1], [11, 10],
      [11, 11], [11, 12], [12, 1], [12, 11], [13, 11]
    ];
    
    const centerX = Math.floor(this.engine.cols / 2) - 20;
    const centerY = Math.floor(this.engine.rows / 2) - 10;
    
    pattern.forEach(([x, y]) => {
      this.engine.grid[this.engine.idx(centerX + x, centerY + y)] = 1;
      this.engine.trailGrid[this.engine.idx(centerX + x, centerY + y)] = 1;
    });
  }
  
  loadPulsar() {
    // Pulsar (period 3 oscillator)
    const pattern = [
      // Top
      [2, 0], [3, 0], [4, 0], [8, 0], [9, 0], [10, 0],
      [0, 2], [5, 2], [7, 2], [12, 2],
      [0, 3], [5, 3], [7, 3], [12, 3],
      [0, 4], [5, 4], [7, 4], [12, 4],
      [2, 5], [3, 5], [4, 5], [8, 5], [9, 5], [10, 5],
      // Middle
      [2, 7], [3, 7], [4, 7], [8, 7], [9, 7], [10, 7],
      [0, 8], [5, 8], [7, 8], [12, 8],
      [0, 9], [5, 9], [7, 9], [12, 9],
      [0, 10], [5, 10], [7, 10], [12, 10],
      [2, 11], [3, 11], [4, 11], [8, 11], [9, 11], [10, 11],
      // Bottom (mirror)
      [2, 13], [3, 13], [4, 13], [8, 13], [9, 13], [10, 13],
      [0, 14], [5, 14], [7, 14], [12, 14],
      [0, 15], [5, 15], [7, 15], [12, 15],
      [0, 16], [5, 16], [7, 16], [12, 16],
      [2, 17], [3, 17], [4, 17], [8, 17], [9, 17], [10, 17]
    ];
    
    const centerX = Math.floor(this.engine.cols / 2) - 6;
    const centerY = Math.floor(this.engine.rows / 2) - 8;
    
    pattern.forEach(([x, y]) => {
      this.engine.grid[this.engine.idx(centerX + x, centerY + y)] = 1;
      this.engine.trailGrid[this.engine.idx(centerX + x, centerY + y)] = 1;
    });
  }
  
  loadSpaceships() {
    // Various spaceships
    const ships = {
      glider: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
      lwss: [[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]],
      mwss: [[1, 0], [2, 0], [5, 0], [0, 1], [0, 2], [5, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]],
      hwss: [[1, 0], [2, 0], [3, 0], [6, 0], [0, 1], [0, 2], [6, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3]]
    };
    
    const centerX = Math.floor(this.engine.cols / 2);
    const centerY = Math.floor(this.engine.rows / 2);
    
    // Place multiple ships in different directions
    const positions = [
      { x: centerX - 30, y: centerY - 30, ship: 'glider', dx: 1, dy: 1 },
      { x: centerX + 30, y: centerY - 30, ship: 'glider', dx: -1, dy: 1 },
      { x: centerX - 30, y: centerY + 30, ship: 'glider', dx: 1, dy: -1 },
      { x: centerX + 30, y: centerY + 30, ship: 'glider', dx: -1, dy: -1 },
      { x: centerX - 50, y: centerY, ship: 'lwss', dx: 1, dy: 0 },
      { x: centerX + 50, y: centerY, ship: 'mwss', dx: -1, dy: 0 },
      { x: centerX, y: centerY - 50, ship: 'hwss', dx: 0, dy: 1 },
      { x: centerX, y: centerY + 50, ship: 'lwss', dx: 0, dy: -1 }
    ];
    
    positions.forEach(pos => {
      const pattern = ships[pos.ship];
      pattern.forEach(([x, y]) => {
        const gx = pos.x + x * pos.dx;
        const gy = pos.y + y * pos.dy;
        if (gx >= 0 && gx < this.engine.cols && gy >= 0 && gy < this.engine.rows) {
          this.engine.grid[this.engine.idx(gx, gy)] = 1;
          this.engine.trailGrid[this.engine.idx(gx, gy)] = 1;
        }
      });
    });
  }
  
  // Additional presets for other rule sets
  loadWireworldDemo() {
    // Simple wireworld circuit
    this.engine.clear();
    this.engine.setRule('wireworld');
    
    const centerX = Math.floor(this.engine.cols / 2);
    const centerY = Math.floor(this.engine.rows / 2);
    
    // Wire loop
    for (let x = -20; x <= 20; x++) {
      this.setWire(centerX + x, centerY - 10);
      this.setWire(centerX + x, centerY + 10);
    }
    for (let y = -10; y <= 10; y++) {
      this.setWire(centerX - 20, centerY + y);
      this.setWire(centerX + 20, centerY + y);
    }
    
    // Electron head
    this.setHead(centerX - 19, centerY - 10);
  }
  
  setWire(x, y) {
    if (x >= 0 && x < this.engine.cols && y >= 0 && y < this.engine.rows) {
      this.engine.grid[this.engine.idx(x, y)] = 3;
      this.engine.trailGrid[this.engine.idx(x, y)] = 1;
    }
  }
  
  setHead(x, y) {
    if (x >= 0 && x < this.engine.cols && y >= 0 && y < this.engine.rows) {
      this.engine.grid[this.engine.idx(x, y)] = 1;
      this.engine.trailGrid[this.engine.idx(x, y)] = 1;
    }
  }
}