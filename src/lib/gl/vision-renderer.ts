/**
 * WebGL2 vision renderer.
 * Pipeline: source → separable Gaussian blur (2 passes into FBOs, only when
 * sharpness is simulated) → color/low-light fragment pass → canvas.
 * All processing is local; nothing is uploaded.
 */

const VERT = `#version 300 es
layout(location=0) in vec2 aPos;
layout(location=1) in vec2 aUv;
uniform float uFlipX;
out vec2 vUv;
void main(){
  vUv = vec2(mix(aUv.x, 1.0-aUv.x, uFlipX), aUv.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_BLUR = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uDir;      // texel step direction * radius
in vec2 vUv;
out vec4 fragColor;
void main(){
  // 13-tap Gaussian sampled over [-3σ, 3σ] in tap space
  float sum = 0.0;
  vec3 acc = vec3(0.0);
  for(int i=-6;i<=6;i++){
    float w = exp(-float(i*i)/8.0);
    sum += w;
    vec2 uv = vUv + uDir * float(i);
    acc += texture(uTex, uv).rgb * w;
  }
  fragColor = vec4(acc/sum, 1.0);
}`;

const FRAG_MAIN = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform mat3 uConeMatrix;
uniform float uBrightness;
uniform float uNoise;
uniform float uTime;
in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
vec3 toLinear(vec3 c){ return pow(max(c, 0.0), vec3(2.2)); }
vec3 toSrgb(vec3 c){ return pow(clamp(c, 0.0, 1.0), vec3(1.0/2.2)); }

