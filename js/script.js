document.addEventListener('DOMContentLoaded', () => {
  initPortal();
  initTheme();
  initNav();
  initStations();
  initTabs();
  initModalEvents();
  initContactForm();
  fetchData();
});

function initPortal() {
  const portalEl = document.getElementById('entryPortal');
  const enterBtn = document.getElementById('enterSpaceBtn');
  const skipBtn = document.getElementById('skipPortalBtn');
  if (!portalEl) return;

  const dismiss = (instant) => {
    document.body.classList.remove('portal-locked');
    window.dispatchEvent(new CustomEvent('rizki:enter3d', { detail: { instant } }));
    if (instant) {
      portalEl.hidden = true;
    } else {
      portalEl.classList.add('is-dismissed');
      portalEl.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        portalEl.hidden = true;
      }, 920);
    }
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dismiss(true);
    return;
  }

  if (enterBtn) enterBtn.addEventListener('click', () => dismiss(false));
  if (skipBtn) skipBtn.addEventListener('click', () => dismiss(true));
}

let globalProjectsData = [];
let ownerEmail = 'rizkiutama379@gmail.com';
let lastFocusedElement = null;

function initTheme() {
  const toggleBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  const syncIcon = (theme) => {
    if (!themeIcon) return;
    themeIcon.className = theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  };

  syncIcon(document.documentElement.getAttribute('data-theme') || 'dark');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('theme', nextTheme);
      } catch (e) {
        // Storage may be blocked in private browsing contexts.
      }
      syncIcon(nextTheme);
    });
  }
}

async function fetchData() {
  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();

    displayProfile(data);
    displaySkills(data);
    displaySocialMedia(data);
    displayEducations(data);
    displayExperiences(data);

    data.forEach(item => {
      if (item.project) {
        globalProjectsData = item.project;
      }
    });

    const statProjects = document.getElementById('stat-projects');
    if (statProjects) {
      statProjects.textContent = `${globalProjectsData.length} Proyek`;
    }

    displayProjects(globalProjectsData, 'all');
    initPortfolioFilters();
  } catch (error) {
    console.error('Gagal memuat data.json:', error);
    renderLoadError('experience-item', 'Gagal memuat riwayat pengalaman.');
    renderLoadError('education-item', 'Gagal memuat riwayat pendidikan.');
    renderLoadError('dataContainer', 'Gagal memuat daftar proyek.');
  }
}

