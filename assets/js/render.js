/**
 * render.js — Moteur de rendu des composants
 * Portfolio Venance Houndété V2
 *
 * Charge l'état D et injecte le HTML dans les conteneurs appropriés.
 */

'use strict';

const Render = {
  init() {
    if (!window.D) return;

    this.renderNav();
    this.renderHero();
    this.renderAbout();
    this.renderServices();
    this.renderSkills();
    this.renderExperience();
    this.renderEducation();
    this.renderCertifications();
    this.renderContact();
    this.renderFooter();
    
    // Initialisation des modules spécifiques
    if (window.Projects) Projects.init();
    if (window.Gallery) Gallery.init();
    if (window.Knowledge) Knowledge.init();
    if (window.Watch) Watch.init();
    
    // Animer
    if (window.Animations) Animations.refresh();
  },

  /* ── NAVIGATION ── */
  renderNav() {
    const d = D.settings;
    setHTML('nav-brand-name', d.site_name.split(' ')[0] + ' <span>' + (d.site_name.split(' ')[1] || '') + '</span>');
    const cvBtn = el('nav-cv-btn');
    if (cvBtn && d.cv_link) cvBtn.setAttribute('href', d.cv_link);
  },

  /* ── HERO ── */
  renderHero() {
    const hero = D.hero;
    setHTML('hero-eyebrow', `STATUT ACTUEL : <span>${hero.status}</span>`);
    setHTML('hero-name', `${hero.title_lines[0]}<br><span class="accent">${hero.title_lines[1]}</span>`);
    setHTML('hero-desc', hero.desc);
    
    // Typing effect pour subtitle
    const typeTarget = el('hero-subtitle');
    if (typeTarget) {
      this.typeWriter(typeTarget, hero.subtitles);
    }
    
    // Boutons
    const act = el('hero-actions');
    if (act) {
      empty(act);
      hero.buttons.forEach(btn => {
        const cls = btn.primary ? 'btn btn-gold' : 'btn btn-outline';
        act.appendChild(createElement('a', { href: btn.link, class: cls }, btn.text));
      });
    }

    // Stats
    const statsContainer = el('hero-stats');
    if (statsContainer && hero.stats) {
      empty(statsContainer);
      hero.stats.forEach((s, idx) => {
        const cls = idx === 0 ? 'stat-card stat-card-wide fu-right' : 'stat-card fu-right';
        const delay = `style="transition-delay: ${idx * 0.1}s"`;
        const iconHtml = s.icon ? `<div class="stat-icon">${s.icon}</div>` : '';
        
        statsContainer.innerHTML += `
          <div class="${cls}" ${delay}>
            ${idx === 0 ? iconHtml : ''}
            <div>
              <div class="stat-num">${s.val}</div>
              <div class="stat-label">${s.label}</div>
            </div>
          </div>
        `;
      });
    }
  },

  typeWriter(el, words, wait = 3000) {
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    const type = () => {
      const currentWord = words[wordIndex % words.length];
      
      if (isDeleting) {
        el.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 50;
      } else {
        el.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 100;
      }

      if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = wait;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex++;
        typeSpeed = 500;
      }

      setTimeout(type, typeSpeed);
    };

    type();
  },

  /* ── ABOUT ── */
  renderAbout() {
    const ab = D.about;
    const bodyEl = el('about-body');
    if (bodyEl) {
      empty(bodyEl);
      ab.paragraphs.forEach(p => {
        bodyEl.appendChild(createElement('p', { class: 'fu' }, p));
      });
    }
    
    const infoList = el('about-info');
    if (infoList && ab.info) {
      empty(infoList);
      ab.info.forEach((inf, i) => {
        infoList.innerHTML += `
          <div class="info-item fu-right" style="transition-delay: ${i*0.1}s">
            <div class="info-label">${inf.label}</div>
            <div class="info-val">${inf.value}</div>
          </div>
        `;
      });
    }
  },

  /* ── SERVICES ── */
  renderServices() {
    const svcs = D.services;
    const cont = el('services-grid');
    if (!cont || !svcs) return;
    
    empty(cont);
    svcs.forEach((s, i) => {
      cont.innerHTML += `
        <div class="service-card fu" style="transition-delay: ${i*0.1}s">
          <div class="svc-icon">${s.icon}</div>
          <div class="svc-line"></div>
          <h3 class="svc-name">${s.name}</h3>
          <p class="svc-text">${s.desc}</p>
        </div>
      `;
    });
  },

  /* ── SKILLS ── */
  renderSkills() {
    const sk = D.skills;
    const cont = el('skills-container');
    if (!cont || !sk) return;
    
    empty(cont);
    
    // Groupes (Hard skills / Soft skills etc)
    const groups = ['hard', 'soft'];
    const titles = { hard: 'Expertise Technique', soft: 'Compétences Transversales' };
    
    groups.forEach(g => {
      const items = sk.filter(s => s.group === g);
      if (!items.length) return;
      
      let html = `<div class="skill-group fu"><h3 class="sk-group-name">${titles[g] || g}</h3>`;
      
      items.forEach(item => {
        const colorClass = item.pct >= 90 ? 'sk-fill-red' : '';
        html += `
          <div class="sk-row">
            <div class="sk-top">
              <span class="sk-name">${item.name}</span>
              <span class="sk-pct">${item.pct}%</span>
            </div>
            <div class="sk-track">
              <div class="sk-fill ${colorClass}" style="width: 0" data-width="${item.pct}%"></div>
            </div>
          </div>
        `;
      });
      html += `</div>`;
      cont.innerHTML += html;
    });

    // Outils
    const tools = D.tools;
    if (tools && tools.length) {
      let toolsHtml = `
        <div class="tools-wrap fu">
          <h3 class="tools-title">Outils & Environnements</h3>
          <div class="tools-chips">
      `;
      tools.forEach(t => {
        const c = t.critical ? 'tool tool-red' : 'tool';
        toolsHtml += `<span class="${c}">${t.name}</span>`;
      });
      toolsHtml += `</div></div>`;
      cont.innerHTML += toolsHtml;
    }

    // IntersectionObserver pour animer les barres
    setTimeout(() => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const fills = e.target.querySelectorAll('.sk-fill');
            fills.forEach(f => f.style.width = f.dataset.width);
            observer.unobserve(e.target);
          }
        });
      }, { threshold: 0.2 });
      
      $$('.skill-group').forEach(el => observer.observe(el));
    }, 100);
  },

  /* ── EXPERIENCE ── */
  renderExperience() {
    const exp = D.experience;
    const cont = el('exp-list');
    if (!cont || !exp) return;
    
    empty(cont);
    exp.forEach((e, i) => {
      const isAca = e.type === 'academique' || e.type === 'stage';
      const badgeCls = e.type === 'stage' ? 'exp-type-stage' : (e.type === 'academique' ? 'exp-type-academique' : '');
      
      let badgeHtml = badgeCls ? `<span class="exp-type-badge ${badgeCls}">${e.type}</span>` : '';

      cont.innerHTML += `
        <div class="exp-card fu" style="transition-delay: ${i*0.1}s">
          <div class="exp-header">
            <div>
              <h3 class="exp-poste">${e.role}</h3>
              <div class="exp-org">${e.org} ${badgeHtml}</div>
            </div>
            <div class="exp-meta">
              <div class="exp-date">${e.date}</div>
              <div class="exp-lieu">${e.location}</div>
            </div>
          </div>
          <p class="exp-desc">${e.desc}</p>
          ${this._renderTags(e.tags)}
        </div>
      `;
    });
  },

  /* ── EDUCATION ── */
  renderEducation() {
    const edu = D.education;
    const cont = el('edu-list');
    if (!cont || !edu) return;
    
    empty(cont);
    edu.forEach((e, i) => {
      cont.innerHTML += `
        <div class="tl-item fu-right" style="transition-delay: ${i*0.1}s">
          <div class="tl-date">${e.date}</div>
          <h3 class="tl-name">${e.degree}</h3>
          <div class="tl-sub">${e.school}</div>
          <p class="tl-desc">${e.desc}</p>
        </div>
      `;
    });
  },

  /* ── CERTIFICATIONS ── */
  renderCertifications() {
    const cert = D.certifications;
    const cont = el('cert-list');
    if (!cont || !cert) return;
    
    empty(cont);
    cert.forEach((c, i) => {
      let icon = c.icon || '🏅';
      if (isValidImageSrc(icon)) icon = `<img src="${icon}" alt="${c.org}">`;
      
      const linkHtml = c.link ? `<a href="${c.link}" target="_blank" class="cert-link">Vérifier →</a>` : '';

      cont.innerHTML += `
        <div class="cert-card fu" style="transition-delay: ${i*0.1}s">
          <div class="cert-logo">${icon}</div>
          <div class="cert-info">
            <h3 class="cert-name">${c.name}</h3>
            <div class="cert-org">${c.org}</div>
            <div class="cert-date">${c.date}</div>
            ${linkHtml ? `<div class="cert-links">${linkHtml}</div>` : ''}
          </div>
        </div>
      `;
    });
  },

  /* ── CONTACT ── */
  renderContact() {
    const c = D.contact;
    const cont = el('contact-grid');
    if (!cont || !c) return;
    
    empty(cont);
    
    const icons = {
      email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
      phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
      linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>`,
      github: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>`,
      whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M15.5 13.5a2 2 0 0 1-2 2 12.5 12.5 0 0 1-5-5 2 2 0 0 1 2-2 1.5 1.5 0 0 1 1 1c.5 1 .5 1.5.5 1.5l-1.5 1.5c1 2 2.5 3.5 4.5 4.5l1.5-1.5s.5 0 1.5.5 1 1.5 1 1.5z"></path></svg>`
    };

    c.forEach((item, i) => {
      if (!item.visible) return;
      const icon = icons[item.type] || icons.email;
      const prefix = item.type === 'email' ? 'mailto:' : (item.type === 'phone' ? 'tel:' : '');
      const href = item.url || (prefix + item.val);
      
      cont.innerHTML += `
        <a href="${href}" target="${prefix ? '_self' : '_blank'}" class="contact-card fu" style="transition-delay: ${i*0.1}s">
          ${icon}
          <span>${item.label || item.val}</span>
        </a>
      `;
    });
  },

  /* ── FOOTER ── */
  renderFooter() {
    setHTML('footer-year', new Date().getFullYear());
  },

  /* ── UTILS ── */
  _renderTags(tags) {
    if (!tags || !tags.length) return '';
    return `<div class="p-chips">${tags.map(t => `<span class="chip chip-gray">${t}</span>`).join('')}</div>`;
  }
};
