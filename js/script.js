/* ----- INTERAÇÕES DO SITE
 * Menu, vídeo de abertura, animações, calendário, carrossel e modais.
 * Para editar relatos e galerias, use expedicoes.js.
 */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Playback is local, silent and suspended outside the opening section.
const heroVideo = document.querySelector('#hero-video');
const videoToggle = document.querySelector('.video-toggle');
if (heroVideo && videoToggle) {
  // Add new filenames here when adding footage to assets/videos.
  const videoFiles = [
    '0409 (2).mp4',
    '0506 (2).mov',
    '0707.mp4',
    '0726 (3).mov',
    'Agos.mov',
    'PICO DO STO AGOSTINHO 2.mp4',
    'PICO DO STO AGOSTINHO.mp4',
    'Pico STO AGOSTINHO 3.mp4',
    'Retro com pp .mp4'
  ];
  // Shuffle once per page load, keeping a fallback order for unsupported files.
  for (let index = videoFiles.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [videoFiles[index], videoFiles[randomIndex]] = [videoFiles[randomIndex], videoFiles[index]];
  }
  let videoIndex = 0;
  heroVideo.dataset.src = `assets/videos%20header/${encodeURIComponent(videoFiles[videoIndex])}`;
  let requested = !reducedMotion.matches && !navigator.connection?.saveData;
  let inView = true;
  let failed = false;
  let attempt = 0;
  function updateVideoLabel() {
    videoToggle.textContent = heroVideo.paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
  }
  function syncVideo() {
    const currentAttempt = ++attempt;
    if (!requested || !inView || document.hidden || failed) {
      heroVideo.pause();
      return;
    }
    if (!heroVideo.getAttribute('src')) heroVideo.src = heroVideo.dataset.src;
    heroVideo.muted = true;
    heroVideo.play().catch(() => {
      if (currentAttempt !== attempt || failed) return;
      requested = false;
      updateVideoLabel();
    });
  }
  videoToggle.hidden = false;
  videoToggle.addEventListener('click', () => {
    requested = heroVideo.paused;
    syncVideo();
  });
  heroVideo.addEventListener('playing', () => {
    heroVideo.classList.add('ready');
    updateVideoLabel();
  });
  heroVideo.addEventListener('pause', updateVideoLabel);
  heroVideo.addEventListener('error', () => {
    ++attempt;
    heroVideo.classList.remove('ready');
    videoIndex++;
    if (videoIndex >= videoFiles.length) {
      failed = true;
      videoToggle.hidden = true;
      return;
    }
    heroVideo.removeAttribute('src');
    heroVideo.dataset.src = `assets/videos%20header/${encodeURIComponent(videoFiles[videoIndex])}`;
    updateVideoLabel();
    syncVideo();
  });
  document.addEventListener('visibilitychange', syncVideo);
  reducedMotion.addEventListener('change', () => {
    requested = !reducedMotion.matches && !navigator.connection?.saveData;
    syncVideo();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncVideo();
    }, {threshold:0}).observe(document.querySelector('.hero'));
  }
  syncVideo();
}
const header = document.querySelector('.header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const navDropdowns = [...navigation.querySelectorAll('.nav-dropdown')];
function closeDropdowns(except = null) {
  navDropdowns.forEach(dropdown => {
    if (dropdown === except) return;
    dropdown.classList.remove('is-open');
    dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
  });
}
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menu');
  navigation.classList.remove('open');
  closeDropdowns();
}
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); navigation.classList.toggle('open', open); });
navigation.querySelectorAll('.nav-dropdown-toggle').forEach(button => {
  const dropdown = button.closest('.nav-dropdown');
  button.addEventListener('click', event => {
    // No desktop, mouse abre por rollover; clique/toque alterna o submenu no menu compacto.
    if (window.innerWidth > 1100 && event.detail !== 0) return;
    const open = !dropdown.classList.contains('is-open');
    closeDropdowns(dropdown);
    dropdown.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  });
  dropdown.addEventListener('pointerenter', () => {
    if (window.innerWidth <= 1100) return;
    closeDropdowns(dropdown);
    button.setAttribute('aria-expanded', 'true');
  });
  dropdown.addEventListener('pointerleave', () => {
    if (window.innerWidth <= 1100 || dropdown.contains(document.activeElement)) return;
    dropdown.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
  });
  dropdown.addEventListener('focusin', () => button.setAttribute('aria-expanded', 'true'));
  dropdown.addEventListener('focusout', event => {
    if (!dropdown.contains(event.relatedTarget)) {
      dropdown.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
    }
  });
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => { if (!navigation.contains(event.target)) closeDropdowns(); });
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const menuWasOpen = navigation.classList.contains('open');
  closeMenu();
  if (menuWasOpen) menuButton.focus();
});
window.matchMedia('(min-width: 1101px)').addEventListener('change', closeMenu);
if ('IntersectionObserver' in window) {
  document.querySelectorAll('.principles, .experience-grid, .photo-grid').forEach(group => {
    [...group.children].forEach((element, index) => element.style.setProperty('--reveal-delay', `${index * 110}ms`));
  });
  document.querySelectorAll('.hero-content > *').forEach((element, index) => {
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${index * 100}ms`);
  });
  document.documentElement.classList.add('motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  // Keyboard navigation must never leave a focused control visually hidden.
  document.addEventListener('focusin', event => event.target.closest('.reveal')?.classList.add('visible'));
}
const layers = [...document.querySelectorAll('.parallax')];
let scheduled = false;
let scrollRange = Math.max(1, document.documentElement.scrollHeight - innerHeight);
let parallaxGeometry = [];
// No celular, WhatsApp aparece após 40% da abertura. No desktop, usa-se o link do cabeçalho.
const floatingWhatsapp = document.querySelector('.whatsapp-float');
const openingSection = document.querySelector('.hero');
function measureScrollGeometry() {
  scrollRange = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  parallaxGeometry = layers.map(layer => {
    const bounds = layer.parentElement.getBoundingClientRect();
    const top = bounds.top + window.scrollY;
    return { layer, top, bottom: top + bounds.height, speed: Number(layer.dataset.speed) || 0 };
  });
  scheduleScroll();
}
function updateScroll() {
  floatingWhatsapp.hidden = window.innerWidth > 700 || window.scrollY < openingSection.offsetHeight * .4;
  header.classList.toggle('scrolled', window.scrollY > 80);
  header.style.setProperty('--reading-progress', scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 0);
  parallaxGeometry.forEach(({layer, top, bottom, speed}) => {
    if (reducedMotion.matches || window.innerWidth <= 700) { layer.style.transform = ''; return; }
    if (bottom > window.scrollY && top < window.scrollY + innerHeight) {
      layer.style.transform = `translate3d(0,${(window.scrollY - top) * speed}px,0)`;
    }
  });
  scheduled = false;
}
function scheduleScroll() { if(!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }
window.addEventListener('scroll', scheduleScroll, {passive:true});
window.addEventListener('resize', measureScrollGeometry, {passive:true});
window.addEventListener('load', measureScrollGeometry, {once:true});
reducedMotion.addEventListener('change', scheduleScroll);
measureScrollGeometry();
updateScroll();
const experiences = {
  datas: {title:'Datas comemorativas', description:'Roteiros exclusivos para celebrar datas especiais na montanha. Consulte as possibilidades com a Pyrenaica.'},
  namorados: {title:'Dia dos Namorados', description:'Uma experiência a dois na montanha para celebrar o Dia dos Namorados. Consulte as possibilidades com a Pyrenaica.'},
  'na-sua-data': {title:'Roteiros na sua data', description:'Planeje uma saída em uma data que combine com seu grupo. A equipe pode orientar sobre as opções e a disponibilidade.'},
  acompanhamento: {title:'Acompanhamento fotográfico', description:'Um olhar fotográfico durante a experiência na montanha. Consulte a Pyrenaica para conhecer o formato do acompanhamento.'}
};
// ----- TEXTO DE EXEMPLO DOS SERVIÇOS
// Quatro parágrafos para testar o layout; substituir pelo conteúdo definitivo.
const experienceParagraphs = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent vitae nibh vitae justo facilisis tincidunt. Integer feugiat, sapien sit amet viverra consequat, lorem arcu posuere ligula, non faucibus neque velit sed massa. Suspendisse potenti. Sed quis lectus at augue consequat dignissim. Curabitur vitae turpis vel nibh tempus posuere. Donec interdum, metus sed pretium fermentum, neque tortor vestibulum erat, vel ullamcorper sem neque vitae est.',
  'Aliquam erat volutpat. Nulla facilisi. Maecenas consectetur, est vitae tincidunt consequat, lacus massa pretium mauris, id suscipit lectus libero nec augue. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Fusce faucibus augue sed risus consequat, ut facilisis sapien pellentesque. Aenean in nunc at nisl dignissim elementum. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Proin vitae sem at lacus malesuada tempus.',
  'Vestibulum sed arcu sed sapien eleifend consequat. Vivamus porta augue vitae dolor posuere, non convallis massa sollicitudin. Nunc tincidunt, erat quis vulputate imperdiet, tortor lorem commodo ipsum, nec tincidunt turpis tellus sed magna. Nam hendrerit ante a mi volutpat, sit amet faucibus elit facilisis. Quisque commodo sem sed libero ornare, vitae consequat enim tristique. Duis placerat lorem sit amet risus egestas, ut fermentum neque faucibus. Integer consequat tellus at sapien tincidunt, vel viverra massa consectetur.',
  'Donec aliquet lacus quis sapien tincidunt, quis pretium augue pellentesque. Ut condimentum libero ut ligula interdum, vitae viverra erat gravida. Mauris volutpat, enim sed tincidunt placerat, neque velit ullamcorper arcu, eget interdum lorem quam vitae risus. Sed blandit magna vitae ipsum gravida, non molestie mi scelerisque. In hac habitasse platea dictumst. Etiam tincidunt sem eu mauris viverra, a vulputate elit sodales. Cras a ligula id lacus tincidunt imperdiet. Nam posuere neque ut arcu volutpat, in interdum lorem consectetur.'
];

const experienceDialog = document.querySelector('#experience-dialog');
experienceDialog.setAttribute('aria-labelledby','dialog-title');
// Mantém o modal proporcional à área de conteúdo, mesmo ao redimensionar a tela.
function sizeExperienceDialog() {
  const contentWidth = document.querySelector('.experience-grid').getBoundingClientRect().width;
  document.querySelectorAll('.content-modal').forEach(dialog => dialog.style.setProperty('--experience-modal-width', `${contentWidth * .75}px`));
}
window.addEventListener('resize', sizeExperienceDialog);
sizeExperienceDialog();

let pageScrollBeforeDialog = 0;
function openDialog(dialog) {
  pageScrollBeforeDialog = window.scrollY;
  document.body.style.top = `-${pageScrollBeforeDialog}px`;
  document.body.classList.add('locked');
  dialog.showModal();
}
const routeDialog = document.querySelector('#route-dialog');
// Conteúdo-base do Condoriri adaptado da ficha de referência indicada pelo cliente.
const condoririRoute = {
  intro: 'Onze dias entre a Cordilheira Real e o Lago Titicaca, com aclimatação, trilhas de altitude e encontros com a cultura andina.',
  facts: [
    ['Duração', '11 dias'],
    ['Altitude máxima', '5.421 m'],
    ['Grupo', '6 a 10 participantes'],
    ['Ponto de encontro', 'La Paz, Bolívia']
  ],
  body: `
    <section class="route-page-section route-detail-section" id="route-panel-about">
      <h3>Sobre a expedição</h3>
      <dl class="route-facts" id="route-facts"></dl>
      <p>A viagem começa em La Paz, onde os primeiros dias ajudam o grupo a se adaptar à altitude e conhecer a cidade. O percurso inclui uma caminhada no Chacaltaya antes de seguir para as montanhas da Cordilheira Real.</p>
      <p>No Condoriri, a trilha passa por vales e lagunas de alta montanha e inclui a ascensão de trekking ao Pico Áustria. Depois, a expedição segue para Copacabana e para a Isla del Sol, no Lago Titicaca, combinando paisagens andinas, história e cultura local.</p>
      <p>Os pernoites na montanha são em refúgios simples. Durante alguns dias não há banho e a conexão com celular é limitada.</p>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-days">
      <h3>Roteiro dia a dia</h3>
      <details class="route-section-disclosure">
        <summary><span class="route-disclosure-copy"><strong>Ver o roteiro completo</strong><small>11 dias de aclimatação, montanha e cultura andina</small></span><span class="route-disclosure-icon" aria-hidden="true"></span></summary>
        <div class="route-disclosure-content"><div class="route-itinerary">
        <details><summary>Dia 01 · Chegada a La Paz</summary><p>Recepção no aeroporto de El Alto, traslado à hospedagem e conversa inicial sobre a expedição.</p></details>
        <details><summary>Dia 02 · Aclimatação em La Paz</summary><p>Caminhadas leves pela cidade e visita a pontos históricos, dando tempo ao corpo para começar a adaptação à altitude.</p></details>
        <details><summary>Dia 03 · Teleférico e El Alto</summary><p>Passeio pelo teleférico, visita à feira de El Alto e tempo para conferir ou alugar os equipamentos necessários.</p></details>
        <details><summary>Dia 04 · Chacaltaya</summary><p>Caminhada de aclimatação na região do Chacaltaya, com vistas para o Huayna Potosí e a Cordilheira Real.</p></details>
        <details><summary>Dia 05 · Laguna Chiar Khota</summary><p>Traslado até o início da trilha e caminhada de aproximadamente 3,4 km até a área de refúgio junto à Laguna Chiar Khota.</p></details>
        <details><summary>Dia 06 · Pico Áustria</summary><p>Ascensão de trekking ao Pico Áustria, em um percurso de cerca de 3,6 km e ganho de elevação aproximado de 650 m.</p></details>
        <details><summary>Dia 07 · Laguna Tuni</summary><p>Travessia pelos vales do Condoriri, passando por um alto de montanha e pela Laguna Tuni. O percurso indicado é de cerca de 8 km, com pernoite em albergue.</p></details>
        <details><summary>Dia 08 · Copacabana e Isla del Sol</summary><p>Deslocamento até Copacabana e travessia de barco para a Isla del Sol, às margens do Lago Titicaca.</p></details>
        <details><summary>Dia 09 · Travessia da Isla del Sol</summary><p>Caminhada de norte a sul pela ilha, entre ruínas, comunidades locais, campos e mirantes para o lago e a Cordilheira Real.</p></details>
        <details><summary>Dia 10 · Retorno a La Paz</summary><p>Deslocamento de volta à capital boliviana e hospedagem antes do retorno.</p></details>
        <details><summary>Dia 11 · Retorno ao Brasil</summary><p>Dia reservado ao voo de volta. A extensão opcional ao Huayna Potosí é planejada separadamente.</p></details>
        </div></div>
      </details>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-investment">
      <h3>Investimento</h3>
      <div class="route-investment-summary"><div class="route-investment-copy"><span>Valor demonstrativo · por participante</span><strong>R$ 4.890</strong><p>Valor fictício para visualizar a apresentação. O preço final e as condições serão definidos pela Pyrenaica.</p></div><a class="route-investment-contact" id="route-investment-whatsapp" href="https://wa.me/5541988116253" target="_blank" rel="noopener noreferrer">Consultar valores <span aria-hidden="true">↗</span></a></div>
      <div class="route-detail-columns">
        <section><h4>O que está incluído</h4><ul><li>Guias de montanha e guia local durante o trekking.</li><li>Traslados terrestres previstos e transporte de barco para a Isla del Sol.</li><li>Hospedagens em La Paz, refúgios no Condoriri e hostel na ilha.</li><li>Café da manhã nas hospedagens e refeições durante o trekking.</li><li>Equipe de apoio, taxas de acesso, logística de carga e plano de emergência.</li></ul></section>
        <section><h4>Custos à parte</h4><ul><li>Passagens aéreas internacionais.</li><li>Equipamentos pessoais e eventuais aluguéis.</li><li>Seguro médico e de viagem.</li><li>Refeições na cidade, noites extras, quarto individual e gorjetas.</li></ul></section>
      </div>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-gear">
      <h3>Equipamentos para levar ou alugar</h3>
      <div class="route-gear-grid">
        <section><h4>Essenciais</h4><ul><li>Mochila de ataque de 30 a 40 litros.</li><li>Bolsa duffel de aproximadamente 90 litros para a bagagem principal.</li><li>Saco de dormir com conforto próximo de -10 °C ou superior.</li><li>Bastões de trekking.</li></ul></section>
        <section><h4>Cabeça e proteção</h4><ul><li>Bandana tipo buff, óculos com proteção UV e gorro.</li><li>Boné ou chapéu.</li><li>Lanterna de cabeça e pilhas sobressalentes.</li><li>Protetor solar para rosto e lábios.</li></ul></section>
        <section><h4>Roupas</h4><ul><li>Camisetas sintéticas de manga longa e segunda pele.</li><li>Fleece e jaqueta de plumas para aquecimento.</li><li>Jaqueta impermeável e corta-vento.</li><li>Calça de trekking e camada térmica para as pernas.</li></ul></section>
        <section><h4>Pés, mãos e acessórios</h4><ul><li>Bota própria para trekking, meias técnicas e meias de lã.</li><li>Luvas de aquecimento e luvas impermeáveis.</li><li>Garrafa térmica e recipiente de boca larga.</li><li>Kit de higiene, primeiros socorros e cuidado com bolhas.</li><li>Celular ou câmera e carregador portátil.</li></ul></section>
      </div>
      <p>A equipe pode orientar a escolha e o aluguel de equipamentos em La Paz. A lista definitiva deve ser confirmada antes da viagem.</p>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-faq">
      <h3>Perguntas frequentes</h3>
      <details class="route-section-disclosure">
        <summary><span class="route-disclosure-copy"><strong>Consultar perguntas frequentes</strong><small>Respostas para preparar sua expedição</small></span><span class="route-disclosure-icon" aria-hidden="true"></span></summary>
        <div class="route-disclosure-content"><div class="route-itinerary">
        <details><summary>Quais documentos preciso levar?</summary><p>Passaporte ou RG em bom estado e dentro do prazo recomendado para viagens internacionais. A página também recomenda certificado internacional de vacinação contra febre amarela.</p></details>
        <details><summary>As passagens aéreas estão incluídas?</summary><p>Não. O voo até La Paz é responsabilidade de cada participante; a equipe da referência ajuda na escolha dos voos.</p></details>
        <details><summary>Qual é o aeroporto de chegada?</summary><p>O aeroporto de El Alto, em La Paz. O primeiro dia é reservado para chegada e traslado à hospedagem.</p></details>
        <details><summary>Como são as hospedagens?</summary><p>Em La Paz, hotel ou hostel; no Condoriri, refúgios simples; e na Isla del Sol, hostel. Noites extras e quarto individual podem ter custos adicionais.</p></details>
        <details><summary>Como são as refeições?</summary><p>O café da manhã está previsto nas hospedagens e as refeições durante o trekking. Almoços e jantares na cidade ficam por conta do viajante.</p></details>
        <details><summary>Como é o clima?</summary><p>As temperaturas variam com a estação e a altitude. A ficha recomenda roupas para frio intenso, noites geladas e forte exposição ao sol; pode haver neve na região do Condoriri.</p></details>
        <details><summary>Qual é a dificuldade do trekking?</summary><p>A referência o descreve como fácil a moderado em esforço, com a altitude como fator importante. É recomendado bom preparo físico; experiência em trekkings longos ajuda.</p></details>
        <details><summary>É obrigatório contratar seguro?</summary><p>Sim. A referência exige seguro médico ou de viagem válido durante o período da expedição.</p></details>
        <details><summary>Vamos acampar? Há banho nos refúgios?</summary><p>Os pernoites são em refúgios simples. Nos primeiros dias de trekking não há banho; a ficha indica banho quente no albergue Tuni e na Isla del Sol.</p></details>
        <details><summary>Quanto de água devo carregar?</summary><p>A recomendação é caminhar com pelo menos 2 litros. A equipe local abastece os recipientes com água potável durante o trekking.</p></details>
        <details><summary>Haverá internet e sinal de celular?</summary><p>O sinal é limitado na maior parte da trilha. A ficha indica alguns pontos de conexão no albergue Tuni e na Isla del Sol.</p></details>
        <details><summary>Posso alugar equipamentos na Bolívia?</summary><p>Sim. A ficha reserva tempo em La Paz para aluguel e conferência dos equipamentos necessários.</p></details>
        </div></div>
      </details>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-departures">
      <h3>Próximas saídas</h3>
      <article class="route-departure-card"><span>Saída anunciada na página usada como referência</span><strong>19 a 29 de junho de 2027</strong><p>Confirme com a Pyrenaica se esta data e a disponibilidade de vagas se aplicam à expedição da agência.</p></article>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-info">
      <h3>Informações da expedição</h3>
      <dl class="route-info-list"><div><dt>Duração</dt><dd>11 dias, incluindo ida e volta ao Brasil</dd></div><div><dt>Atividade</dt><dd>Caminhada de média duração em altitude</dd></div><div><dt>Altitude máxima</dt><dd>5.421 m</dd></div><div><dt>Participantes</dt><dd>Mínimo 6 · máximo 10</dd></div><div><dt>Ponto de encontro</dt><dd>La Paz, Bolívia</dd></div><div><dt>Voo internacional</dt><dd>Não incluído</dd></div></dl>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-difficulty">
      <h3>Dificuldade e preparação</h3>
      <p>A classificação da página é nível 8 — iniciação em alta montanha. O esforço físico é descrito como fácil a moderado, mas a altitude exige adaptação progressiva e atenção ao próprio ritmo.</p>
      <p>É recomendado bom preparo físico e cardiorrespiratório. Experiência em trekkings longos é desejável. A pessoa deve estar confortável com refúgios simples, noites frias, poucos banhos e acesso limitado à internet.</p>
      <p>O grupo passa alguns dias aclimatando em La Paz antes de iniciar o trekking. Seguro de viagem é obrigatório na ficha de referência.</p>
    </section>
    <section class="route-page-section route-detail-section" id="route-panel-gallery">
      <h3>Galeria de fotos</h3>
      <div class="route-photo-gallery"></div>
    </section>
  `
};
function replaceSectionParagraphs(section, value, markerSelector = 'h3') {
  const paragraphs = String(value).split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
  section.querySelectorAll(':scope > p').forEach(paragraph => paragraph.remove());
  const marker = section.querySelector(markerSelector);
  const fragment = document.createDocumentFragment();
  paragraphs.forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    fragment.append(paragraph);
  });
  marker?.after(fragment);
}
function textList(list, value) {
  list.replaceChildren(...String(value).split(/\r?\n/).map(text => text.trim()).filter(Boolean).map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
}
// Galeria do roteiro com navegação por setas, miniaturas e gesto de toque.
function renderRouteGallery(gallery, photos, title) {
  gallery.innerHTML = `
    <div class="route-gallery-stage">
      <figure><img alt="" decoding="async"><figcaption></figcaption></figure>
      <button type="button" class="route-gallery-arrow route-gallery-prev" aria-label="Foto anterior">←</button>
      <button type="button" class="route-gallery-arrow route-gallery-next" aria-label="Próxima foto">→</button>
    </div>
    <div class="route-gallery-footer"><span class="route-gallery-count" aria-live="polite"></span><div class="route-gallery-thumbs" aria-label="Selecionar foto"></div></div>`;
  const stage = gallery.querySelector('.route-gallery-stage');
  const image = stage.querySelector('img');
  const caption = stage.querySelector('figcaption');
  const thumbs = gallery.querySelector('.route-gallery-thumbs');
  const count = gallery.querySelector('.route-gallery-count');
  let index = 0;
  const buttons = photos.map((photo, number) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-gallery-thumb';
    button.setAttribute('aria-label', `Mostrar foto ${number + 1}`);
    const thumbnail = document.createElement('img');
    thumbnail.src = photo.file;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    button.append(thumbnail);
    button.addEventListener('click', () => show(number));
    thumbs.append(button);
    return button;
  });
  function show(number) {
    if (!photos.length) return;
    index = (number + photos.length) % photos.length;
    const photo = photos[index];
    image.src = photo.file;
    image.alt = photo.caption || `Foto ${index + 1} do roteiro ${title}`;
    caption.textContent = photo.caption || '';
    caption.hidden = !photo.caption;
    count.textContent = `${index + 1} / ${photos.length}`;
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    const active = buttons[index];
    if (active.offsetLeft < thumbs.scrollLeft || active.offsetLeft + active.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth) {
      thumbs.scrollTo({ left: active.offsetLeft, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }
  }
  gallery.querySelector('.route-gallery-prev').addEventListener('click', () => show(index - 1));
  gallery.querySelector('.route-gallery-next').addEventListener('click', () => show(index + 1));
  gallery.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  };
  let touchStart = null;
  stage.ontouchstart = event => { touchStart = event.changedTouches[0].clientX; };
  stage.ontouchend = event => {
    if (touchStart === null) return;
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 45) show(index + (distance < 0 ? 1 : -1));
    touchStart = null;
  };
  stage.querySelectorAll('.route-gallery-arrow').forEach(button => { button.hidden = photos.length < 2; });
  show(0);
}
function openRouteDetails(card) {
  const title = card.querySelector('.event-description h4').textContent.trim();
  const day = card.querySelector('.event-date strong').textContent.trim();
  const month = card.querySelector('.event-date > span').textContent.trim();
  const routeType = card.dataset.tourType === 'international' ? 'EXPEDIÇÃO INTERNACIONAL' : 'ROTEIRO NACIONAL';
  const departure = window.PYRENAICA_CONTENT?.departures?.find(item => String(item.id) === card.dataset.departureId);
  // O conteúdo de referência só serve para a prévia sem dados do painel; roteiros novos começam vazios.
  const detail = condoririRoute;
  const cover = card.querySelector('.calendar-event-photo');
  document.querySelector('#route-category').textContent = routeType;
  document.querySelector('#route-dialog-title').textContent = title;
  const monthNames = { JAN: 'janeiro', FEV: 'fevereiro', MAR: 'março', ABR: 'abril', MAI: 'maio', JUN: 'junho', JUL: 'julho', AGO: 'agosto', SET: 'setembro', OUT: 'outubro', NOV: 'novembro', DEZ: 'dezembro' };
  const monthName = monthNames[month] || month.toLowerCase();
  const year = departure?.year ? ` de ${departure.year}` : '';
  document.querySelector('#route-date').textContent = `${day} de ${monthName}${year}`;
  const difficultyMeter = document.querySelector('#route-difficulty-meter');
  const storedDifficulty = String(departure?.difficulty ?? '').trim();
  const difficultyValue = departure && /^(?:[0-9]|10)$/.test(storedDifficulty) ? Number(storedDifficulty) : null;
  const difficultyText = departure ? (difficultyValue === null ? '' : `${difficultyValue}/10`) : 'Nível 8';
  const difficultyDescription = difficultyMeter.querySelector('.route-difficulty-description');
  const difficultyDescriptionText = departure ? (departure.difficulty_description || '') : 'Iniciação em alta montanha';
  difficultyMeter.hidden = Boolean(departure) && !difficultyText && !difficultyDescriptionText;
  difficultyMeter.querySelector('strong').textContent = difficultyText;
  difficultyDescription.textContent = difficultyDescriptionText;
  difficultyDescription.hidden = !difficultyDescriptionText;
  const difficultyLevel = difficultyValue === null ? (departure ? 0 : 8) : Math.min(10, Math.max(0, difficultyValue));
  difficultyMeter.querySelectorAll('.route-difficulty-bars i').forEach((bar, index) => bar.classList.toggle('active', index < difficultyLevel));
  document.querySelector('#route-details').innerHTML = detail.body;
  // Cada abertura cria novamente as seções, evitando estados da expedição anterior.
  document.querySelector('#route-intro').textContent = departure ? (departure.summary || '') : detail.intro;
  const aboutSection = document.querySelector('#route-panel-about');
  if (departure) {
    replaceSectionParagraphs(aboutSection, departure.about_text || '', '#route-facts');
    aboutSection.hidden = !departure.about_text && !departure.info_text;
  }
  if (departure) {
    const itinerary = document.querySelector('#route-panel-days .route-itinerary');
    itinerary.replaceChildren(...String(departure.itinerary_text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line, index) => {
      const [dayLabel, titleLabel, ...descriptionParts] = line.split('|').map(part => part.trim());
      const item = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = titleLabel ? `${dayLabel} · ${titleLabel}` : dayLabel || `Dia ${index + 1}`;
      const description = document.createElement('p');
      description.textContent = descriptionParts.join(' | ');
      item.append(summary, description);
      return item;
    }));
    const dayDisclosure = document.querySelector('#route-panel-days .route-section-disclosure');
    dayDisclosure.hidden = !departure.itinerary_text;
    document.querySelector('#route-panel-days').hidden = !departure.itinerary_text;
    const dayDescription = dayDisclosure.querySelector('.route-disclosure-copy small');
    if (dayDescription) dayDescription.textContent = departure.itinerary_text ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.' : '';
  }
  const investmentColumns = document.querySelectorAll('#route-panel-investment .route-detail-columns section ul');
  if (departure) {
    if (investmentColumns[0]) textList(investmentColumns[0], departure.included_text || '');
    if (investmentColumns[1]) textList(investmentColumns[1], departure.excluded_text || '');
    investmentColumns.forEach(list => { list.closest('section').hidden = !list.children.length; });
    document.querySelector('#route-panel-investment').hidden = !departure.price && !departure.included_text && !departure.excluded_text;
  }
  if (departure) {
    const gearGrid = document.querySelector('#route-panel-gear .route-gear-grid');
    gearGrid.replaceChildren();
    if (departure.gear_text) {
      const listSection = document.createElement('section');
      const listHeading = document.createElement('h4');
      listHeading.textContent = 'Lista de equipamentos';
      const list = document.createElement('ul');
      textList(list, departure.gear_text);
      listSection.append(listHeading, list);
      gearGrid.append(listSection);
    }
    document.querySelector('#route-panel-gear > p')?.remove();
    document.querySelector('#route-panel-gear').hidden = !departure.gear_text;
  }
  if (departure) {
    const faqList = document.querySelector('#route-panel-faq .route-itinerary');
    faqList.replaceChildren(...String(departure.faq_text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [questionText, ...answerParts] = line.split('|').map(part => part.trim());
      const item = document.createElement('details');
      const question = document.createElement('summary');
      question.textContent = questionText;
      const answer = document.createElement('p');
      answer.textContent = answerParts.join(' | ');
      item.append(question, answer);
      return item;
    }));
    document.querySelector('#route-panel-faq .route-section-disclosure').hidden = !departure.faq_text;
    document.querySelector('#route-panel-faq').hidden = !departure.faq_text;
  }
  if (departure) {
    const information = document.querySelector('#route-panel-info .route-info-list');
    const items = String(departure.info_text || '').split(/\r?\n/).map(line => line.split('|').map(part => part.trim())).filter(parts => parts[0]);
    information.replaceChildren(...items.map(([label, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value || '';
      row.append(term, description);
      return row;
    }));
    document.querySelector('#route-panel-info').hidden = !items.length;
  }
  if (departure) {
    const difficultySection = document.querySelector('#route-panel-difficulty');
    replaceSectionParagraphs(difficultySection, departure.preparation_text || '');
    difficultySection.hidden = !departure.preparation_text && !departure.difficulty;
  }
  const investmentAmount = routeDialog.querySelector('.route-investment-copy strong');
  if (investmentAmount) investmentAmount.textContent = departure ? (departure.price || '') : 'R$ 4.890';
  const investmentCopy = routeDialog.querySelector('.route-investment-copy');
  if (departure) {
    const priceLabel = investmentCopy.querySelector('span');
    const priceNote = investmentCopy.querySelector('p');
    if (priceLabel) { priceLabel.textContent = departure.price ? 'Lorem ipsum dolor sit amet' : ''; priceLabel.hidden = !departure.price; }
    if (priceNote) { priceNote.textContent = departure.price ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.' : ''; priceNote.hidden = !departure.price; }
  }
  const facts = departure ? [] : detail.facts;
  const factsList = document.querySelector('#route-facts');
  factsList.replaceChildren(...facts.map(([label, value]) => {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    item.append(term, description);
    return item;
  }));
  const nextDeparture = document.querySelector('#route-panel-departures .route-departure-card');
  if (departure && nextDeparture) {
    nextDeparture.querySelector('span').textContent = '';
    nextDeparture.querySelector('strong').textContent = `${day} de ${monthName}${year}`;
    nextDeparture.querySelector('p').textContent = '';
  }
  const modalCover = document.querySelector('#route-cover-image');
  modalCover.src = cover.currentSrc || cover.src;
  modalCover.alt = cover.alt || `Paisagem do roteiro ${title}`;
  let photos = [];
  try { photos = JSON.parse(departure?.gallery_json || '[]'); } catch {}
  if (!Array.isArray(photos)) photos = [];
  photos = photos.filter(photo => photo && typeof photo.file === 'string' && photo.file.startsWith('assets/') && !photo.file.includes('..'));
  // Enquanto não há galeria própria, aproveita os registros do blog com o mesmo nome.
  if (!photos.length) {
    const normalizeTitle = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
    const relatedPost = window.PYRENAICA_CONTENT?.blogPosts?.find(post => normalizeTitle(post.title) === normalizeTitle(title));
    const relatedPhotos = Array.isArray(relatedPost?.gallery) ? relatedPost.gallery : [];
    // Imagens de demonstração usadas até a equipe cadastrar a galeria própria.
    const samples = ['assets/fotos/IMG_8358.jpg', 'assets/fotos/_MG_5642.jpg', 'assets/fotos/IMG_0991.jpg', 'assets/fotos/IMG_7789.JPG'];
    photos = [{ file: departure?.image_path || modalCover.getAttribute('src'), caption: 'Foto 1' }, ...relatedPhotos, ...samples.map(file => ({ file }))]
      .filter(photo => photo && typeof photo.file === 'string' && photo.file.startsWith('assets/') && !photo.file.includes('..'));
    const seen = new Set();
    photos = photos.filter(photo => {
      const key = new URL(photo.file, document.baseURI).href;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 4);
  }
  if (!photos.length && modalCover.src) photos = [{ file: modalCover.src, caption: title }];
  const gallery = document.querySelector('#route-panel-gallery .route-photo-gallery');
  renderRouteGallery(gallery, photos, title);
  document.querySelector('#route-panel-gallery').hidden = !photos.length;
  document.querySelectorAll('.route-section-nav a').forEach(link => {
    const section = routeDialog.querySelector(link.getAttribute('href'));
    link.hidden = !section || section.hidden;
  });
  const contact = document.querySelector('#route-whatsapp');
  const url = new URL(contact.href);
  url.searchParams.set('text', `Olá! Gostaria de receber mais informações sobre ${title} (${day} de ${month}).`);
  contact.href = url.href;
  const investmentContact = document.querySelector('#route-investment-whatsapp');
  if (investmentContact) investmentContact.href = url.href;
  openDialog(routeDialog);
  routeDialog.scrollTop = 0;
  updateRouteNavigation();
}
// Os atalhos rolam apenas o modal e mantêm a página e a URL no lugar.
document.querySelector('.route-section-nav')?.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  const section = routeDialog.querySelector(link.getAttribute('href'));
  if (!section) return;
  event.preventDefault();
  const disclosure = section.querySelector('.route-section-disclosure');
  if (disclosure) disclosure.open = true;
  const heading = section.querySelector('h3');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  const toolbar = routeDialog.querySelector('.route-modal-toolbar');
  const toolbarHeight = getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight : 0;
  routeDialog.scrollTo({ top: routeDialog.scrollTop + section.getBoundingClientRect().top - routeDialog.getBoundingClientRect().top - toolbarHeight - 16, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});
// Destaca a seção visível na barra fixa durante a leitura.
let routeScrollFrame = 0;
function updateRouteNavigation() {
  routeScrollFrame = 0;
  if (!routeDialog?.open) return;
  const toolbar = routeDialog.querySelector('.route-modal-toolbar');
  const close = routeDialog.querySelector('.dialog-close');
  const sticky = getComputedStyle(toolbar).position === 'sticky';
  const isStuck = sticky && toolbar.getBoundingClientRect().top <= routeDialog.getBoundingClientRect().top + routeDialog.clientTop + 1;
  const closeContainer = isStuck ? toolbar : routeDialog;
  if (close.parentElement !== closeContainer) {
    const wasFocused = document.activeElement === close;
    if (isStuck) toolbar.append(close);
    else routeDialog.prepend(close);
    if (wasFocused) close.focus({ preventScroll: true });
  }
  toolbar.classList.toggle('is-stuck', isStuck);
  const links = [...toolbar.querySelectorAll('a:not([hidden])')];
  const boundary = sticky ? toolbar.getBoundingClientRect().bottom + 24 : routeDialog.getBoundingClientRect().top + 24;
  let current = null;
  links.forEach(link => {
    const section = routeDialog.querySelector(link.getAttribute('href'));
    if (section && section.getBoundingClientRect().top <= boundary) current = link;
  });
  if (routeDialog.scrollTop > 0 && routeDialog.scrollHeight - routeDialog.scrollTop - routeDialog.clientHeight < 3) current = links.at(-1);
  toolbar.querySelectorAll('a').forEach(link => {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
routeDialog?.addEventListener('scroll', () => {
  if (!routeScrollFrame) routeScrollFrame = requestAnimationFrame(updateRouteNavigation);
}, { passive: true });
window.addEventListener('resize', updateRouteNavigation);
document.querySelectorAll('.calendar-event-clickable').forEach(card => {
  card.addEventListener('click', () => openRouteDetails(card));
  card.addEventListener('keydown', event => {
    if (event.target !== card || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    openRouteDetails(card);
  });
});
document.querySelector('[data-about-dialog]')?.addEventListener('click', event => {
  event.preventDefault();
  openDialog(document.querySelector('#about-dialog'));
  document.querySelector('#about-dialog').scrollTop = 0;
});
document.querySelectorAll('[data-experience]').forEach(button => button.addEventListener('click', () => {
  if (button.closest('#navigation')) closeMenu();
  const defaultContent = experiences[button.dataset.experience];
  const cardNumber = {datas:1, namorados:2, 'na-sua-data':3, acompanhamento:4}[button.dataset.experience];
  const managedContent = window.PYRENAICA_CONTENT?.sectionContent || {};
  const contentPrefix = `experiencias.card${cardNumber}_modal_`;
  const getManaged = (field, fallback) => managedContent[contentPrefix + field] || fallback;
  const content = {
    ...defaultContent,
    title: getManaged('title', defaultContent.title),
    description: getManaged('description', defaultContent.description),
    paragraphs: experienceParagraphs.map((text, index) => getManaged(`paragraph${index + 1}`, text)),
    photo: getManaged('photo', 'assets/fotos/DJI_0046.JPG')
  };
  const title = button.dataset.experienceTitle || content.title;
  document.querySelector('#dialog-title').textContent = title;
  const story = document.querySelector('#dialog-description');
  const storyNodes = [];
  content.paragraphs.forEach((text, index) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = index === 0 ? `${content.description} ${text}` : text;
    storyNodes.push(paragraph);
    if (index === 1) {
      const figure = document.createElement('figure');
      const photo = document.createElement('img');
      photo.src = content.photo;
      photo.alt = 'Vista de uma crista rochosa entre montanhas e nuvens';
      photo.width = 1200;
      photo.height = 675;
      photo.decoding = 'async';
      figure.append(photo);
      storyNodes.push(figure);
    }
  });
  story.replaceChildren(...storyNodes);
  const contact = document.querySelector('#experience-whatsapp');
  const url = new URL(contact.href);
  url.searchParams.set('text', `Olá! Gostaria de saber mais sobre ${title.toLowerCase()} da Pyrenaica.`);
  contact.href = url.href;
  sizeExperienceDialog();
  openDialog(experienceDialog);
  experienceDialog.scrollTop = 0;
}));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (document.querySelector('dialog[open]')) return;
    document.body.classList.remove('locked');
    document.body.style.removeProperty('top');
    window.scrollTo({ top: pageScrollBeforeDialog, behavior: 'instant' });
  });
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Type filters show matching departures while preserving the calendar's month headings.
const calendarMonths = [...document.querySelectorAll('[data-calendar-month]')];
const calendarTourTypeButtons = [...document.querySelectorAll('[data-calendar-tour-filter]')];
let activeTourType = 'all';
let activeCalendarCategory = '';
let activeCalendarCategoryLabel = '';
const categoryNotice = document.createElement('div');
categoryNotice.className = 'calendar-category-notice';
categoryNotice.hidden = true;
categoryNotice.setAttribute('aria-live', 'polite');
const categoryNoticeText = document.createElement('span');
const clearCategoryButton = document.createElement('button');
clearCategoryButton.type = 'button';
clearCategoryButton.textContent = 'Ver todas as saídas';
categoryNotice.append(categoryNoticeText, clearCategoryButton);
document.querySelector('.calendar-filters')?.after(categoryNotice);
const calendarObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.calendar-event').forEach((event, index) => {
      event.style.setProperty('--event-delay', `${index * 85}ms`);
      event.classList.add('calendar-enter');
    });
    calendarObserver.unobserve(entry.target);
  });
}, {threshold: .12}) : null;
calendarMonths.forEach(month => calendarObserver?.observe(month));
function updateCalendarFilters() {
  let visibleTotal = 0;
  calendarMonths.forEach(month => {
    let visibleInMonth = 0;
    month.querySelectorAll('.calendar-event').forEach(event => {
      const matchesType = activeTourType === 'all' || event.dataset.tourType === activeTourType;
      const matchesCategory = !activeCalendarCategory || event.dataset.menuCategory === activeCalendarCategory;
      event.hidden = !(matchesType && matchesCategory);
      if (matchesType && matchesCategory) visibleInMonth += 1;
    });
    visibleTotal += visibleInMonth;
    month.hidden = visibleInMonth === 0;
  });
  categoryNotice.hidden = !activeCalendarCategory;
  categoryNoticeText.textContent = activeCalendarCategory
    ? (visibleTotal ? `Exibindo ${activeCalendarCategoryLabel}` : `Ainda não há saídas cadastradas para ${activeCalendarCategoryLabel}.`)
    : '';
  measureScrollGeometry();
}
function setTourTypeFilter(type) {
  activeTourType = type;
  activeCalendarCategory = '';
  activeCalendarCategoryLabel = '';
  calendarTourTypeButtons.forEach(button => {
    const selected = button.dataset.calendarTourFilter === type;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}
calendarTourTypeButtons.forEach(button => button.addEventListener('click', () => {
  setTourTypeFilter(button.dataset.calendarTourFilter);
  updateCalendarFilters();
}));
clearCategoryButton.addEventListener('click', () => {
  setTourTypeFilter('all');
  updateCalendarFilters();
});
navigation.querySelectorAll('[data-calendar-category]').forEach(link => link.addEventListener('click', () => {
  setTourTypeFilter('all');
  activeCalendarCategory = link.dataset.calendarCategory;
  activeCalendarCategoryLabel = link.textContent.trim();
  document.querySelector('.calendar-disclosure').open = true;
  updateCalendarFilters();
}));
navigation.querySelectorAll('[data-tour-filter]').forEach(link => link.addEventListener('click', () => {
  setTourTypeFilter(link.dataset.tourFilter);
  const disclosure = document.querySelector('.calendar-disclosure');
  disclosure.open = true;
  updateCalendarFilters();
}));
updateCalendarFilters();

// Recalculate reading progress after the calendar changes the page height.
document.querySelector('.calendar-disclosure')?.addEventListener('toggle', measureScrollGeometry);

// Carrossel do blog com início e fim definidos.
const memoryTrack = document.querySelector('#memory-track');
if (memoryTrack && memoryTrack.children.length) {
  // Clarão suave na saída: volta ao tom original e cancela se o mouse retornar.
  memoryTrack.querySelectorAll('.memory-card').forEach(card => {
    card.addEventListener('pointerenter', () => card.classList.remove('is-leaving'));
    card.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      card.classList.add('is-leaving');
    });
    card.addEventListener('animationend', event => {
      if (event.animationName === 'memoryExitWash') card.classList.remove('is-leaving');
    });
  });

  const controls = [...document.querySelectorAll('[data-memory-direction]')];
  function updateMemoryControls() {
    const end = Math.max(0, memoryTrack.scrollWidth - memoryTrack.clientWidth);
    controls.forEach(button => {
      button.disabled = Number(button.dataset.memoryDirection) < 0
        ? memoryTrack.scrollLeft <= 2
        : memoryTrack.scrollLeft >= end - 2;
    });
  }
  function moveMemory(direction) {
    const step = memoryTrack.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(memoryTrack).gap) || 0);
    memoryTrack.scrollBy({left:direction * step, behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  }
  controls.forEach(button => {
    button.addEventListener('click', () => moveMemory(Number(button.dataset.memoryDirection)));
  });
  memoryTrack.addEventListener('scroll', updateMemoryControls, {passive:true});
  memoryTrack.addEventListener('keydown', event => {
    if (event.target !== memoryTrack || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveMemory(event.key === 'ArrowRight' ? 1 : -1);
  });
  window.addEventListener('resize', updateMemoryControls);
  memoryTrack.scrollTo({left:0, behavior:'instant'});
  updateMemoryControls();
}

// ----- BLOG — leitura das publicações e links diretos
const memoryDialog = document.querySelector('#memory-dialog');
let closingBlogFromNavigation = false;
function openBlogEntry(index, updateUrl = true) {
  const entry = archiveEntries[index];
  if (!entry) return;
  document.querySelector('#memory-dialog-title').textContent = entry.name;
  document.querySelector('#memory-date').textContent = entry.date || '';
  const cover = document.querySelector('#memory-cover');
  const coverPhoto = entry.photos[0];
  const coverPath = entry.cover || coverPhoto?.file || '';
  cover.hidden = !coverPath;
  if (coverPath) cover.src = coverPath;
  else cover.removeAttribute('src');
  cover.alt = coverPhoto?.caption || entry.name;
  const excerpt = document.querySelector('#memory-excerpt');
  excerpt.textContent = entry.excerpt || '';
  excerpt.hidden = !entry.excerpt;
  const story = document.querySelector('#memory-story');
  story.replaceChildren(...entry.story.map(text => {
    const paragraph = document.createElement('p'); paragraph.textContent = text; return paragraph;
  }));
  const gallery = document.querySelector('#memory-gallery');
  document.querySelector('#memory-gallery-heading').hidden = !entry.photos.length;
  gallery.replaceChildren(...entry.photos.map(({file, caption}) => {
    const figure = document.createElement('figure');
    const photo = document.createElement('img');
    photo.src = file;
    photo.alt = caption; photo.loading = 'lazy'; photo.decoding = 'async';
    const label = document.createElement('figcaption'); label.textContent = caption;
    figure.append(photo, label); return figure;
  }));
  const video = document.querySelector('#memory-video');
  document.querySelector('#memory-film').hidden = !entry.video;
  if (entry.video) {
    video.src = entry.video;
    video.poster = cover.src;
  }
  if (!memoryDialog.open) openDialog(memoryDialog);
  memoryDialog.scrollTop = 0;
  if (updateUrl && entry.id) {
    history.pushState({pyrenaicaBlog:true}, '', `#publicacao-${entry.id}`);
  }
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-memory]');
  if (button) openBlogEntry(Number(button.dataset.memory));
});
function syncBlogLocation() {
  const match = location.hash.match(/^#publicacao-(\d+)$/);
  const index = match ? archiveEntries.findIndex(entry => String(entry.id) === match[1]) : -1;
  if (index >= 0) {
    if (!memoryDialog.open) document.querySelector('#blog')?.scrollIntoView({behavior:'instant'});
    openBlogEntry(index, false);
  } else if (memoryDialog.open) {
    closingBlogFromNavigation = true;
    memoryDialog.close();
  }
}
window.addEventListener('hashchange', syncBlogLocation);
syncBlogLocation();
memoryDialog.addEventListener('close', () => {
  const video = document.querySelector('#memory-video');
  video.pause(); video.removeAttribute('src'); video.load();
  if (closingBlogFromNavigation) {
    closingBlogFromNavigation = false;
  } else if (/^#publicacao-\d+$/.test(location.hash)) {
    if (history.state?.pyrenaicaBlog) history.back();
    else history.replaceState(null, '', '#blog');
  }
});
