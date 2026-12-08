// Draws the sheet as a textured WebGL mesh. Browser only.

import type { FrameId } from './brain';
import type { Sheet } from './sheet';

/**
 * Extra canvas around the photo, as a fraction of its size, so stretched edges
 * are not cut off. Must stay above the sheet's maxOffset.
 */
export const BLEED = 0.24;

export interface PortraitRenderer {
  setFrame(id: FrameId, image: TexImageSource): void;
  resize(cssWidth: number, cssHeight: number, dpr: number): void;
  draw(sheet: Sheet, from: FrameId, to: FrameId, fade: number): void;
  dispose(): void;
}

const VERTEX = `
attribute vec2 aPos;
attribute vec2 aUv;
uniform float uBleed;
varying vec2 vUv;
void main() {
  vUv = aUv;
  vec2 p = (aPos + uBleed) / (1.0 + 2.0 * uBleed);
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;

// The alpha ramp trims the soft fringe of the cut-out, and the feather fades the
// hard bottom edge of the photo into the page.
const FRAGMENT = `
precision mediump float;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform float uFade;
varying vec2 vUv;
void main() {
  vec4 c = mix(texture2D(uFrom, vUv), texture2D(uTo, vUv), uFade);
  float a = smoothstep(0.06, 0.9, c.a) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
  gl_FragColor = vec4(c.rgb * a, a);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Returns null when WebGL is not available, so the caller can show the plain image. */
export function createRenderer(canvas: HTMLCanvasElement, sheet: Sheet, bleed: number): PortraitRenderer | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const { cols, rows } = sheet.cfg;
  const indices = new Uint16Array((cols - 1) * (rows - 1) * 6);
  let k = 0;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      indices[k++] = a;
      indices[k++] = d;
      indices[k++] = b;
      indices[k++] = b;
      indices[k++] = d;
      indices[k++] = e;
    }
  }

  const posBuffer = gl.createBuffer();
  const uvBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, sheet.rest, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, sheet.pos, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const aUv = gl.getAttribLocation(program, 'aUv');
  const uFrom = gl.getUniformLocation(program, 'uFrom');
  const uTo = gl.getUniformLocation(program, 'uTo');
  const uFade = gl.getUniformLocation(program, 'uFade');
  const uBleed = gl.getUniformLocation(program, 'uBleed');

  gl.useProgram(program);
  gl.uniform1f(uBleed, bleed);
  gl.uniform1i(uFrom, 0);
  gl.uniform1i(uTo, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const textures = new Map<FrameId, WebGLTexture>();
  let disposed = false;

  return {
    setFrame(id, image) {
      if (disposed) return;
      let texture = textures.get(id) ?? null;
      if (!texture) {
        texture = gl.createTexture();
        if (!texture) return;
        textures.set(id, texture);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      // The photo is not a power of two in size, so no mipmaps and no wrapping.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    },

    resize(cssWidth, cssHeight, dpr) {
      if (disposed) return;
      const w = Math.max(1, Math.round(cssWidth * dpr));
      const h = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    },

    draw(sheetNow, from, to, fade) {
      if (disposed) return;
      const base = textures.get('base');
      if (!base) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures.get(from) ?? base);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures.get(to) ?? base);
      gl.uniform1f(uFade, fade);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sheetNow.pos);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      for (const texture of textures.values()) gl.deleteTexture(texture);
      textures.clear();
      gl.deleteBuffer(posBuffer);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
