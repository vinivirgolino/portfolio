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
assets/img/             foto, prints, capas dos vídeos, máscaras dos vídeos, favicon
                        e previa-link.jpg (imagem de 1200x630 ao compartilhar o link)
assets/vid/             vídeos-demo dos apps e gravação do site da Cavic
assets/fonts/           fontes Inter e Inter Tight (.woff2) e a licença delas (OFL.txt)
css/base.css            cores (variáveis), fontes (@font-face), reset
css/layout.css          menu, início, seções, rodapé e celular
css/components.css      botões, cartões de projeto, marquee, lista completa, animações
js/preparar.js          roda antes da página aparecer: liga as animações de entrada
js/main.js              ponto de entrada: chama cada módulo
js/data/projetos.js     conteúdo dos projetos  <- edite aqui para mudar projetos
js/data/competencias.js tecnologias do marquee e da "Lista completa"
js/data/icones.js       ícones das tecnologias (Simple Icons)
js/modules/             cada comportamento num arquivo:
  navbar.js             destaque do menu na seção ativa
  projetos.js           monta os projetos e anima os desenhos de partículas
  desenhos.js           formas pontilhadas de cada projeto
  particulas.js         pontinhos do fundo e partículas do início
  marquee.js            faixas de competências e "Lista completa"
  copiar-email.js       clique no e-mail copia o endereço e mostra um aviso
  flow-button.js        contorno tracejado nos botões (hover)
  scroll.js             aparecer ao rolar, rolagem suave e parallax
  util.js               funções pequenas usadas por todos
```

## Publicar (Cloudflare Pages)

Workers & Pages → Create → Pages → conectar ao GitHub → escolher este
repositório. Framework preset: **None**, build command: **vazio**,
build output directory: **/** (raiz). Cada push na `main` publica sozinho.

## Acessos (Cloudflare Web Analytics)

As visitas aparecem no Cloudflare em **Workers & Pages → vinicius-virgolino →
Metrics → Web Analytics**. Não usa cookies. O Cloudflare coloca o script de
contagem na página sozinho; por isso a CSP do `_headers` libera
`static.cloudflareinsights.com` (script) e `cloudflareinsights.com` (envio dos
dados). Se desligar o Web Analytics, pode tirar esses dois endereços da CSP.
