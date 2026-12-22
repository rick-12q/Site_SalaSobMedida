# Como editar textos e fotos do site

Toda a estrutura de conteúdo da **Sala Sob Medida** foi organizada em arquivos `.json` simples dentro de `src/data/`, para que você consiga atualizar informações sem precisar mexer no código dos componentes React.

## 1. Onde editar os textos

| Arquivo | O que ele controla |
| :--- | :--- |
| `src/data/site.json` | Nome da marca, telefone, WhatsApp, e-mail, endereço, horários, redes sociais e links do menu. |
| `src/data/home.json` | Textos da capa (Hero), números em destaque, manifesto, marquise e pilares da página inicial. |
| `src/data/espaco.json` | História do showroom, ambientes em exposição e etapas do processo de atendimento. |
| `src/data/projetos.json` | Lista completa de projetos (título, categoria, local, área, materiais, descrição e fotos). |
| `src/data/colecoes.json` | Moodboards e cartela de acabamentos MDF (nome, código, cor em hexadecimal e textura). |
| `src/data/politica.json` | Destaques, cláusulas de garantia, entrega expressa em 30 dias, pós-venda e perguntas frequentes. |

## 2. Como adicionar novas fotos

1. Coloque suas novas imagens (`.jpg`, `.webp` ou `.png`) dentro da pasta:
   ```text
   public/fotos/
   ```
   Exemplo: `public/fotos/cozinha-alphaville.jpg`.

2. No arquivo `src/data/projetos.json` (ou `colecoes.json` / `espaco.json`), aponte o caminho da foto começando com `/fotos/`:
   ```json
   "imagemCapa": "/fotos/cozinha-alphaville.jpg",
   "galeria": [
     "/fotos/cozinha-alphaville.jpg",
     "/fotos/cozinha-alphaville-detalhe.jpg"
   ]
   ```

3. Salve o arquivo — o site atualiza automaticamente no desenvolvimento e inclui as imagens no build final (`npm run build`).

## 3. Como adicionar um novo projeto

Copie um bloco existente dentro do array `[ ... ]` de `src/data/projetos.json`, cole no final (com uma vírgula antes) e altere os campos `id`, `slug`, `titulo`, `categoria`, `imagemCapa`, `materiais` e textos.

As categorias recomendadas para os filtros funcionarem automaticamente são:
- `Salas`
- `Cozinhas`
- `Dormitórios`
- `Escritórios`
- `Áreas Gourmet`
- `Banheiros`

Se você criar uma categoria nova, o botão de filtro aparecerá automaticamente na página **Projetos**.
