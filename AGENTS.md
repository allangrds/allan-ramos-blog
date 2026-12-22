## Projeto

Portfolio pessoal do Allan Ramos (Astro, estático, pt-BR). Leia o `README.md` antes de mudar algo.

- **Conteúdo é dado, não código:**
  - Projetos ficam em `src/content/projetos/*.md`.
  - Posts ficam em `src/content/posts/<slug>/index.mdx`, com as imagens em `<slug>/imagens/` (veja "Novo post" no README).
  - Experiências em `src/content/experiencias.yaml`, o storyboard em `src/content/storyboard.yaml` e a bio em `src/content/sobre.md`.
  - Contagens, números de episódio e cargo atual saem desses dados, em `src/lib/conteudo.ts`. Não escreva esses valores à mão nos componentes.
- **Pilares:** performance, acessibilidade, mobile first, HTML semântico e SEO. Antes de entregar uma mudança visual, rode as skills de `.claude/skills/` (`accessibility`, `performance`, `seo`, `web-design-guidelines`).
- **CSS com Tailwind v4:**
  - Estilo é classe utilitária no próprio markup. Não crie `<style>` em componente.
  - Mobile first: a base é o celular, e o desktop entra com `md:` (48rem) e `lg:` (72rem).
  - **Uma largura só:** menu, conteúdo e rodapé de todas as páginas ficam no `wrap` (80rem e o `--gutter`), então todos alinham nas mesmas bordas. Fundos e faixas podem sangrar de ponta a ponta, mas o que tem texto fica dentro do `wrap`. Não crie outro container com largura máxima própria (`max-w-*` em menu, seção ou coluna de post). `max-w` só vale para medir um parágrafo ou um bloco dentro do `wrap`.
  - Os tokens (cores, fontes, easings, animações) ficam no `@theme` de `src/styles/global.css`. Use os nomes do site (`bg-tinta`, `text-papel`, `ease-corte`), nunca a paleta padrão, que está desligada.
  - O que só existe em CSS vira `@utility` em `global.css`: as tipografias `grot` e `mono`, `wrap`, `papel` e as animações de rolagem `rola-*`.
  - Peças repetidas viram componente: `LinkVer.astro` (o link "Ver") e `Xadrez.astro` (a faixa quadriculada). As seis cartelas dos episódios ficam em `src/lib/cartelas.ts`.
- **Movimento:** nada se move sozinho por mais de 5 s. Use animações ligadas à rolagem (`animation-timeline`) dentro de `@supports` e respeite `prefers-reduced-motion`.
- **JavaScript no cliente:** o site não usa, com uma exceção: a página de post carrega `src/scripts/post.ts` (copiar código e link, compartilhar, sumário, vídeo e Disqus). Tudo ali é melhoria, e a página precisa funcionar sem ele. Não adicione JavaScript em outro lugar sem necessidade.
- **Diagramas para posts `.mdx`:** use a skill `archify` ou `diagram-design`. Delas, aproveite só o SVG.
  - Salve um `.svg` estático em `src/content/posts/<slug>/imagens/`, sem HTML interativo, `iframe` ou script.
  - Use as cores do `@theme` (tinta, papel, laranja).
  - Inclua `role="img"`, `<title>` e `<desc>` (ou `aria-label`).
  - Importe o SVG no post e coloque dentro de `<Figura>`.
  - Na `diagram-design`, o projeto usa o perfil `allan-ramos` (marcador `.diagram-design`; cópia em `.claude/diagram-design-profile.md`; se faltar em `~/.diagram-design/profiles/`, copie de lá).
  - No SVG final, troque cada `font-family` por `style="font-family:var(--fonte-letreiro | --fonte-mono | --fonte-texto)"` e prefixe os ids com o nome do arquivo, porque vários SVGs dividem a mesma página.
- **Copy:** em português, voz ativa e sem jargão.

## Development

Node 26 (LTS). O projeto fixa o 26.15.1 no Volta e o 26 no `.nvmrc`.

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Antes de concluir, rode `npm run lint` e `npm run build`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Fonts](https://docs.astro.build/en/guides/fonts/)
