/* Adapted from shuding/liquid-glass (2025 Shu Ding), MIT.
 * https://github.com/shuding/liquid-glass
 * Changes: embedded lens, responsive sizing, DOM refraction, no global drag handlers.
 * See liquid-glass.LICENSE.txt for the full license.
 */
(function() {
  'use strict';
  // Utility functions
  function smoothStep(a, b, t) {
    t = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function length(x, y) {
    return Math.sqrt(x * x + y * y);
  }

  function roundedRectSDF(x, y, width, height, radius) {
    const qx = Math.abs(x) - width + radius;
    const qy = Math.abs(y) - height + radius;
    return Math.min(Math.max(qx, qy), 0) + length(Math.max(qx, 0), Math.max(qy, 0)) - radius;
  }

  function texture(x, y) {
    return { type: 't', x, y };
  }

  // Generate unique ID
  function generateId() {
    return 'liquid-glass-' + Math.random().toString(36).substr(2, 9);
  }

  // Main Shader class
  class Shader {
    constructor(element) {
      const options = {width: Math.max(1,element.clientWidth), height: Math.max(1,element.clientHeight)};
      this.element = element;
      this.width = options.width || 100;
      this.height = options.height || 100;
      this.fragment = uv => {
        const x = (uv.x - .5) * this.width;
        const y = (uv.y - .5) * this.height;
        const radius = Math.min(this.width / 2, this.height / 2, 28);
        const distance = roundedRectSDF(x,y,this.width/2,this.height/2,radius);
        const bevel = Math.min(13,this.width*.25,this.height*.25);
        const edge = 1 - smoothStep(0,bevel,-distance);
        // A convex lens magnifies the centre and compresses its rounded bezel.
        const scale = .92 - .18 * edge;
        return texture((x*scale + this.width/2)/this.width,(y*scale + this.height/2)/this.height);
      };
      this.canvasDPI = 1;
      this.id = generateId();
      this.offset = 10; // Viewport boundary offset
      
      this.mouse = { x: 0, y: 0 };
      this.mouseUsed = false;
      
      this.createElement();
      document.body.appendChild(this.svg);
      this.element.style.filter = 'url(#' + this.id + '_filter)';
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(this.element);
      this.updateShader();
    }

    createElement() {
      // Create SVG filter
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this.svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      this.svg.setAttribute('width', '0');
      this.svg.setAttribute('height', '0');
      this.svg.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 9998;
      `;

      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      filter.setAttribute('id', `${this.id}_filter`);
      this.filter = filter;
      filter.setAttribute('filterUnits', 'userSpaceOnUse');
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      filter.setAttribute('x', '0');
      filter.setAttribute('y', '0');
      filter.setAttribute('width', this.width.toString());
      filter.setAttribute('height', this.height.toString());

      this.feImage = document.createElementNS('http://www.w3.org/2000/svg', 'feImage');
      this.feImage.setAttribute('result', `${this.id}_map`);
      this.feImage.setAttribute('width', this.width.toString());
      this.feImage.setAttribute('height', this.height.toString());

      this.feDisplacementMap = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
      this.feDisplacementMap.setAttribute('in', 'SourceGraphic');
      this.feDisplacementMap.setAttribute('in2', `${this.id}_map`);
      this.feDisplacementMap.setAttribute('xChannelSelector', 'R');
      this.feDisplacementMap.setAttribute('yChannelSelector', 'G');

      filter.appendChild(this.feImage);
      filter.appendChild(this.feDisplacementMap);
      defs.appendChild(filter);
      this.svg.appendChild(defs);

      // Create canvas for displacement map (hidden)
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.width * this.canvasDPI;
      this.canvas.height = this.height * this.canvasDPI;
      this.canvas.style.display = 'none';

      this.context = this.canvas.getContext('2d');
    }

    resize() {
      const width = Math.max(1,this.element.clientWidth);
      const height = Math.max(1,this.element.clientHeight);
      if(width === this.width && height === this.height) return;
      this.width = width; this.height = height;
      this.canvas.width = width; this.canvas.height = height;
      for(const node of [this.filter,this.feImage]) {
        node.setAttribute('width',width);
        node.setAttribute('height',height);
      }
      this.updateShader();
    }

    updateShader() {
      const mouseProxy = new Proxy(this.mouse, {
        get: (target, prop) => {
          this.mouseUsed = true;
          return target[prop];
        }
      });

      this.mouseUsed = false;

      const w = this.width * this.canvasDPI;
      const h = this.height * this.canvasDPI;
      const data = new Uint8ClampedArray(w * h * 4);

      let maxScale = 0;
      const rawValues = [];

      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % w;
        const y = Math.floor(i / 4 / w);
        const pos = this.fragment(
          { x: x / w, y: y / h },
          mouseProxy
        );
        const dx = pos.x * w - x;
        const dy = pos.y * h - y;
        maxScale = Math.max(maxScale, Math.abs(dx), Math.abs(dy));
        rawValues.push(dx, dy);
      }

      // Encode the entire signed range without clipping the colour channels.
      maxScale = Math.max(.001,maxScale * 2);

      let index = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = rawValues[index++] / maxScale + 0.5;
        const g = rawValues[index++] / maxScale + 0.5;
        data[i] = r * 255;
        data[i + 1] = g * 255;
        data[i + 2] = 0;
        data[i + 3] = 255;
      }

      this.context.putImageData(new ImageData(data, w, h), 0, 0);
      this.feImage.setAttribute('href', this.canvas.toDataURL());
      this.feDisplacementMap.setAttribute('scale', (maxScale / this.canvasDPI).toString());
    }

    destroy() {
      this.observer.disconnect();
      this.element.style.removeProperty('filter');
      this.svg.remove();
    }
  }
  window.AlumniGlassLens = Shader;
})();
