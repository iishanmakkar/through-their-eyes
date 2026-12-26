/**
 * Real-time WebGL2 renderer (with CPU Canvas 2D fallback) for human refractive
 * errors, color vision deficiencies (Machado 2009), and eye diseases.
 * All processing runs 100% locally in the browser; nothing is uploaded.
 */

import type { ConditionShaderParams } from "@/data/human-conditions";

const VERT = `#version 300 es
layout(location=0) in vec2 aPos;
layout(location=1) in vec2 aUv;
uniform float uFlipX;
out vec2 vUv;
void main(){
  vUv = vec2(mix(aUv.x, 1.0 - aUv.x, uFlipX), aUv.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_HUMAN = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform mat3 uColorMatrix;
uniform float uSeverity;
uniform float uUniformBlur;
uniform float uZoneMode;        // 0 = none, 1 = far (myopia), 2 = near (hyperopia/presbyopia)
uniform float uDirBlur;
uniform float uAstigAngle;
uniform float uHaze;
uniform float uYellowTint;
uniform float uGlare;
uniform float uContrastLoss;
uniform float uTunnel;
uniform float uScotoma;
uniform float uWarp;
uniform float uBlotches;
uniform float uFloaters;
uniform float uDesaturate;
uniform float uNightDim;
uniform float uTime;
uniform vec2 uTexelSize;
in vec2 vUv;
out vec4 fragColor;

vec3 toLinear(vec3 c){
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec3 toSrgb(vec3 c){
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

float hash21(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Smooth radial isotropic disc blur (13 samples in two concentric rings)
vec3 sampleDefocus(vec2 uv, float radiusPx){
  if (radiusPx < 0.35) return texture(uTex, uv).rgb;
  vec2 stepUv = uTexelSize * radiusPx;
  vec3 sum = texture(uTex, uv).rgb * 0.16;
  // Inner ring (4 taps)
  sum += texture(uTex, clamp(uv + stepUv * vec2( 0.45,  0.00), 0.0, 1.0)).rgb * 0.09;
  sum += texture(uTex, clamp(uv + stepUv * vec2(-0.45,  0.00), 0.0, 1.0)).rgb * 0.09;
  sum += texture(uTex, clamp(uv + stepUv * vec2( 0.00,  0.45), 0.0, 1.0)).rgb * 0.09;
  sum += texture(uTex, clamp(uv + stepUv * vec2( 0.00, -0.45), 0.0, 1.0)).rgb * 0.09;
  // Outer ring (8 taps)
  float r = 1.0;
  float d = 0.7071;
  sum += texture(uTex, clamp(uv + stepUv * vec2( r,  0.0), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2(-r,  0.0), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2( 0.0,  r), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2( 0.0, -r), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2( d,  d), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2(-d,  d), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2( d, -d), 0.0, 1.0)).rgb * 0.06;
  sum += texture(uTex, clamp(uv + stepUv * vec2(-d, -d), 0.0, 1.0)).rgb * 0.06;
  return sum;
}

// Anisotropic directional blur for astigmatism (ghosted streak along axis)
vec3 sampleDirectional(vec2 uv, float radiusPx, float angle){
  vec2 dir = vec2(cos(angle), sin(angle)) * uTexelSize * radiusPx;
  vec2 ortho = vec2(-sin(angle), cos(angle)) * uTexelSize * (radiusPx * 0.16);
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (int i = -6; i <= 6; i++) {
    float fi = float(i) / 6.0;
    float w = exp(-fi * fi * 2.2);
    acc += texture(uTex, clamp(uv + dir * fi, 0.0, 1.0)).rgb * w;
    wsum += w;
  }
  vec3 streak = acc / wsum;
  vec3 ghost = (
    texture(uTex, clamp(uv + dir * 0.65 + ortho, 0.0, 1.0)).rgb +
    texture(uTex, clamp(uv - dir * 0.65 - ortho, 0.0, 1.0)).rgb
  ) * 0.5;
  return mix(streak, ghost, 0.22);
}

// Smooth organic blotch mask for diabetic retinopathy
float blotchMask(vec2 uv){
  float m = 0.0;
  vec2 aspect = vec2(1.45, 1.0);
  // 5 realistic irregular scotoma clusters
  m = max(m, smoothstep(0.22, 0.05, length((uv - vec2(0.28, 0.34)) * aspect * vec2(1.0, 1.25))));
  m = max(m, smoothstep(0.18, 0.04, length((uv - vec2(0.68, 0.26)) * aspect * vec2(1.3, 0.9))));
  m = max(m, smoothstep(0.24, 0.06, length((uv - vec2(0.72, 0.68)) * aspect * vec2(0.95, 1.2))));
  m = max(m, smoothstep(0.15, 0.03, length((uv - vec2(0.45, 0.62)) * aspect)));
  m = max(m, smoothstep(0.13, 0.03, length((uv - vec2(0.19, 0.72)) * aspect * vec2(1.2, 1.0))));
  // Subtle organic edge breakup
  float ripple = 0.5 + 0.5 * sin(uv.x * 26.0 + uv.y * 14.0) * cos(uv.y * 21.0 - uv.x * 11.0);
  return clamp(m * (0.72 + 0.42 * ripple), 0.0, 1.0);
}

// Drifting semi-transparent vitreous floaters
float floaterShadow(vec2 uv, float t){
  float s = 0.0;
  vec2 d1 = vec2(sin(t * 0.32) * 0.035, cos(t * 0.24) * 0.025);
  vec2 d2 = vec2(cos(t * 0.27 + 1.4) * 0.04, sin(t * 0.19 + 0.8) * 0.03);
  vec2 d3 = vec2(sin(t * 0.21 + 2.6) * 0.03, cos(t * 0.29 + 2.0) * 0.022);

  // Soft curved thread 1
  vec2 p1 = uv - (vec2(0.38, 0.42) + d1);
  float curve1 = abs(p1.y - 0.045 * sin(p1.x * 24.0 + 0.6));
  float seg1 = smoothstep(0.018, 0.003, curve1) * smoothstep(0.14, 0.04, abs(p1.x));
  s += seg1 * 0.55;

  // Ring-like Weiss floater
  vec2 p2 = (uv - (vec2(0.64, 0.36) + d2)) * vec2(1.35, 1.0);
  float r2 = length(p2);
  float ring = smoothstep(0.022, 0.004, abs(r2 - 0.055));
  s += ring * 0.42;

  // Soft dot cluster
  vec2 p3 = (uv - (vec2(0.56, 0.62) + d3)) * vec2(1.35, 1.0);
  s += smoothstep(0.032, 0.006, length(p3)) * 0.36;
  s += smoothstep(0.019, 0.003, length(p3 - vec2(0.06, -0.04))) * 0.32;
  s += smoothstep(0.015, 0.003, length(p3 + vec2(0.045, 0.05))) * 0.28;
  // Secondary strand
  vec2 p4 = uv - (vec2(0.24, 0.60) - d2 * 0.7);
  float curve2 = abs(p4.x - 0.03 * sin(p4.y * 28.0));
  s += smoothstep(0.014, 0.002, curve2) * smoothstep(0.11, 0.03, abs(p4.y)) * 0.38;

  return clamp(s, 0.0, 0.85);
}

void main(){
  float sev = clamp(uSeverity, 0.0, 1.0);
  vec2 uv = vUv;

  // Macular degeneration central metamorphopsia (wavy straight lines near fovea)
  vec2 centerDelta = uv - vec2(0.5, 0.48);
  vec2 aspectDelta = centerDelta * vec2(1.45, 1.0);
  float distC = length(aspectDelta);
  if (uWarp > 0.001 && sev > 0.001) {
    float warpEnv = smoothstep(0.46, 0.04, distC) * uWarp * sev;
    uv += vec2(
      sin(centerDelta.y * 34.0) * 0.018,
      cos(centerDelta.x * 29.0) * 0.015
    ) * warpEnv;
    uv = clamp(uv, 0.0, 1.0);
  }

  // Optical defocus radius (in texels)
  float baseRadius = uUniformBlur * sev * 26.0;
  if (uZoneMode > 0.5 && uZoneMode < 1.5) {
    // Myopia: distant/upper horizon blurs strongly; lower foreground keeps more detail
    float farFactor = smoothstep(0.95, 0.25, vUv.y);
    baseRadius = max(baseRadius * (0.35 + 0.95 * farFactor), sev * 24.0 * farFactor);
  } else if (uZoneMode > 1.5) {
    // Hyperopia / Presbyopia: near/lower foreground blurs strongly; distant horizon stays clearer
    float nearFactor = smoothstep(0.22, 0.88, vUv.y);
    baseRadius = max(baseRadius * (0.28 + 0.95 * nearFactor), sev * 22.0 * nearFactor);
  }

  // Local scotoma & blotch extra blur
  float bMask = (uBlotches > 0.001) ? blotchMask(vUv) * uBlotches * sev : 0.0;
  float sMask = (uScotoma > 0.001) ? smoothstep(0.28 * (0.65 + 0.45 * sev), 0.05, distC) * uScotoma * sev : 0.0;
  baseRadius = max(baseRadius, (bMask * 14.0 + sMask * 20.0));

  vec3 srgb;
  if (uDirBlur > 0.001 && sev > 0.001) {
    vec3 dirC = sampleDirectional(uv, uDirBlur * sev * 34.0, uAstigAngle);
    vec3 isoC = sampleDefocus(uv, baseRadius);
    srgb = (baseRadius > 0.5) ? mix(dirC, isoC, 0.25) : dirC;
  } else {
    srgb = sampleDefocus(uv, baseRadius);
  }

  vec3 lin = toLinear(srgb);

  // Color vision deficiency transform (Machado 2009 linearized sRGB matrix)
  vec3 cvd = uColorMatrix * lin;
  lin = mix(lin, clamp(cvd, 0.0, 1.5), sev);

  // Desaturation (achromatopsia / rod-dominated RP night shift)
  if (uDesaturate > 0.001) {
    float l = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    lin = mix(lin, vec3(l), clamp(uDesaturate * sev, 0.0, 1.0));
  }

  // Contrast compression (cataracts, haze, retinopathies)
  if (uContrastLoss > 0.001) {
    float mid = 0.22;
    lin = mix(lin, vec3(mid) + (lin - vec3(mid)) * (1.0 - 0.58 * uContrastLoss * sev), 1.0);
  }

  // Cataract lens yellowing (absorbs short blue light)
  if (uYellowTint > 0.001) {
    vec3 warm = lin * vec3(1.06, 0.96, 0.56);
    lin = mix(lin, warm, uYellowTint * sev);
  }

  // Milky veil scatter / haze (cataracts, diabetic edema)
  if (uHaze > 0.001) {
    float veil = 0.34 * uHaze * sev;
    lin = mix(lin, vec3(0.56, 0.52, 0.42), veil);
  }

  // Glare bloom / photophobia (cataracts, achromatopsia, astigmatism)
  if (uGlare > 0.001) {
    float l = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    float hl = smoothstep(0.42, 1.0, l);
    lin += vec3(hl * hl * uGlare * sev * 0.72);
  }

  // Night dimness (retinitis pigmentosa / glaucoma)
  if (uNightDim > 0.001) {
    lin *= (1.0 - uNightDim * sev * 0.72);
  }

  // Central scotoma dimming (AMD)
  if (sMask > 0.001) {
    float sLuma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    vec3 mutedCenter = mix(vec3(sLuma * 0.32), vec3(0.06, 0.055, 0.05), 0.72);
    lin = mix(lin, mutedCenter, clamp(sMask * 1.15, 0.0, 0.94));
  }

  // Patchy blotches (diabetic retinopathy)
  if (bMask > 0.001) {
    lin = mix(lin, vec3(0.03, 0.025, 0.02), clamp(bMask * 0.88, 0.0, 0.9));
  }

  // Smooth peripheral tunnel vision (glaucoma / retinitis pigmentosa)
  if (uTunnel > 0.001 && sev > 0.001) {
    float innerR = mix(0.68, 0.14 + (1.0 - uTunnel) * 0.14, sev);
    float outerR = innerR + mix(0.42, 0.24, uTunnel * 0.7);
    float vig = smoothstep(innerR, outerR, distC);
    // Soft neural dropoff: dim + slight desaturation before full dark fade
    float l = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    lin = mix(lin, vec3(l * 0.55), vig * 0.65);
    lin *= (1.0 - vig * (0.86 + 0.13 * uTunnel));
  }

  // Translucent vitreous floaters (stronger over bright regions)
  if (uFloaters > 0.001 && sev > 0.001) {
    float f = floaterShadow(vUv, uTime) * uFloaters * sev;
    float bright = clamp(dot(lin, vec3(0.2126, 0.7152, 0.0722)) + 0.35, 0.25, 1.0);
    lin *= (1.0 - f * 0.72 * bright);
  }

  fragColor = vec4(toSrgb(lin), 1.0);
}`;

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export interface HumanRenderOptions {
  params: ConditionShaderParams;
  severity: number;
  flipX: boolean;
  time: number;
}

