/**
 * O filtro de /blog, carregado só nessa página. É uma melhoria: sem ele, a página lista
 * todos os posts e o formulário só envia a busca pela URL.
 *
 * - Lê a URL (`?categoria=arquitetura&tag=sql`) e marca os chips.
 * - Dentro de um grupo vale "ou"; entre categorias e tags vale "e".
 * - Atualiza a URL a cada mudança, sem recarregar, para o link ser compartilhável.
 *
 * Os nomes dos parâmetros vêm dos `name` dos inputs, já no idioma da página, e o
 * `data-filtro-grupo` do fieldset diz qual atributo do post (`data-categorias`, `data-tags`) comparar.
 */

function filtro() {
  const form = document.querySelector<HTMLFormElement>('[data-filtro]');
  const arquivo = document.querySelector<HTMLElement>('[data-filtro-arquivo]');
  if (!form || !arquivo) return;

  const caixas = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const destaque = document.querySelector<HTMLElement>('[data-filtro-destaque]');
  const anos = [...arquivo.querySelectorAll<HTMLElement>('[data-filtro-ano]')];
  const posts = [...arquivo.querySelectorAll<HTMLElement>('[data-filtro-post]')];
  const vazio = arquivo.querySelector<HTMLElement>('[data-filtro-vazio]');
  const titulo = arquivo.querySelector<HTMLElement>('[data-rotulo-arquivo]');
  const resultado = form.querySelector<HTMLElement>('[data-filtro-resultado]');
  const limpar = [...document.querySelectorAll<HTMLButtonElement>('[data-filtro-limpar]')];
  const formatoResultado = resultado?.textContent?.trim() ?? '';
  const total = posts.length;
  const semFiltroArquivo = arquivo.hidden;

  // O atributo de cada grupo no item da lista, vindo do fieldset: `categoria` → `data-categorias`.
  const atributos = new Map(
    caixas.map((caixa) => [
      caixa.name,
      caixa.closest<HTMLElement>('[data-filtro-grupo]')?.dataset.filtroGrupo ?? '',
    ]),
  );

  const marcados = () => {
    const porNome = new Map<string, Set<string>>();
    for (const caixa of caixas) {
      if (!caixa.checked) continue;
      const valores = porNome.get(caixa.name) ?? new Set<string>();
      valores.add(caixa.value);
      porNome.set(caixa.name, valores);
    }
    return porNome;
  };

  const aplicar = () => {
    const filtros = marcados();
    const ativo = filtros.size > 0;
    let visiveis = 0;

    for (const post of posts) {
      const casa = [...filtros].every(([nome, valores]) => {
        const doPost = (post.dataset[atributos.get(nome) ?? ''] ?? '').split(' ');
        return doPost.some((valor) => valores.has(valor));
      });
      // Sem filtro, o mais recente fica só no destaque.
      const mostra = ativo ? casa : !('destaque' in post.dataset);
      post.hidden = !mostra;
      if (mostra) visiveis += 1;
    }

    let primeiro = true;
    for (const ano of anos) {
      const temPost = [...ano.querySelectorAll<HTMLElement>('[data-filtro-post]')].some(
        (post) => !post.hidden,
      );
      ano.hidden = !temPost;
      ano.toggleAttribute('data-primeiro', temPost && primeiro);
      if (temPost) primeiro = false;
    }

    if (destaque) destaque.hidden = ativo;
    arquivo.hidden = ativo ? false : semFiltroArquivo;
    if (vazio) vazio.hidden = !ativo || visiveis > 0;
    if (titulo) {
      const { rotuloArquivo = '', rotuloResultados = rotuloArquivo } = titulo.dataset;
      titulo.textContent = ativo ? rotuloResultados : rotuloArquivo;
    }
    for (const botao of limpar) {
      // O botão do estado vazio vive dentro do aviso; o do formulário segue o filtro.
      if (!botao.closest('[data-filtro-vazio]')) botao.hidden = !ativo;
    }
    if (resultado) {
      resultado.textContent = formatoResultado.replace(/^\d+/, String(ativo ? visiveis : total));
    }
  };

  const atualizarUrl = () => {
    const busca = new URLSearchParams();
    for (const caixa of caixas) if (caixa.checked) busca.append(caixa.name, caixa.value);
    const query = busca.toString();
    history.replaceState(
      history.state,
      '',
      `${location.pathname}${query ? `?${query}` : ''}${location.hash}`,
    );
  };

  // Marca os chips a partir da URL. Valores que não existem são ignorados.
  const busca = new URLSearchParams(location.search);
  for (const caixa of caixas) caixa.checked = busca.getAll(caixa.name).includes(caixa.value);

  form.querySelector<HTMLElement>('[data-filtro-aplicar]')?.setAttribute('hidden', '');
  form.addEventListener('submit', (evento) => evento.preventDefault());
  form.addEventListener('change', () => {
    aplicar();
    atualizarUrl();
  });
  for (const botao of limpar) {
    botao.addEventListener('click', () => {
      for (const caixa of caixas) caixa.checked = false;
      aplicar();
      atualizarUrl();
      caixas[0]?.focus();
    });
  }

  aplicar();
}

filtro();

export {};
