import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projetos: um arquivo .md por projeto em src/content/projetos/.
 * O texto do arquivo vira a descrição do episódio.
 */
const projetos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projetos' }),
  schema: ({ image }) => {
    const tela = z.object({
      endereco: z.string(),
      imagem: image(),
      alt: z.string(),
    });

    return z.object({
      /** Posição na lista. O número do episódio vem daqui. */
      ordem: z.number().int().positive(),
      titulo: z.string(),
      /** Linhas do letreiro na cartela. Se omitido, usa o título. */
      letreiro: z.array(z.string()).min(1).optional(),
      categoria: z.enum(['cliente', 'projeto', 'caderno']),
      formato: z.string(),
      url: z.url(),
      /** Um dos 6 estilos de cartela. Se omitido, alterna pela ordem. */
      cartela: z.number().int().min(1).max(6).optional(),
      landings: z.array(z.string()).optional(),
      tela,
      /** Telas extras que aparecem atrás da principal no desktop (até 2). */
      telasAtras: z.array(tela).max(2).optional(),
    });
  },
});

const mes = z.string().regex(/^\d{4}-\d{2}$/, 'Use o formato AAAA-MM');

/** Experiências: todas no arquivo src/content/experiencias.yaml. */
const experiencias = defineCollection({
  loader: file('./src/content/experiencias.yaml'),
  schema: z.object({
    empresa: z.string(),
    cargo: z.string(),
    inicio: mes,
    /** Deixe vazio na experiência atual. */
    fim: mes.optional(),
    detalhe: z.string().optional(),
  }),
});

/** Os quadros do storyboard. Ordenados pelo ano; o último é destacado como o atual. */
const storyboard = defineCollection({
  loader: file('./src/content/storyboard.yaml'),
  schema: z.object({
    ano: z.string(),
    titulo: z.string(),
    plano: z.string(),
    papel: z.string(),
    texto: z.string(),
  }),
});

/**
 * Posts do blog: um .mdx por post em src/content/posts/, solto (`slug.mdx`) ou numa pasta
 * com as imagens ao lado (`slug/index.mdx` + `slug/imagens/`). O endereço vem do nome.
 */
const posts = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/(\/index)?\.mdx$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      subtitulo: z.string(),
      /** Resumo para buscadores e redes sociais, em uma frase. */
      descricao: z.string().max(180),
      data: z.coerce.date(),
      /** Data da última revisão grande do texto. */
      atualizado: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      /** Rascunhos aparecem no `npm run dev`, mas ficam fora do build. */
      rascunho: z.boolean().default(false),
      /** Imagem de compartilhamento. Sem ela, usa a pintura do céu. */
      capa: image().optional(),
      capaAlt: z.string().optional(),
      referencias: z
        .array(z.object({ titulo: z.string(), url: z.url(), fonte: z.string().optional() }))
        .default([]),
      /** Identificador antigo do Disqus, para posts trazidos do blog antigo manterem os comentários. */
      disqusId: z.string().optional(),
    }),
});

export const collections = { projetos, experiencias, storyboard, posts };