export interface HumanConditionRendererLike {
  isCompat: boolean;
  setSize(w: number, h: number): void;
  uploadSource(source: TexImageSource): void;
  render(opts: HumanRenderOptions): void;
  dispose(): void;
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

class WebGLHumanConditionRenderer implements HumanConditionRendererLike {
  isCompat = false;
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private tex: WebGLTexture;
  private vao: WebGLVertexArrayObject;
  private buf: WebGLBuffer;
  private lost = false;
  private matArr = new Float32Array(9);
  private width = 1280;
  private height = 800;
  private locs: Record<string, WebGLUniformLocation | null> = {};

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: false, antialias: false });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.lost = false;
    });

    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAG_HUMAN));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) ?? "program link failed");
    }
    this.prog = p;

    for (const name of [
      "uTex",
      "uFlipX",
      "uColorMatrix",
      "uSeverity",
      "uUniformBlur",
      "uZoneMode",
      "uDirBlur",
      "uAstigAngle",
      "uHaze",
      "uYellowTint",
      "uGlare",
      "uContrastLoss",
      "uTunnel",
      "uScotoma",
      "uWarp",
      "uBlotches",
      "uFloaters",
      "uDesaturate",
      "uNightDim",
      "uTime",
      "uTexelSize",
    ]) {
      this.locs[name] = gl.getUniformLocation(p, name);
    }

    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1, 0, 1,
         1, -1, 1, 1,
        -1,  1, 0, 0,
         1,  1, 1, 0,
      ]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    this.vao = vao;
    this.buf = buf;

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.tex = tex;
  }

  setSize(w: number, h: number) {
    this.width = Math.max(2, Math.round(w));
    this.height = Math.max(2, Math.round(h));
    if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
  }

  uploadSource(source: TexImageSource) {
    if (this.lost) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  render({ params, severity, flipX, time }: HumanRenderOptions) {
    if (this.lost) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(this.locs.uTex, 0);
    gl.uniform1f(this.locs.uFlipX, flipX ? 1 : 0);

    // Transpose row-major matrix -> column-major for GLSL mat3
    const m = params.colorMatrix ?? IDENTITY;
    this.matArr[0] = m[0]; this.matArr[1] = m[3]; this.matArr[2] = m[6];
    this.matArr[3] = m[1]; this.matArr[4] = m[4]; this.matArr[5] = m[7];
    this.matArr[6] = m[2]; this.matArr[7] = m[5]; this.matArr[8] = m[8];
    gl.uniformMatrix3fv(this.locs.uColorMatrix, false, this.matArr);

    gl.uniform1f(this.locs.uSeverity, severity);
    gl.uniform1f(this.locs.uUniformBlur, params.uniformBlur ?? 0);
    gl.uniform1f(
      this.locs.uZoneMode,
      params.zoneBlur === "far" ? 1 : params.zoneBlur === "near" ? 2 : 0
    );
    gl.uniform1f(this.locs.uDirBlur, params.directionalBlur ?? 0);
    gl.uniform1f(this.locs.uAstigAngle, params.astigmatismAngle ?? 0.42);
    gl.uniform1f(this.locs.uHaze, params.haze ?? 0);
    gl.uniform1f(this.locs.uYellowTint, params.yellowTint ?? 0);
    gl.uniform1f(this.locs.uGlare, params.glare ?? 0);
    gl.uniform1f(this.locs.uContrastLoss, params.contrastLoss ?? 0);
    gl.uniform1f(this.locs.uTunnel, params.tunnel ?? 0);
    gl.uniform1f(this.locs.uScotoma, params.scotoma ?? 0);
    gl.uniform1f(this.locs.uWarp, params.warp ?? 0);
    gl.uniform1f(this.locs.uBlotches, params.blotches ?? 0);
    gl.uniform1f(this.locs.uFloaters, params.floaters ?? 0);
    gl.uniform1f(this.locs.uDesaturate, params.desaturate ?? 0);
    gl.uniform1f(this.locs.uNightDim, params.nightDim ?? 0);
    gl.uniform1f(this.locs.uTime, time);
    gl.uniform2f(this.locs.uTexelSize, 1 / this.width, 1 / this.height);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    const gl = this.gl;
    gl.deleteTexture(this.tex);
    gl.deleteBuffer(this.buf);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.prog);
  }
}

