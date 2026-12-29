# Cara de Quem?

Jogo de adivinhar personagens, ao vivo, cada um no seu aparelho. De 2 a 16 pessoas por sala.

- `js/caras.js` desenhos, `js/jogo.js` regras, `js/rede.js` ligação, `js/sala.js` sala e partida, `js/textos.js` piadas e micos.
- Dados só no aparelho (`localStorage`, chave `caradequem.dados`). Nunca remova campos: acrescente passos em `migra()`.
- Ao atualizar: mude `VERSAO` em `js/base.js` e gere de novo o `sw.js`.

Desenhos, nomes e textos próprios. Fontes Andika e Lilita One (SIL OFL).

## Bonecos em 3D
`js/b3.js` é gerado a partir de `fonte/b3.js` e `fonte/bonecos.js` (biblioteca three.js, licença MIT): `npx esbuild b3.js --bundle --minify --outfile=../js/b3.js`. Sem WebGL, o jogo usa os desenhos de `js/caras.js`.
