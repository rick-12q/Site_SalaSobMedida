import {
  AdditiveBlending, BoxGeometry, CanvasTexture, Color, DirectionalLight, Fog, Group, HemisphereLight, MathUtils, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, MirroredRepeatWrapping, PerspectiveCamera, PlaneGeometry, PointLight,
  Raycaster, Scene, type BufferGeometry, type Object3D, SRGBColorSpace, Texture, Vector2, WebGLRenderer, type Material,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Acabamento, ProjetoItem } from '../types';
import { arquivo, suave } from './util';

/**
 * O armário em 3D. Medidas em metros. A entrada fica em z = 0 e o corredor segue para
 * z negativo. Cada projeto ocupa um módulo; os lados se alternam, e o módulo da frente
 * é preenchido com portas ou com amostras.
 */
const MEIA = 1.4;
const FUNDO = 0.42;
const ALTURA = 2.6;
const MODULO = 2.6;
const PRIMEIRO = -2.3;
const PORTA = { largura: 1.3, altura: 2.5 };
const PAPEL = '#eceeea';

interface Pose { p: number; x: number; y: number; z: number; giro: number; dx: number; dy: number }

export interface Closet {
  /** Total de telas de rolagem, e a posição de cada projeto nesse percurso. */
  percurso: number;
  paradas: number[];
  desenhar: (posicao: number, foco: number, alvo: number, mouse: [number, number]) => void;
  tocar: (x: number, y: number) => string | null;
  medir: () => void;
  /** Reduz um pouco a nitidez quando o aparelho não acompanha. */
  aliviar: () => void;
  destruir: () => void;
}

const carregar = (src: string) =>
  new Promise<HTMLImageElement>((ok, erro) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => ok(i);
    i.onerror = erro;
    i.src = arquivo(src);
  });

const tela = (l: number, a: number) => {
  const c = document.createElement('canvas');
  c.width = l;
  c.height = a;
  return [c, c.getContext('2d')!] as const;
};

