/* ------------------------------------------------------------------
   رندر الفريمات بألوانها الأصلية مع موجة خفيفة عند التفاعل.
   لو WebGL مش متاح بيرجع لرسم 2D عادي.
   ------------------------------------------------------------------ */

export const WAVE_SLOTS = 3;

export type FrameParams = {
  zoom: number;
  shiftX: number; // -1..1 (إزاحة بارالاكس جوه هامش الأمان)
  shiftY: number;
  /** لكل موجة 4 قيم متتالية: x, y (0..1 ، y لتحت), t (0..1 أو -1 لو متوقفة), amp */
  waves: Float32Array;
};

export type FrameRenderer = {
  kind: 'webgl' | '2d';
  render: (bitmap: ImageBitmap, p: FrameParams) => void;
  dispose: () => void;
};

type Options = { srcW: number; srcH: number };

const VERT = `
attribute vec2 aPos;
varying vec2 vScreen;
void main() {
  vScreen = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vScreen;

uniform sampler2D uTex;
uniform vec2 uCover;
uniform float uZoom;
uniform vec2 uShift;
uniform float uAspect;
uniform float uFx;
uniform vec4 uWaves[3];

vec2 toTex(vec2 s) {
  vec2 c = (s - 0.5) * uCover;
  return c / uZoom + 0.5 + uShift;
}

void main() {
  // المسار السريع: مفيش موجات شغالة = عينة واحدة بس من التكستشر
  if (uFx < 0.5) {
    gl_FragColor = vec4(texture2D(uTex, toTex(vScreen)).rgb, 1.0);
    return;
  }

  vec2 asp = vec2(uAspect, 1.0);
  vec2 s = vScreen;
  vec2 ca = vec2(0.0);
  float waveRim = 0.0;

  // موجات الصدمة: بتزحزح الصورة وبتعمل انحراف لوني خفيف على الحلقة
  for (int i = 0; i < 3; i++) {
    vec4 w = uWaves[i];
    if (w.z >= 0.0) {
      vec2 d = (vScreen - w.xy) * asp;
      float r = length(d);
      float wr = w.z * 1.25;
      float fade = pow(1.0 - w.z, 2.0);
      float ring = exp(-pow((r - wr) / 0.09, 2.0)) * fade;
      vec2 dir = d / max(r, 0.0001);
      s -= dir / asp * ring * 0.018 * w.w;
      ca += dir / asp * ring * 0.003 * w.w;
      waveRim += ring * min(w.w, 1.6);
    }
  }

  vec3 color;
  color.r = texture2D(uTex, toTex(s + ca)).r;
  color.g = texture2D(uTex, toTex(s)).g;
  color.b = texture2D(uTex, toTex(s - ca)).b;

  vec3 cyan = vec3(0.22, 0.81, 0.91);
  color += cyan * waveRim * 0.03;

  gl_FragColor = vec4(color, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('Shader compile failed:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function buildProgram(gl: WebGLRenderingContext) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  // الشيدرز اتربطت بالبرنامج، مش محتاجينها بعد كده
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Program link failed:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

// نجرب الشيدر على كانفاس مؤقت الأول، عشان لو فشل نقدر نرجع لـ 2D على الكانفاس الحقيقي
function supportsWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl');
    if (!gl) return false;
    const program = buildProgram(gl);
    const ok = !!program;
    if (program) gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

function createWebgl(canvas: HTMLCanvasElement, opts: Options): FrameRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  let program: WebGLProgram | null = null;
  let texture: WebGLTexture | null = null;
  let buffer: WebGLBuffer | null = null;
  let lastBitmap: ImageBitmap | null = null;
  let texW = 0;
  let texH = 0;
  let lost = false;
  const u: Record<string, WebGLUniformLocation | null> = {};

  const NAMES = ['uTex', 'uCover', 'uZoom', 'uShift', 'uAspect', 'uFx', 'uWaves[0]'];

  const setup = () => {
    program = buildProgram(gl);
    if (!program) return false;
    gl.useProgram(program);

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // إعدادات الرفع ثابتة، فبنضبطها مرة واحدة بدل كل فريم
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

    NAMES.forEach((name) => {
      u[name] = gl.getUniformLocation(program as WebGLProgram, name);
    });
    gl.uniform1i(u.uTex, 0);
    lastBitmap = null;
    texW = 0;
    texH = 0;
    return true;
  };

  if (!setup()) return null;

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = !setup();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  const srcRatio = opts.srcW / opts.srcH;

  return {
    kind: 'webgl',

    render(bitmap, p) {
      if (lost || !program) return;

      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      gl.viewport(0, 0, w, h);

      if (bitmap !== lastBitmap) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (bitmap.width === texW && bitmap.height === texH) {
          // نفس المقاس: نحدّث الداتا بدل ما نعيد تخصيص الذاكرة على الـ GPU
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        } else {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
          texW = bitmap.width;
          texH = bitmap.height;
        }
        lastBitmap = bitmap;
      }

      const dstRatio = w / h;
      const cx = srcRatio > dstRatio ? dstRatio / srcRatio : 1;
      const cy = srcRatio > dstRatio ? 1 : srcRatio / dstRatio;

      // هامش الأمان للبارالاكس: ميطلعش برّه حدود الفريم
      const mx = 0.5 - cx / (2 * p.zoom);
      const my = 0.5 - cy / (2 * p.zoom);

      // لو فيه موجة شغالة بنستخدم الشيدر الكامل، غير كده المسار السريع
      let fx = 0;
      for (let i = 2; i < p.waves.length; i += 4) {
        if (p.waves[i] >= 0) {
          fx = 1;
          break;
        }
      }

      gl.uniform2f(u.uCover, cx, cy);
      gl.uniform1f(u.uZoom, p.zoom);
      gl.uniform2f(u.uShift, p.shiftX * mx, p.shiftY * my);
      gl.uniform1f(u.uAspect, dstRatio);
      gl.uniform1f(u.uFx, fx);
      if (fx) gl.uniform4fv(u['uWaves[0]'], p.waves);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },

    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (texture) gl.deleteTexture(texture);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/* ---------- احتياطي 2D: نفس الـ cover crop والزوم بدون التأثيرات ---------- */

function create2d(canvas: HTMLCanvasElement, opts: Options): FrameRenderer | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  let lastBitmap: ImageBitmap | null = null;
  let lz = -1;
  let lx = 0;
  let ly = 0;
  let lw = 0;
  let lh = 0;

  return {
    kind: '2d',

    render(bitmap, p) {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      if (
        bitmap === lastBitmap &&
        w === lw &&
        h === lh &&
        Math.abs(p.zoom - lz) < 0.0004 &&
        Math.abs(p.shiftX - lx) < 0.003 &&
        Math.abs(p.shiftY - ly) < 0.003
      ) {
        return;
      }

      const srcRatio = opts.srcW / opts.srcH;
      const dstRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = opts.srcW;
      let sh = opts.srcH;
      if (srcRatio > dstRatio) {
        sw = Math.round(opts.srcH * dstRatio);
        sx = Math.round((opts.srcW - sw) / 2);
      } else {
        sh = Math.round(opts.srcW / dstRatio);
        sy = Math.round((opts.srcH - sh) / 2);
      }
      const zw = sw / p.zoom;
      const zh = sh / p.zoom;
      const mgx = (sw - zw) / 2;
      const mgy = (sh - zh) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(
        bitmap,
        sx + mgx + p.shiftX * mgx,
        sy + mgy + p.shiftY * mgy,
        zw,
        zh,
        0,
        0,
        w,
        h
      );

      lastBitmap = bitmap;
      lz = p.zoom;
      lx = p.shiftX;
      ly = p.shiftY;
      lw = w;
      lh = h;
    },

    dispose() {
      lastBitmap = null;
    },
  };
}

export function createFrameRenderer(
  canvas: HTMLCanvasElement,
  opts: Options
): FrameRenderer | null {
  if (supportsWebGL()) {
    const webgl = createWebgl(canvas, opts);
    if (webgl) return webgl;
  }
  return create2d(canvas, opts);
}