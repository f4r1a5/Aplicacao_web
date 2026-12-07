# Aventura na Rede

Jogo web educativo e gratuito que ensina estudantes do Ensino Fundamental II (11 a 13 anos)
como a internet e as redes de computadores funcionam. O guia do jogo é o **Paco**, um pacote de dados.

Projeto da disciplina **Sistema Multimídia** · UFPB

Equipe: Aline Jesuíno Santos, Daniel Isaque Vieira Mota e Lucas Farias Silva dos Santos

## Como jogar / abrir

É só **HTML, CSS e JavaScript puros**: não precisa de Node.js, `npm install` nem build.
Dê dois cliques em `index.html` (Chrome, Edge ou Firefox). Funciona sem internet.
Para copiar para outro computador, leve a pasta inteira (`index.html`, `css/`, `js/` e `fonts/`).

## Onde mexer

| O que | Onde |
|---|---|
| Telas e lógica do jogo | `js/game.js` |
| Perguntas do desafio final e conquistas | `QUIZ` em `js/game.js` |
| Frases do Paco ao acertar ou errar | `PRAISE` e `OOPS` em `js/game.js` |
| Visual das telas, cores e fontes | `css/style.css` |
| Desenho do Paco (SVG) | `js/paco.js` (animações em `css/style.css`) |
| Ícones (SVG embutidos) | `js/icons.js` |
| Efeitos sonoros (gerados no navegador) | `js/sound.js` |

## Fontes (opcional)

O visual original usa as fontes **Fredoka** e **Nunito**. Para usá-las offline, copie estes arquivos
para a pasta `fonts/` (eles vêm em `node_modules/@fontsource/.../files/` do projeto antigo,
ou em https://fontsource.org):

- `fredoka-latin-400-normal.woff2`, `fredoka-latin-600-normal.woff2`, `fredoka-latin-700-normal.woff2`
- `nunito-latin-400-normal.woff2`, `nunito-latin-600-normal.woff2`, `nunito-latin-700-normal.woff2`, `nunito-latin-800-normal.woff2`

Sem esses arquivos o jogo funciona normalmente, só com uma fonte arredondada do sistema no lugar.

## Tecnologias

HTML, CSS e JavaScript (sem frameworks e sem bibliotecas). Os sons são gerados pelo navegador (Web Audio),
sem arquivos de áudio, e os ícones são SVG escritos direto no código.
