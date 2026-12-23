# Allan Ramos · portfolio

Portfolio em [Astro](https://astro.build), publicado em https://www.allanramos.com.br.
Site estático, mobile first, quase sem JavaScript no navegador (só no post e no filtro do blog), em português e inglês.

## Rodando

Precisa do Node 26, a LTS atual. O projeto fixa o 26.15.1 no Volta (`package.json`) e o 26 no `.nvmrc`.

```sh
nvm use            # ou deixe o Volta escolher sozinho
npm install
npm run dev        # http://localhost:4321
```

| Script            | O que faz                         |
| ----------------- | --------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento       |
| `npm run build`   | Gera o site em `dist/`            |
| `npm run preview` | Serve o `dist/` localmente        |
| `npm run check`   | Checagem de tipos (`astro check`) |
| `npm run lint`    | Tipos + formatação                |
| `npm run format`  | Formata tudo com Prettier         |

## Atualizando o conteúdo

Tudo que muda com o tempo fica em `src/content/`. Não precisa mexer em componente.

Todo conteúdo tem a versão em inglês ao lado. Veja [Idiomas](#idiomas).

### Novo projeto

1. Salve o print da página inteira em `src/content/projetos/prints/` (PNG ou JPG, de preferência com 1400 px de largura ou mais).
2. Crie `src/content/projetos/nome-do-projeto.md`:

```md
---
ordem: 7 # posição na lista; o número do episódio vem daqui
titulo: Nome do Projeto
categoria: projeto # cliente | projeto | caderno
formato: Aplicativo web
url: https://exemplo.com.br/
tela:
  endereco: exemplo.com.br
  imagem: ./prints/exemplo.png
  alt: Página inicial do Exemplo
# opcionais:
# letreiro: [Nome do, Projeto]   # linhas do título na cartela (padrão: palavras do título)
# cartela: 3                     # estilo de 1 a 6 (padrão: alterna pela ordem)
# landings: [Página A, Página B] # lista numerada abaixo do texto
# telasAtras:                    # até 2 prints extras atrás do principal, no desktop
#   - endereco: /pagina-a
#     imagem: ./prints/pagina-a.png
#     alt: Landing da página A
---

Descrição do projeto em Markdown.
```

A contagem de episódios, os totais por categoria e os números de "Bastidores" e "Final de temporada" se ajustam sozinhos. O projeto ganha uma aba no guia de episódios e um cartão no trilho do celular, e a página não fica mais comprida.

Depois, crie a tradução em `src/content/projetos/en/nome-do-projeto.md`, com o mesmo nome de arquivo. Ela guarda só o que muda de idioma; o resto vem do original:

```md
---
formato: Web app
telaAlt: Home page of Exemplo
# opcionais: titulo, letreiro, landings, telasAtrasAlt (os alts das telas extras, na ordem)
---

Project description in Markdown.
```

### Nova experiência

Adicione um bloco em `src/content/experiencias.yaml`. A ordem no arquivo não importa: o site ordena da mais recente para a mais antiga.

```yaml
- id: empresa-nova
  empresa: Empresa Nova
  cargo: Engenheiro de software
  detalhe: Time de pagamentos # opcional
  inicio: '2026-01'
  # fim: '2026-12'  ← deixe sem "fim" se for o emprego atual
  en: # opcional: o que faltar aqui usa o pt-BR
    cargo: Software engineer
    detalhe: Payments team
```

O storyboard (`src/content/storyboard.yaml`) segue a mesma ideia: cada quadro tem um bloco `en:` com `ano`, `titulo`, `plano`, `papel` e `texto`.

A experiência sem `fim` vira o cargo atual no SEO (JSON-LD e título da página).
Lembre de mover o `fim` para a experiência anterior.

### Novo post

Crie uma pasta em `src/content/posts/` com o slug do post. A URL vira `/blog/<slug>`. Dentro dela ficam o `index.mdx` e as imagens em `imagens/`:

````mdx
---
titulo: Banco de Dados e ACID
subtitulo: Uma linha que aparece embaixo do título
descricao: Até 180 caracteres, para buscadores e compartilhamento.
data: 2022-09-06
atualizado: 2026-12-22 # opcional
categorias: [desenvolvimento] # uma ou mais: desenvolvimento | arquitetura | carreira
tags: [Banco de dados, Back-end] # uma ou mais, no idioma do post
capa: ./imagens/capa.jpg # opcional, vira a imagem de compartilhamento
capaAlt: Descrição da capa
rascunho: true # opcional: só aparece no `npm run dev`
disqusId: https://allanramos.com.br/post-antigo/ # opcional, mantém os comentários do blog antigo
referencias:
  - titulo: Transaction Isolation
    url: https://www.postgresql.org/docs/current/transaction-iso.html
    fonte: Documentação do PostgreSQL # opcional
---

import Diagrama from './imagens/diagrama.svg';
import foto from './imagens/foto.jpg';

## Um título de seção

Os `##` e `###` viram o sumário da lateral. Texto, **negrito**, `código`, [links](https://astro.build), listas e tabelas em Markdown.

```sql title="reserva.sql"
BEGIN;
COMMIT;
```

> Uma citação simples.

<Citacao fonte="Quem disse" href="https://…">
  Uma citação com crédito.
</Citacao>

<Video id="P80Js_qClUE" titulo="Título do vídeo" />

<Figura src={foto} alt="…" legenda="Imagem local, otimizada no build" />
<Figura src="https://…/imagem.png" alt="…" largura={1200} altura={800} legenda="Imagem da web" />
<Figura legenda="Diagrama em SVG">
  <Diagrama />
</Figura>

![Também funciona](./imagens/foto.jpg)
````

A versão em inglês fica na mesma pasta, em `index.en.mdx`, e usa as mesmas imagens. Ela ganha o campo `endereco`, o slug em inglês, e os diagramas traduzidos em `imagens/<nome>.en.svg`:

```mdx
---
titulo: Databases and ACID
endereco: databases-and-acid # vira /en/blog/databases-and-acid
subtitulo: …
descricao: …
data: 2022-09-06
categorias: [desenvolvimento] # a mesma chave do pt-BR; o rótulo traduz sozinho
tags: [Databases, Back end]
---

import Diagrama from './imagens/diagrama.en.svg';
```

- Sem `disqusId`, o post em inglês tem a própria conversa no Disqus.
- Um post sem `index.en.mdx` só aparece em pt-BR. O seletor de idioma dele leva ao início em inglês.
- `<Video>`, `<Figura>`, `<Citacao>` e `<Questao>` não precisam de import.
- Para exercícios, use `<Questao id="reserva-1" enunciado="Qual alternativa?" alternativas={["Opção A", "Opção B", "Opção C", "Opção D"]} correta="B">Explicação em Markdown.</Questao>`. O `id` deve ser único na página. A seleção mostra a correção e a explicação; sem JavaScript, o leitor abre o gabarito manualmente.
- O bloco de código mostra a linguagem, o `title` e o botão "Copiar".
- As datas, o tempo de leitura, o sumário e o post anterior saem do próprio arquivo.
- A home mostra os 3 posts mais recentes. `/blog` mostra o mais recente em destaque e o resto agrupado por ano.
- **Categorias e tags:** as categorias são poucas e amplas, e as tags são os assuntos.
  - As chaves das categorias ficam em `src/content.config.ts` e os rótulos em `textos.ts` (`categorias`). Para criar uma categoria, mexa nos dois.
  - As tags ficam escritas no próprio post.
  - No `/blog`, o leitor combina os filtros: dentro de um grupo vale "ou", e entre categorias e tags vale "e". O estado fica na URL (`/blog?categoria=arquitetura&tag=sql`, `/en/blog?category=architecture`).
  - No post, as categorias aparecem no topo e categorias e tags aparecem no fim, com links para o `/blog` já filtrado.
- Diagramas: veja a regra no `AGENTS.md`.

### Outras partes

| O quê                                | Onde                                   |
| ------------------------------------ | -------------------------------------- |
| Texto do "Sobre"                     | `src/content/sobre.md` e `sobre.en.md` |
| Quadros do storyboard                | `src/content/storyboard.yaml`          |
| Ficha técnica, e-mail, redes sociais | `src/data/perfil.ts`                   |
| Textos fixos da interface            | `src/i18n/textos.ts`                   |
| Pinturas (hero, campo, noite, papel) | `src/assets/pinturas/`                 |

O esquema de cada coleção está em `src/content.config.ts`. Se faltar um campo ou uma data estiver no formato errado, o build avisa.

## Idiomas

O site existe em português (padrão, na raiz) e em inglês (em `/en`):

| pt-BR                         | Inglês                        |
| ----------------------------- | ----------------------------- |
| `/`                           | `/en`                         |
| `/blog`                       | `/en/blog`                    |
| `/blog/banco-de-dados-e-acid` | `/en/blog/databases-and-acid` |

- **Rotas:** o `i18n` do `astro.config.mjs` define os idiomas. As páginas ficam em `src/paginas/` (`Inicio`, `Blog`, `Post`), e as rotas de `src/pages/` e `src/pages/en/` só as chamam. Cada componente descobre o idioma pelo endereço, com `idiomaAtual(Astro)`.
- **Textos da interface:** `src/i18n/textos.ts`. O pt-BR define as chaves, e o `npm run check` acusa a que faltar no inglês. Frases com números (contagens, "5 min de leitura") são funções.
- **Ajudantes:** `src/i18n/idiomas.ts` tem `caminho(idioma, rota)` para links internos, `alternativasDe` para a mesma página no outro idioma e os códigos de cada idioma (`lang`, `og:locale`, datas, Disqus).
- **Conteúdo:** cada post tem `index.en.mdx`, cada projeto tem `src/content/projetos/en/`, a bio tem `sobre.en.md` e os YAML têm o bloco `en:`.
- **Seletor de idioma:** o último item do menu ("EN" ou "PT") leva para a mesma página no outro idioma. É um link comum, sem JavaScript e sem redirecionar pelo idioma do navegador.
- **SEO:** cada página tem `lang`, `canonical` próprio, `og:locale` e `<link rel="alternate" hreflang>` para as duas versões, com o pt-BR como `x-default`.
- **404:** uma só para o site todo, nos dois idiomas.

## Decisões

- **Estilo:** [Tailwind CSS v4](https://tailwindcss.com), com os tokens no `@theme` de `src/styles/global.css` e a paleta padrão desligada. O Prettier ordena as classes (`prettier-plugin-tailwindcss`).
- **Trabalhos sem rolagem infinita:**
  - No desktop, um guia de episódios (abas, setas e contador) troca o episódio num palco de altura fixa.
  - Funciona sem JavaScript: cada aba é um radio, então as setas do teclado trocam o episódio e o leitor de tela anuncia "3 de 6". Uma regra CSS por episódio, gerada dos dados em `Trabalhos.astro`, mostra o episódio escolhido.
  - No celular, os episódios ficam num trilho lateral com snap.
  - Em navegadores sem `:has()`, os episódios aparecem empilhados.
- **Performance:**
  - CSS inline, com zero requisições bloqueantes.
  - Imagens em AVIF/WebP com `srcset`; só a pintura do hero carrega com prioridade.
  - Fontes auto-hospedadas pela [Fonts API](https://docs.astro.build/en/guides/fonts/) do Astro, com fallback de métricas ajustadas (CLS 0) e preload só das duas usadas no topo.
  - A Bricolage Grotesque foi recortada em duas instâncias estáticas (ver `src/assets/fontes/LEIAME.md`).
- **Acessibilidade:**
  - Um único `h1` e cada seção com `aria-labelledby`.
  - Link "Pular para o conteúdo", foco visível em tudo e alvos de toque de 44 px ou mais.
  - Nada se mexe sozinho por mais de 5 segundos: o xadrez e o letreiro laranja andam com a rolagem.
  - `prefers-reduced-motion` desliga toda a animação.
- **SEO:**
  - Título e descrição gerados dos dados, `canonical`, Open Graph e Twitter card.
  - Imagem de compartilhamento gerada no build, JSON-LD `Person`, `sitemap-index.xml` e `robots.txt`.
  - O domínio sai do `site` do `astro.config.mjs`: o `robots.txt` (`src/pages/robots.txt.ts`) e o sitemap seguem ele.
  - O sitemap usa a data real de cada post (`atualizado` ou `data`) e liga as versões pt-BR e inglês com `hreflang` (`src/lib/mapa-do-site.ts`).
- **Posts:**
  - Em MDX, com tema de código próprio (`src/lib/codigo.ts`) nas cores do site.
  - O JavaScript do site fica na página de post (`src/scripts/post.ts`) e no `/blog` (`src/scripts/blog.ts`).
  - Sem ele, a página de post funciona: o sumário são âncoras, o compartilhar abre um `popover` nativo, o vídeo vira link para o YouTube e os botões de copiar ficam escondidos.
  - Sem ele, o `/blog` lista todos os posts com as categorias à vista, e o botão "Filtrar" só muda a URL.
  - O vídeo só carrega o player (`youtube-nocookie.com`) no clique.
  - Comentários pelo Disqus (`allan-ramos-blog`), carregados só quando a seção chega perto da tela.
  - O endereço antigo `/diario-full-stack-3` redireciona para o post novo.
  - JSON-LD `BlogPosting` e `og:type=article` nos posts.
- **Motion:** as animações de entrada usam `animation-timeline: view()` dentro de `@supports`. Em navegadores sem suporte, o conteúdo aparece direto, sem animação.

## Skills de agente

Instaladas em `.claude/skills/` com o [Skills CLI](https://skills.sh) (`npx skills`). O lock fica em `skills-lock.json`.

| Skill                   | Origem                          | Para quê                                         |
| ----------------------- | ------------------------------- | ------------------------------------------------ |
| `find-skills`           | `vercel-labs/skills`            | Procurar e instalar outras skills                |
| `astro`                 | `astrolicious/agent-skills`     | Convenções e CLI do Astro                        |
| `frontend-design`       | `anthropics/skills`             | Direção visual e tipografia                      |
| `web-design-guidelines` | `vercel-labs/agent-skills`      | Revisão de UI contra as Web Interface Guidelines |
| `accessibility`         | `addyosmani/web-quality-skills` | Auditoria WCAG 2.2                               |
| `performance`           | `addyosmani/web-quality-skills` | Orçamento e otimização de carregamento           |
| `core-web-vitals`       | `addyosmani/web-quality-skills` | LCP, INP e CLS                                   |
| `seo`                   | `addyosmani/web-quality-skills` | Metadados, dados estruturados e sitemap          |
| `best-practices`        | `addyosmani/web-quality-skills` | Segurança e boas práticas                        |
| `web-quality-audit`     | `addyosmani/web-quality-skills` | Auditoria geral no estilo Lighthouse             |
| `archify`               | `tt-a1i/archify`                | Diagramas de arquitetura, fluxo e sequência      |
| `diagram-design`        | `cathrynlavery/diagram-design`  | Diagramas editoriais (54 tipos) em SVG           |

Para atualizar: `npx skills update`.

```

```

```

```
