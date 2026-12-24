/**
 * Color Schemes - Manages color scheme application
 */

export class ColorSchemes {
  constructor(engine) {
    this.engine = engine;
  }
  
  init() {}
  
  applyScheme(schemeId) {
    this.engine.applyColorScheme(schemeId);
  }
}