void main(){
  vec3 srgb = texture(uTex, vUv).rgb;
  vec3 lin = toLinear(srgb);
  // Species cone mapping (identity matrix when color effect is not simulated)
  lin = uConeMatrix * lin;
  lin = clamp(lin, 0.0, 1.5);
  // Low-light: physically motivated shadow-only boost & shot noise.
  // Bright sunlit highlights stay clean (never clipped or covered in fake TV static);
  // dim-light sensitivity and quantum shot noise emerge naturally in dark regions.
  float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  float cl = clamp(luma, 0.0, 1.0);
  float effBright = mix(uBrightness, 1.0, cl * cl * 0.85);
  lin *= effBright;
  float n = hash(floor(gl_FragCoord.xy) + floor(uTime * 24.0));
  float shadowMask = pow(1.0 - cl, 2.5);
  float grain = (n - 0.5) * uNoise * 0.30 * shadowMask;
  lin = clamp(lin + grain, 0.0, 1.5);
  fragColor = vec4(toSrgb(lin), 1.0);
}`;

export interface RenderOptions {
  coneMatrix: number[]; // column-major 3x3
  blurSigmaPx: number;
  brightness: number;
  noise: number;
  flipX: boolean;
  time: number;
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) ?? "shader compile failed");
  }
  return sh;
}

function program(gl: WebGL2RenderingContext, frag: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? "program link failed");
  }
  return p;
}

interface Fbo {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
}

export class VisionRenderer {
  private gl: WebGL2RenderingContext;
  private blurProg: WebGLProgram;
  private mainProg: WebGLProgram;
  private sourceTex: WebGLTexture;
  private fboA: Fbo | null = null;
  private fboB: Fbo | null = null;
  private vao: WebGLVertexArrayObject;
  private buf: WebGLBuffer;
  private lost = false;
  private matrixArr = new Float32Array(9);
  private downscaleCanvas: HTMLCanvasElement | null = null;
  private blurLocs: {
    uTex: WebGLUniformLocation | null;
    uDir: WebGLUniformLocation | null;
    uFlipX: WebGLUniformLocation | null;
  };
  private mainLocs: {
    uTex: WebGLUniformLocation | null;
    uConeMatrix: WebGLUniformLocation | null;
    uBrightness: WebGLUniformLocation | null;
    uNoise: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uFlipX: WebGLUniformLocation | null;
  };
  width = 1280;
  height = 800;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      // Snapshot path renders synchronously right before toBlob(), so the
      // drawing buffer does not need to be preserved (faster on mobile).
      preserveDrawingBuffer: false,
      antialias: false,
    }) as WebGL2RenderingContext | null;
    if (!gl) throw new Error("WebGL2 is not available in this browser.");
    this.gl = gl;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.lost = false;
    });
    this.blurProg = program(gl, FRAG_BLUR);
    this.mainProg = program(gl, FRAG_MAIN);
    this.blurLocs = {
      uTex: gl.getUniformLocation(this.blurProg, "uTex"),
      uDir: gl.getUniformLocation(this.blurProg, "uDir"),
      uFlipX: gl.getUniformLocation(this.blurProg, "uFlipX"),
    };
    this.mainLocs = {
      uTex: gl.getUniformLocation(this.mainProg, "uTex"),
      uConeMatrix: gl.getUniformLocation(this.mainProg, "uConeMatrix"),
      uBrightness: gl.getUniformLocation(this.mainProg, "uBrightness"),
      uNoise: gl.getUniformLocation(this.mainProg, "uNoise"),
      uTime: gl.getUniformLocation(this.mainProg, "uTime"),
      uFlipX: gl.getUniformLocation(this.mainProg, "uFlipX"),
    };
    this.sourceTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.sourceTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    const buf = gl.createBuffer()!;
    this.buf = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    // positions + uvs interleaved: two triangles as strip
    const verts = new Float32Array([
      -1, -1, 0, 0,
      1, -1, 1, 0,
      -1, 1, 0, 1,
      1, 1, 1, 1,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
  }

  setSize(w: number, h: number) {
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(w, h, 1));
    this.width = Math.max(2, Math.round(w * scale));
    this.height = Math.max(2, Math.round(h * scale));
    if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
    if (!this.fboA || this.fboA.w !== this.width || this.fboA.h !== this.height) {
      this.fboA = this.makeFbo(this.fboA);
      this.fboB = this.makeFbo(this.fboB);
    }
  }

  private makeFbo(old: Fbo | null): Fbo {
    const gl = this.gl;
    if (old) {
      gl.deleteTexture(old.tex);
      gl.deleteFramebuffer(old.fbo);
    }
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.width, this.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
      throw new Error("WebGL framebuffer is incomplete.");
    }
    return { tex, fbo, w: this.width, h: this.height };
  }

  uploadSource(src: TexImageSource) {
    if (this.lost) return;
    if (!hasNonZeroSize(src)) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.sourceTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.downscaleIfNeeded(src));
  }

  /** Cap huge phone photos before upload so GPU textures stay bounded. */
  private downscaleIfNeeded(src: TexImageSource): TexImageSource {
    let w = 0;
    let h = 0;
    if (typeof HTMLVideoElement !== "undefined" && src instanceof HTMLVideoElement) {
      w = src.videoWidth; h = src.videoHeight;
    } else if (typeof HTMLImageElement !== "undefined" && src instanceof HTMLImageElement) {
      w = src.naturalWidth; h = src.naturalHeight;
    } else if (typeof HTMLCanvasElement !== "undefined" && src instanceof HTMLCanvasElement) {
      w = src.width; h = src.height;
    } else if (typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap) {
      w = src.width; h = src.height;
    }
    const maxDim = 1600;
    if (!w || !h || Math.max(w, h) <= maxDim) return src;
    if (!this.downscaleCanvas) this.downscaleCanvas = document.createElement("canvas");
    const scale = maxDim / Math.max(w, h);
    this.downscaleCanvas.width = Math.max(2, Math.round(w * scale));
    this.downscaleCanvas.height = Math.max(2, Math.round(h * scale));
    const ctx = this.downscaleCanvas.getContext("2d");
    if (!ctx) return src;
    ctx.drawImage(src as CanvasImageSource, 0, 0, this.downscaleCanvas.width, this.downscaleCanvas.height);
    return this.downscaleCanvas;
  }

  destroy() {
    const gl = this.gl;
    if (this.fboA) { gl.deleteTexture(this.fboA.tex); gl.deleteFramebuffer(this.fboA.fbo); }
    if (this.fboB) { gl.deleteTexture(this.fboB.tex); gl.deleteFramebuffer(this.fboB.fbo); }
    gl.deleteTexture(this.sourceTex);
    gl.deleteBuffer(this.buf);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.blurProg);
    gl.deleteProgram(this.mainProg);
    // NOTE: intentionally no loseContext() — a remount (React StrictMode in
    // dev, or fast species-to-species navigation) reuses this same canvas
    // and context; deleting the GL objects above is enough to free them.
  }

  render(opts: RenderOptions) {
    if (this.lost) return;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.viewport(0, 0, this.width, this.height);
    let texToShow: WebGLTexture = this.sourceTex;

    if (opts.blurSigmaPx > 0.4 && this.fboA && this.fboB) {
      // Multi-pass separable blur: large sigmas (insects) are split across
      // passes so tap spacing stays dense and smooth (no grid artifacts).
      // σ_total = σ_pass · √passes.
      const radius = opts.blurSigmaPx;
      const passes = radius <= 10 ? 1 : radius <= 18 ? 2 : radius <= 28 ? 4 : 8;
      const sigmaPass = radius / Math.sqrt(passes);
      gl.useProgram(this.blurProg);
      gl.uniform1i(this.blurLocs.uTex, 0);
      gl.activeTexture(gl.TEXTURE0);
      let current: WebGLTexture = this.sourceTex;
      for (let p = 0; p < passes; p++) {
        // Horizontal: current -> A
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboA.fbo);
        gl.uniform2f(this.blurLocs.uDir, (sigmaPass * 0.5) / this.width, 0);
        gl.uniform1f(this.blurLocs.uFlipX, p === 0 && opts.flipX ? 1 : 0);
        gl.bindTexture(gl.TEXTURE_2D, current);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        // Vertical: A -> B
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB.fbo);
        gl.uniform2f(this.blurLocs.uDir, 0, (sigmaPass * 0.5) / this.height);
        gl.uniform1f(this.blurLocs.uFlipX, 0);
        gl.bindTexture(gl.TEXTURE_2D, this.fboA.tex);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        current = this.fboB.tex;
        texToShow = current;
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(this.mainProg);
    gl.uniform1i(this.mainLocs.uTex, 0);
    this.matrixArr.set(opts.coneMatrix);
    gl.uniformMatrix3fv(this.mainLocs.uConeMatrix, false, this.matrixArr);
    gl.uniform1f(this.mainLocs.uBrightness, opts.brightness);
    gl.uniform1f(this.mainLocs.uNoise, opts.noise);
    gl.uniform1f(this.mainLocs.uTime, opts.time);
    gl.uniform1f(this.mainLocs.uFlipX, texToShow === this.sourceTex && opts.flipX ? 1 : 0);
    gl.bindTexture(gl.TEXTURE_2D, texToShow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  snapshot(): Promise<Blob | null> {
    return new Promise((resolve) => this.canvas.toBlob(resolve, "image/png"));
  }
}

/** Common interface so the viewer works with either renderer. */
export interface VisionRendererLike {
  width: number;
  height: number;
  setSize(w: number, h: number): void;
  uploadSource(src: TexImageSource): void;
  render(opts: RenderOptions): void;
  snapshot(): Promise<Blob | null>;
  destroy?: () => void;
}

/**
 * CPU fallback for browsers without WebGL2 (older Safari/Android, some
 * embedded browsers). Same effects at capped resolution: separable sliding
 * box blur + per-pixel cone matrix / brightness / noise via ImageData.
 */
export class CpuVisionRenderer implements VisionRendererLike {
  width = 800;
  height = 500;
  private off: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private outCtx: CanvasRenderingContext2D;
  private src: TexImageSource | null = null;
  private linLut = new Float32Array(256);
  private srgbLut = new Uint8ClampedArray(1024); // indexed by quantized linear [0..1] → [0..1023]

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available in this browser.");
    this.outCtx = ctx;
    this.off = document.createElement("canvas");
    this.offCtx = this.off.getContext("2d", { willReadFrequently: true })!;
    for (let i = 0; i < 256; i++) this.linLut[i] = Math.pow(i / 255, 2.2);
    for (let i = 0; i < 1024; i++) {
      const lin = i / 1023;
      this.srgbLut[i] = Math.round(Math.pow(lin, 1 / 2.2) * 255);
    }
  }

  setSize(w: number, h: number) {
    const maxDim = 800; // CPU budget cap (both dimensions)
    const scale = Math.min(1, maxDim / Math.max(w, h, 1));
    this.width = Math.max(2, Math.round(w * scale));
    this.height = Math.max(2, Math.round(h * scale));
    if (this.canvas.width !== this.width) this.canvas.width = this.width;
    if (this.canvas.height !== this.height) this.canvas.height = this.height;
    if (this.off.width !== this.width) this.off.width = this.width;
    if (this.off.height !== this.height) this.off.height = this.height;
  }

  uploadSource(src: TexImageSource) {
    this.src = src;
    try {
      if (this.offCtx) this.offCtx.drawImage(src as CanvasImageSource, 0, 0, this.width, this.height);
    } catch {
      /* source not ready yet (e.g. video first frame) — next frame retries */
    }
  }

  render(opts: RenderOptions) {
    if (!this.src) return;
    // Refresh from live source each render (video frames).
    try {
      this.offCtx.drawImage(this.src as CanvasImageSource, 0, 0, this.width, this.height);
    } catch {
      return;
    }
    const w = this.width;
    const h = this.height;
    let img = this.offCtx.getImageData(0, 0, w, h);

    if (opts.flipX) img = this.flipHorizontal(img, w, h);
    if (opts.blurSigmaPx > 0.4) img = this.boxBlur(img, w, h, Math.min(48, Math.round(opts.blurSigmaPx)));

    const d = img.data;
    const m = opts.coneMatrix; // column-major
    const m00 = m[0], m10 = m[1], m20 = m[2];
    const m01 = m[3], m11 = m[4], m21 = m[5];
    const m02 = m[6], m12 = m[7], m22 = m[8];
    const noiseAmp = opts.noise * 0.35;
    for (let i = 0; i < d.length; i += 4) {
      const lr = this.linLut[d[i]];
      const lg = this.linLut[d[i + 1]];
      const lb = this.linLut[d[i + 2]];
      // Luma BEFORE brightness, matching the shader's ordering.
      const rLin = m00 * lr + m01 * lg + m02 * lb;
      const gLin = m10 * lr + m11 * lg + m12 * lb;
      const bLin = m20 * lr + m21 * lg + m22 * lb;
      const luma = 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
      // Match shader: shadow-weighted brightness boost and shot noise (clean daylight highlights)
      const cl = Math.min(1, Math.max(0, luma));
      const effBright = opts.brightness + (1 - opts.brightness) * (cl * cl * 0.85);
      let r = rLin * effBright;
      let g = gLin * effBright;
      let b = bLin * effBright;
      if (noiseAmp > 0) {
        const shadowMask = Math.pow(1 - cl, 2.5);
        const grain = (Math.random() - 0.5) * (opts.noise * 0.30) * shadowMask;
        r += grain; g += grain; b += grain;
      }
      // LUT spans linear 0..1 at 1024 steps — index it in that domain
      // (clamping >1 to white, as the shader's toSrgb does).
      const qr = (v: number) => this.srgbLut[Math.max(0, Math.min(1023, Math.round(Math.max(0, Math.min(1, v)) * 1023)))];
      d[i] = qr(r);
      d[i + 1] = qr(g);
      d[i + 2] = qr(b);
    }
    this.outCtx.putImageData(img, 0, 0);
  }

  private flipHorizontal(img: ImageData, w: number, h: number): ImageData {
    const out = new ImageData(w, h);
    const s = img.data;
    const t = out.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const si = (y * w + (w - 1 - x)) * 4;
        const ti = (y * w + x) * 4;
        t[ti] = s[si]; t[ti + 1] = s[si + 1]; t[ti + 2] = s[si + 2]; t[ti + 3] = 255;
      }
    }
    return out;
  }

  /** Separable sliding-window box blur; sigma>0. Multiple rounds approximate a Gaussian. */
  private boxBlur(img: ImageData, w: number, h: number, sigma: number): ImageData {
    const passes = Math.max(1, Math.min(3, Math.ceil(sigma / 8)));
    // Box variance ≈ r²/3 per pass; total σ² = passes·r²/3  →  r = σ·√(3/passes)
    const r = Math.max(1, Math.round(sigma * Math.sqrt(3 / passes)));
    let cur = img;
    for (let p = 0; p < passes; p++) {
      cur = this.blurPass(cur, w, h, r, true);
      cur = this.blurPass(cur, w, h, r, false);
    }
    return cur;
  }

  private blurPass(img: ImageData, w: number, h: number, r: number, horizontal: boolean): ImageData {
    const src = img.data;
    const out = new ImageData(w, h);
    const dst = out.data;
    const len = horizontal ? w : h;
    const lines = horizontal ? h : w;
    const win = 2 * r + 1;
    for (let line = 0; line < lines; line++) {
      // Seed window sum at position 0 with clamped edges.
      let sr = 0, sg = 0, sb = 0;
      const at = (pos: number) => {
        const p = Math.max(0, Math.min(len - 1, pos));
        const idx = horizontal ? (line * w + p) * 4 : (p * w + line) * 4;
        return idx;
      };
      for (let k = -r; k <= r; k++) {
        const idx = at(k);
        sr += src[idx]; sg += src[idx + 1]; sb += src[idx + 2];
      }
      for (let pos = 0; pos < len; pos++) {
        const oIdx = horizontal ? (line * w + pos) * 4 : (pos * w + line) * 4;
        dst[oIdx] = sr / win;
        dst[oIdx + 1] = sg / win;
        dst[oIdx + 2] = sb / win;
        dst[oIdx + 3] = 255;
        const outIdx = at(pos - r);
        const inIdx = at(pos + r + 1);
        sr += src[inIdx] - src[outIdx];
        sg += src[inIdx + 1] - src[outIdx + 1];
        sb += src[inIdx + 2] - src[outIdx + 2];
      }
    }
    return out;
  }

  snapshot(): Promise<Blob | null> {
    return new Promise((resolve) => this.canvas.toBlob(resolve, "image/png"));
  }
}

function hasNonZeroSize(src: TexImageSource): boolean {
  if (typeof HTMLVideoElement !== "undefined" && src instanceof HTMLVideoElement) {
    return src.videoWidth > 0 && src.videoHeight > 0;
  }
  if (typeof HTMLImageElement !== "undefined" && src instanceof HTMLImageElement) {
    return src.naturalWidth > 0 && src.naturalHeight > 0;
  }
  if (typeof HTMLCanvasElement !== "undefined" && src instanceof HTMLCanvasElement) {
    return src.width > 0 && src.height > 0;
  }
  if (typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap) {
    return src.width > 0 && src.height > 0;
  }
  return true;
}

/**
 * Create the best available renderer: WebGL2 when supported, CPU otherwise.
 * Pass `forceCpu` (debug: ?cpu=1) to exercise the fallback path.
 */
export function createVisionRenderer(
  canvas: HTMLCanvasElement,
  forceCpu = false
): { renderer: VisionRendererLike; webgl2: boolean; canvas: HTMLCanvasElement } {
  if (!forceCpu) {
    // Probe on a throwaway canvas first: if WebGL2 is simply unavailable,
    // the real canvas stays context-free and the CPU path can use it.
    let probeOk = false;
    try {
      const probe = document.createElement("canvas");
      const pgl = probe.getContext("webgl2");
      probeOk = !!pgl;
      pgl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      probeOk = false;
    }
    if (probeOk) {
      try {
        return { renderer: new VisionRenderer(canvas), webgl2: true, canvas };
      } catch {
        /* WebGL2 context existed but init failed — create a fresh canvas for CPU fallback. */
        const cpuCanvas = document.createElement("canvas");
        cpuCanvas.className = canvas.className;
        cpuCanvas.setAttribute("role", canvas.getAttribute("role") ?? "img");
        cpuCanvas.setAttribute("aria-label", canvas.getAttribute("aria-label") ?? "");
        if (canvas.getAttribute("style")) cpuCanvas.setAttribute("style", canvas.getAttribute("style")!);
        canvas.replaceWith(cpuCanvas);
        return { renderer: new CpuVisionRenderer(cpuCanvas), webgl2: false, canvas: cpuCanvas };
      }
    }
  }
  return { renderer: new CpuVisionRenderer(canvas), webgl2: false, canvas };
}