function renderLoadError(containerId, message) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="state-error" role="alert">
      <span>${message}</span>
      <button type="button" class="btn btn-secondary btn-sm retry-btn">Coba Lagi</button>
    </div>
  `;
  const retryBtn = el.querySelector('.retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', fetchData);
  }
}

function displayProfile(data) {
  data.forEach(item => {
    if (item.Abouts && item.Abouts.length > 0) {
      const about = item.Abouts[0];
      if (about.email) ownerEmail = about.email;

      const heroNama = document.getElementById('hero-nama');
      const heroWhatMe = document.getElementById('hero-whatMe');
      const heroImg = document.getElementById('hero-img');

      if (heroNama) heroNama.textContent = about.nama;
      if (heroWhatMe) heroWhatMe.textContent = about.whatMe;
      if (heroImg && about.homeImg && heroImg.getAttribute('src') !== about.homeImg) {
        heroImg.src = about.homeImg;
      }

      const pAbout = document.getElementById('P-about');
      const imgAbout = document.getElementById('IMG-about-img');

      if (pAbout) pAbout.textContent = about.Aboutme;
      if (imgAbout && about.aboutImg && imgAbout.getAttribute('src') !== about.aboutImg) {
        imgAbout.src = about.aboutImg;
      }

      const contactData = document.getElementById('contact-data');
      if (contactData) {
        const cleanPhone = (about.phone || '').replace(/\s+/g, '');
        contactData.innerHTML = `
          <div class="contact-card">
            <span class="contact-label">Email</span>
            <p class="contact-value"><a href="mailto:${about.email}">${about.email}</a></p>
          </div>
          <div class="contact-card">
            <span class="contact-label">Telepon / WhatsApp</span>
            <p class="contact-value"><a href="tel:${cleanPhone}">${about.phone}</a></p>
          </div>
        `;
      }
    }
  });
}

function displaySkills(data) {
  const skillsContainer = document.getElementById('skills-items');
  if (!skillsContainer) return;

  let items = [];
  data.forEach(item => {
    if (item.skills) items = item.skills;
  });

  if (items.length === 0) {
    skillsContainer.innerHTML = '<li class="state-msg">Belum ada daftar keahlian.</li>';
    return;
  }

  skillsContainer.innerHTML = items
    .map(skill => `<li class="skill-tag">${skill}</li>`)
    .join('');
}

function displaySocialMedia(data) {
  const socialHero = document.getElementById('sociallinks');
  const socialContact = document.getElementById('contact-sociallinks');
  let html = '';

  data.forEach(item => {
    if (item.social) {
      item.social.forEach(social => {
        html += `
          <a href="${social.link}" target="_blank" rel="noopener noreferrer" class="social-icon" title="${social.platform}" aria-label="${social.platform}">
            <i class="${social.icon}" aria-hidden="true"></i>
          </a>
        `;
      });
    }
  });

  if (socialHero) socialHero.innerHTML = html;
  if (socialContact) socialContact.innerHTML = html;
}

function displayEducations(data) {
  const container = document.getElementById('education-item');
  if (!container) return;

  let list = [];
  data.forEach(item => {
    if (item.educations) list = item.educations;
  });

  if (list.length === 0) {
    container.innerHTML = '<p class="state-msg">Belum ada data pendidikan.</p>';
    return;
  }

  container.innerHTML = list.map(edu => {
    const bullets = edu.list && edu.list.length > 0
      ? `<ul class="ledger-bullets">${edu.list.map(b => `<li>${b}</li>`).join('')}</ul>`
      : '';

    return `
      <article class="ledger-row">
        <div class="ledger-meta">
          <span class="ledger-date">${edu.tahun}</span>
          <span class="ledger-tag">${edu.nilaiAkhir}</span>
        </div>
        <div>
          <h3 class="ledger-title">${edu.jurusan}</h3>
          <div class="ledger-org">${edu.instansi}</div>
          <p class="ledger-desc">${edu.deskripsi}</p>
          ${bullets}
        </div>
      </article>
    `;
  }).join('');
}

function displayExperiences(data) {
  const container = document.getElementById('experience-item');
  if (!container) return;

  let list = [];
  data.forEach(item => {
    const expList = item.experiences || item.eperiences;
    if (expList) list = expList;
  });

  if (list.length === 0) {
    container.innerHTML = '<p class="state-msg">Belum ada data pengalaman.</p>';
    return;
  }

  container.innerHTML = list.map(exp => {
    const isCurrent = (exp.tahun || '').toLowerCase().includes('sekarang');
    const bullets = exp.list && exp.list.length > 0
      ? `<ul class="ledger-bullets">${exp.list.map(b => `<li>${b}</li>`).join('')}</ul>`
      : '';

    return `
      <article class="ledger-row">
        <div class="ledger-meta">
          <span class="ledger-date">${exp.tahun}</span>
          ${isCurrent ? '<span class="ledger-tag">Saat ini</span>' : ''}
        </div>
        <div>
          <h3 class="ledger-title">${exp.posisi}</h3>
          <div class="ledger-org">${exp.instansi}</div>
          <p class="ledger-desc">${exp.deskripsi}</p>
          ${bullets}
        </div>
      </article>
    `;
  }).join('');
}

function categorizeProject(proj) {
  const techLower = proj.teknologi.toLowerCase();
  const titleLower = proj.namaproject.toLowerCase();
  if (techLower.includes('esp') || techLower.includes('iot') || techLower.includes('flask') || titleLower.includes('kwh') || titleLower.includes('katarak')) {
    return 'iot';
  }
  if (techLower.includes('blender') || techLower.includes('photoshop') || techLower.includes('figma') || titleLower.includes('3d') || titleLower.includes('2d') || titleLower.includes('alien')) {
    return 'design';
  }
  return 'web';
}

function displayProjects(projects, filterCategory = 'all') {
  const container = document.getElementById('dataContainer');
  if (!container) return;

  const badgeLabels = {
    web: 'Web & Fullstack',
    iot: 'IoT & AI',
    design: 'Game & Desain'
  };

  const indexed = projects
    .map((proj, index) => ({ proj, index, category: categorizeProject(proj) }))
    .filter(entry => filterCategory === 'all' || entry.category === filterCategory);

  if (indexed.length === 0) {
    container.innerHTML = '<p class="state-msg">Tidak ada proyek dalam kategori ini.</p>';
    return;
  }

  let html = '';

  if (filterCategory === 'all' && indexed.length > 2) {
    const featured = indexed.slice(0, 2);
    const archive = indexed.slice(2);

    html += '<div class="featured-grid">';
    featured.forEach(({ proj, index, category }) => {
      const tags = proj.teknologi.split(',').slice(0, 3).map(t => `<span class="mini-tag">${t.trim()}</span>`).join('');
      html += `
        <article class="featured-card">
          <div class="featured-thumb">
            <img src="${proj.imglokasi}" alt="${proj.namaproject}" width="640" height="400" decoding="async">
          </div>
          <div class="featured-body">
            <span class="project-kicker">${badgeLabels[category]} &bull; ${proj.dibuatpada}</span>
            <h3 class="featured-title">${proj.namaproject}</h3>
            <p class="featured-desc">${proj.deskripsi}</p>
            <div class="card-footer">
              <div class="tech-tags">${tags}</div>
              <button type="button" class="btn btn-secondary btn-sm view-project-btn" data-index="${index}">
                Detail
              </button>
            </div>
          </div>
        </article>
      `;
    });
    html += '</div>';

    html += '<h3 class="archive-heading">Karya &amp; Eksplorasi Lainnya</h3>';
    html += '<div class="archive-list">';
    archive.forEach(({ proj, index, category }) => {
      const tags = proj.teknologi.split(',').slice(0, 3).map(t => `<span class="mini-tag">${t.trim()}</span>`).join('');
      html += `
        <article class="archive-row">
          <img src="${proj.imglokasi}" alt="${proj.namaproject}" width="96" height="64" decoding="async" class="archive-thumb">
          <div>
            <h4 class="archive-title">${proj.namaproject}</h4>
            <p class="archive-meta">${proj.role} &bull; ${badgeLabels[category]} &bull; ${proj.dibuatpada}</p>
            <div class="tech-tags">${tags}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm view-project-btn" data-index="${index}">
            Lihat Detail
          </button>
        </article>
      `;
    });
    html += '</div>';
  } else {
    html += '<div class="featured-grid">';
    indexed.forEach(({ proj, index, category }) => {
      const tags = proj.teknologi.split(',').slice(0, 3).map(t => `<span class="mini-tag">${t.trim()}</span>`).join('');
      html += `
        <article class="featured-card">
          <div class="featured-thumb">
            <img src="${proj.imglokasi}" alt="${proj.namaproject}" width="640" height="400" decoding="async">
          </div>
          <div class="featured-body">
            <span class="project-kicker">${badgeLabels[category]} &bull; ${proj.dibuatpada}</span>
            <h3 class="featured-title">${proj.namaproject}</h3>
            <p class="featured-desc">${proj.deskripsi}</p>
            <div class="card-footer">
              <div class="tech-tags">${tags}</div>
              <button type="button" class="btn btn-secondary btn-sm view-project-btn" data-index="${index}">
                Detail
              </button>
            </div>
          </div>
        </article>
      `;
    });
    html += '</div>';
  }

  container.innerHTML = html;

  document.querySelectorAll('.view-project-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.getAttribute('data-index');
      if (idx !== null && globalProjectsData[idx]) {
        openProjectModal(globalProjectsData[idx], e.currentTarget);
      }
    });
  });
}

function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      displayProjects(globalProjectsData, e.currentTarget.getAttribute('data-filter'));
    });
  });
}

function openProjectModal(project, triggerEl) {
  const modal = document.getElementById('portfolioModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalDate = document.getElementById('modalDate');
  const modalRole = document.getElementById('modalRole');
  const modalTechChips = document.getElementById('modalTechChips');
  const modalDesc = document.getElementById('modalDesc');
  const modalLink = document.getElementById('modalLink');
  const closeBtn = document.getElementById('modalCloseBtn');

  if (!modal) return;
  lastFocusedElement = triggerEl || document.activeElement;

  if (modalImg) {
    modalImg.src = project.imglokasi;
    modalImg.alt = project.namaproject;
  }
  if (modalTitle) modalTitle.textContent = project.namaproject;
  if (modalDate) modalDate.textContent = project.dibuatpada;
  if (modalRole) modalRole.textContent = project.role;
  if (modalTechChips) {
    modalTechChips.innerHTML = project.teknologi
      .split(',')
      .map(t => `<span class="mini-tag">${t.trim()}</span>`)
      .join('');
  }
  if (modalDesc) modalDesc.textContent = project.deskripsi;
  if (modalLink) modalLink.href = project.link;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('hide-scrolling');

  if (closeBtn) {
    closeBtn.focus();
  }
}

function closeProjectModal() {
  const modal = document.getElementById('portfolioModal');
  if (modal && modal.classList.contains('active')) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('hide-scrolling');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }
}

function initModalEvents() {
  const closeBtn = document.getElementById('modalCloseBtn');
  const modalOverlay = document.getElementById('portfolioModal');

  if (closeBtn) {
    closeBtn.addEventListener('click', closeProjectModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
    }
  });
}

function initTabs() {
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = document.querySelectorAll('.tab-panel');

  const activateTab = (btn) => {
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    tabPanels.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    const targetPanel = document.getElementById(btn.getAttribute('data-tab'));
    if (targetPanel) {
      targetPanel.classList.add('active');
    }
  };

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight'
          ? (idx + 1) % tabBtns.length
          : (idx - 1 + tabBtns.length) % tabBtns.length;
        tabBtns[nextIdx].focus();
        activateTab(tabBtns[nextIdx]);
      }
    });
  });
}

function initStations() {
  const stationOrder = ['home', 'about', 'experience', 'portfolio', 'contact'];
  const sections = Array.from(document.querySelectorAll('main > section.section'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const hudLinks = Array.from(document.querySelectorAll('.depth-hud-link'));
  const toggleUiBtn = document.getElementById('toggleUiBtn');

  let currentIdx = 0;
  let isTransitioning = false;
  let wheelAccum = 0;
  let lastWheelTs = 0;
  let touchStartY = 0;

  const syncUiToggleBtn = (hidden) => {
    if (!toggleUiBtn) return;
    toggleUiBtn.setAttribute('aria-pressed', String(hidden));
    toggleUiBtn.setAttribute('title', hidden ? 'Tampilkan CV' : 'Lihat 3D Penuh');
    toggleUiBtn.setAttribute('aria-label', hidden ? 'Tampilkan kembali konten CV' : 'Sembunyikan konten untuk melihat 3D penuh');
    const icon = toggleUiBtn.querySelector('i');
    if (icon) icon.className = hidden ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash';
  };

  const activateStation = (sectionId, options = {}) => {
    const idx = stationOrder.indexOf(sectionId);
    if (idx === -1) return;

    const direction = idx >= currentIdx ? 1 : -1;
    currentIdx = idx;

    sections.forEach(sec => {
      sec.classList.remove('is-active', 'enter-next', 'enter-prev');
      if (sec.id === sectionId) {
        sec.classList.add('is-active', direction >= 0 ? 'enter-next' : 'enter-prev');
      }
    });

    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`));
    hudLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`));

    if (!options.keepUiState) {
      document.body.classList.remove('ui-hidden');
      syncUiToggleBtn(false);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    window.dispatchEvent(new CustomEvent('rizki:station', { detail: { index: idx, id: sectionId } }));

    isTransitioning = true;
    setTimeout(() => {
      isTransitioning = false;
      wheelAccum = 0;
    }, 1050);
  };

  const stepStation = (delta) => {
    const nextIdx = currentIdx + delta;
    if (nextIdx < 0 || nextIdx >= stationOrder.length) return;
    activateStation(stationOrder[nextIdx], { keepUiState: document.body.classList.contains('ui-hidden') });
  };

  window.addEventListener('wheel', (e) => {
    const modal = document.getElementById('portfolioModal');
    if (document.body.classList.contains('portal-locked') || (modal && modal.classList.contains('active')) || isTransitioning) {
      return;
    }

    const now = Date.now();
    if (now - lastWheelTs > 250) {
      wheelAccum = 0;
    }
    lastWheelTs = now;
    wheelAccum += e.deltaY;

    const uiHidden = document.body.classList.contains('ui-hidden');
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    const atTop = window.scrollY <= 4;

    if (wheelAccum >= 60 && (uiHidden || atBottom)) {
      wheelAccum = 0;
      stepStation(1);
    } else if (wheelAccum <= -60 && (uiHidden || atTop)) {
      wheelAccum = 0;
      stepStation(-1);
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    const modal = document.getElementById('portfolioModal');
    if (document.body.classList.contains('portal-locked') || (modal && modal.classList.contains('active')) || isTransitioning) {
      return;
    }
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const dy = touchStartY - e.changedTouches[0].clientY;
    const uiHidden = document.body.classList.contains('ui-hidden');
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    const atTop = window.scrollY <= 4;

    if (dy > 55 && (uiHidden || atBottom)) {
      stepStation(1);
    } else if (dy < -55 && (uiHidden || atTop)) {
      stepStation(-1);
    }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute('href').slice(1);
    if (stationOrder.includes(targetId)) {
      e.preventDefault();
      activateStation(targetId);
    }
  });

  if (toggleUiBtn) {
    toggleUiBtn.addEventListener('click', () => {
      const hidden = document.body.classList.toggle('ui-hidden');
      syncUiToggleBtn(hidden);
    });
  }
}

function initNav() {
  const navToggler = document.getElementById('navToggler');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('.nav-link');

  if (navToggler && navLinks) {
    navToggler.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      navToggler.setAttribute('aria-expanded', String(isOpen));
      const icon = navToggler.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
      }
    });

    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        navToggler.setAttribute('aria-expanded', 'false');
        const icon = navToggler.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('contactFeedback');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    const body = `Nama: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Use a temporary link so static hosting opens the user's real mail client instead of faking delivery.
    const tmpLink = document.createElement('a');
    tmpLink.href = mailtoUrl;
    tmpLink.style.display = 'none';
    document.body.appendChild(tmpLink);
    tmpLink.click();
    document.body.removeChild(tmpLink);

    if (feedback) {
      feedback.innerHTML = `Membuka aplikasi email Anda. Jika tidak terbuka otomatis, <a href="${mailtoUrl}">klik di sini untuk mengirim email ke ${ownerEmail}</a>.`;
    }
  });
}
