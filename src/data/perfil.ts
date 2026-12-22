import type { Idioma } from '../i18n/idiomas';

/** Dados pessoais e de contato. Cargo e empresa atuais vêm de src/content/experiencias.yaml. */
export const perfil = {
  nome: 'Allan Ramos',
  email: 'allangrds@gmail.com',
  github: { usuario: '@allangrds', url: 'https://github.com/allangrds' },
  linkedin: { usuario: 'in/allangabrielrds', url: 'https://www.linkedin.com/in/allangabrielrds/' },
  blog: { endereco: 'allanramos.com.br', url: 'https://www.allanramos.com.br/' },
  /** Ano do primeiro emprego em desenvolvimento, para o "há mais de N anos". */
  inicioCarreira: 2015,
};

/** A ficha técnica da seção Sobre, em cada idioma: [função, nomes]. */
export const fichaTecnica: Record<Idioma, Array<[string, string]>> = {
  'pt-br': [
    ['Linguagens', 'TypeScript · JavaScript · Go'],
    ['Interface', 'React · React Native'],
    ['Servidor', 'Go · Node.js · GraphQL'],
    ['IA', 'SDD · MCP · IA generativa'],
    ['Observabilidade', 'Datadog · Kibana'],
    ['Formação', 'FIAP · MBA Full Cycle (em curso)'],
    ['Idiomas', 'Português · Inglês'],
  ],
  en: [
    ['Languages', 'TypeScript · JavaScript · Go'],
    ['Front end', 'React · React Native'],
    ['Back end', 'Go · Node.js · GraphQL'],
    ['AI', 'SDD · MCP · Generative AI'],
    ['Observability', 'Datadog · Kibana'],
    ['Education', 'FIAP · Full Cycle MBA (in progress)'],
    ['Spoken languages', 'Portuguese · English'],
  ],
};
