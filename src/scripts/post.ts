/**
 * O único JavaScript do site, carregado só na página de post. Tudo aqui é melhoria:
 * sem ele, o sumário navega, o compartilhar abre o menu nativo e o vídeo abre no YouTube.
 *
 * - Corrigir questões e revelar explicações após a seleção de uma alternativa.
 * - Copiar o código de um bloco e copiar o link do post.
 * - Compartilhamento nativo do sistema em telas de toque.
 * - Marcar no sumário a seção que está na tela.
 * - Trocar a miniatura do vídeo pelo player só no clique.
 * - Carregar o Disqus só quando os comentários chegam perto da tela.
 */

declare global {
  interface Window {
    disqus_config?: (this: { page: Record<string, string>; language: string }) => void;
  }
}

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

/**
 * Mostra "Copiado!" por 2 segundos e avisa o leitor de tela. Os textos vêm do próprio botão
 * (`data-copiado-rotulo`, `data-copiado-aviso`, `data-falhou-rotulo`), já no idioma da página.
 */
function confirmar(botao: HTMLElement, rotulo: HTMLElement, aviso: HTMLElement | null, ok: boolean) {
  const original = rotulo.dataset.original ?? rotulo.textContent ?? '';
  const { copiadoRotulo = '✓', copiadoAviso = copiadoRotulo, falhouRotulo = '×' } = botao.dataset;
  rotulo.dataset.original = original;
  rotulo.textContent = ok ? copiadoRotulo : falhouRotulo;
  if (aviso) aviso.textContent = ok ? copiadoAviso : falhouRotulo;
  botao.toggleAttribute('data-copiado', ok);
  window.setTimeout(() => {
    rotulo.textContent = original;
    botao.removeAttribute('data-copiado');
    if (aviso) aviso.textContent = '';
  }, 2000);
}

function blocosDeCodigo() {
  if (!navigator.clipboard) return;
  for (const bloco of document.querySelectorAll<HTMLElement>('[data-codigo]')) {
    const botao = bloco.querySelector<HTMLButtonElement>('[data-copiar]');
    const rotulo = bloco.querySelector<HTMLElement>('[data-copiar-rotulo]');
    const codigo = bloco.querySelector('pre code') ?? bloco.querySelector('pre');
    if (!botao || !rotulo || !codigo) continue;
    botao.hidden = false;
    botao.addEventListener('click', async () => {
      const ok = await copiar((codigo as HTMLElement).innerText.replace(/\n$/, ''));
      confirmar(botao, rotulo, bloco.querySelector('[data-copiar-aviso]'), ok);
    });
  }
}

function compartilhar() {
  const raiz = document.querySelector<HTMLElement>('[data-compartilhar]');
  if (!raiz) return;
  const { titulo = document.title, url = location.href } = raiz.dataset;

  const item = raiz.querySelector<HTMLElement>('[data-copiar-link-item]');
  const botaoCopiar = raiz.querySelector<HTMLButtonElement>('[data-copiar-link]');
  const rotulo = raiz.querySelector<HTMLElement>('[data-copiar-link-rotulo]');
  if (navigator.clipboard && item && botaoCopiar && rotulo) {
    item.hidden = false;
    botaoCopiar.addEventListener('click', async () => {
      const ok = await copiar(url);
      confirmar(botaoCopiar, rotulo, raiz.querySelector('[data-copiar-link-aviso]'), ok);
    });
  }

  // Em telas de toque, a folha de compartilhar do sistema é melhor que o menu.
  const botao = raiz.querySelector<HTMLButtonElement>('[data-compartilhar-botao]');
  const toque = window.matchMedia('(pointer: coarse)').matches;
  if (botao && toque && typeof navigator.share === 'function') {
    botao.removeAttribute('popovertarget');
    botao.addEventListener('click', () => {
      navigator.share({ title: titulo, url }).catch(() => {
        // A pessoa fechou a folha de compartilhar: nada a fazer.
      });
    });
  }
}

