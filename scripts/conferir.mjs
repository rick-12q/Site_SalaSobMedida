// Confere os textos e as fotos antes de publicar. Roda sozinho no `npm run build`.
import fs from 'node:fs';
import path from 'node:path';

const DADOS = 'src/data';
const erros = [];
const avisos = [];

const ler = (arquivo) => {
  const texto = fs.readFileSync(path.join(DADOS, arquivo), 'utf8');
  try {
    return JSON.parse(texto);
  } catch (e) {
    const pos = Number(/position (\d+)/.exec(e.message)?.[1] ?? NaN);
    const linha = Number.isNaN(pos) ? null : texto.slice(0, pos).split('\n').length;
    erros.push(`${arquivo}: não consegui ler${linha ? ` perto da linha ${linha}` : ''}. Quase sempre é uma vírgula ou aspas faltando ou sobrando.`);
    return null;
  }
};

const conferirArquivo = (onde, caminho) => {
  if (!caminho?.startsWith?.('/')) {
    erros.push(`${onde}: o caminho "${caminho}" precisa começar com /, como /fotos/minha-foto.webp.`);
    return;
  }
  const real = path.join('public', caminho);
  if (!fs.existsSync(real) || !fs.readdirSync(path.dirname(real)).includes(path.basename(real))) {
    erros.push(`${onde}: não achei public${caminho}. Confira o nome, inclusive maiúsculas e a extensão.`);
    return;
  }
  const kb = fs.statSync(real).size / 1024;
  if (kb > 700 && !caminho.endsWith('.mp4')) avisos.push(`${onde}: ${caminho} tem ${Math.round(kb)} KB. Abaixo de 400 KB o site abre mais rápido.`);
};

const chave = (t) => String(t ?? '').trim().toLowerCase();

const colecoes = ler('colecoes.json');
const nomes = new Set();
if (colecoes) {
  for (const a of colecoes.acabamentos) {
    const onde = `colecoes.json, acabamento "${a.nome}"`;
    if (!a.nome) erros.push('colecoes.json: há um acabamento sem nome.');
    if (nomes.has(chave(a.nome))) erros.push(`${onde}: o nome está repetido.`);
    nomes.add(chave(a.nome));
    if (!/^#[0-9a-f]{6}$/i.test(a.cor ?? '')) erros.push(`${onde}: "cor" precisa ter o formato #A1B2C3.`);
    if (!['madeira', 'pedra', 'liso', 'brilho'].includes(a.tipo)) erros.push(`${onde}: "tipo" aceita madeira, pedra, liso ou brilho.`);
    if (a.foto) conferirArquivo(onde, a.foto);
  }
  colecoes.combinacoes.forEach((c, i) => {
    for (const parte of ['corpo', 'portas', 'gavetas'])
      if (!nomes.has(chave(c[parte]))) erros.push(`colecoes.json, combinação ${i + 1}: "${c[parte]}" (${parte}) não está na lista de acabamentos.`);
  });
}

const ids = new Set();
let publicados = 0;
for (const arq of fs.readdirSync(path.join(DADOS, 'projetos')).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
  const onde = `projetos/${arq}`;
  if (!/^[a-z0-9-]+\.json$/.test(arq)) erros.push(`${onde}: use só letras minúsculas sem acento, números e hífen no nome do arquivo.`);
  const id = arq.replace('.json', '').replace(/^\d+-/, '');
  if (ids.has(id)) erros.push(`${onde}: já existe outro projeto com o nome "${id}".`);
  ids.add(id);
  const p = ler(onde);
  if (!p) continue;
  if (p.rascunho) {
    avisos.push(`${onde}: está como rascunho e não aparece no site.`);
    continue;
  }
  publicados++;
  for (const campo of ['titulo', 'ambiente']) if (!p[campo]) erros.push(`${onde}: falta preencher "${campo}".`);
  if (!Array.isArray(p.fotos) || !p.fotos.length) erros.push(`${onde}: precisa de pelo menos uma foto.`);
  else p.fotos.forEach((f) => conferirArquivo(onde, typeof f === 'string' ? f : f.arquivo));
  if (p.video && !/^https:\/\//.test(p.video)) conferirArquivo(onde, p.video);
  if (p.acabamentoDaPorta && nomes.size && !nomes.has(chave(p.acabamentoDaPorta))) erros.push(`${onde}: o acabamento "${p.acabamentoDaPorta}" não está em colecoes.json.`);
}
if (!publicados) erros.push('projetos: nenhum projeto publicado.');

const espaco = ler('espaco.json');
if (espaco) {
  conferirArquivo('espaco.json', espaco.imagem);
  espaco.estante.forEach((e) => conferirArquivo('espaco.json, estante', e.imagem));
}
const home = ler('home.json');
if (home) {
  conferirArquivo('home.json, contato', home.contato.imagem);
  for (const c of home.travessia.cenas) {
    if (c.video) for (const v of ['largo', 'alto']) for (const e of ['mp4', 'webp']) conferirArquivo(`home.json, cena "${c.legenda}"`, `/videos/${c.video}-${v}.${e}`);
    else conferirArquivo(`home.json, cena "${c.legenda}"`, c.imagem);
    if (c.projeto && !ids.has(c.projeto)) erros.push(`home.json, cena "${c.legenda}": o projeto "${c.projeto}" não existe.`);
  }
}
['site.json', 'politica.json', 'contato.json', 'projetos-pagina.json'].forEach(ler);

avisos.forEach((a) => console.log(`  aviso  ${a}`));
if (erros.length) {
  console.error(`\n${erros.length === 1 ? 'Encontrei 1 problema' : `Encontrei ${erros.length} problemas`} no conteúdo:\n`);
  erros.forEach((e) => console.error(`  erro   ${e}`));
  console.error('\nO site não foi gerado. Corrija e tente de novo.\n');
  process.exit(1);
}
console.log(`  Conteúdo conferido: ${publicados} projetos e ${nomes.size} acabamentos.`);
