# Casa 64 — Xadrez · versão 0.1

Protótipo original e responsivo em português, feito em HTML, CSS e JavaScript sem backend, contas ou partidas online.
Stockfish.js 17.1.0 Lite Single (WebAssembly) e chess.js 1.4.0 estão incluídos localmente.

## Publicar no GitHub Pages

1. Extraia o ZIP. Crie um repositório novo no GitHub.
2. Envie o **conteúdo desta pasta**, incluindo index.html, style.css, app.js e as pastas assets, engine e vendor, para a raiz do repositório. Inclua .nojekyll.
3. No GitHub, abra Settings > Pages, Source: Deploy from a branch, e selecione a branch main, pasta / (root).
4. Depois da publicação, abra a URL do GitHub Pages indicada na página Settings > Pages.
5. O arquivo .wasm precisa permanecer junto do respectivo .js dentro de engine/.

Para testar no PC, não abra index.html por duplo clique: Web Workers e módulos exigem uma origem HTTP.
Com Python instalado, execute na pasta do projeto:
```sh
python -m http.server 8000
```
e abra http://localhost:8000.

## Recursos
- 18 bots de rating estimado 100–3000, cinco níveis de estrelas, filtros por jogadores inspirados em pessoas reais, entidades fictícias e máquinas.
- Bots fracos combinam lances pseudoaleatórios, avaliação rasa e níveis baixos do Stockfish. Bots fortes usam UCI_LimitStrength e UCI_Elo.
- Alguns bots representam perfis de abertura aproximados, não imitações de jogadores reais, nem partidas oficiais. Rating é indicativo e ainda não calibrado contra uma população humana.
- Lances legais, roque, en passant, promoção, xeque-mate, regras de empate, relógio, giro do tabuleiro, navegação e exportação PGN.
- Revisão: classificação heurística própria, precisão estimada, gráfico de avaliação e melhor alternativa. As categorias não reproduzem critérios proprietários. A classificação de livro usa pequena biblioteca estática de linhas de abertura e "brilhante" é uma heurística experimental de sacrifício.
- Treinador: explicações simples em português com voz opcional usando síntese do navegador; não é um modelo de linguagem.
- O motor executa localmente. A força efetiva e o tempo de análise dependem do dispositivo e do limite de busca.

## Licenças
A interface Casa 64 é original, sem logotipos ou recursos gráficos proprietários de plataformas de xadrez. Peças representam símbolos convencionais. chess.js (BSD-2-Clause): vendor/chess-LICENSE.txt. Stockfish: engine/COPYING.txt e engine/README.md. Fonte Manrope: assets/FONT-LICENSE.txt.
Este protótipo é independente, sem associação com sites de xadrez ou jogadores reais mencionados.