function sumario() {
  const menu = document.querySelector<HTMLElement>('[data-sumario]');
  const rolagem = menu?.closest<HTMLElement>('[data-sumario-rolagem]');
  if (!menu || !rolagem) return;
  const itens = [...menu.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
    .map((link) => ({ link, alvo: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter((item): item is { link: HTMLAnchorElement; alvo: HTMLElement } => item.alvo !== null);
  if (itens.length === 0) return;

  let ativo: HTMLAnchorElement | undefined;
  let ponteiroNoMenu = false;
  let agendado = false;

  // A pessoa pode explorar o sumário sem disputar a rolagem com o acompanhamento.
  rolagem.addEventListener('pointerenter', () => {
    ponteiroNoMenu = true;
  });
  rolagem.addEventListener('pointerleave', () => {
    ponteiroNoMenu = false;
  });

  const atualizar = () => {
    agendado = false;
    if (menu.getClientRects().length === 0) return;
    const limite = window.innerHeight * 0.35;
    let atual = itens[0]!;
    for (const item of itens) {
      if (item.alvo.getBoundingClientRect().top <= limite) atual = item;
    }
    // As últimas seções podem não alcançar a linha de leitura antes do fim da página.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      atual = itens.at(-1)!;
    }
    if (ativo !== atual.link) {
      ativo?.removeAttribute('aria-current');
      atual.link.setAttribute('aria-current', 'true');
      ativo = atual.link;
    }
    if (ponteiroNoMenu || rolagem.contains(document.activeElement)) return;

    const caixa = rolagem.getBoundingClientRect();
    const item = atual.link.getBoundingClientRect();
    const topo = caixa.top + rolagem.clientTop + 12;
    const fundo = caixa.top + rolagem.clientTop + rolagem.clientHeight - 12;
    let deslocamento = 0;
    if (item.top < topo || item.height > fundo - topo) deslocamento = item.top - topo;
    else if (item.bottom > fundo) deslocamento = item.bottom - fundo;
    if (Math.abs(deslocamento) > 1) {
      // Scroll local: não move o artigo nem o foco, e não herda animação da página.
      rolagem.scrollTo({ top: rolagem.scrollTop + deslocamento, behavior: 'instant' });
    }
  };

  const agendar = () => {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(atualizar);
  };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  window.addEventListener('hashchange', agendar);
  window.addEventListener('pageshow', agendar);
  // Imagens, fontes e respostas abertas podem mudar a posição dos títulos.
  const artigo = document.querySelector('article');
  if (artigo && 'ResizeObserver' in window) new ResizeObserver(agendar).observe(artigo);
  void document.fonts.ready.then(agendar);
  agendar();
}

function videos() {
  for (const moldura of document.querySelectorAll<HTMLElement>('[data-video]')) {
    const link = moldura.querySelector<HTMLAnchorElement>('[data-video-play]');
    const { video: id, videoTitulo: titulo = 'YouTube' } = moldura.dataset;
    if (!link || !id) continue;
    link.addEventListener('click', (evento) => {
      evento.preventDefault();
      const player = document.createElement('iframe');
      player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      player.title = titulo;
      player.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.className = 'absolute inset-0 size-full border-0';
      moldura.replaceChildren(player);
      player.focus();
    });
  }
}

function disqus() {
  const fio = document.getElementById('disqus_thread');
  const shortname = fio?.dataset.disqus;
  if (!fio || !shortname) return;
  const {
    disqusUrl = location.href,
    disqusId = location.href,
    disqusTitulo = document.title,
    disqusIdioma = 'pt_BR',
    disqusErro,
  } = fio.dataset;

  const carregar = () => {
    window.disqus_config = function () {
      this.page.url = disqusUrl;
      this.page.identifier = disqusId;
      this.page.title = disqusTitulo;
      this.language = disqusIdioma;
    };
    const script = document.createElement('script');
    script.src = `https://${shortname}.disqus.com/embed.js`;
    script.async = true;
    script.dataset.timestamp = String(Date.now());
    script.addEventListener('error', () => {
      const aviso = fio.querySelector('[data-disqus-aviso]');
      if (aviso && disqusErro) aviso.textContent = disqusErro;
    });
    document.body.append(script);
  };

  if (!('IntersectionObserver' in window)) return carregar();
  const observador = new IntersectionObserver(
    (entradas) => {
      if (entradas.some((entrada) => entrada.isIntersecting)) {
        observador.disconnect();
        carregar();
      }
    },
    { rootMargin: '600px 0px' },
  );
  observador.observe(fio);
}

/** A explicação nativa permanece disponível se a melhoria não puder iniciar. */
function questoes() {
  for (const questao of document.querySelectorAll<HTMLElement>('[data-questao]')) {
    const radios = [...questao.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    const resultado = questao.querySelector<HTMLElement>('[data-questao-resultado]');
    const explicacao = questao.querySelector<HTMLDetailsElement>('[data-questao-explicacao]');
    const resumo = explicacao?.querySelector('summary');
    const { correta, acerto, erro } = questao.dataset;
    if (
      !resultado ||
      !explicacao ||
      !resumo ||
      !acerto ||
      !erro ||
      !radios.some((radio) => radio.value === correta)
    )
      continue;

    for (const radio of radios) {
      radio.checked = false;
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        resultado.textContent = radio.value === correta ? acerto : erro;
        explicacao.open = true;
        explicacao.hidden = false;
      });
    }
    resultado.textContent = '';
    resumo.hidden = true;
    explicacao.open = false;
    explicacao.hidden = true;
  }
}

questoes();
blocosDeCodigo();
compartilhar();
sumario();
videos();
disqus();

export {};
