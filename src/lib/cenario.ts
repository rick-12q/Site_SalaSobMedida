import type { CenaTravessia } from '../types';
import { arquivo, limitar, suave } from './util';

/**
 * Motor da travessia. Cada cena é um trecho de vídeo (ou uma foto); a próxima fica
 * encaixada dentro dela, no ponto exato para onde a câmera anda. No fim do trecho, a
 * segunda ocupa a tela com o mesmo enquadramento em que começa o trecho seguinte,
 * por isso não existe corte. A rolagem também avança o vídeo, quadro a quadro.
 *
 * Medida única: a largura da cena vale 1. A altura de um vídeo em pé (9:16) vale 1,78.
 */
const VERT = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 cor;
uniform sampler2D A, B;
uniform vec2 visao, centro, alvo, origemB, faixaA, faixaB;
uniform float escala, mistura, rastro, luz, tipo;
uniform vec4 vao;
float ruido(vec2 q){ return fract(sin(dot(q, vec2(12.9898,78.233)))*43758.5453); }
vec3 ler(sampler2D s, vec2 a, vec2 faixa){ return texture(s, vec2(a.x, (a.y-faixa.x)/faixa.y)).rgb; }
vec3 cena(vec2 a){
  vec3 ca = ler(A, a, faixaA);
  if (mistura <= 0.) return ca;
  vec2 b = origemB + (a - alvo)/escala;
  vec2 borda = min(b - vec2(0.,faixaB.x), vec2(1.,faixaB.x+faixaB.y) - b);
  float dentro = min(borda.x, borda.y) + .013;
  float m;
  if (tipo < .5) {
    float pena = .16*(1.-mistura) + .001;
    m = smoothstep(0., pena, dentro) * smoothstep(.0, 1., mistura);
  } else {
    float abre = smoothstep(.45, 1., mistura);
    vec4 q = mix(vao, vec4(alvo-escala*2., alvo+escala*2.), abre*abre);
    vec2 d = min(a - q.xy, q.zw - a);
    float f = .004 + .02*abre*(1.-abre);
    m = smoothstep(0., f, min(d.x,d.y)) * smoothstep(0., .5, mistura) * smoothstep(0., .14*(1.-mistura) + .001, dentro);
  }
  return mix(ca, ler(B, b, faixaB), m);
}
void main(){
  vec2 a = centro + (v-.5)*visao;
  float j = ruido(gl_FragCoord.xy);
  vec3 c = vec3(0.);
  vec2 dir = (a - alvo)*rastro;
  int n = rastro > .002 ? 10 : 1;
  for (int i=0;i<n;i++){ c += cena(a - dir*((float(i)+j)/float(n)-.5)*float(n>1)); }
  c /= float(n);
  cor = vec4(mix(c, vec3(.925,.933,.918), luz), 1.);
}`;

/** Parte do trecho em que o vídeo corre; no resto ele fica parado no último quadro. */
const CORRE = 0.72;

interface Midia {
  textura: WebGLTexture;
  topo: number;
  altura: number;
  video?: HTMLVideoElement;
  /** Tempo do quadro que já está na placa de vídeo. */
  quadro: number;
}

export interface Cenario {
  /** velocidade em cenas por segundo */
  desenhar: (posicao: number, velocidade: number, mouse: [number, number]) => void;
  medir: () => void;
  destruir: () => void;
}

export function criarCenario(
  canvas: HTMLCanvasElement,
  cenas: CenaTravessia[],
  aoMudar: () => void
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
    visao: U('visao'), centro: U('centro'), alvo: U('alvo'), origemB: U('origemB'), faixaA: U('faixaA'), faixaB: U('faixaB'),
    escala: U('escala'), mistura: U('mistura'), rastro: U('rastro'), luz: U('luz'), tipo: U('tipo'), vao: U('vao'),
  };
  gl.uniform1i(U('A'), 0);
  gl.uniform1i(U('B'), 1);

  let vivo = true;
  const urls: string[] = [];
  const midias: (Midia | null)[] = cenas.map(() => null);
  // tela larga usa o recorte horizontal; celular e tablet em pé usam o vídeo inteiro
  const versao = canvas.clientWidth / Math.max(canvas.clientHeight, 1) > 1.1 ? 'largo' : 'alto';

  const subir = (m: Midia, fonte: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, m.textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const carregarImagem = async (i: number) => {
    const c = cenas[i];
    const img = new Image();
    img.src = arquivo(c.video ? `/videos/${c.video}-${versao}.webp` : c.imagem!);
    try {
      await img.decode();
    } catch {
      return;
    }
    if (!vivo) return;
    const textura = gl.createTexture()!;
    const m: Midia = {
      textura,
      topo: c.video && versao === 'largo' ? c.topo ?? 0 : 0,
      altura: img.naturalHeight / img.naturalWidth,
      quadro: 0,
    };
    subir(m, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    midias[i] = m;
    aoMudar();
  };

  const carregarVideo = async (i: number) => {
    const m = midias[i];
    if (!cenas[i].video || !m) return;
    try {
      // baixa inteiro antes: assim avançar e voltar não depende da rede
      const r = await fetch(arquivo(`/videos/${cenas[i].video}-${versao}.mp4`));
      if (!r.ok) return;
      const url = URL.createObjectURL(await r.blob());
      urls.push(url);
      const v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.src = url;
      await new Promise((ok, erro) => {
        v.onloadeddata = ok;
        v.onerror = erro;
        window.setTimeout(erro, 15000);
      });
      // o Safari do iPhone só entrega quadros depois de um play
      await v.play().then(() => v.pause()).catch(() => undefined);
      if (!vivo) return;
      m.video = v;
      v.onseeked = () => {
        if (!vivo) return;
        subir(m, v);
        m.quadro = v.currentTime;
        aoMudar();
      };
      m.quadro = -1;
      aoMudar();
    } catch {
      // sem vídeo, a cena segue com a imagem parada
    }
  };

  void (async () => {
    await carregarImagem(0);
    await Promise.all(cenas.slice(1).map((_, i) => carregarImagem(i + 1)));
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (rede?.saveData) return;
    for (let i = 0; i < cenas.length && vivo; i++) await carregarVideo(i);
  })();

  const correr = (m: Midia | null, t: number) => {
    const v = m?.video;
    if (!m || !v || v.seeking) return;
    const meta = limitar(t) * Math.max(0, v.duration - 0.04);
    if (Math.abs(m.quadro - meta) > 1 / 45) v.currentTime = meta;
  };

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

  /** Quanto da cena cabe na tela sem sobrar borda, e onde fica o centro do quadro. */
  const quadro = (i: number, m: Midia) => {
    const largura = Math.min(1, m.altura * aspecto);
    const alto = largura / aspecto;
    const f = cenas[i].foco ?? [0.5, m.topo + m.altura / 2];
    const cy = limitar(f[1], m.topo + alto / 2, m.topo + m.altura - alto / 2);
    const cx = limitar(f[0], largura / 2, 1 - largura / 2);
    return { largura, centro: [cx, cy] };
  };

  const desenhar: Cenario['desenhar'] = (posicao, velocidade, mouse) => {
    const i = Math.min(Math.floor(posicao), cenas.length - 1);
    const a = midias[i];
    if (!a) return;
    const t = limitar(posicao - i);
    const c = cenas[i];
    const b = c.passagem === 'luz' ? null : midias[i + 1] ?? null;

    correr(a, t / CORRE);
    if (b) correr(b, 0);

    const qa = quadro(i, a);
    const w = c.alvo.escala;
    const qb = b ? quadro(i + 1, b) : { largura: qa.largura, centro: [0.5, 0.5] };
    // o ponto de encaixe pode ser um objeto que aparece nas duas cenas
    const em = c.alvo.em ?? qb.centro;
    const fim = [c.alvo.x + (qb.centro[0] - em[0]) * w, c.alvo.y + (qb.centro[1] - em[1]) * w];

    // cada trecho anda quase constante, com um respiro na chegada
    const e = t * 0.55 + suave(0, 1, t) * 0.45;
    const zoomFim = (w * qb.largura) / qa.largura;
    const u = Math.pow(zoomFim, e);
    const k = zoomFim < 0.999 ? (u - zoomFim) / (1 - zoomFim) : 1 - e;
    const cx = fim[0] + (qa.centro[0] - fim[0]) * k + mouse[0] * 0.012 * u;
    const cy = fim[1] + (qa.centro[1] - fim[1]) * k + mouse[1] * 0.012 * u;
    const largura = qa.largura * u;
    const mistura = b ? (c.passagem === 'porta' ? suave(0.2, 0.97, t) : suave(0.45, 0.95, t)) : 0;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, a.textura);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, (b ?? a).textura);
    gl.uniform2f(uni.visao, largura, largura / aspecto);
    gl.uniform2f(uni.centro, cx, cy);
    gl.uniform2f(uni.alvo, fim[0], fim[1]);
    gl.uniform2f(uni.origemB, qb.centro[0], qb.centro[1]);
    gl.uniform2f(uni.faixaA, a.topo, a.altura);
    gl.uniform2f(uni.faixaB, (b ?? a).topo, (b ?? a).altura);
    gl.uniform1f(uni.escala, w);
    gl.uniform1f(uni.mistura, mistura);
    gl.uniform1f(uni.tipo, c.passagem === 'porta' ? 1 : 0);
    const v = c.porta ?? [0, 0, 1, 2];
    gl.uniform4f(uni.vao, v[0], v[1], v[2], v[3]);
    gl.uniform1f(uni.rastro, limitar(Math.abs(velocidade) * 0.075, 0, 0.09));
    gl.uniform1f(uni.luz, c.passagem === 'luz' ? suave(0.4, 0.96, t) : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    desenhar,
    medir,
    destruir: () => {
      vivo = false;
      midias.forEach((m) => {
        if (!m) return;
        gl.deleteTexture(m.textura);
        if (m.video) {
          m.video.onseeked = null;
          m.video.removeAttribute('src');
          m.video.load();
        }
      });
      urls.forEach((u) => URL.revokeObjectURL(u));
      gl.deleteProgram(prog);
    },
  };
}