export async function criarCloset(
  canvas: HTMLCanvasElement,
  projetos: ProjetoItem[],
  acabamento: (nome: string) => Acabamento,
  amostras: Acabamento[],
  aoMudar: () => void
): Promise<Closet> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const pequeno = Math.min(canvas.clientWidth, canvas.clientHeight) < 600;
  const [veioMadeira, veioPedra] = await Promise.all([
    carregar('/texturas/veio-madeira.webp').catch(() => null),
    carregar('/texturas/veio-pedra.webp').catch(() => null),
    document.fonts.load('480 40px "Hepta Slab"').catch(() => null),
  ]);

  const cena = new Scene();
  cena.background = new Color(PAPEL);
  cena.fog = new Fog('#1c1510', 5.5, 17);
  const camera = new PerspectiveCamera(50, 1, 0.04, 60);
  const descartar: { dispose: () => void }[] = [];
  const guardar = <T extends { dispose: () => void }>(x: T) => (descartar.push(x), x);
  let vivo = true;

  // ---------- materiais ----------
  const texturas = new Map<string, Texture>();
  const texturaDe = (a: Acabamento) => {
    const pronta = texturas.get(a.nome);
    if (pronta) return pronta;
    const [c, g] = tela(512, 660);
    g.fillStyle = a.cor;
    g.fillRect(0, 0, 512, 660);
    const veio = a.tipo === 'madeira' ? veioMadeira : a.tipo === 'pedra' ? veioPedra : null;
    if (veio) {
      g.globalCompositeOperation = 'soft-light';
      g.drawImage(veio, 0, 0, 512, 660);
    }
    const t = guardar(new CanvasTexture(c));
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = MirroredRepeatWrapping;
    t.anisotropy = 4;
    texturas.set(a.nome, t);
    if (a.foto) {
      carregar(a.foto).then((i) => {
        if (!vivo) return;
        g.globalCompositeOperation = 'source-over';
        g.drawImage(i, 0, 0, 512, 660);
        t.needsUpdate = true;
        aoMudar();
      }).catch(() => undefined);
    }
    return t;
  };
  /** Material e escala do veio. A escala vai para a geometria, assim o material é um só por acabamento. */
  interface Pele { material: Material; u: number; v: number; deitado: boolean }
  const peles = new Map<string, Material>();
  const mdf = (nome: string | Acabamento, l = 1, a = 1, tom = 1, deitado = false): Pele => {
    const ac = typeof nome === 'string' ? acabamento(nome) : nome;
    const chave = `${ac.nome}|${tom}`;
    let material = peles.get(chave);
    if (!material) {
      material = guardar(new MeshLambertMaterial({ map: texturaDe(ac), color: new Color(tom, tom, tom) }));
      peles.set(chave, material);
    }
    return { material, u: l / 0.8, v: a / 1.05, deitado };
  };
  const preto = guardar(new MeshLambertMaterial({ color: '#15191c' }));
  const led = guardar(new MeshBasicMaterial({ color: '#ffe2b4', fog: false }));

  const caixa = guardar(new BoxGeometry(1, 1, 1));
  const plano = guardar(new PlaneGeometry(1, 1));
  let semente = 0;
  const peca = (base: BufferGeometry, m: Material | Pele) => {
    if (!('material' in m)) return new Mesh(base, m);
    const g = base.clone();
    const uv = g.attributes.uv;
    // desloca o veio de cada peça, para não haver duas iguais lado a lado
    const [du, dv] = [(semente * 0.37) % 1, (semente++ * 0.23) % 1];
    for (let k = 0; k < uv.count; k++) {
      const u = uv.getX(k), v = uv.getY(k);
      uv.setXY(k, (m.deitado ? v * m.v : u * m.u) + du, (m.deitado ? u * m.u : v * m.v) + dv);
    }
    return new Mesh(g, m.material);
  };
  const por = (pai: Object3D, o: Mesh, l: number, a: number, f: number, x: number, y: number, z: number) => {
    o.scale.set(l, a, f);
    o.position.set(x, y, z);
    pai.add(o);
    return o;
  };
  const bloco = (pai: Object3D, m: Material | Pele, l: number, a: number, f: number, x: number, y: number, z: number) =>
    por(pai, peca(caixa, m), l, a, f, x, y, z);
  const folha = (pai: Object3D, m: Material | Pele, l: number, a: number, x: number, y: number, z: number) =>
    por(pai, peca(plano, m), l, a, 1, x, y, z);

  /** Funde as peças paradas que usam o mesmo material. De centenas de desenhos por quadro para poucas dezenas. */
  const fundir = (raiz: Object3D, moveis: Set<Object3D>) => {
    raiz.updateMatrixWorld(true);
    const inversa = raiz.matrixWorld.clone().invert();
    const lotes = new Map<Material, Mesh[]>();
    const visitar = (o: Object3D) => {
      if (o !== raiz && moveis.has(o)) return;
      if (o instanceof Mesh && !(o.material as Material).transparent) {
        const lote = lotes.get(o.material as Material) ?? [];
        lote.push(o);
        lotes.set(o.material as Material, lote);
      }
      o.children.forEach(visitar);
    };
    visitar(raiz);
    lotes.forEach((lote, material) => {
      if (lote.length < 2) return;
      const partes = lote.map((o) => o.geometry.clone().applyMatrix4(inversa.clone().multiply(o.matrixWorld)));
      const junto = mergeGeometries(partes);
      partes.forEach((g) => g.dispose());
      if (!junto) return;
      lote.forEach((o) => {
        if (o.geometry !== caixa && o.geometry !== plano) o.geometry.dispose();
        o.removeFromParent();
      });
      raiz.add(new Mesh(guardar(junto), material));
    });
  };

  const gradiente = (pinta: (g: CanvasRenderingContext2D) => void) => {
    const [c, g] = tela(128, 128);
    pinta(g);
    const t = guardar(new CanvasTexture(c));
    t.colorSpace = SRGBColorSpace;
    return t;
  };
  const brilho = gradiente((g) => {
    const l = g.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, 'rgb(190,122,62)');
    l.addColorStop(0.35, 'rgb(96,58,28)');
    l.addColorStop(1, 'rgb(0,0,0)');
    g.fillStyle = l;
    g.fillRect(0, 0, 128, 128);
  });
  const sombra = gradiente((g) => {
    g.clearRect(0, 0, 128, 128);
    g.filter = 'blur(9px)';
    g.fillStyle = 'rgba(8,5,3,.8)';
    g.fillRect(16, 16, 96, 96);
  });

  // ---------- luz ----------
  cena.add(new HemisphereLight('#fff6ea', '#6d5138', 1.5));
  const frente = new DirectionalLight('#ffffff', 1.5);
  frente.position.set(-3, 5, 8);
  cena.add(frente);
  const mao = new PointLight('#ffe6c4', 5, 7, 1.4);
  const nicho = new PointLight('#ffd9a3', 0, 4.5, 1.3);
  cena.add(mao, nicho);

  const n = projetos.length;
  const centro = (i: number) => PRIMEIRO - i * MODULO;
  const fim = centro(n - 1) - MODULO / 2 - 0.5;
  const comprimento = -fim;
  const lado = (i: number) => (i % 2 ? 1 : -1);

  // ---------- corredor ----------
  const piso = mdf('Carvalho', 3.2, comprimento + 0.4, 0.82);
  const chao = folha(cena, piso, MEIA * 2 + 0.3, comprimento, 0, 0, fim / 2);
  chao.rotation.x = -Math.PI / 2;
  const junta = guardar(new MeshBasicMaterial({ color: '#3a2716', transparent: true, opacity: 0.55 }));
  for (let x = -MEIA + 0.35; x < MEIA; x += 0.35) {
    const j = folha(cena, junta, 0.006, comprimento, x, 0.002, fim / 2);
    j.rotation.x = -Math.PI / 2;
  }
  const teto = folha(cena, guardar(new MeshLambertMaterial({ color: '#2a1c12' })), MEIA * 2, comprimento, 0, ALTURA, fim / 2);
  teto.rotation.x = Math.PI / 2;
  const ripa = mdf('Noce', 0.05, comprimento, 0.95);
  for (let x = -MEIA + 0.06; x < MEIA; x += 0.093) {
    if (Math.abs(Math.abs(x) - 0.62) < 0.05) continue;
    bloco(cena, ripa, 0.045, 0.05, comprimento, x, ALTURA - 0.025, fim / 2);
  }
  for (const x of [-0.62, 0.62]) bloco(cena, led, 0.035, 0.012, comprimento - 0.2, x, ALTURA - 0.02, fim / 2);

  // o armário termina numa passagem clara, por onde se sai
  const claridade = guardar(new MeshBasicMaterial({ color: PAPEL, fog: false }));
  folha(cena, claridade, MEIA * 2 + 0.2, ALTURA + 0.2, 0, ALTURA / 2, fim);

  const carcaca = mdf('Noce', 0.3, 1.8, 0.9);
  const costas = mdf('Noce', 1.4, 1.6, 0.62);

  // laterais lisas antes do primeiro módulo e depois do último
  const inicio = PRIMEIRO + MODULO / 2;
  const ultimo = centro(n - 1) - MODULO / 2;
  for (const s of [-1, 1]) {
    bloco(cena, mdf('Noce', 1, 2.6, 0.9), 0.04, ALTURA, -inicio, s * (MEIA + 0.02), ALTURA / 2, inicio / 2);
    bloco(cena, carcaca, 0.04, ALTURA, ultimo - fim, s * (MEIA + 0.02), ALTURA / 2, (ultimo + fim) / 2);
  }

  /** Grupo com a frente virada para o corredor. x local cresce para a direita de quem olha. */
  const modulo = (i: number, s: number) => {
    const g = new Group();
    g.position.set(s * MEIA, 0, centro(i));
    g.rotation.y = -s * (Math.PI / 2);
    cena.add(g);
    bloco(g, preto, MODULO, 0.07, 0.02, 0, 0.035, -0.05);
    for (const x of [-MODULO / 2 + 0.02, MODULO / 2 - 0.02]) bloco(g, carcaca, 0.04, ALTURA, FUNDO, x, ALTURA / 2, -FUNDO / 2);
    return g;
  };
  const puxador = (g: Group, x: number, y: number, a: number, deitado = false) =>
    bloco(g, preto, deitado ? a : 0.014, deitado ? 0.014 : a, 0.022, x, y, 0.024);

  const clicaveis: Mesh[] = [];
  const somb = guardar(new MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false }));
  const nichos = projetos.map((p, i) => {
    const s = lado(i);
    const g = modulo(i, s);
    const frenteMat = mdf(p.porta, 1.2, 0.5, 1, true);
    const util = MODULO - 0.08;
    folha(g, costas, util, ALTURA, 0, ALTURA / 2, -FUNDO);
    // maleiro
    bloco(g, preto, util, 0.33, 0.01, 0, 2.44, -0.035);
    for (const x of [-util / 4, util / 4]) bloco(g, mdf(p.porta, util / 2, 0.3), util / 2 - 0.006, 0.31, 0.02, x, 2.44, -0.01);
    // tampo e prateleira de cima
    for (const y of [0.66, 2.27]) bloco(g, carcaca, util, 0.034, FUNDO, 0, y, -FUNDO / 2);
    // o canto grande troca de lado a cada módulo
    const grande = 1.6;
    const m = i % 4 < 2 ? 1 : -1;
    const xg = m * (-util / 2 + grande / 2);
    const coluna = util - grande - 0.034;
    const xc = m * (util / 2 - coluna / 2);
    bloco(g, carcaca, 0.034, 1.58, FUNDO, m * (-util / 2 + grande + 0.017), 1.465, -FUNDO / 2);
    bloco(g, carcaca, coluna, 0.026, FUNDO, xc, 1.465, -FUNDO / 2);

    const luzes: MeshBasicMaterial[] = [];
    const quadros: MeshBasicMaterial[] = [];
    const halo = guardar(new MeshBasicMaterial({ map: brilho, blending: AdditiveBlending, transparent: true, depthWrite: false }));
    luzes.push(halo);
    const canto = (x: number, y: number, l: number, a: number, f: number, k: number) => {
      bloco(g, led, l - 0.06, 0.008, 0.014, x, y + a / 2 - 0.006, -0.06);
      folha(g, halo, l, a, x, y, -FUNDO + 0.004);
      const ys = y - a / 2 + f / 2 + 0.004;
      folha(g, somb, f * 1.34, f * 1.34, x, ys - 0.015, -FUNDO + 0.01);
      const mat = guardar(new MeshBasicMaterial({ color: '#4a3a2c' }));
      const q = folha(g, mat, f, f, x, ys, -FUNDO + 0.12);
      q.rotation.x = -0.035;
      const borda = bloco(g, preto, f + 0.014, f + 0.014, 0.016, x, ys, -FUNDO + 0.11);
      borda.rotation.x = -0.035;
      q.userData.id = p.id;
      clicaveis.push(q);
      quadros.push(mat);
      const foto = p.fotos[k] ?? p.fotos[0];
      return () =>
        carregar(foto.arquivo).then((img) => {
          if (!vivo) return;
          const lados = k === 0 ? (pequeno ? 768 : 1024) : 512;
          const [c, ctx] = tela(lados, lados);
          const e = Math.max(lados / img.naturalWidth, lados / img.naturalHeight);
          ctx.drawImage(img, (lados - img.naturalWidth * e) / 2, (lados - img.naturalHeight * e) / 2, img.naturalWidth * e, img.naturalHeight * e);
          const t = guardar(new CanvasTexture(c));
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = 8;
          mat.map = t;
          mat.needsUpdate = true;
          aoMudar();
        }).catch(() => undefined);
    };
    const cargas = [
      canto(xg, 1.465, grande, 1.58, 1.46, 0),
      canto(xc, 1.865, coluna, 0.77, 0.7, 1),
      canto(xc, 1.065, coluna, 0.77, 0.7, 2),
    ];

    // gavetas: a de cima leva o nome e desliza quando você para em frente
    const gaveta = new Group();
    g.add(gaveta);
    const face = bloco(gaveta, frenteMat, util - 0.008, 0.27, 0.02, 0, 0.503, -0.01);
    face.userData.id = p.id;
    clicaveis.push(face);
    bloco(gaveta, preto, util - 0.06, 0.2, 0.3, 0, 0.5, -0.17);
    bloco(g, frenteMat, util - 0.008, 0.27, 0.02, 0, 0.225, -0.01);
    puxador(g, 0, 0.33, 0.5, true);
    const [c, ctx] = tela(1024, 176);
    const n1 = parseInt(p.porta.cor.slice(1), 16);
    const claro = ((n1 >> 16) & 255) * 0.299 + ((n1 >> 8) & 255) * 0.587 + (n1 & 255) * 0.114 < 126;
    ctx.fillStyle = claro ? '#ffffff' : '#1a120a';
    let corpo = 104;
    do {
      ctx.font = `480 ${corpo}px "Hepta Slab", Georgia, serif`;
      corpo -= 4;
    } while (ctx.measureText(p.titulo).width > 960);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(p.titulo, 512, 92);
    const tt = guardar(new CanvasTexture(c));
    tt.colorSpace = SRGBColorSpace;
    tt.anisotropy = 8;
    const letreiro = guardar(new MeshBasicMaterial({ map: tt, transparent: true }));
    folha(gaveta, letreiro, 1.3, 0.223, 0, 0.503, 0.003);

    return { s, xg, gaveta, letreiro, luzes, quadros, cargas };
  });

  // ---------- módulos de frente ----------
  projetos.forEach((_, i) => {
    const g = modulo(i, -lado(i));
    const util = MODULO - 0.08;
    const nome = ['Linho', 'Fendi', 'Areia'][i % 3];
    if (i % 2 === 0) {
      for (let k = 0; k < 3; k++) {
        const x = -util / 2 + (util / 3) * (k + 0.5);
        bloco(g, mdf(nome, util / 3, 2.5), util / 3 - 0.006, ALTURA - 0.08, 0.02, x, ALTURA / 2 + 0.04, -0.01);
        puxador(g, x + (k === 1 ? -1 : 1) * (util / 6 - 0.07), 1.2, 0.6);
      }
      return;
    }
    folha(g, costas, util, ALTURA, 0, ALTURA / 2, -FUNDO);
    for (const y of [1.1, 2.27]) bloco(g, carcaca, util, 0.034, FUNDO, 0, y, -FUNDO / 2);
    for (const x of [-util / 4, util / 4]) {
      bloco(g, mdf(nome, util / 2, 1), util / 2 - 0.006, 0.99, 0.02, x, 0.585, -0.01);
      bloco(g, mdf(nome, util / 2, 0.3), util / 2 - 0.006, 0.31, 0.02, x, 2.44, -0.01);
      puxador(g, x * 0.12, 0.85, 0.3);
    }
    bloco(g, led, util - 0.06, 0.008, 0.014, 0, 2.248, -0.06);
    folha(g, guardar(new MeshBasicMaterial({ map: brilho, blending: AdditiveBlending, transparent: true, depthWrite: false })), util, 1.14, 0, 1.68, -FUNDO + 0.004);
    // amostras de MDF apoiadas, com as cores de colecoes.json
    for (let k = 0; k < 11; k++) {
      const a = amostras[(i * 11 + k * 3) % amostras.length];
      const alto = 0.62 + ((k * 7) % 5) * 0.05;
      const o = bloco(g, mdf(a, 0.24, alto), 0.24, alto, 0.018, -util / 2 + 0.26 + k * 0.2, 1.117 + alto / 2, -FUNDO + 0.1 + k * 0.014);
      o.rotation.set(-0.1, 0.16, 0);
    }
  });

  // ---------- fachada do armário ----------
  const fora = new Group();
  cena.add(fora);
  const larguraFora = 2.26;
  for (const s of [-1, 1]) {
    // corpo e porta fixa de cada lado da entrada
    bloco(fora, mdf('Freijó', 0.94, 2.5), 0.93, PORTA.altura, 0.03, s * (PORTA.largura + 0.485), PORTA.altura / 2 + 0.08, 0.015);
    bloco(fora, preto, 0.96, 2.6, 0.02, s * (PORTA.largura + 0.48), 1.3, -0.03);
    bloco(fora, preto, 0.016, 0.7, 0.026, s * (PORTA.largura + 0.1), 1.3, 0.045);
    bloco(fora, mdf('Freijó', 0.1, 2.8), 0.04, 2.98, 0.5, s * (larguraFora + 0.02), 1.49, -0.2);
  }
  bloco(fora, mdf('Freijó', 4.5, 0.4, 1, true), larguraFora * 2, 0.38, 0.03, 0, PORTA.altura + 0.28, 0.015);
  bloco(fora, mdf('Freijó', 4.6, 0.1), larguraFora * 2 + 0.08, 0.04, 0.5, 0, 3, -0.2);
  bloco(fora, preto, (larguraFora - PORTA.largura) * 1, 0.08, 0.02, -(PORTA.largura + 0.48), 0.04, -0.02);
  bloco(fora, preto, (larguraFora - PORTA.largura) * 1, 0.08, 0.02, PORTA.largura + 0.48, 0.04, -0.02);
  for (const s of [-1, 1]) folha(fora, claridade, 14, 12, s * (larguraFora + 7.03), 6, -0.1);
  folha(fora, claridade, 20, 10, 0, 8, -0.1);
  const salaChao = folha(fora, guardar(new MeshBasicMaterial({ color: '#d3d8d2', fog: false })), 30, 16, 0, -0.004, 8);
  salaChao.rotation.x = -Math.PI / 2;
  const sombraChao = folha(fora, guardar(new MeshBasicMaterial({ map: sombra, transparent: true, opacity: 0.4, depthWrite: false, fog: false })), 6.4, 1.5, 0, 0.004, 0.1);
  sombraChao.rotation.x = -Math.PI / 2;

  const portas = [-1, 1].map((s) => {
    const g = new Group();
    g.position.set(s * PORTA.largura, 0, 0.03);
    fora.add(g);
    bloco(g, mdf('Freijó', PORTA.largura, 2.5), PORTA.largura - 0.005, PORTA.altura, 0.035, (-s * PORTA.largura) / 2, PORTA.altura / 2 + 0.08, 0);
    bloco(g, preto, 0.018, 0.9, 0.03, -s * (PORTA.largura - 0.09), 1.3, 0.034);
    return { g, s };
  });

  // ---------- o que se move fica de fora da fusão ----------
  const gavetas = nichos.map((x) => x.gaveta);
  const folhas = portas.map((x) => x.g);
  const moveis = new Set<Object3D>([fora, ...gavetas, ...folhas, ...clicaveis]);
  [cena, fora, ...gavetas, ...folhas].forEach((raiz) => fundir(raiz, moveis));

  // ---------- caminho da câmera ----------
  const paradas = projetos.map((_, i) => 1.85 + i * 1.3);
  const percurso = paradas[n - 1] + 1.75;
  let poses: Pose[] = [];
  let aspecto = 1;
  const montarCaminho = () => {
    const emPe = aspecto < 0.95;
    const longe = emPe ? Math.max(5.2, 1.62 / (Math.tan(MathUtils.degToRad(35)) * aspecto)) : Math.max(5, 6.6 / aspecto);
    poses = [
      { p: 0, x: 0, y: 1.5, z: longe, giro: 0, dx: emPe ? 0 : 0.17, dy: emPe ? 0.18 : 0 },
      { p: 0.95, x: 0, y: 1.5, z: 0.5, giro: 0, dx: 0, dy: 0 },
    ];
    projetos.forEach((_, i) => {
      const { s, xg } = nichos[i];
      // em pé, a câmera olha para o canto grande; deitada, para o módulo todo
      const zAlvo = centro(i) + (emPe ? s * xg : 0);
      const pose = {
        x: -s * (emPe ? 1.12 : 0.98), y: emPe ? 1.42 : 1.46, z: zAlvo + (emPe ? 0.2 : 0.55),
        giro: -s * (Math.PI / 2 - (emPe ? 0.07 : 0.22)), dx: emPe ? 0 : MathUtils.lerp(0.23, 0.15, suave(1.1, 1.75, aspecto)), dy: emPe ? -0.13 : -0.115,
      };
      poses.push({ p: paradas[i] - 0.22, ...pose }, { p: paradas[i] + 0.22, ...pose, z: pose.z - 0.07 });
    });
    poses.push(
      { p: percurso - 0.7, x: 0, y: 1.5, z: fim + 2.2, giro: 0, dx: 0, dy: 0 },
      { p: percurso - 0.12, x: 0, y: 1.42, z: fim + 0.32, giro: 0, dx: 0, dy: 0 }
    );
  };

  let nitidez = Math.min(window.devicePixelRatio || 1, pequeno ? 2 : 1.6);
  const medir = () => {
    const l = Math.max(1, canvas.clientWidth), a = Math.max(1, canvas.clientHeight);
    aspecto = l / a;
    renderer.setPixelRatio(nitidez);
    renderer.setSize(l, a, false);
    camera.aspect = aspecto;
    // janelas mais quadradas pedem uma lente mais aberta, para a ficha não cobrir a foto
    camera.fov = aspecto < 0.95 ? 70 : MathUtils.lerp(64, 50, suave(1, 1.75, aspecto));
    montarCaminho();
  };
  medir();

  const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
  const poseEm = (p: number): Pose => {
    let i = 0;
    while (i < poses.length - 2 && p > poses[i + 1].p) i++;
    const a = poses[i], b = poses[i + 1];
    const t = suave(a.p, b.p, p);
    return {
      p, x: mistura(a.x, b.x, t), y: mistura(a.y, b.y, t), z: mistura(a.z, b.z, t),
      giro: mistura(a.giro, b.giro, t), dx: mistura(a.dx, b.dx, t), dy: mistura(a.dy, b.dy, t),
    };
  };

  void (async () => {
    // as fotos grandes primeiro, na ordem da visita
    for (const nc of nichos) { if (!vivo) return; await nc.cargas[0](); }
    for (const nc of nichos) { if (!vivo) return; await Promise.all([nc.cargas[1](), nc.cargas[2]()]); }
  })();

  const desenhar: Closet['desenhar'] = (p, foco, alvo, mouse) => {
    const c = poseEm(p);
    if (foco > 0 && nichos[alvo]) {
      // ao abrir um projeto, a câmera chega até a foto
      const { s, xg } = nichos[alvo];
      const f = foco * foco * (3 - 2 * foco);
      c.x = mistura(c.x, s * (MEIA + FUNDO - 0.12 - (aspecto < 0.95 ? 0.75 : 1.02)), f);
      c.y = mistura(c.y, 1.41, f);
      c.z = mistura(c.z, centro(alvo) + s * xg, f);
      c.giro = mistura(c.giro, -s * (Math.PI / 2), f);
      c.dx *= 1 - f;
      c.dy *= 1 - f;
    }
    camera.position.set(c.x, c.y + mouse[1] * -0.05, c.z);
    camera.rotation.set(mouse[1] * -0.03, c.giro - mouse[0] * 0.07, 0, 'YXZ');
    const l = canvas.clientWidth, a = canvas.clientHeight;
    camera.setViewOffset(l, a, -c.dx * l, -c.dy * a, l, a);

    const abre = suave(0.08, 0.72, p);
    portas.forEach(({ g, s }) => { g.rotation.y = s * abre * 1.95; });
    fora.visible = c.z > -1.2;
    const dentro = suave(0.4, 1, p);
    frente.intensity = 1.5 * (1 - dentro * 0.75);
    mao.position.set(c.x * 0.4, 2, c.z - 0.6);
    mao.intensity = 2.2 + dentro * 1.6;

    let perto = 0, forca = 0;
    nichos.forEach((nc, i) => {
      const d = Math.abs(p - paradas[i]);
      const luz = 1 - suave(0.45, 1.25, d);
      if (luz > forca) { forca = luz; perto = i; }
      const base = 0.42 + 0.58 * luz;
      nc.quadros.forEach((m) => (m.map ? m.color.setRGB(base, base, base) : undefined));
      nc.luzes.forEach((m) => m.color.setScalar(0.3 + 0.7 * luz));
      // no celular a ficha já mostra o nome
      nc.letreiro.opacity = aspecto < 0.95 ? 1 - luz : 1;
      nc.gaveta.position.z = 0.17 * (1 - suave(0.18, 0.62, d));
    });
    nicho.position.set(nichos[perto].s * 0.75, 2, centro(perto));
    nicho.intensity = forca * 4;
    renderer.render(cena, camera);
  };

  const raio = new Raycaster();
  return {
    percurso,
    paradas,
    desenhar,
    medir,
    aliviar: () => {
      if (nitidez <= 0.8) return;
      nitidez = Math.max(0.8, nitidez * 0.8);
      medir();
    },
    tocar: (x, y) => {
      raio.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
      raio.far = 4.2;
      const [o] = raio.intersectObjects(clicaveis, false);
      return (o?.object.userData.id as string) ?? null;
    },
    destruir: () => {
      vivo = false;
      descartar.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}

