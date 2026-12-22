import type { CenaTravessia } from '../types';
import { arquivo, limitar, suave } from './util';

/**
 * Motor da travessia. Cada foto é um plano; a próxima foto fica encaixada dentro
 * dela, no ponto exato para onde a câmera anda. No fim do trecho, a segunda foto
 * ocupa a tela com o mesmo enquadramento em que começa o trecho seguinte, por
 * isso não existe corte.
 */
const VERT = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 cor;
uniform sampler2D A, B;
uniform vec2 cobertura, centro, alvo;
uniform float u, escala, mistura, rastro, luz, tipo;
uniform vec4 vao;
float ruido(vec2 q){ return fract(sin(dot(q, vec2(12.9898,78.233)))*43758.5453); }
vec3 cena(vec2 a){
  vec3 ca = texture(A, a).rgb;
  if (mistura <= 0.) return ca;
  vec2 b = .5 + (a - alvo)/escala;
  vec2 borda = min(b, 1.-b);
  float dentro = min(borda.x, borda.y);
  float m;
  if (tipo < .5) {
    float pena = .16*(1.-mistura) + .001;
    m = smoothstep(0., pena, dentro) * smoothstep(.0, 1., mistura);
  } else {
    float abre = smoothstep(.45, 1., mistura);
    vec4 q = mix(vao, vec4(alvo-escala*.5, alvo+escala*.5), abre);
    vec2 d = min(a - q.xy, q.zw - a);
    float f = .004 + .02*abre*(1.-abre);
    m = smoothstep(0., f, min(d.x,d.y)) * step(0., dentro) * smoothstep(0., .5, mistura);
  }
  return mix(ca, texture(B, clamp(b,0.,1.)).rgb, m);
}
void main(){
  vec2 a = centro + (v-.5)*cobertura*u;
  float j = ruido(gl_FragCoord.xy);
  vec3 c = vec3(0.);
  vec2 dir = (a - alvo)*rastro;
  int n = rastro > .002 ? 10 : 1;
  for (int i=0;i<n;i++){ c += cena(a - dir*((float(i)+j)/float(n)-.5)*float(n>1)); }
  c /= float(n);
  cor = vec4(mix(c, vec3(.925,.933,.918), luz), 1.);
}`;

export interface Cenario {
  /** velocidade em cenas por segundo */
  desenhar: (posicao: number, velocidade: number, mouse: [number, number]) => void;
  medir: () => void;
  destruir: () => void;
}

export function criarCenario(
  canvas: HTMLCanvasElement,
  cenas: CenaTravessia[],
  aoCarregar: () => void
): Cenario | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const compilar = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uni = {
    A: U('A'), B: U('B'), cobertura: U('cobertura'), centro: U('centro'), alvo: U('alvo'), u: U('u'),
    escala: U('escala'), mistura: U('mistura'), rastro: U('rastro'), luz: U('luz'), tipo: U('tipo'), vao: U('vao'),
  };
  gl.uniform1i(uni.A, 0);
  gl.uniform1i(uni.B, 1);

  const texturas: (WebGLTexture | null)[] = cenas.map(() => null);
  let vivo = true;

  const carregar = async (i: number) => {
    const img = new Image();
    img.src = arquivo(cenas[i].imagem);
    try {
      await img.decode();
    } catch {
      return;
    }
    if (!vivo) return;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    texturas[i] = t;
    aoCarregar();
  };
  void (async () => {
    for (let i = 0; i < cenas.length && vivo; i++) await carregar(i);
  })();

  let aspecto = 1;
  const medir = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const l = canvas.clientWidth, a = canvas.clientHeight;
    canvas.width = Math.round(l * dpr);
    canvas.height = Math.round(a * dpr);
    aspecto = l / Math.max(a, 1);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  medir();

  const desenhar: Cenario['desenhar'] = (posicao, velocidade, mouse) => {
    const i = Math.min(Math.floor(posicao), cenas.length - 1);
    if (!texturas[i]) return;
    const t = limitar(posicao - i);
    const c = cenas[i];
    const prox = texturas[i + 1];
    const w = c.alvo.escala;
    // cada trecho anda quase constante, com um respiro na chegada
    const e = t * 0.55 + suave(0, 1, t) * 0.45;
    const u = Math.pow(w, e);
    const ini = i === 0 && c.inicio ? (aspecto > 1 ? c.inicio.largo : c.inicio.alto) : [0.5, 0.5];
    const k = (u - w) / (1 - w);
    const cob = aspecto > 1 ? [1, 1 / aspecto] : [aspecto, 1];
    // o mouse só desloca dentro da sobra da foto
    const cx = c.alvo.x + (ini[0] - c.alvo.x) * k + mouse[0] * 0.012 * u;
    const cy = c.alvo.y + (ini[1] - c.alvo.y) * k + mouse[1] * 0.012 * u;
    const luz = c.passagem === 'luz' ? suave(0.35, 0.95, t) : 0;
    const mistura = prox && c.passagem !== 'luz' ? (c.passagem === 'porta' ? suave(0.12, 0.97, t) : suave(0.4, 0.94, t)) : 0;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texturas[i]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, prox ?? texturas[i]);
    gl.uniform2f(uni.cobertura, cob[0], cob[1]);
    gl.uniform2f(uni.centro, cx, cy);
    gl.uniform2f(uni.alvo, c.alvo.x, c.alvo.y);
    gl.uniform1f(uni.u, u);
    gl.uniform1f(uni.escala, w);
    gl.uniform1f(uni.mistura, mistura);
    gl.uniform1f(uni.tipo, c.passagem === 'porta' ? 1 : 0);
    const v = c.porta ?? [0, 0, 1, 1];
    gl.uniform4f(uni.vao, v[0], v[1], v[2], v[3]);
    gl.uniform1f(uni.rastro, limitar(Math.abs(velocidade) * 0.075, 0, 0.09));
    gl.uniform1f(uni.luz, luz);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    desenhar,
    medir,
    destruir: () => {
      vivo = false;
      texturas.forEach((t) => t && gl.deleteTexture(t));
      gl.deleteProgram(prog);
    },
  };
}
