/* ----- CONTEÚDO DINÂMICO DO PAINEL
 * O HTML inicial permanece como versão de segurança. Quando o site está no PHP,
 * este arquivo aplica visibilidade e calendário vindos do banco local.
 */
(() => {
  const content = window.PYRENAICA_CONTENT;
  if (!content) return;

  const orderedSections = [...(content.sections || [])].sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
  const sectionVisibility = new Map(orderedSections.map(section => [section.slug, Number(section.enabled) === 1]));
  const siteMain = document.querySelector('main');
  if (siteMain) {
    orderedSections.forEach(section => {
      const element = document.querySelector('[data-managed-section="' + CSS.escape(section.slug) + '"]');
      if (element && element.parentElement === siteMain) siteMain.appendChild(element);
    });
  }
  document.querySelectorAll('[data-managed-section]').forEach(section => {
    const slug = section.dataset.managedSection;
    if (sectionVisibility.has(slug)) section.hidden = !sectionVisibility.get(slug);
  });

  const safeMarkup = value => {
    const template = document.createElement('template');
    template.innerHTML = String(value ?? '');
    const allowedTags = new Set(['BR', 'EM', 'STRONG', 'I', 'SPAN']);
    const allowedClasses = new Set(['agenda-title-highlight', 'contact-title-highlight']);
    const cleanNode = node => {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
      if (!allowedTags.has(node.tagName)) {
        const fragment = document.createDocumentFragment();
        [...node.childNodes].forEach(child => fragment.append(cleanNode(child)));
        return fragment;
      }
      const clean = document.createElement(node.tagName.toLowerCase());
      if (node.tagName === 'SPAN') {
        const className = [...node.classList].find(name => allowedClasses.has(name));
        if (className) clean.className = className;
      }
      [...node.childNodes].forEach(child => clean.append(cleanNode(child)));
      return clean;
    };
    const fragment = document.createDocumentFragment();
    [...template.content.childNodes].forEach(child => fragment.append(cleanNode(child)));
    return fragment;
  };
  Object.entries(content.sectionContent || {}).forEach(([key, value]) => {
    document.querySelectorAll(`[data-content-key="${CSS.escape(key)}"]`).forEach(element => {
      if (element.dataset.contentType === 'image') {
        if (element instanceof HTMLImageElement) element.src = value;
        else if (element instanceof HTMLVideoElement) element.poster = value;
        else element.style.backgroundImage = `url("${String(value).replace(/["\\]/g, '')}")`;
      } else if (element.dataset.contentType === 'paragraphs') {
        element.replaceChildren(...String(value).split(/\n\s*\n/).map(text => {
          const paragraph = document.createElement('p');
          paragraph.textContent = text.trim();
          return paragraph;
        }).filter(paragraph => paragraph.textContent));
      } else {
        element.replaceChildren(safeMarkup(value));
      }
    });
  });

  // Usa os mesmos links editáveis em todos os botões de contato do site.
  const contactLinks = content.sectionContent || {};
  const whatsappUrl = contactLinks['contato.whatsapp_url'];
  const instagramUrl = contactLinks['contato.instagram_url'];
  if (whatsappUrl) document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => { link.href = whatsappUrl; });
  if (instagramUrl) document.querySelectorAll('a[href*="instagram.com"]:not([data-instagram-photo])').forEach(link => { link.href = instagramUrl; });
  document.querySelectorAll('[data-instagram-photo]').forEach(link => {
    const value = contactLinks[`fotografia.photo${link.dataset.instagramPhoto}_url`];
    let destination = instagramUrl || 'https://www.instagram.com/pyrenaicaofficial/';
    if (value) {
      try {
        const url = new URL(value);
        if (url.protocol === 'https:' && ['instagram.com', 'www.instagram.com'].includes(url.hostname) && /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) destination = url.href;
      } catch {}
    }
    link.href = destination;
  });

  // Reordena cards que têm subseções próprias no painel administrativo.
  const cardContainers = {
    experiencias: '.experience-grid',
    fotografia: '.photo-grid'
  };
  Object.entries(cardContainers).forEach(([slug, containerSelector]) => {
    const container = document.querySelector(containerSelector);
    const items = (content.sectionItems || [])
      .filter(item => item.section_slug === slug)
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
    if (!container || !items.length) return;
    items.forEach(item => {
      const number = String(item.item_key).match(/\d+/)?.[0];
      if (!number) return;
      const contentKey = slug === 'fotografia'
        ? `fotografia.photo${number}`
        : `${slug}.card${number}_title`;
      const field = document.querySelector(`[data-content-key="${CSS.escape(contentKey)}"]`);
      const card = field?.closest(slug === 'expedicoes-realizadas' ? 'li' : (slug === 'experiencias' ? '.experience-card' : '.photo-card'));
      if (card && card.parentElement === container) container.appendChild(card);
    });
  });

  const monthNames = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const monthAbbreviations = ['', 'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const monthsContainer = document.querySelector('.calendar-months');
  if (!monthsContainer || !Array.isArray(content.departures)) return;

  const groups = new Map();
  content.departures.forEach(departure => {
    const month = Number(departure.month_number);
    if (!monthNames[month]) return;
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(departure);
  });

  const monthSections = [...groups.entries()].sort(([a], [b]) => a - b).map(([month, departures], index) => {
    const section = document.createElement('section');
    section.className = 'calendar-month';
    section.dataset.calendarMonth = String(month - 1);
    section.setAttribute('aria-labelledby', `db-month-${month}`);

    const heading = document.createElement('div');
    heading.className = 'month-heading';
    const number = document.createElement('span');
    number.className = 'month-index';
    number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('h3');
    title.id = `db-month-${month}`;
    title.textContent = monthNames[month];
    const total = document.createElement('span');
    total.className = 'month-total';
    total.textContent = `${String(departures.length).padStart(2, '0')} ${departures.length === 1 ? 'roteiro' : 'roteiros'}`;
    heading.append(number, title, total);

    const list = document.createElement('ul');
    list.className = 'calendar-events';
    departures.forEach(departure => {
      const card = document.createElement('li');
      card.className = `calendar-event has-photo calendar-event-clickable${Number(departure.featured) ? ' calendar-featured' : ''}`;
      card.dataset.tourType = departure.tour_type;
      card.dataset.menuCategory = departure.menu_category || '';
      card.dataset.departureId = String(departure.id);
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-haspopup', 'dialog');

      const image = document.createElement('img');
      image.className = 'calendar-event-photo';
      image.src = departure.image_path || 'assets/fotos/DJI_0046.JPG';
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.setAttribute('aria-hidden', 'true');

      const date = document.createElement('div');
      date.className = 'event-date';
      const days = document.createElement('strong');
      days.textContent = departure.day_label;
      const monthLabel = document.createElement('span');
      monthLabel.textContent = monthAbbreviations[month];
      date.append(days, monthLabel);
      if (departure.year) {
        const year = document.createElement('small');
        year.textContent = String(departure.year);
        date.append(year);
      }

      const description = document.createElement('div');
      description.className = 'event-description';
      if (Number(departure.featured)) {
        const tag = document.createElement('span');
        tag.className = 'expedition-tag';
        tag.textContent = 'ROTEIRO DESTAQUE';
        description.append(tag);
      }
      const name = document.createElement('h4');
      name.textContent = departure.title;
      const summary = document.createElement('p');
      summary.textContent = departure.summary || 'Consulte informações com a Pyrenaica.';
      description.append(name, summary);

      const action = document.createElement('span');
      action.className = 'event-contact';
      action.append(document.createTextNode('Conheça o roteiro '));
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      action.append(arrow);
      card.append(image, date, description, action);
      list.append(card);
    });

    section.append(heading, list);
    return section;
  });
  monthsContainer.replaceChildren(...monthSections);
})();
