/**
 * O único JavaScript do site, carregado só na página de post. Tudo aqui é melhoria:
 * sem ele, o sumário navega, o compartilhar abre o menu nativo e o vídeo abre no YouTube.
 *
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
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-sumario] a[href^="#"]')];
  const alvos = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((alvo): alvo is HTMLElement => alvo !== null);
  if (alvos.length === 0 || !('IntersectionObserver' in window)) return;

  const marcar = (id: string) => {
    for (const link of links) {
      if (decodeURIComponent(link.hash.slice(1)) === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  // A cada título que cruza a faixa de cima da tela, a seção atual é o último que já passou dela.
  const observador = new IntersectionObserver(
    () => {
      const acima = alvos.filter((alvo) => alvo.getBoundingClientRect().top < window.innerHeight * 0.35);
      const atual = acima.at(-1) ?? alvos[0];
      if (atual) marcar(atual.id);
    },
    { rootMargin: '0px 0px -60% 0px' },
  );
  for (const alvo of alvos) observador.observe(alvo);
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

blocosDeCodigo();
compartilhar();
sumario();
videos();
disqus();

export {};
