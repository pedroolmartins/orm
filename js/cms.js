/*
 * Carrega os textos e imagens de content/site.json (editado pelo Pages CMS)
 * e aplica na página.
 *
 * Segurança: nenhum conteúdo do JSON é inserido como HTML. Tudo entra via
 * textContent / createElement. A única "formatação" aceita é:
 *   **texto**  -> destaque (cor/negrito definido no HTML por data-cms-hl)
 *   quebra de linha -> <br>
 * Links só são aceitos se começarem com https:// e imagens só da pasta /img
 * do próprio site (ou https://).
 *
 * Atributos usados no HTML:
 *   data-cms="secao.campo"        texto do elemento
 *   data-cms-hl="strong.classes"  tag e classes do **destaque**
 *   data-cms-br="classes"         classes do <br> gerado pela quebra de linha
 *   data-cms-src / data-cms-alt   caminho e alt de uma <img>
 *   data-cms-href                 link (https)
 *   data-cms-whatsapp             link do WhatsApp montado a partir de "contato"
 *   data-cms-numero               recebe o número do item na lista (01, 02...)
 *   data-cms-list="secao.lista"   repete os filhos para cada item da lista
 *     (dentro de cada item os caminhos são relativos ao item: data-cms="titulo")
 */
(function () {
    const URL_CONTEUDO = 'content/site.json';

    function pegar(obj, caminho) {
        return caminho.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
    }

    function linkSeguro(url) {
        return typeof url === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(url.trim()) ? url.trim() : null;
    }

    function imagemSegura(src) {
        if (typeof src !== 'string') return null;
        const s = src.trim();
        if (/^\/?img\/[^"'<>]+$/i.test(s) && !s.includes('..')) return s;
        return linkSeguro(s);
    }

    // Converte "texto **destaque**\nlinha 2" em nós DOM, sem usar innerHTML.
    function preencherTexto(el, valor) {
        if (typeof valor !== 'string') return;
        const hl = (el.getAttribute('data-cms-hl') || 'strong.text-white').split('.');
        const tagDestaque = /^(strong|span|em|b)$/.test(hl[0]) ? hl[0] : 'strong';
        const classesDestaque = hl.slice(1).join(' ');
        const classesBr = el.getAttribute('data-cms-br');

        const frag = document.createDocumentFragment();
        valor.split('\n').forEach((linha, i) => {
            if (i > 0) {
                const br = document.createElement('br');
                if (classesBr) br.className = classesBr;
                frag.appendChild(br);
            }
            linha.split('**').forEach((parte, j) => {
                if (!parte) return;
                if (j % 2 === 1) {
                    const d = document.createElement(tagDestaque);
                    if (classesDestaque) d.className = classesDestaque;
                    d.textContent = parte;
                    frag.appendChild(d);
                } else {
                    frag.appendChild(document.createTextNode(parte));
                }
            });
        });
        el.replaceChildren(frag);
    }

    function aplicarListas(site) {
        document.querySelectorAll('[data-cms-list]').forEach(container => {
            const itens = pegar(site, container.getAttribute('data-cms-list'));
            if (!Array.isArray(itens)) return;
            // Os elementos atuais servem de modelo (repetidos em ciclo).
            const modelos = Array.from(container.children);
            if (!modelos.length) return;
            const novos = itens.map((item, i) => {
                const clone = modelos[i % modelos.length].cloneNode(true);
                aplicarItem(clone, item);
                clone.querySelectorAll('[data-cms-numero]').forEach(n => { n.textContent = String(i + 1).padStart(2, '0'); });
                return clone;
            });
            container.replaceChildren(...novos);
        });
    }

    function aplicarItem(el, item) {
        const todos = [el, ...el.querySelectorAll('*')];
        todos.forEach(n => {
            if (n.hasAttribute('data-cms')) preencherTexto(n, pegar(item, n.getAttribute('data-cms')));
            if (n.hasAttribute('data-cms-src')) {
                const src = imagemSegura(pegar(item, n.getAttribute('data-cms-src')));
                if (src) n.setAttribute('src', src);
            }
            if (n.hasAttribute('data-cms-alt')) {
                const alt = pegar(item, n.getAttribute('data-cms-alt'));
                if (typeof alt === 'string') n.setAttribute('alt', alt);
            }
        });
    }

    function aplicarWhatsapp(site) {
        const c = site.contato || {};
        const numero = String(c.whatsapp_numero || '').replace(/\D/g, '');
        if (!numero) return;
        const url = 'https://wa.me/' + numero + (c.whatsapp_mensagem ? '?text=' + encodeURIComponent(c.whatsapp_mensagem) : '');
        document.querySelectorAll('[data-cms-whatsapp]').forEach(a => a.setAttribute('href', url));
    }

    function aplicarSimples(site) {
        document.querySelectorAll('[data-cms]').forEach(el => {
            if (el.closest('[data-cms-list]')) return;
            preencherTexto(el, pegar(site, el.getAttribute('data-cms')));
        });
        document.querySelectorAll('[data-cms-src]').forEach(el => {
            if (el.closest('[data-cms-list]')) return;
            const src = imagemSegura(pegar(site, el.getAttribute('data-cms-src')));
            if (src) el.setAttribute('src', src);
        });
        document.querySelectorAll('[data-cms-alt]').forEach(el => {
            if (el.closest('[data-cms-list]')) return;
            const alt = pegar(site, el.getAttribute('data-cms-alt'));
            if (typeof alt === 'string') el.setAttribute('alt', alt);
        });
        document.querySelectorAll('[data-cms-href]').forEach(el => {
            if (el.closest('[data-cms-list]')) return;
            const href = linkSeguro(pegar(site, el.getAttribute('data-cms-href')));
            if (href) el.setAttribute('href', href);
        });
    }

    // Retorna o conteúdo (ou null se não conseguir carregar; aí a página
    // continua com os textos que já estão no HTML).
    window.carregarConteudo = async function () {
        try {
            const resp = await fetch(URL_CONTEUDO, { cache: 'no-cache' });
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const site = await resp.json();
            aplicarListas(site);
            aplicarSimples(site);
            aplicarWhatsapp(site);
            return site;
        } catch (e) {
            console.warn('Não foi possível carregar o conteúdo do CMS:', e);
            return null;
        }
    };
})();
