# Como editar o site

Tudo o que é texto, foto, projeto ou acabamento está nesta pasta. Você não precisa mexer em código.

| Para mudar | Abra |
| :--- | :--- |
| Um projeto | `projetos/` (um arquivo por projeto) |
| Acabamentos e combinações | `colecoes.json` |
| Telefone, endereço, horários, redes, crédito | `site.json` |
| Textos e fotos da home | `home.json` |
| Página O espaço | `espaco.json` |
| Prazo, garantias e perguntas | `politica.json` |
| Textos do formulário | `contato.json` |
| Textos da página Projetos (o armário) | `projetos-pagina.json` |

## Adicionar um projeto

1. **Suba as fotos** em `public/fotos`. No GitHub: *Add file > Upload files*. Prefira `.webp` ou `.jpg`, quadradas, com até 400 KB.
2. **Copie o conteúdo** de `projetos/_modelo.json`.
3. **Crie o arquivo** em `projetos/`, por exemplo `06-cozinha-ana.json`, e cole. O número define a ordem no site.
4. **Troque os dados** e salve.

```json
{
  "titulo": "Cozinha da Ana",
  "ambiente": "Cozinhas",
  "resumo": "Uma frase que aparece no armário.",
  "texto": ["Primeiro parágrafo.", "Segundo parágrafo."],
  "acabamentoDaPorta": "Sálvia",
  "video": "/videos/cozinha-ana.mp4",
  "fotos": [
    { "arquivo": "/fotos/cozinha-ana-1.webp", "descricao": "Cozinha com ilha" },
    { "arquivo": "/fotos/cozinha-ana-2.webp", "descricao": "Detalhe da gaveta" }
  ],
  "mostrarNaHome": true,
  "rascunho": false
}
```

- **`fotos`**: as três primeiras aparecem no armário. A primeira é a maior, e é ela que vai para a home e para a lista. Use fotos quadradas. A `descricao` é lida para quem não enxerga a imagem.
- **`video`** (opcional): arquivo `.mp4` em `public/videos` ou um endereço `https`. Aparece depois da primeira foto e toca sem som. Prefira até 10 MB. Sem vídeo, apague a linha.
- **`ambiente`**: aparece na ficha do projeto. Um nome novo cria um filtro novo na versão em lista.
- **`acabamentoDaPorta`**: qualquer nome da lista de `colecoes.json`. Veste as gavetas do canto do projeto no armário.
- **`mostrarNaHome`**: `false` deixa o projeto só na página Projetos. A home mostra até a `quantidade` definida em `home.json`, no bloco `projetos`.
- **`rascunho`**: `true` esconde o projeto sem apagar.

Para remover, apague o arquivo. Para mudar a ordem, troque o número no nome.

## Acabamentos

Cada linha de `acabamentos`, em `colecoes.json`, é uma amostra:

```json
{ "nome": "Sálvia", "cor": "#75827A", "tipo": "liso" }
```

- **`tipo`**: `madeira`, `pedra`, `liso` ou `brilho`. Define o desenho sobre a cor.
- **`foto`** (opcional): use a foto da amostra real no lugar da cor. Coloque o arquivo em `public/texturas` e escreva `"foto": "/texturas/salvia.webp"`.

## Combinações

Cada linha de `combinacoes` veste o móvel. Os nomes precisam existir em `acabamentos`:

```json
{ "corpo": "Freijó", "portas": "Sálvia", "gavetas": "Marfim Friso" }
```

A última da lista é a que aparece primeiro no móvel.

## Horários

Em `site.json`. Com a lista vazia, o bloco não aparece:

```json
"horarios": [{ "dias": "Segunda a sexta", "horario": "9h às 18h" }]
```

## Se algo der errado

Rode `npm run conferir`. Ele aponta o arquivo e o problema em português. O mesmo teste roda no `npm run build`, então um erro de digitação não chega ao site no ar.

Regra que resolve quase tudo: vírgula entre os itens, **sem** vírgula depois do último.

## Home

Em `home.json`:

- **`capa`**: o título, a frase, o botão e a foto de abertura. Prefira uma foto com pelo menos 1600 px de largura.
- **`projetos.quantidade`**: quantos projetos aparecem na home. Use número par, para fechar a grade.

## Página Projetos

Em `projetos-pagina.json`, `abrirCom` define como a página abre:

- `"armario"`: o armário em 3D, com o botão para ver em lista.
- `"lista"`: direto na grade de fotos, a versão mais simples.
