# Portfólio · Vinicius Virgolino

Site pessoal de uma página (Início, Sobre, Projetos, Competências, Contato),
feito em HTML, CSS e JavaScript puro, com módulos ES. Sem framework e sem build:
os arquivos desta pasta são exatamente o que vai para o ar.

## Rodar no computador

Os módulos ES (`import`/`export`) não funcionam abrindo o `index.html` com
duplo clique (`file://`). Use um servidor local:

- **VS Code:** instale a extensão **Live Server**, abra esta pasta e clique em
  **Go Live** (canto inferior direito). O site abre em `http://127.0.0.1:5500`.
- ou, com Python: `python -m http.server` e abra `http://localhost:8000`.

## Estrutura

```
index.html              HTML de todas as seções
cv.pdf                  currículo (botão "Baixar CV")
_headers                cabeçalhos de segurança do Cloudflare Pages (CSP, HSTS...)
assets/img/             foto, prints, capas dos vídeos, máscaras dos vídeos e favicon
assets/vid/             vídeos-demo dos apps e gravação do site da Cavic
css/base.css            cores (variáveis), fontes, reset
css/layout.css          menu, início, seções, rodapé e celular
css/components.css      botões, cartões de projeto, marquee, pop-up, animações
js/preparar.js          roda antes da página aparecer: liga as animações de entrada
js/main.js              ponto de entrada: chama cada módulo
js/data/projetos.js     conteúdo dos projetos  <- edite aqui para mudar projetos
js/data/competencias.js tecnologias do marquee e do "Ver mais"
js/data/icones.js       ícones das tecnologias (Simple Icons)
js/modules/             cada comportamento num arquivo:
  navbar.js             destaque do menu na seção ativa
  projetos.js           monta os projetos e anima os desenhos de partículas
  desenhos.js           formas pontilhadas de cada projeto
  particulas.js         pontinhos do fundo e partículas do início
  marquee.js            faixas de competências e pop-up "Ver mais"
  copiar-email.js       clique no e-mail copia o endereço e mostra um aviso
  flow-button.js        contorno tracejado nos botões (hover)
  scroll.js             aparecer ao rolar, rolagem suave e parallax
  util.js               funções pequenas usadas por todos
```

## Formatação

O estilo do código fica em `.prettierrc.json`. Para formatar tudo (precisa do
Node.js), rode `npx prettier@3 --write .`, ou use a extensão **Prettier** do
VS Code.

## Publicar (Cloudflare Pages)

Workers & Pages → Create → Pages → conectar ao GitHub → escolher este
repositório. Framework preset: **None**, build command: **vazio**,
build output directory: **/** (raiz). Cada push na `main` publica sozinho.
