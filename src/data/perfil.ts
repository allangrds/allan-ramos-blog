/** Dados pessoais e de contato. Cargo e empresa atuais vêm de src/content/experiencias.yaml. */
export const perfil = {
  nome: 'Allan Ramos',
  email: 'allangabrielrds@gmail.com',
  github: { usuario: '@allangrds', url: 'https://github.com/allangrds' },
  linkedin: { usuario: 'in/allangabrielrds', url: 'https://www.linkedin.com/in/allangabrielrds/' },
  blog: { endereco: 'allanramos.com.br', url: 'https://www.allanramos.com.br/' },
  /** Ano do primeiro emprego em desenvolvimento, para o "há mais de N anos". */
  inicioCarreira: 2015,
};

/** A ficha técnica da seção Sobre: [função, nomes]. */
export const fichaTecnica: Array<[string, string]> = [
  ['Linguagens', 'TypeScript · JavaScript · Go'],
  ['Interface', 'React · React Native'],
  ['Servidor', 'Go · Node.js · GraphQL'],
  ['IA', 'SDD · MCP · IA generativa'],
  ['Observabilidade', 'Datadog · Kibana'],
  ['Formação', 'FIAP · MBA Full Cycle (em curso)'],
  ['Idiomas', 'Português · Inglês'],
];
