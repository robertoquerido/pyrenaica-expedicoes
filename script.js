const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu'); navigation.classList.remove('open'); }
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); navigation.classList.toggle('open', open); });
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if(event.key === 'Escape' && navigation.classList.contains('open')) {closeMenu(); menuButton.focus();} });
window.matchMedia('(min-width: 701px)').addEventListener('change', closeMenu);
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
const layers = [...document.querySelectorAll('.parallax')];
let scheduled = false;
function updateScroll() {
  header.classList.toggle('scrolled', window.scrollY > 80);
  layers.forEach(layer => { const bounds = layer.parentElement.getBoundingClientRect(); if (reducedMotion.matches || window.innerWidth <= 700) {layer.style.transform = ''; return;} if(bounds.bottom > 0 && bounds.top < innerHeight) { layer.style.transform = `translate3d(0,${-bounds.top * Number(layer.dataset.speed)}px,0)`; } });
  scheduled = false;
}
function scheduleScroll() { if(!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }
window.addEventListener('scroll', scheduleScroll, {passive:true});
window.addEventListener('resize', scheduleScroll);
reducedMotion.addEventListener('change', scheduleScroll);
updateScroll();
const cards = [...document.querySelectorAll('.experience-card')];
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => {item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button));});
  cards.forEach(card => {card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;});
  document.querySelector('#filter-status').textContent = `${cards.filter(card => !card.hidden).length} experiências exibidas.`;
}));
const experiences = {
  trekking: {title:'Trekkings contemplativos', description:'Um convite para caminhar com presença, observar a paisagem e viver o percurso. Cada roteiro terá informações sobre duração, dificuldade, preparação e ponto de encontro.'},
  exclusivo: {title:'Roteiros exclusivos', description:'Experiências com a identidade da Pyrenaica. Em breve, você poderá conhecer os destinos, a proposta de cada viagem e os detalhes para planejar seu próximo caminho.'},
  foto: {title:'Expedições fotográficas', description:'O encontro entre a natureza e a fotografia faz parte da Pyrenaica. A proposta e o formato de cada expedição serão apresentados junto aos próximos roteiros.'}
};
const experienceDialog = document.querySelector('#experience-dialog');
experienceDialog.setAttribute('aria-labelledby','dialog-title');
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('locked'); }
document.querySelectorAll('[data-experience]').forEach(button => button.addEventListener('click', () => { const content = experiences[button.dataset.experience]; document.querySelector('#dialog-title').textContent = content.title; document.querySelector('#dialog-description').textContent = content.description; openDialog(experienceDialog); }));
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => { const source = button.querySelector('img'); const target = document.querySelector('#expanded-photo'); target.src = source.src; target.alt = source.alt; openDialog(document.querySelector('#photo-dialog')); }));
document.querySelectorAll('dialog').forEach(dialog => { dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close()); dialog.addEventListener('click', event => { const rect = dialog.getBoundingClientRect(); if(event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close(); }); dialog.addEventListener('close', () => document.body.classList.remove('locked')); });
document.querySelector('#year').textContent = new Date().getFullYear();
