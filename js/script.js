/**
 * RizkiDesu Portfolio Application Script
 */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initTabs();
  initContactForm();
  initDownloadCv();
  fetchData();
});

let globalProjectsData = [];

// Fetch data from data.json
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

    // Save project data globally for filtering
    data.forEach(item => {
      if (item.project) {
        globalProjectsData = item.project;
      }
    });

    displayProjects(globalProjectsData, 'all');
    initPortfolioFilters();

    // Hide loader
    setTimeout(() => {
      const loader = document.getElementById('pageLoader');
      if (loader) {
        loader.classList.add('fade-out');
      }
    }, 400);

  } catch (error) {
    console.error('Error loading portfolio data:', error);
    const loaderText = document.querySelector('.loader-text');
    if (loaderText) {
      loaderText.textContent = 'Failed to load data. Please refresh.';
    }
  }
}

// Display Hero & About Profile Information
function displayProfile(data) {
  data.forEach(item => {
    if (item.Abouts && item.Abouts.length > 0) {
      const about = item.Abouts[0];

      // Hero Elements
      const heroNama = document.getElementById('hero-nama');
      const heroWhatMe = document.getElementById('hero-whatMe');
      const heroImg = document.getElementById('hero-img');

      if (heroNama) heroNama.textContent = about.nama;
      if (heroWhatMe) heroWhatMe.textContent = about.whatMe;
      if (heroImg && about.homeImg) heroImg.src = about.homeImg;

      // About Elements
      const pAbout = document.getElementById('P-about');
      const imgAbout = document.getElementById('IMG-about-img');

      if (pAbout) pAbout.textContent = about.Aboutme;
      if (imgAbout && about.aboutImg) imgAbout.src = about.aboutImg;

      // Contact Info Card Elements
      const contactData = document.getElementById('contact-data');
      if (contactData) {
        contactData.innerHTML = `
          <div class="contact-card">
            <div class="contact-card-icon">
              <i class="fa-solid fa-envelope"></i>
            </div>
            <div class="contact-card-info">
              <label>Email</label>
              <p><a href="mailto:${about.email}">${about.email}</a></p>
            </div>
          </div>
          <div class="contact-card">
            <div class="contact-card-icon">
              <i class="fa-solid fa-phone"></i>
            </div>
            <div class="contact-card-info">
              <label>Telepon / WhatsApp</label>
              <p><a href="tel:${about.phone.replace(/\s+/g, '')}">${about.phone}</a></p>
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
    'python': 'fa-brands fa-python',
    'javascripts': 'fa-brands fa-js',
    'bootstrap': 'fa-brands fa-bootstrap',
    'iot': 'fa-solid fa-microchip',
    'odoo': 'fa-solid fa-gears',
    'perencanaan dan pengorganisasian': 'fa-solid fa-diagram-project',
    'desaingrafis': 'fa-solid fa-palette'
  };

  let html = '';
  data.forEach(item => {
    if (item.skills) {
      item.skills.forEach(skill => {
        const key = skill.toLowerCase().trim();
        const iconClass = skillIcons[key] || 'fa-solid fa-check-circle';
        html += `
          <div class="skill-badge">
            <i class="${iconClass}" style="color: var(--accent-cyan);"></i>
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
  const socialContainerHero = document.getElementById('sociallinks');
  const socialContainerContact = document.getElementById('contact-sociallinks');
  let html = '';

  data.forEach(item => {
    if (item.social) {
      item.social.forEach(social => {
        html += `
          <a href="${social.link}" target="_blank" rel="noopener noreferrer" class="social-icon" title="${social.platform}">
            <i class="${social.icon}"></i>
          </a>
        `;
      });
    }
  });

  if (socialContainerHero) socialContainerHero.innerHTML = html;
  if (socialContainerContact) socialContainerContact.innerHTML = html;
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
              <span class="timeline-date">${edu.tahun}</span>
              <h3 class="timeline-title">${edu.jurusan}</h3>
              <div class="timeline-company">${edu.instansi} • <span style="color: var(--accent-emerald); font-weight: 700;">${edu.nilaiAkhir}</span></div>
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
    if (item.eperiences) {
      item.eperiences.forEach(exp => {
        let listHtml = '';
        if (exp.list && exp.list.length > 0) {
          listHtml = '<ul class="timeline-bullets">';
          exp.list.forEach(bullet => {
            listHtml += `<li>${bullet}</li>`;
          });
          listHtml += '</ul>';
        }

        html += `
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-card">
              <span class="timeline-date">${exp.tahun}</span>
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

  let html = '';

  projects.forEach((proj, index) => {
    // Categorize
    const techLower = proj.teknologi.toLowerCase();
    const titleLower = proj.namaproject.toLowerCase();

    let category = 'web';
    if (techLower.includes('esp') || techLower.includes('iot') || titleLower.includes('kwh') || titleLower.includes('iot')) {
      category = 'iot';
    } else if (techLower.includes('blender') || techLower.includes('photoshop') || techLower.includes('figma') || titleLower.includes('3d') || titleLower.includes('2d') || titleLower.includes('alien')) {
      category = 'design';
    }

    if (filterCategory !== 'all' && filterCategory !== category) {
      return;
    }

    // Split tech tags
    const techArray = proj.teknologi.split(',').slice(0, 3);
    const techTagsHtml = techArray.map(t => `<span class="mini-tag">${t.trim()}</span>`).join('');

    html += `
      <div class="portfolio-card" data-category="${category}">
        <div class="portfolio-thumb">
          <img src="${proj.imglokasi}" alt="${proj.namaproject}">
          <span class="portfolio-badge">${category.toUpperCase()}</span>
        </div>
        <div class="portfolio-body">
          <h3 class="portfolio-title">${proj.namaproject}</h3>
          <p class="portfolio-desc-short">${proj.deskripsi}</p>
          <div class="portfolio-footer">
            <div class="portfolio-tech-tags">
              ${techTagsHtml}
            </div>
            <button type="button" class="btn btn-glass btn-sm view-project-btn" data-index="${index}">
              Detail <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  if (html === '') {
    html = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">Tidak ada project dalam kategori ini.</div>`;
  }

  container.innerHTML = html;

  // Bind click event for detail modals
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
      e.target.classList.add('active');

      const filterValue = e.target.getAttribute('data-filter');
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
  const modalTech = document.getElementById('modalTech');
  const modalDesc = document.getElementById('modalDesc');
  const modalLink = document.getElementById('modalLink');

  if (!modal) return;

  if (modalImg) modalImg.src = project.imglokasi;
  if (modalTitle) modalTitle.textContent = project.namaproject;
  if (modalDate) modalDate.textContent = project.dibuatpada;
  if (modalRole) modalRole.textContent = project.role;
  if (modalTech) modalTech.textContent = project.teknologi;
  if (modalDesc) modalDesc.textContent = project.deskripsi;
  if (modalLink) modalLink.href = project.link;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('hide-scrolling');
}

function closeProjectModal() {
  const modal = document.getElementById('portfolioModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('hide-scrolling');
  }
}

// Initialize Modal Close Buttons & Events
document.addEventListener('DOMContentLoaded', () => {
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
});

// Initialize Tab Switcher (Experience vs Education)
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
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
      navLinks.classList.toggle('active');
      const icon = navToggler.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = navToggler.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  // Active section scroll spy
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
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Mengirim...';

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Pesan Terkirim!';
          form.reset();

          setTimeout(() => {
            submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Pesan';
          }, 3000);
        }, 1200);
      }
    });
  }
}

// Download CV via Browser Print Rendering
function initDownloadCv() {
  const downloadCvBtn = document.getElementById('downloadCvBtn');
  if (downloadCvBtn) {
    downloadCvBtn.addEventListener('click', () => {
      window.print();
    });
  }
}