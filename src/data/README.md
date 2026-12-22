# Como editar o site

| Arquivo | Controla |
| :--- | :--- |
| `site.json` | Telefone, e-mail, endereço, horários, redes, menu e crédito do rodapé |
| `home.json` | Capa (a visita que anda com a rolagem) e textos da home |
| `espaco.json` | Página O espaço |
| `projetos.json` | Projetos, fotos e o acabamento de cada porta |
| `colecoes.json` | Os 35 acabamentos e as 6 combinações |
| `politica.json` | Prazo, garantias e perguntas |

As fotos ficam em `public/fotos`. No JSON, o caminho começa com `/fotos/`.

## Novo projeto

Copie um bloco de `projetos.json` e troque os dados. `porta` aceita `noce`, `freijo`, `salvia`, `grafite` ou `amendola`. Os filtros da página se atualizam sozinhos.

## Horários

Em `site.json`, preencha `horarios`. Vazio, o bloco não aparece:

```json
"horarios": [{ "dias": "Segunda a sexta", "horario": "9h às 18h" }]
```

## Cenas da capa

Cada item de `travessia.cenas` é uma foto quadrada. `alvo` diz onde a próxima foto se encaixa nela, de 0 a 1: `x` e `y` são o centro e `escala` é o tamanho.

- `aproximar`: a próxima foto mostra o mesmo ambiente mais de perto.
- `porta`: a câmera entra por um vão. `porta` traz os limites dele: esquerda, topo, direita e base.
- `luz`: a última cena, que termina no claro.