/** Graceful CPU Canvas 2D fallback when WebGL2 is unavailable. */
class CpuHumanConditionRenderer implements HumanConditionRendererLike {
  isCompat = true;
  private ctx: CanvasRenderingContext2D;
  private sourceCanvas: HTMLCanvasElement;
  private sourceCtx: CanvasRenderingContext2D;
  private w = 640;
  private h = 400;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable");
    this.ctx = ctx;
    this.sourceCanvas = document.createElement("canvas");
    this.sourceCtx = this.sourceCanvas.getContext("2d")!;
  }

  setSize(w: number, h: number) {
    const scale = Math.min(1, 960 / Math.max(w, h));
    this.w = Math.max(2, Math.round(w * scale));
    this.h = Math.max(2, Math.round(h * scale));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.sourceCanvas.width = this.w;
    this.sourceCanvas.height = this.h;
  }

  uploadSource(source: TexImageSource) {
    this.sourceCtx.drawImage(source as CanvasImageSource, 0, 0, this.w, this.h);
  }

  render({ params, severity, flipX }: HumanRenderOptions) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, this.w, this.h);
    const blurPx = (params.uniformBlur ?? 0) * severity * 14 + (params.directionalBlur ?? 0) * severity * 10;
    const filters: string[] = [];
    if (blurPx > 0.3) filters.push(`blur(${blurPx.toFixed(1)}px)`);
    if (params.desaturate) filters.push(`grayscale(${Math.round(params.desaturate * severity * 100)}%)`);
    if (params.yellowTint) filters.push(`sepia(${Math.round(params.yellowTint * severity * 70)}%)`);
    if (params.contrastLoss) filters.push(`contrast(${Math.round((1 - params.contrastLoss * severity * 0.45) * 100)}%)`);
    if (params.nightDim) filters.push(`brightness(${Math.round((1 - params.nightDim * severity * 0.65) * 100)}%)`);
    ctx.filter = filters.length ? filters.join(" ") : "none";
    if (flipX) {
      ctx.translate(this.w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(this.sourceCanvas, 0, 0, this.w, this.h);
    ctx.restore();

    if (params.tunnel) {
      const rIn = this.w * (0.48 - 0.34 * severity);
      const rOut = this.w * (0.72 - 0.16 * severity);
      const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.max(10, rIn), this.w / 2, this.h / 2, Math.max(40, rOut));
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(0,0,0,${(0.92 * severity).toFixed(2)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    if (params.scotoma) {
      const g = ctx.createRadialGradient(this.w / 2, this.h * 0.48, 8, this.w / 2, this.h * 0.48, this.w * 0.22 * (0.65 + 0.4 * severity));
      g.addColorStop(0, `rgba(22,20,18,${(0.9 * severity).toFixed(2)})`);
      g.addColorStop(1, "rgba(22,20,18,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }

  dispose() {}
}

export function createHumanConditionRenderer(canvas: HTMLCanvasElement): HumanConditionRendererLike {
  try {
    return new WebGLHumanConditionRenderer(canvas);
  } catch {
    return new CpuHumanConditionRenderer(canvas);
  }
}
