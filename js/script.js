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
  trekking: {title:'Trekkings contemplativos', description:'Um convite para caminhar com presença, observar a paisagem e viver o percurso. Cada roteiro terá informações sobre duração, dificuldade, preparação e ponto de encontro.'},
  exclusivo: {title:'Roteiros exclusivos', description:'Experiências com a identidade da Pyrenaica. Em breve, você poderá conhecer os destinos, a proposta de cada viagem e os detalhes para planejar seu próximo caminho.'},
  foto: {title:'Expedições fotográficas', description:'O encontro entre a natureza e a fotografia faz parte da Pyrenaica. A proposta e o formato de cada expedição serão apresentados junto aos próximos roteiros.'}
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
  `
};
const generalRouteInfo = {
  intro: 'Esta ficha reúne as informações do roteiro selecionado. Os detalhes específicos serão preenchidos com o percurso e a logística definidos pela Pyrenaica.',
  facts: [
    ['Duração', 'A confirmar'],
    ['Dificuldade', 'A confirmar'],
    ['Altitude máxima', 'A confirmar'],
    ['Investimento', 'Consultar a equipe']
  ],
  body: '<section class="route-detail-section route-panel-generic"><h3>Sobre o passeio</h3><dl class="route-facts" id="route-facts"></dl><p>O roteiro detalhado, os pontos de interesse e o ritmo previsto serão apresentados quando as informações desta expedição forem definidas.</p></section><section class="route-detail-section route-panel-generic"><h3>Preparação e logística</h3><p>Dificuldade, duração, itens incluídos, equipamentos necessários e investimento serão informados junto à próxima saída.</p></section>'
};
function openRouteDetails(card) {
  const title = card.querySelector('.event-description h4').textContent.trim();
  const day = card.querySelector('.event-date strong').textContent.trim();
  const month = card.querySelector('.event-date > span').textContent.trim();
  const nextDate = card.querySelector('.event-description p').textContent.trim();
  const routeType = card.dataset.tourType === 'international' ? 'EXPEDIÇÃO INTERNACIONAL' : 'ROTEIRO NACIONAL';
  const detail = title.toLowerCase().includes('condoriri') ? condoririRoute : generalRouteInfo;
  const cover = card.querySelector('.calendar-event-photo');
  document.querySelector('#route-category').textContent = routeType;
  document.querySelector('#route-dialog-title').textContent = title;
  document.querySelector('#route-date').textContent = title.toLowerCase().includes('condoriri')
    ? 'La Paz · Cordilheira Real · Isla del Sol · 11 dias'
    : `Próxima saída: ${nextDate}`;
  const isCondoriri = title.toLowerCase().includes('condoriri');
  const difficultyMeter = document.querySelector('#route-difficulty-meter');
  difficultyMeter.hidden = !isCondoriri;
  difficultyMeter.querySelectorAll('.route-difficulty-bars i').forEach((bar, index) => bar.classList.toggle('active', index < 8));
  document.querySelector('#route-details').innerHTML = detail.body;
  document.querySelector('#route-intro').textContent = detail.intro;
  const facts = [...detail.facts];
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
  const modalCover = document.querySelector('#route-cover-image');
  modalCover.src = cover.currentSrc || cover.src;
  modalCover.alt = cover.alt || `Paisagem do roteiro ${title}`;
  const contact = document.querySelector('#route-whatsapp');
  const url = new URL(contact.href);
  url.searchParams.set('text', `Olá! Gostaria de receber mais informações sobre ${title} (${day} de ${month}).`);
  contact.href = url.href;
  const investmentContact = document.querySelector('#route-investment-whatsapp');
  if (investmentContact) investmentContact.href = url.href;
  openDialog(routeDialog);
  routeDialog.scrollTop = 0;
}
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
  const content = experiences[button.dataset.experience];
  const title = button.dataset.experienceTitle || content.title;
  document.querySelector('#dialog-title').textContent = title;
  const story = document.querySelector('#dialog-description');
  const storyNodes = [];
  experienceParagraphs.forEach((text, index) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = index === 0 ? `${content.description} ${text}` : text;
    storyNodes.push(paragraph);
    if (index === 1) {
      const figure = document.createElement('figure');
      const photo = document.createElement('img');
      photo.src = 'assets/fotos/DJI_0046.JPG';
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
// Galeria da seção 05: abre a fotografia selecionada e permite percorrer o acervo.
const photoButtons = [...document.querySelectorAll('.photo-grid [data-photo]')];
const photoDialog = document.querySelector('#photo-dialog');
const expandedPhoto = document.querySelector('#expanded-photo');
const photoCaption = document.querySelector('#photo-caption');
const photoCount = document.querySelector('#photo-count');
let activePhotoIndex = 0;

function showPhoto(index) {
  if (!photoButtons.length) return;
  activePhotoIndex = (index + photoButtons.length) % photoButtons.length;
  const button = photoButtons[activePhotoIndex];
  const image = button.querySelector('img');
  expandedPhoto.src = image.currentSrc || image.src;
  expandedPhoto.alt = image.alt;
  photoCaption.textContent = button.dataset.caption || 'Acervo Pyrenaica Expedições';
  photoCount.textContent = `${String(activePhotoIndex + 1).padStart(2, '0')} / ${String(photoButtons.length).padStart(2, '0')}`;
}

document.addEventListener('click', event => {
  const button = event.target.closest('.photo-grid [data-photo]');
  if (!button) return;
  activePhotoIndex = photoButtons.indexOf(button);
  showPhoto(activePhotoIndex);
  openDialog(photoDialog);
});
document.querySelector('#photo-previous')?.addEventListener('click', () => showPhoto(activePhotoIndex - 1));
document.querySelector('#photo-next')?.addEventListener('click', () => showPhoto(activePhotoIndex + 1));
document.addEventListener('keydown', event => {
  if (!photoDialog?.open) return;
  if (event.key === 'ArrowLeft') showPhoto(activePhotoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(activePhotoIndex + 1);
});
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

// Month filtering stays independent of the experience-category filters.
const calendarMonths = [...document.querySelectorAll('[data-calendar-month]')];
const monthButtons = [...document.querySelectorAll('[data-month]')];
let activeTourType = 'all';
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
  const activeMonthButton = monthButtons.find(button => button.getAttribute('aria-pressed') === 'true') || monthButtons[0];
  const selectedMonth = activeMonthButton.dataset.month;
  calendarMonths.forEach(month => {
    const matchesMonth = selectedMonth === 'all' || month.dataset.calendarMonth === selectedMonth;
    let visibleInMonth = 0;
    month.querySelectorAll('.calendar-event').forEach(event => {
      const matchesType = activeTourType === 'all' || event.dataset.tourType === activeTourType;
      event.hidden = !matchesType;
      if (matchesMonth && matchesType) visibleInMonth += 1;
    });
    month.hidden = !matchesMonth || visibleInMonth === 0;
  });
  measureScrollGeometry();
}
monthButtons.forEach(button => button.addEventListener('click', () => {
  monthButtons.forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  updateCalendarFilters();
}));
navigation.querySelectorAll('[data-tour-filter]').forEach(link => link.addEventListener('click', () => {
  activeTourType = link.dataset.tourFilter;
  monthButtons.forEach((button, index) => {
    const selected = index === 0;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  const disclosure = document.querySelector('.calendar-disclosure');
  disclosure.open = true;
  updateCalendarFilters();
}));
updateCalendarFilters();

// Recalculate reading progress after the calendar changes the page height.
document.querySelector('.calendar-disclosure')?.addEventListener('toggle', measureScrollGeometry);

// Duplicate visual sets keep touch scrolling and both arrows continuous.
const memoryTrack = document.querySelector('#memory-track');
if (memoryTrack) {
  const originals = [...memoryTrack.children];
  const count = originals.length;
  function copySet() {
    const fragment = document.createDocumentFragment();
    originals.forEach(item => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelector('button').tabIndex = -1;
      fragment.append(clone);
    });
    return fragment;
  }
  memoryTrack.prepend(copySet());
  memoryTrack.append(copySet());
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

  let step = 0;
  let settling;
  let repositionFrame;
  function jumpTo(left) {
    cancelAnimationFrame(repositionFrame);
    memoryTrack.classList.add('is-repositioning');
    memoryTrack.scrollTo({left, behavior:'instant'});
    repositionFrame = requestAnimationFrame(() => memoryTrack.classList.remove('is-repositioning'));
  }
  function measureMemory() {
    const previousIndex = step ? Math.round(memoryTrack.scrollLeft / step) % count : 0;
    step = originals[0].getBoundingClientRect().width + parseFloat(getComputedStyle(memoryTrack).gap);
    jumpTo((count + previousIndex) * step);
  }
  function normalizeMemory() {
    const span = count * step;
    const left = memoryTrack.scrollLeft;
    if (left < span - 1) jumpTo(left + span);
    else if (left >= 2 * span - 1) jumpTo(span + Math.max(0, left - 2 * span));
  }
  function moveMemory(direction) {
    normalizeMemory();
    memoryTrack.scrollBy({left:direction * step, behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  }
  document.querySelectorAll('[data-memory-direction]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => moveMemory(Number(button.dataset.memoryDirection)));
  });
  memoryTrack.addEventListener('scroll', () => {
    clearTimeout(settling);
    settling = setTimeout(normalizeMemory, 180);
  }, {passive:true});
  memoryTrack.addEventListener('keydown', event => {
    if (event.target !== memoryTrack || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveMemory(event.key === 'ArrowRight' ? 1 : -1);
  });
  window.addEventListener('resize', measureMemory);
  measureMemory();
}

// ----- MODAL DAS EXPEDIÇÕES (dados em expedicoes.js)
const memoryDialog = document.querySelector('#memory-dialog');
document.addEventListener('click', event => {
  const button = event.target.closest('[data-memory]');
  if (!button) return;
  const entry = archiveEntries[Number(button.dataset.memory)];
  if (!entry) return;
  document.querySelector('#memory-dialog-title').textContent = entry.name;
  document.querySelector('#memory-date').textContent = entry.date;
  const cover = document.querySelector('#memory-cover');
  const coverPhoto = entry.photos[0];
  cover.src = coverPhoto.file;
  cover.alt = coverPhoto.caption;
  const story = document.querySelector('#memory-story');
  story.replaceChildren(...entry.story.map(text => {
    const paragraph = document.createElement('p'); paragraph.textContent = text; return paragraph;
  }));
  const gallery = document.querySelector('#memory-gallery');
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
  openDialog(memoryDialog);
  memoryDialog.scrollTop = 0;
});
memoryDialog.addEventListener('close', () => {
  const video = document.querySelector('#memory-video');
  video.pause(); video.removeAttribute('src'); video.load();
});
