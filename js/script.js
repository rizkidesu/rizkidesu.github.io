/**
 * RizkiDesu Portfolio Application Script
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNav();
  initTabs();
  initModalEvents();
  initContactForm();
  fetchData();
});

let globalProjectsData = [];

// Theme Toggle (Light / Dark)
function initTheme() {
  const toggleBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  const syncIcon = (theme) => {
    if (!themeIcon) return;
    themeIcon.className = theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  };

  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  syncIcon(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('theme', nextTheme);
      } catch (e) {
        // Ignore storage restrictions
      }
      syncIcon(nextTheme);
    });
  }
}

// Fetch portfolio data from data.json
async function fetchData() {
  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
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
    if (statProjects && globalProjectsData.length > 0) {
      statProjects.textContent = `${globalProjectsData.length}+`;
    }

    displayProjects(globalProjectsData, 'all');
    initPortfolioFilters();
  } catch (error) {
    console.error('Error loading portfolio data:', error);
  }
}

// Display Hero & About Profile Information
function displayProfile(data) {
  data.forEach(item => {
    if (item.Abouts && item.Abouts.length > 0) {
      const about = item.Abouts[0];

      const heroNama = document.getElementById('hero-nama');
      const heroWhatMe = document.getElementById('hero-whatMe');
      const heroImg = document.getElementById('hero-img');

      if (heroNama) heroNama.textContent = about.nama;
      if (heroWhatMe) heroWhatMe.textContent = about.whatMe;
      if (heroImg && about.homeImg) heroImg.src = about.homeImg;

      const pAbout = document.getElementById('P-about');
      const imgAbout = document.getElementById('IMG-about-img');

      if (pAbout) pAbout.textContent = about.Aboutme;
      if (imgAbout && about.aboutImg) imgAbout.src = about.aboutImg;

      const contactData = document.getElementById('contact-data');
      if (contactData) {
        contactData.innerHTML = `
          <div class="contact-card">
            <div class="contact-icon">
              <i class="fa-solid fa-envelope" aria-hidden="true"></i>
            </div>
            <div class="contact-meta">
              <span class="contact-label">Email</span>
              <p class="contact-value"><a href="mailto:${about.email}">${about.email}</a></p>
            </div>
          </div>
          <div class="contact-card">
            <div class="contact-icon">
              <i class="fa-solid fa-phone" aria-hidden="true"></i>
            </div>
            <div class="contact-meta">
              <span class="contact-label">Telepon / WhatsApp</span>
              <p class="contact-value"><a href="tel:${about.phone.replace(/\s+/g, '')}">${about.phone}</a></p>
            </div>
          </div>
        `;
      }
    }
  });
}

// Display Skills Badges
function displaySkills(data) {
  const skillsContainer = document.getElementById('skills-items');
  if (!skillsContainer) return;

  const skillIcons = {
    'odoo erp': 'fa-solid fa-gears',
    'odoo': 'fa-solid fa-gears',
    'python': 'fa-brands fa-python',
    'postgresql': 'fa-solid fa-database',
    'javascript': 'fa-brands fa-js',
    'javascripts': 'fa-brands fa-js',
    'xml & qweb': 'fa-solid fa-code',
    'owl': 'fa-solid fa-cubes',
    'rest api (bpjs & satusehat)': 'fa-solid fa-plug',
    'bootstrap': 'fa-brands fa-bootstrap',
    'iot (esp8266)': 'fa-solid fa-microchip',
    'iot': 'fa-solid fa-microchip',
    'git & docker': 'fa-brands fa-docker',
    'desain grafis': 'fa-solid fa-palette',
    'perencanaan & pengorganisasian': 'fa-solid fa-diagram-project'
  };

  let html = '';
  data.forEach(item => {
    if (item.skills) {
      item.skills.forEach(skill => {
        const key = skill.toLowerCase().trim();
        const iconClass = skillIcons[key] || 'fa-solid fa-check-circle';
        html += `
          <div class="skill-badge">
            <i class="${iconClass}" aria-hidden="true"></i>
            <span>${skill}</span>
          </div>
        `;
      });
    }
  });
  skillsContainer.innerHTML = html;
}

// Display Social Media Links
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

// Display Educations Timeline
function displayEducations(data) {
  const container = document.getElementById('education-item');
  if (!container) return;

  let html = '';
  data.forEach(item => {
    if (item.educations) {
      item.educations.forEach(edu => {
        let listHtml = '';
        if (edu.list && edu.list.length > 0) {
          listHtml = '<ul class="timeline-bullets">';
          edu.list.forEach(bullet => {
            listHtml += `<li>${bullet}</li>`;
          });
          listHtml += '</ul>';
        }

        html += `
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-card">
              <div class="timeline-top">
                <span class="timeline-date">${edu.tahun}</span>
              </div>
              <h3 class="timeline-title">${edu.jurusan}</h3>
              <div class="timeline-company">${edu.instansi} &bull; <span class="timeline-gpa">${edu.nilaiAkhir}</span></div>
              <p class="timeline-desc">${edu.deskripsi}</p>
              ${listHtml}
            </div>
          </div>
        `;
      });
    }
  });
  container.innerHTML = html;
}

// Display Experiences Timeline
function displayExperiences(data) {
  const container = document.getElementById('experience-item');
  if (!container) return;

  let html = '';
  data.forEach(item => {
    const expList = item.experiences || item.eperiences;
    if (expList) {
      expList.forEach(exp => {
        const isCurrent = (exp.tahun || '').toLowerCase().includes('sekarang');
        let listHtml = '';
        if (exp.list && exp.list.length > 0) {
          listHtml = '<ul class="timeline-bullets">';
          exp.list.forEach(bullet => {
            listHtml += `<li>${bullet}</li>`;
          });
          listHtml += '</ul>';
        }

        html += `
          <div class="timeline-item ${isCurrent ? 'is-current' : ''}">
            <div class="timeline-dot"></div>
            <div class="timeline-card">
              <div class="timeline-top">
                <span class="timeline-date">${exp.tahun}</span>
                ${isCurrent ? '<span class="current-badge">Saat Ini</span>' : ''}
              </div>
              <h3 class="timeline-title">${exp.posisi}</h3>
              <div class="timeline-company">${exp.instansi}</div>
              <p class="timeline-desc">${exp.deskripsi}</p>
              ${listHtml}
            </div>
          </div>
        `;
      });
    }
  });
  container.innerHTML = html;
}

// Display Projects with Category Filtering
function displayProjects(projects, filterCategory = 'all') {
  const container = document.getElementById('dataContainer');
  if (!container) return;

  const badgeLabels = {
    web: 'WEB',
    iot: 'IoT & AI',
    design: 'DESAIN'
  };

  let html = '';

  projects.forEach((proj, index) => {
    const techLower = proj.teknologi.toLowerCase();
    const titleLower = proj.namaproject.toLowerCase();

    let category = 'web';
    if (techLower.includes('esp') || techLower.includes('iot') || techLower.includes('flask') || titleLower.includes('kwh') || titleLower.includes('katarak')) {
      category = 'iot';
    } else if (techLower.includes('blender') || techLower.includes('photoshop') || techLower.includes('figma') || titleLower.includes('3d') || titleLower.includes('2d') || titleLower.includes('alien')) {
      category = 'design';
    }

    if (filterCategory !== 'all' && filterCategory !== category) {
      return;
    }

    const techArray = proj.teknologi.split(',').slice(0, 3);
    const techTagsHtml = techArray.map(t => `<span class="mini-tag">${t.trim()}</span>`).join('');

    html += `
      <article class="portfolio-card" data-category="${category}">
        <div class="portfolio-thumb">
          <img src="${proj.imglokasi}" alt="${proj.namaproject}" loading="lazy">
          <span class="portfolio-badge">${badgeLabels[category]}</span>
        </div>
        <div class="portfolio-body">
          <h3 class="portfolio-title">${proj.namaproject}</h3>
          <p class="portfolio-desc-short">${proj.deskripsi}</p>
          <div class="portfolio-footer">
            <div class="portfolio-tech-tags">
              ${techTagsHtml}
            </div>
            <button type="button" class="btn btn-secondary btn-sm view-project-btn" data-index="${index}">
              Detail <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  });

  if (html === '') {
    html = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">Tidak ada proyek dalam kategori ini.</div>`;
  }

  container.innerHTML = html;

  document.querySelectorAll('.view-project-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.getAttribute('data-index');
      if (idx !== null && globalProjectsData[idx]) {
        openProjectModal(globalProjectsData[idx]);
      }
    });
  });
}

// Category Filter Click Handler
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const filterValue = e.currentTarget.getAttribute('data-filter');
      displayProjects(globalProjectsData, filterValue);
    });
  });
}

// Modal Popup Handlers
function openProjectModal(project) {
  const modal = document.getElementById('portfolioModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalDate = document.getElementById('modalDate');
  const modalRole = document.getElementById('modalRole');
  const modalTechChips = document.getElementById('modalTechChips');
  const modalDesc = document.getElementById('modalDesc');
  const modalLink = document.getElementById('modalLink');

  if (!modal) return;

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
}

function closeProjectModal() {
  const modal = document.getElementById('portfolioModal');
  if (modal && modal.classList.contains('active')) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('hide-scrolling');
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

// Initialize Tab Switcher (Experience vs Education)
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetTabId = btn.getAttribute('data-tab');
      const targetContent = document.getElementById(targetTabId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });
}

// Initialize Navigation & Mobile Drawer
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

  window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

// Initialize Contact Form
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i> <span>Mengirim...</span>';

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> <span>Pesan Terkirim!</span>';
          form.reset();

          setTimeout(() => {
            submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> <span>Kirim Pesan</span>';
          }, 3000);
        }, 800);
      }
    });
  }
}
