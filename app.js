// Irbis — loja: produtos, filtro, carrinho, ficha de produto e animações de scroll
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FREE = 40;

  // Primeira imagem: peça em fundo branco. Segunda: peça em uso (aparece ao passar o rato).
  const PRODUCTS = [
    { id: 'pulseira-olhar', name: 'Pulseira Olhar', price: 34, img: 'olhar', cat: 'pulseira', perso: 'olhos', fin: true, badge: 'A mais oferecida', gold: true,
      desc: 'Os olhos de quem amas, gravados a laser numa pulseira de aço inoxidável. A nossa peça principal.' },
    { id: 'colar-iris', name: 'Colar Íris', price: 32, img: 'iris', cat: 'colar', perso: 'olhos', fin: true,
      desc: 'Um pendente delicado com a íris de quem amas gravada ao centro.' },
    { id: 'medalha', name: 'Medalha Gravada', price: 26, img: 'medalha', cat: 'colar', perso: 'texto', ph: 'M · 10.12.2026', fin: true,
      desc: 'Medalha redonda com uma inicial e a data que só vocês sabem.' },
    { id: 'colar-inicial', name: 'Colar Inicial', price: 29, img: 'nome', cat: 'colar', perso: 'texto', ph: 'A', max: 2, fin: true, badge: 'Novo',
      desc: 'Um coração aberto com a inicial de quem amas.' },
    { id: 'pulseira-rigida', name: 'Pulseira Rígida', price: 28, img: 'rigida', cat: 'pulseira', perso: 'texto', ph: 'Para sempre, Ana', fin: true,
      desc: 'Bracelete aberta com um nome ou uma frase gravada.' },
    { id: 'pulseira-coracao', name: 'Pulseira Coração', price: 29, img: 'coracao', cat: 'pulseira', perso: 'foto', fin: false,
      desc: 'Corrente de elos com um pequeno coração. Gravamos a vossa foto no verso.' },
    { id: 'porta-chaves', name: 'Porta-chaves Gravado', price: 22, img: 'chaves', cat: 'presente', perso: 'texto', ph: 'O nome da vossa música', fin: false,
      desc: 'Argola em metal dourado com uma frase ou o nome da vossa música gravados.' },
    { id: 'caixa', name: 'Caixa com rosa', price: 12, img: 'caixa', cat: 'presente', perso: null, fin: false,
      desc: 'Caixa de oferta com uma rosa preservada. Junta-a a qualquer peça.' },
  ];
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const src = (p, alt) => `img/${p.img}${alt ? '-uso' : ''}.webp`;

  // ---------- grelha ----------
  $('#grid').innerHTML = PRODUCTS.map(p => `
    <article class="card" data-id="${p.id}" data-cat="${p.cat}">
      <div class="ph">
        ${p.badge ? `<span class="badge${p.gold ? ' g' : ''}">${esc(p.badge)}</span>` : ''}
        <img class="a" src="${src(p)}" alt="${esc(p.name)}" loading="lazy">
        <img class="b" src="${src(p, 1)}" alt="" loading="lazy">
        <button class="quick" data-open="${p.id}">${p.perso ? 'Personalizar' : 'Adicionar'}</button>
      </div>
      <div class="meta"><h3>${esc(p.name)}</h3><span class="p">${p.price} €</span></div>
      <div class="sub"><span>${p.perso === 'olhos' ? 'Com o teu olhar' : p.perso === 'foto' ? 'Com a vossa foto' : p.perso ? 'Gravação incluída' : 'Para juntar à peça'}</span>${p.fin ? '<span class="dots" aria-label="Dourado ou prateado"><i class="dot"></i><i class="dot s"></i></span>' : ''}</div>
    </article>`).join('');

  $('#grid').addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    openProduct(card.dataset.id);
  });

  // ---------- filtro ----------
  function filter(f) {
    $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
    $$('.card').forEach(c => { c.hidden = !(f === 'all' || c.dataset.cat === f); });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => filter(b.dataset.f)));
  $$('[data-go]').forEach(a => a.addEventListener('click', () => filter(a.dataset.go)));

  // ---------- carrinho ----------
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('irbis-cart2') || '[]').filter(i => byId[i.id]); } catch (e) { cart = []; }
  const save = () => { try { localStorage.setItem('irbis-cart2', JSON.stringify(cart)); } catch (e) {} };
  const drawer = $('#drawer'), veil = $('#veil');
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
  function renderCart() {
    const total = cart.reduce((a, it) => a + byId[it.id].price, 0);
    $('#count').textContent = cart.length;
    $('#items').innerHTML = cart.length ? cart.map((it, i) => {
      const p = byId[it.id];
      const bits = [it.fin, it.text && `“${esc(it.text)}”`, it.photo && 'com foto'].filter(Boolean).join(' · ');
      return `<div class="item"><img src="${src(p)}" alt=""><div>${esc(p.name)}<small>${bits || '&nbsp;'}</small><button data-rm="${i}">Remover</button></div><span>${p.price} €</span></div>`;
    }).join('') : '<p class="empty">O teu carrinho está vazio.</p>';
    $('#total').textContent = total + ' €';
    const left = Math.max(0, FREE - total);
    $('#ship').innerHTML = (left ? `Faltam <b>${left} €</b> para portes grátis.` : 'Tens <b>portes grátis</b>.') + `<div class="track"><i style="width:${Math.min(100, total / FREE * 100)}%"></i></div>`;
    $('#checkoutnote').textContent = '';
    save();
  }
  function openCart(v) { drawer.classList.toggle('open', v); veil.classList.toggle('on', v); drawer.setAttribute('aria-hidden', String(!v)); }
  function addToCart(item) { cart.push(item); renderCart(); toast(`${byId[item.id].name} adicionada ao carrinho`); }
  $('#cartbtn').addEventListener('click', () => openCart(true));
  $('#close').addEventListener('click', () => openCart(false));
  veil.addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); setMenu(false); } });
  $('#items').addEventListener('click', e => { const i = e.target.dataset.rm; if (i != null) { cart.splice(+i, 1); renderCart(); } });
  $('#checkout').addEventListener('click', () => {
    $('#checkoutnote').textContent = cart.length ? 'O pagamento fica ativo quando a loja estiver ligada. O teu carrinho fica guardado.' : 'Adiciona uma peça para continuar.';
  });
  renderCart();

  // ---------- ficha de produto ----------
  const dlg = $('#dlg'); let cur = null, dPhoto = null, dFin = 'Dourado';
  const press = (wrap, k) => $$('.chip', wrap).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  function openProduct(id, fin) {
    const p = byId[id]; cur = p; dPhoto = null; dFin = fin || 'Dourado';
    $('#dgal').innerHTML = `<img src="${src(p)}" alt="${esc(p.name)}"><img src="${src(p, 1)}" alt="${esc(p.name)} em uso">`;
    $('#dtitle').textContent = p.name;
    $('#dprice').textContent = p.price + ' €';
    $('#ddesc').textContent = p.desc;
    $('#dfin').hidden = !p.fin; press($('#dfin'), dFin);
    $('#dtextw').hidden = p.perso !== 'texto';
    const t = $('#dtext'); t.value = ''; t.placeholder = p.ph || ''; t.maxLength = p.max || 28;
    $('#dfilew').hidden = !(p.perso === 'olhos' || p.perso === 'foto');
    $('#dfilelbl').textContent = p.perso === 'olhos' ? 'Foto dos olhos' : 'A vossa foto';
    $('#dfile').value = ''; $('#dprev').textContent = 'Sem foto'; $('#dfilet').textContent = 'Carregar foto';
    $('#dadd').textContent = 'Adicionar ao carrinho';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  $$('#dfin .chip').forEach(b => b.addEventListener('click', () => { dFin = b.dataset.k; press($('#dfin'), dFin); }));
  $('#dfile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f); dPhoto = f.name;
    $('#dprev').innerHTML = ''; const im = new Image(); im.src = url; im.alt = 'A tua foto'; $('#dprev').append(im);
    $('#dfilet').textContent = 'Foto carregada';
  });
  $('#dadd').addEventListener('click', () => {
    if (!cur) return;
    const text = $('#dtext').value.trim();
    if (cur.perso === 'texto' && !text) { $('#dtext').focus(); toast('Escreve o texto a gravar.'); return; }
    addToCart({ id: cur.id, fin: cur.fin ? dFin : '', text: cur.perso === 'texto' ? text : '', photo: dPhoto ? 1 : 0 });
    dlg.close(); setTimeout(() => openCart(true), 250);
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // botões de abrir produto fora da grelha
  $$('[data-open]').forEach(b => { if (!b.closest('.card')) b.addEventListener('click', () => openProduct(b.dataset.open, $('.feature .chip[aria-pressed="true"]')?.dataset.k)); });
  $$('.feature .chip').forEach(b => b.addEventListener('click', () => press($('.feature .fin'), b.dataset.k)));

  // newsletter (sem envio real neste protótipo)
  $('#news').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); toast('Obrigado! A newsletter fica ativa quando a loja abrir.'); });

  // ---------- menu e cabeçalho ----------
  const top = $('#top'), mnav = $('#mnav'), mbtn = $('#menubtn');
  function setMenu(v) { mnav.classList.toggle('on', v); mbtn.setAttribute('aria-expanded', String(v)); mbtn.textContent = v ? 'Fechar' : 'Menu'; if (v) top.classList.add('solid'); else onScroll(); }
  mbtn.addEventListener('click', () => setMenu(!mnav.classList.contains('on')));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  function onScroll() { top.classList.toggle('solid', scrollY > 40 || mnav.classList.contains('on')); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // vídeos só a correr quando estão visíveis
  const io = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (en.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }), { threshold: .05 });
  $$('video').forEach(v => { if (reduce) { v.removeAttribute('autoplay'); v.pause(); } else io.observe(v); });

  // ---------- animações de scroll ----------
  const words = $('#quote');
  words.innerHTML = words.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    document.documentElement.classList.remove('js');
    $$('.film .w').forEach(w => w.style.opacity = 1);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // hero: o vídeo aproxima-se e o texto sobe ao fazer scroll
  gsap.to('#herov', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero .in', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });
  gsap.from('.hero .pre, .hero h1, .hero .ctas', { y: 30, opacity: 0, duration: 1.2, stagger: .14, ease: 'power3.out', delay: .2 });

  // entradas suaves
  ScrollTrigger.batch('[data-r]', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: .9, stagger: .09, ease: 'power3.out', overwrite: true }),
  });
  gsap.set('.card', { opacity: 0, y: 34 });
  ScrollTrigger.batch('.card', {
    start: 'top 92%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' }),
  });

  // olho: zoom lento enquanto a coluna da direita passa
  gsap.fromTo('#eyeimg', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.feature', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // citação: vídeo em paralaxe e palavras a acender
  gsap.to('.film video', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.film', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.film .w', { opacity: 1, stagger: .15, ease: 'none', scrollTrigger: { trigger: '.film', start: 'top 70%', end: 'center 45%', scrub: true } });

  // mosaicos: imagens em paralaxe dentro da moldura
  $$('.tile img').forEach(img => gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.closest('.tile'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  addEventListener('load', () => ScrollTrigger.refresh());
})();
