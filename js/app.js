// DevOps Sprint - Main Application Engine

// 1. STATE MANAGEMENT
let state = {
  watchedLessons: JSON.parse(localStorage.getItem('watchedLessons')) || [],
  comments: JSON.parse(localStorage.getItem('comments')) || {},
  homeworkSubmissions: JSON.parse(localStorage.getItem('homeworkSubmissions')) || {},
  roadmapProgress: JSON.parse(localStorage.getItem('roadmapProgress')) || [0, 1], // initial items checked
  customLessons: JSON.parse(localStorage.getItem('customLessons')) || [],
  customArticles: JSON.parse(localStorage.getItem('customArticles')) || [],
  deletedLessonIds: JSON.parse(localStorage.getItem('deletedLessonIds')) || [],
  deletedArticleIds: JSON.parse(localStorage.getItem('deletedArticleIds')) || [],
  isAdminLoggedIn: JSON.parse(localStorage.getItem('isAdminLoggedIn')) || false
};

function saveState() {
  localStorage.setItem('watchedLessons', JSON.stringify(state.watchedLessons));
  localStorage.setItem('comments', JSON.stringify(state.comments));
  localStorage.setItem('homeworkSubmissions', JSON.stringify(state.homeworkSubmissions));
  localStorage.setItem('roadmapProgress', JSON.stringify(state.roadmapProgress));
  localStorage.setItem('customLessons', JSON.stringify(state.customLessons));
  localStorage.setItem('customArticles', JSON.stringify(state.customArticles));
  localStorage.setItem('deletedLessonIds', JSON.stringify(state.deletedLessonIds));
  localStorage.setItem('deletedArticleIds', JSON.stringify(state.deletedArticleIds));
  localStorage.setItem('isAdminLoggedIn', JSON.stringify(state.isAdminLoggedIn));
}

// Data Getters to merge mock static data with admin-created data
function getLessons() {
  const merged = [...lessonsData];
  let filtered = merged.filter(l => !state.deletedLessonIds.includes(l.id));
  state.customLessons.forEach(customL => {
    const idx = filtered.findIndex(l => l.id === customL.id);
    if (idx > -1) {
      filtered[idx] = customL;
    } else {
      filtered.push(customL);
    }
  });
  return filtered;
}

function getArticles() {
  const merged = [...articlesData];
  let filtered = merged.filter(a => !state.deletedArticleIds.includes(a.id));
  state.customArticles.forEach(customA => {
    const idx = filtered.findIndex(a => a.id === customA.id);
    if (idx > -1) {
      filtered[idx] = customA;
    } else {
      filtered.push(customA);
    }
  });
  return filtered;
}

// Default initial comments if none exist
if (Object.keys(state.comments).length === 0) {
  state.comments = {
    'art-1': [
      { id: 'c1', author: 'Akmal', date: '2026-06-21 14:30', text: 'Multi-stage builds yordamida imij hajmini rostdan ham 800MBdan 90MBga tushirdik. Juda zo\'r maqola!', likes: 5, liked: false },
      { id: 'c2', author: 'Dilshod', date: '2026-06-22 09:15', text: 'Distroless imijlar bilan ishlashda shell bo\'lmasligi xavfsizlikni oshiradi, lekin debug qilish qiyinroq kechadi. Shunga maslahat bera olasizmi?', likes: 2, liked: false }
    ],
    'art-2': [
      { id: 'c3', author: 'Sardor', date: '2026-06-19 18:22', text: 'GitHub Secrets-ni noto\'g\'ri ishlatib, ochiq qoldirgan joyimiz bor edi. Rahmat ogohlantirish uchun!', likes: 3, liked: false }
    ]
  };
  saveState();
}

// 2. ROUTING & NAV BINDINGS
document.addEventListener('DOMContentLoaded', () => {
  const navButtons = document.querySelectorAll('.nav-btn');
  
  navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      navigateTo(target);
    });
  });

  // Default view is dashboard
  navigateTo('dashboard');
});

function navigateTo(view, param = null) {
  // Update nav buttons active class
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.getAttribute('data-target') === view) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `<div class="loader-container"><div class="spinner"></div><p>Yuklanmoqda...</p></div>`;

  setTimeout(() => {
    switch (view) {
      case 'dashboard':
        renderDashboard(mainContent);
        break;
      case 'lessons':
        if (param) {
          renderSingleLesson(mainContent, param);
        } else {
          renderLessonsList(mainContent);
        }
        break;
      case 'articles':
        if (param) {
          renderSingleArticle(mainContent, param);
        } else {
          renderArticlesList(mainContent);
        }
        break;
      case 'homeworks':
        renderHomeworks(mainContent, param);
        break;
      case 'admin':
        if (state.isAdminLoggedIn) {
          renderAdminConsole(mainContent);
        } else {
          renderAdminLogin(mainContent);
        }
        break;
      default:
        renderDashboard(mainContent);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 150);
}

// 3. TOAST SYSTEM
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = '';
  if (type === 'success') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else if (type === 'warning') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
  } else if (type === 'error') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  }

  toast.innerHTML = `${icon}<span>${message}</span>`;
  container.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3500);
}

// 4. RENDER DASHBOARD
function renderDashboard(container) {
  // Calculate completion percentage
  const totalLessons = getLessons().length;
  const watchedCount = state.watchedLessons.length;
  const percent = totalLessons > 0 ? Math.round((watchedCount / totalLessons) * 100) : 0;

  // Next up lesson
  const nextLesson = getLessons().find(l => !state.watchedLessons.includes(l.id)) || getLessons()[0];
  const totalHomeworksSubmitted = Object.keys(state.homeworkSubmissions).length;

  container.innerHTML = `
    <!-- Hero / Welcome Header -->
    <section class="hero-wrapper">
      <div class="hero-text">
        <h1 class="section-title">DevOps sayohatingizni <br><span class="gradient-text">DevOps Sprint</span> bilan boshlang!</h1>
        <p>IT-tizimlar arxitekturasi, konteynerlar orkestratsiyasi, CI/CD avtomatizatsiyasi va IaC infratuzilmani kodda yozish asoslarini bizning platformamizda amaliy o'rganing.</p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="navigateTo('lessons')">
            Sayohatni boshlash
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
          <a href="https://t.me/DevOps_Sarvar" target="_blank" class="btn-secondary">
            Telegram kanalga a'zo bo'lish
          </a>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-circle-accent"></div>
        <div class="hero-terminal-mock">
          <div class="terminal-header">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
          </div>
          <div class="terminal-body">
            <div class="terminal-line"><span class="terminal-prompt">$</span> curl -s https://devops-sprint.uz/setup</div>
            <div class="terminal-line"><span class="terminal-output">Connecting to @DevOps Sarvar...</span></div>
            <div class="terminal-line"><span class="terminal-output">Sprint initialized successfully!</span></div>
            <div class="terminal-line"><span class="terminal-prompt">$</span> docker run -d devops-sprint</div>
            <div class="terminal-line"><span class="terminal-output">CONTAINER ID: df52c10a4e76</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Platform Stats -->
    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-num">${totalLessons}</div>
        <div class="stat-label">Video Darslar</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${getArticles().length}</div>
        <div class="stat-label">Kengaytirilgan Maqolalar</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${homeworksData.length}</div>
        <div class="stat-label">Amaliy Uy Vazifalari</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${totalHomeworksSubmitted} / ${homeworksData.length}</div>
        <div class="stat-label">Topshirilgan Vazifalar</div>
      </div>
    </section>

    <!-- Main Dashboard Grid -->
    <div class="dashboard-grid">
      
      <!-- Student Progress Card -->
      <div class="dashboard-card">
        <div class="card-header-inner">
          <h3 class="card-title-inner">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Sizning Progressingiz
          </h3>
          <span style="color: var(--accent-cyan); font-size: 0.85rem; font-weight:600;">DevOps Cadet</span>
        </div>
        
        <div class="progress-container">
          <div class="circular-progress" id="progress-circle" style="background: conic-gradient(var(--accent-cyan) ${percent * 3.6}deg, var(--bg-secondary) ${percent * 3.6}deg)">
            <span class="progress-value">${percent}%</span>
          </div>
          <div class="progress-details">
            <h3>Darslarni o'zlashtirish</h3>
            <p>Siz ${totalLessons} ta darsdan ${watchedCount} tasini yakunladingiz.</p>
          </div>
        </div>

        <div class="dashboard-actions-list">
          <h4 style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:0.5rem; text-transform:uppercase; letter-spacing:0.05em;">Keyingi Qadam</h4>
          <div class="dash-action-item" onclick="navigateTo('lessons', '${nextLesson.id}')">
            <div class="action-info">
              <h4>${nextLesson.title}</h4>
              <p>Davomiyligi: ${nextLesson.duration} | Darsni boshlash</p>
            </div>
            <span class="badge-status todo">Kutmoqda</span>
          </div>
        </div>
      </div>

      <!-- Roadmap Checklist Card -->
      <div class="dashboard-card">
        <div class="card-header-inner">
          <h3 class="card-title-inner">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7L12 12L22 7L12 2Z"/><path d="M2 17L12 22L22 17"/><path d="M2 12L12 17L22 12"/></svg>
            DevOps Sayohati Yo'l Xaritasi
          </h3>
          <span style="color: var(--text-muted); font-size: 0.85rem;" id="roadmap-count">0/6</span>
        </div>
        
        <div class="roadmap-timeline" id="roadmap-list">
          <!-- Populated by JS -->
        </div>
      </div>

    </div>
  `;

  // Render roadmap checklist items
  const roadmapSteps = [
    { label: "Linux & Terminal", desc: "Buyruqlar bilan ishlash, Bash skriptlar tuzish" },
    { label: "Git & Version Control", desc: "Branching, Pull Request va jamoaviy ishlash" },
    { label: "Konteynerlashtirish (Docker)", desc: "Dockerfile, Docker Compose, Imajlarni optimallashtirish" },
    { label: "CI/CD Avtomatlashtirish", desc: "GitHub Actions orqali test va build pipeline yaratish" },
    { label: "Orkestratsiya (Kubernetes)", desc: "K8s klasteri, Pod, Deployment va Service" },
    { label: "Infrastructure as Code", desc: "Terraform bilan resurslarni provizioning qilish" }
  ];

  const roadmapList = document.getElementById('roadmap-list');
  const roadmapCount = document.getElementById('roadmap-count');
  roadmapCount.innerText = `${state.roadmapProgress.length}/${roadmapSteps.length}`;

  roadmapSteps.forEach((step, idx) => {
    const isCompleted = state.roadmapProgress.includes(idx);
    const stepEl = document.createElement('div');
    stepEl.className = `roadmap-step ${isCompleted ? 'completed' : ''}`;
    stepEl.innerHTML = `
      <div class="roadmap-dot-interactive" data-index="${idx}"></div>
      <div class="roadmap-content">
        <h4>${step.label}</h4>
        <p>${step.desc}</p>
      </div>
    `;
    
    // Bind interaction to toggle check state
    const dot = stepEl.querySelector('.roadmap-dot-interactive');
    const content = stepEl.querySelector('.roadmap-content');
    
    const toggleStep = () => {
      const progIndex = state.roadmapProgress.indexOf(idx);
      if (progIndex > -1) {
        state.roadmapProgress.splice(progIndex, 1);
        stepEl.classList.remove('completed');
        showToast(`"${step.label}" bajarilmagan deb belgilandi`, 'warning');
      } else {
        state.roadmapProgress.push(idx);
        stepEl.classList.add('completed');
        showToast(`"${step.label}" yakunlandi!`, 'success');
      }
      saveState();
      roadmapCount.innerText = `${state.roadmapProgress.length}/${roadmapSteps.length}`;
    };

    dot.addEventListener('click', toggleStep);
    content.addEventListener('click', toggleStep);
    
    roadmapList.appendChild(stepEl);
  });
}

// 5. RENDER LESSONS LIST
function renderLessonsList(container) {
  container.innerHTML = `
    <h2 class="section-title">Video Darslar</h2>
    <p class="section-subtitle">DevOps Sprint doirasidagi amaliy, noldan boshlab murakkabgacha bo'lgan video darslar tizimi.</p>
    <div class="lessons-grid" id="lessons-grid-box"></div>
  `;

  const gridBox = document.getElementById('lessons-grid-box');
  
  getLessons().forEach(lesson => {
    const isWatched = state.watchedLessons.includes(lesson.id);
    const card = document.createElement('div');
    card.className = `lesson-card ${isWatched ? 'watched' : ''}`;
    const isCustomId = lesson.id.startsWith('custom-');
    const lessonNumber = isCustomId ? 'YANGI' : lesson.id.split('-')[1];
    const thumbnailStyle = lesson.thumbnailUrl 
      ? `background: linear-gradient(to bottom, rgba(8, 12, 22, 0.1), rgba(8, 12, 22, 0.85)), url('${lesson.thumbnailUrl}'); background-size: cover; background-position: center;` 
      : `background: linear-gradient(135deg, rgba(8, 12, 22, 0.9) 0%, rgba(30, 41, 59, 0.6) 100%);`;

    card.innerHTML = `
      <div class="lesson-thumbnail" style="${thumbnailStyle}">
        <span class="lesson-card-badge">${lesson.category}</span>
        <div class="lesson-watch-overlay" title="Yakunlangan dars">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="thumbnail-decor">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="${lesson.thumbnailUrl ? 'opacity: 0.85;' : 'opacity: 0.3;'}"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
          <span>DARS: ${lessonNumber}</span>
        </div>
      </div>
      <div class="lesson-card-body">
        <h3>${lesson.title}</h3>
        <p>${lesson.description}</p>
        <div class="lesson-meta">
          <span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${lesson.duration}
          </span>
          <span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            ${lesson.resources.length} resurs
          </span>
        </div>
      </div>
    `;
    
    card.addEventListener('click', () => {
      navigateTo('lessons', lesson.id);
    });
    
    gridBox.appendChild(card);
  });
}

// 6. RENDER SINGLE LESSON
function renderSingleLesson(container, lessonId) {
  const lesson = getLessons().find(l => l.id === lessonId);
  if (!lesson) {
    container.innerHTML = `<p>Xatolik: Dars topilmadi.</p>`;
    return;
  }

  const isWatched = state.watchedLessons.includes(lesson.id);

  container.innerHTML = `
    <button class="article-back-btn" id="back-to-lessons-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
      Orqaga qaytish
    </button>

    <div class="lesson-detail-layout">
      
      <!-- Video Section -->
      <div>
        <div class="player-container">
          <iframe src="${lesson.videoUrl}" title="${lesson.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        
        <div class="lesson-info-box">
          <div class="lesson-info-header">
            <div>
              <span class="article-cat-badge" style="margin-bottom: 0.5rem; display:inline-block;">${lesson.category}</span>
              <h2>${lesson.title}</h2>
            </div>
            <button class="watch-toggle-btn ${isWatched ? 'completed' : ''}" id="toggle-watch-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              ${isWatched ? 'Bajarildi deb belgilangan' : 'Bajarildi deb belgilash'}
            </button>
          </div>
          <p style="color:var(--text-secondary); font-size:1rem; margin-bottom:1.5rem;">${lesson.description}</p>
          
          <div style="display:flex; gap:1rem;">
            <button class="btn-primary" id="go-to-hw-btn" style="padding:0.6rem 1.2rem; font-size:0.9rem;">
              Uy vazifasini topshirish
            </button>
          </div>
        </div>
      </div>

      <!-- Resources & Checklist Sidebar -->
      <div>
        <div class="lesson-resources">
          <h3 class="card-title-inner" style="margin-bottom:1rem; border-bottom:1px solid var(--border-color); padding-bottom:0.5rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20M4 19.5V3A2.5 2.5 0 0 1 6.5 0.5H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5z"/></svg>
            Dars Materiallari
          </h3>
          <p style="font-size:0.85rem; color:var(--text-secondary);">Darsda ishlatilgan yordamchi kodlar, cheat-sheet va andozalarni yuklab oling:</p>
          
          <ul class="resources-list">
            ${lesson.resources.map(res => {
              const isRealUrl = res.url && res.url !== '#' && (res.url.startsWith('http') || res.url.startsWith('/'));
              const targetAttr = isRealUrl ? 'target="_blank"' : '';
              const onclickHandler = isRealUrl 
                ? `showToast('${res.name.replace(/'/g, "\\'")} yuklab olinmoqda...')` 
                : `event.preventDefault(); showToast('${res.name.replace(/'/g, "\\'")} yuklab olindi (simulyatsiya)')`;
              return `
                <li class="resource-item">
                  <a href="${res.url}" ${targetAttr} onclick="${onclickHandler}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    ${res.name}
                  </a>
                </li>
              `;
            }).join('')}
          </ul>
        </div>
      </div>

    </div>
  `;

  // Go to Homework action
  document.getElementById('go-to-hw-btn').addEventListener('click', () => {
    navigateTo('homeworks', lesson.homeworkId);
  });

  // Back to list
  document.getElementById('back-to-lessons-btn').addEventListener('click', () => {
    navigateTo('lessons');
  });

  // Watch state toggle logic
  const watchBtn = document.getElementById('toggle-watch-btn');
  watchBtn.addEventListener('click', () => {
    const idx = state.watchedLessons.indexOf(lesson.id);
    if (idx > -1) {
      state.watchedLessons.splice(idx, 1);
      watchBtn.classList.remove('completed');
      watchBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Bajarildi deb belgilash`;
      showToast('Dars tugallanmagan deb belgilandi', 'warning');
    } else {
      state.watchedLessons.push(lesson.id);
      watchBtn.classList.add('completed');
      watchBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Bajarildi deb belgilangan`;
      showToast('Tabriklaymiz! Darsni yakunladingiz!', 'success');
    }
    saveState();
  });
}

// 7. RENDER ARTICLES LIST
function renderArticlesList(container) {
  container.innerHTML = `
    <h2 class="section-title">Qo'llanma & Maqolalar</h2>
    <p class="section-subtitle">DevOps muhandislik amaliyoti bo'yicha yozilgan o'ta muhim texnik yo'riqnomalar va maqolalar ro'yxati.</p>
    <div class="articles-list-container" id="articles-box"></div>
  `;

  const articlesBox = document.getElementById('articles-box');
  
  getArticles().forEach(art => {
    const artComments = state.comments[art.id] || [];
    const card = document.createElement('div');
    card.className = 'article-row-card';
    card.innerHTML = `
      <div class="article-header">
        <span class="article-cat-badge">${art.category}</span>
        <span style="font-size:0.8rem; color:var(--text-muted);">${art.date}</span>
      </div>
      <h3>${art.title}</h3>
      <p>${art.summary}</p>
      <div class="article-footer-meta">
        <span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${art.readTime} o'qish
        </span>
        <span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          ${artComments.length} izoh
        </span>
      </div>
    `;

    card.addEventListener('click', () => {
      navigateTo('articles', art.id);
    });

    articlesBox.appendChild(card);
  });
}

// 8. RENDER SINGLE ARTICLE
function renderSingleArticle(container, articleId) {
  const art = getArticles().find(a => a.id === articleId);
  if (!art) {
    container.innerHTML = `<p>Xatolik: Maqola topilmadi.</p>`;
    return;
  }

  container.innerHTML = `
    <button class="article-back-btn" id="back-to-articles-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
      Barcha maqolalarga qaytish
    </button>

    <article class="single-article-container">
      <div class="article-meta-info">
        <span class="article-cat-badge">${art.category}</span>
        <span>•</span>
        <span>Sana: ${art.date}</span>
        <span>•</span>
        <span>${art.readTime} o'qish</span>
      </div>

      <h1 class="section-title" style="margin-bottom:1.5rem; color:#fff; line-height:1.25;">${art.title}</h1>
      
      <div class="article-rich-body">
        ${art.content}
      </div>

      <!-- Comments System -->
      <section class="comments-section">
        <h3>Fikr va mulohazalar (<span id="comments-count">0</span>)</h3>
        
        <form class="comment-form" id="comment-form">
          <div class="comment-form-grid">
            <input type="text" placeholder="Ismingiz" id="comm-name" required class="input-field">
            <span style="font-size:0.75rem; color:var(--text-muted); display:flex; align-items:center; justify-content:flex-end;">Fikringizni qoldiring</span>
          </div>
          <textarea placeholder="Fikringizni shu yerga yozing..." id="comm-text" required class="input-field"></textarea>
          <button type="submit" class="btn-primary" style="padding:0.5rem 1.2rem; font-size:0.85rem; font-weight:600; border-radius:6px; margin-top:0.5rem;">
            Fikr yuborish
          </button>
        </form>

        <div class="comments-list" id="comments-list">
          <!-- Populated dynamically -->
        </div>
      </section>
    </article>
  `;

  document.getElementById('back-to-articles-btn').addEventListener('click', () => {
    navigateTo('articles');
  });

  const commList = document.getElementById('comments-list');
  const commCount = document.getElementById('comments-count');

  function renderComments() {
    const commentsList = state.comments[art.id] || [];
    commCount.innerText = commentsList.length;
    commList.innerHTML = '';

    if (commentsList.length === 0) {
      commList.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem; text-align:center; padding:1rem 0;">Hozircha izohlar mavjud emas. Birinchi bo'lib fikringizni bildiring!</p>`;
      return;
    }

    commentsList.forEach(comm => {
      const commItem = document.createElement('div');
      commItem.className = 'comment-item';
      commItem.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            ${comm.author}
          </span>
          <span class="comment-date">${comm.date}</span>
        </div>
        <div class="comment-content">${comm.text}</div>
        <div class="comment-actions">
          <button class="comment-like-btn ${comm.liked ? 'liked' : ''}" data-id="${comm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="${comm.liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            Like (${comm.likes})
          </button>
        </div>
      `;

      // Like Button Event
      commItem.querySelector('.comment-like-btn').addEventListener('click', (e) => {
        const likeBtn = e.currentTarget;
        const targetId = likeBtn.getAttribute('data-id');
        const updatedList = state.comments[art.id].map(c => {
          if (c.id === targetId) {
            if (c.liked) {
              c.likes -= 1;
              c.liked = false;
              likeBtn.classList.remove('liked');
            } else {
              c.likes += 1;
              c.liked = true;
              likeBtn.classList.add('liked');
            }
          }
          return c;
        });
        state.comments[art.id] = updatedList;
        saveState();
        renderComments();
      });

      commList.appendChild(commItem);
    });
  }

  // Handle new comment submit
  document.getElementById('comment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = document.getElementById('comm-name').value.trim();
    const textVal = document.getElementById('comm-text').value.trim();
    
    if (!nameVal || !textVal) return;

    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newCommObj = {
      id: 'c_' + Date.now(),
      author: nameVal,
      date: dateStr,
      text: textVal,
      likes: 0,
      liked: false
    };

    if (!state.comments[art.id]) {
      state.comments[art.id] = [];
    }
    state.comments[art.id].unshift(newCommObj);
    saveState();
    
    document.getElementById('comm-name').value = '';
    document.getElementById('comm-text').value = '';
    
    renderComments();
    showToast('Fikringiz muvaffaqiyatli saqlandi!');
  });

  renderComments();
}

// 9. RENDER HOMEWORK WORKSPACE
function renderHomeworks(container, preselectedHwId = null) {
  // Find which homework should be selected
  let activeHwId = preselectedHwId || (homeworksData.length > 0 ? homeworksData[0].id : null);
  
  container.innerHTML = `
    <h2 class="section-title">Amaliy Uy Vazifalari</h2>
    <p class="section-subtitle">Darslarda olgan bilimlaringizni tekshirish uchun topshiriqlarni bajaring va pipeline-da tekshiring.</p>
    
    <div class="homeworks-split-layout">
      <!-- Left sidebar selector -->
      <div class="homeworks-sidebar" id="hw-sidebar-box"></div>
      
      <!-- Right interactive editor workspace -->
      <div class="hw-workspace" id="hw-workspace-box">
        <!-- Rendered by function below -->
      </div>
    </div>
  `;

  renderHwSidebar();
  renderHwWorkspace();

  // Draw list of homeworks in sidebar
  function renderHwSidebar() {
    const sidebar = document.getElementById('hw-sidebar-box');
    sidebar.innerHTML = '';

    homeworksData.forEach(hw => {
      const isSelected = hw.id === activeHwId;
      const subState = state.homeworkSubmissions[hw.id];
      let statusHtml = '<span class="hw-select-status">Kutmoqda</span>';
      
      if (subState) {
        if (subState.status === 'approved') {
          statusHtml = `<span class="hw-select-status submitted">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            Tasdiqlandi
          </span>`;
        } else {
          statusHtml = '<span class="hw-select-status" style="color: var(--accent-orange);">Tekshirilmoqda</span>';
        }
      }

      const card = document.createElement('div');
      card.className = `hw-select-card ${isSelected ? 'active' : ''}`;
      card.innerHTML = `
        <div class="hw-select-header">
          <span class="hw-select-title">${hw.title}</span>
          <span class="hw-diff-badge ${hw.difficulty.toLowerCase().replace("'", "-")}">${hw.difficulty}</span>
        </div>
        ${statusHtml}
      `;

      card.addEventListener('click', () => {
        activeHwId = hw.id;
        renderHwSidebar();
        renderHwWorkspace();
      });

      sidebar.appendChild(card);
    });
  }

  // Draw main workspace logic
  function renderHwWorkspace() {
    const ws = document.getElementById('hw-workspace-box');
    const hw = homeworksData.find(h => h.id === activeHwId);
    
    if (!hw) {
      ws.innerHTML = `<p style="color:var(--text-muted); text-align:center;">Vazifani tanlang.</p>`;
      return;
    }

    const submission = state.homeworkSubmissions[hw.id];
    let editorCode = submission ? submission.code : hw.starterTemplate;
    let logOutput = 'Pipeline tayyor. Kodni yozib "Pipeline orqali tekshirish" tugmasini bosing.';
    let actionBtnText = 'Pipeline orqali tekshirish';
    let btnStyle = 'btn-primary';

    if (submission) {
      if (submission.status === 'approved') {
        logOutput = submission.feedback || 'Vazifa muvaffaqiyatli topshirildi va tasdiqlandi!';
        actionBtnText = 'Qaytadan topshirish';
        btnStyle = 'btn-secondary';
      } else if (submission.status === 'submitted') {
        logOutput = 'CI/CD pipeline testlaridan o\'tdi. Tekshiruvchi ko\'rishi kutilmoqda.';
        actionBtnText = 'Yangilash va qayta topshirish';
      }
    }

    ws.innerHTML = `
      <div class="hw-details">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.5rem;">
          <span class="article-cat-badge">${hw.id.toUpperCase()}</span>
          <span style="font-size:0.85rem; color:var(--text-muted);">Qiyinchilik: <strong>${hw.difficulty}</strong></span>
        </div>
        <h2>${hw.title}</h2>
        <div class="hw-description">
          ${hw.description}
        </div>
      </div>

      <!-- Simulator Editor -->
      <div class="editor-simulator">
        <div class="editor-header">
          <div class="editor-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            terminal_workspace (Bash / YAML / Dockerfile)
          </div>
          <span style="font-size:0.75rem; color:var(--text-muted);">Tahrirlash rejimida</span>
        </div>
        <textarea class="editor-textarea" id="hw-editor-box" spellcheck="false">${editorCode}</textarea>
      </div>

      <!-- Execution Console Log Output -->
      <div class="submission-log-box">
        <div class="submission-log-title">System Pipeline Console Output</div>
        <div class="log-output" id="hw-console-log">${logOutput}</div>
      </div>

      <div style="display:flex; justify-content:flex-end;">
        <button class="${btnStyle}" id="submit-hw-btn" style="padding:0.7rem 1.5rem; font-size:0.9rem;">
          ${actionBtnText}
        </button>
      </div>
    `;

    document.getElementById('submit-hw-btn').addEventListener('click', () => {
      const codeValue = document.getElementById('hw-editor-box').value;
      const consoleLog = document.getElementById('hw-console-log');
      const submitBtn = document.getElementById('submit-hw-btn');

      // Trigger pipeline running simulation
      submitBtn.disabled = true;
      consoleLog.innerHTML = 'Running Pipeline: [................] Initializing jobs...\n';
      
      let stepCount = 0;
      const interval = setInterval(() => {
        stepCount++;
        if (stepCount === 1) {
          consoleLog.innerHTML += 'Running Pipeline: [████............] linting code (eslint/yamllint)...\n';
        } else if (stepCount === 2) {
          consoleLog.innerHTML += 'Running Pipeline: [██████████......] building image & environment...\n';
        } else if (stepCount === 3) {
          consoleLog.innerHTML += 'Running Pipeline: [████████████████] running automation unit tests...\n';
        } else if (stepCount === 4) {
          clearInterval(interval);
          
          // Generate realistic feedback based on task
          let feedback = '';
          if (hw.id === 'hw-1') {
            feedback = '✓ LINT TEST PASSED: /tmp/sys_report.txt output pattern exists.\n✓ RAM usage parsing matches expected memory footprint regex.\n✓ Disk threshold validation works (Exit Code 0).\n\n[SUCCESS] Vazifa avtomatik testlardan o\'tdi. Sarvar o\'qituvchi izohi:\n"Ajoyib monitoring skripti yozibsan, loglarni formatlaganing va /tmp fayllarini tekshirganing to\'g\'ri yondashuv! Davom et."';
          } else if (hw.id === 'hw-3') {
            feedback = '✓ DOCKER BUILD SUCCESSFUL (Image Size: 84MB)\n✓ MULTI-STAGE DETECTED: Stage 1 (builder) -> Stage 2 (production)\n✓ USER node rule verified (Non-root config successful)\n\n[SUCCESS] Dockerfile optimalligi tasdiqlandi. Sarvar o\'qituvchi izohi:\n"Multi-stage build va non-root userdan foydalanganing xavfsizlik va tezlik jihatidan professional darajadaligini ko\'rsatadi. Ilovaning startup ko\'rsatkichlari zo\'r."';
          } else {
            feedback = `✓ Pipeline compilation success.\n✓ Pre-deploy automation scripts completed.\n✓ Code base looks clean and logic is valid.\n\n[SUCCESS] Avtomatik integratsiya testlari 100% muvaffaqiyatli yakunlandi. Sarvar o\'qituvchi izohi:\n"Vazifa ideal tarzda bajarilgan. Keyingi darsga o'tishing mumkin!"`;
          }
          
          consoleLog.innerText = feedback;
          
          // Save submission state
          state.homeworkSubmissions[hw.id] = {
            status: 'approved',
            code: codeValue,
            feedback: feedback
          };
          saveState();

          showToast('Vazifa tasdiqlandi va baholandi!', 'success');
          
          // Refresh layouts
          renderHwSidebar();
          
          // Reset button
          submitBtn.disabled = false;
          submitBtn.innerText = 'Qaytadan topshirish';
          submitBtn.className = 'btn-secondary';
        }
      }, 700);
    });
  }
}

// ==========================================
// 10. ADMIN PANEL LOGIC & VIEWS
// ==========================================

// Helper to clean up and format YouTube URLs
function formatYoutubeEmbedUrl(url) {
  if (!url) return '';
  url = url.trim();
  if (url.includes('/embed/')) return url;
  
  let videoId = '';
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1].split(/[?#]/)[0];
  } else if (url.includes('v=')) {
    videoId = url.split('v=')[1].split('&')[0].split(/[?#]/)[0];
  } else if (url.includes('youtube.com/embed/')) {
    videoId = url.split('youtube.com/embed/')[1].split(/[?#]/)[0];
  }
  
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return url;
}

// Render Admin Login Form
function renderAdminLogin(container) {
  container.innerHTML = `
    <div class="admin-login-wrapper">
      <div class="admin-login-card">
        <div class="admin-login-header">
          <div class="admin-lock-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="url(#admin-grad)" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              <defs>
                <linearGradient id="admin-grad" x1="3" y1="7" x2="21" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00f2fe"/>
                  <stop offset="1" stop-color="#4facfe"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2>Admin Kirish</h2>
          <p>Tizimga kirish uchun login va parolingizni kiriting</p>
        </div>
        <form id="admin-login-form">
          <div class="form-group-floating">
            <input type="text" id="admin-username" required placeholder=" " autocomplete="off" class="input-field">
            <label for="admin-username">Foydalanuvchi nomi</label>
          </div>
          <div class="form-group-floating" style="margin-top: 1.5rem;">
            <input type="password" id="admin-password" required placeholder=" " autocomplete="off" class="input-field">
            <label for="admin-password">Parol</label>
          </div>
          <button type="submit" class="btn-primary" style="width: 100%; margin-top: 2rem; justify-content: center; height: 46px;">
            Kirish
          </button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('admin-username').value.trim();
    const pass = document.getElementById('admin-password').value;

    if (user === 'admin' && pass === 'admin123') {
      state.isAdminLoggedIn = true;
      saveState();
      showToast("Tizimga muvaffaqiyatli kirdingiz!", "success");
      navigateTo('admin');
    } else {
      showToast("Foydalanuvchi nomi yoki parol xato!", "error");
    }
  });
}

// Render Admin Console
function renderAdminConsole(container) {
  container.innerHTML = `
    <div class="admin-console-header">
      <div>
        <h2 class="section-title">Admin Boshqaruv Paneli</h2>
        <p style="color: var(--text-secondary); font-size: 0.9rem;">Video darslar va maqolalar ro'yxatini boshqaring</p>
      </div>
      <button class="btn-secondary" id="admin-logout-btn" style="padding: 0.5rem 1.2rem; font-size: 0.85rem;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Chiqish
      </button>
    </div>

    <div class="admin-tabs">
      <button class="admin-tab-btn active" data-tab="lessons">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
        Video Darslar (${getLessons().length})
      </button>
      <button class="admin-tab-btn" data-tab="articles">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        Maqolalar (${getArticles().length})
      </button>
    </div>

    <div class="admin-tab-content" id="admin-tab-content"></div>
  `;

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    state.isAdminLoggedIn = false;
    saveState();
    showToast("Tizimdan chiqdingiz", "warning");
    navigateTo('admin');
  });

  let activeTab = 'lessons';
  const tabButtons = container.querySelectorAll('.admin-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabButtons.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      activeTab = e.currentTarget.getAttribute('data-tab');
      renderActiveTab();
    });
  });

  function renderActiveTab() {
    const tabContent = document.getElementById('admin-tab-content');
    if (activeTab === 'lessons') {
      renderLessonsTab(tabContent);
    } else {
      renderArticlesTab(tabContent);
    }
  }

  renderActiveTab();
}

// Render Lessons Management list
function renderLessonsTab(container) {
  const lessons = getLessons();
  container.innerHTML = `
    <div class="admin-action-bar">
      <h3>Darslar Ro'yxati</h3>
      <button class="btn-primary" id="add-lesson-btn" style="padding: 0.5rem 1.2rem; font-size: 0.85rem;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Yangi Dars Qo'shish
      </button>
    </div>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Kategoriya</th>
            <th>Sarlavha</th>
            <th>Davomiyligi</th>
            <th>Amallar</th>
          </tr>
        </thead>
        <tbody>
          ${lessons.map(lesson => {
            const isCustom = lesson.id.startsWith('custom-');
            return `
              <tr>
                <td class="font-mono" style="font-size: 0.8rem; color: var(--accent-cyan);">${lesson.id}</td>
                <td><span class="article-cat-badge">${lesson.category}</span></td>
                <td style="font-weight: 500;">${lesson.title}</td>
                <td style="color: var(--text-secondary);">${lesson.duration}</td>
                <td>
                  <div class="table-actions">
                    <button class="edit-btn" data-id="${lesson.id}" title="Tahrirlash">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="delete-btn" data-id="${lesson.id}" title="O'chirish">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('add-lesson-btn').addEventListener('click', () => openLessonModal());

  container.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      openLessonModal(id);
    });
  });

  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm("Ushbu video darsni o'chirib tashlamoqchimisiz?")) {
        deleteLesson(id);
      }
    });
  });
}

// Render Articles Management list
function renderArticlesTab(container) {
  const articles = getArticles();
  container.innerHTML = `
    <div class="admin-action-bar">
      <h3>Maqolalar Ro'yxati</h3>
      <button class="btn-primary" id="add-article-btn" style="padding: 0.5rem 1.2rem; font-size: 0.85rem;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Yangi Maqola Qo'shish
      </button>
    </div>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Kategoriya</th>
            <th>Sarlavha</th>
            <th>Sana</th>
            <th>Amallar</th>
          </tr>
        </thead>
        <tbody>
          ${articles.map(art => {
            const isCustom = art.id.startsWith('custom-');
            return `
              <tr>
                <td class="font-mono" style="font-size: 0.8rem; color: var(--accent-cyan);">${art.id}</td>
                <td><span class="article-cat-badge">${art.category}</span></td>
                <td style="font-weight: 500;">${art.title}</td>
                <td style="color: var(--text-secondary);">${art.date}</td>
                <td>
                  <div class="table-actions">
                    <button class="edit-art-btn" data-id="${art.id}" title="Tahrirlash">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="delete-art-btn" data-id="${art.id}" title="O'chirish">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('add-article-btn').addEventListener('click', () => openArticleModal());

  container.querySelectorAll('.edit-art-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      openArticleModal(id);
    });
  });

  container.querySelectorAll('.delete-art-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm("Ushbu maqolani o'chirib tashlamoqchimisiz?")) {
        deleteArticle(id);
      }
    });
  });
}

// Delete Logic
function deleteLesson(id) {
  if (id.startsWith('custom-')) {
    state.customLessons = state.customLessons.filter(l => l.id !== id);
  } else {
    if (!state.deletedLessonIds.includes(id)) {
      state.deletedLessonIds.push(id);
    }
  }
  saveState();
  showToast("Dars muvaffaqiyatli o'chirildi", "success");
  navigateTo('admin');
}

function deleteArticle(id) {
  if (id.startsWith('custom-')) {
    state.customArticles = state.customArticles.filter(a => a.id !== id);
  } else {
    if (!state.deletedArticleIds.includes(id)) {
      state.deletedArticleIds.push(id);
    }
  }
  saveState();
  showToast("Maqola muvaffaqiyatli o'chirildi", "success");
  navigateTo('admin');
}

// Helper to clean server absolute path to relative path
function cleanThumbnailUrl(url) {
  if (!url) return '';
  let cleaned = url.trim();
  if (cleaned.startsWith('/var/www/DevOps-Sprint/')) {
    cleaned = cleaned.replace('/var/www/DevOps-Sprint/', '');
  } else if (cleaned.startsWith('var/www/DevOps-Sprint/')) {
    cleaned = cleaned.replace('var/www/DevOps-Sprint/', '');
  }
  return cleaned;
}

// Open Add/Edit Lesson Modal
function openLessonModal(lessonId = null) {
  const isEdit = !!lessonId;
  const lessons = getLessons();
  const lesson = isEdit ? lessons.find(l => l.id === lessonId) : null;

  const title = lesson ? lesson.title : '';
  const category = lesson ? lesson.category : 'Linux';
  const duration = lesson ? lesson.duration : '30 minut';
  const videoUrl = lesson ? lesson.videoUrl : '';
  const thumbnailUrl = lesson ? cleanThumbnailUrl(lesson.thumbnailUrl || '') : '';
  const description = lesson ? lesson.description : '';
  const homeworkId = lesson ? lesson.homeworkId : '';
  const resources = (lesson && lesson.resources) ? [...lesson.resources] : [];

  const modal = document.createElement('div');
  modal.className = 'admin-modal-overlay';
  modal.id = 'lesson-modal';

  modal.innerHTML = `
    <div class="admin-modal-card">
      <div class="admin-modal-header">
        <h3>${isEdit ? 'Darsni Tahrirlash' : 'Yangi Dars Qo\'shish'}</h3>
        <button class="close-modal-btn" id="close-modal-btn">&times;</button>
      </div>
      <form id="lesson-form" class="admin-modal-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="modal-title">Dars Sarlavhasi</label>
            <input type="text" id="modal-title" required value="${title.replace(/"/g, '&quot;')}" class="input-field">
          </div>
          <div class="form-group">
            <label for="modal-category">Kategoriya</label>
            <select id="modal-category" class="input-field">
              <option value="Linux" ${category === 'Linux' ? 'selected' : ''}>Linux</option>
              <option value="Git" ${category === 'Git' ? 'selected' : ''}>Git</option>
              <option value="Docker" ${category === 'Docker' ? 'selected' : ''}>Docker</option>
              <option value="CI/CD" ${category === 'CI/CD' ? 'selected' : ''}>CI/CD</option>
              <option value="Kubernetes" ${category === 'Kubernetes' ? 'selected' : ''}>Kubernetes</option>
              <option value="IaC" ${category === 'IaC' ? 'selected' : ''}>IaC</option>
              <option value="Boshqa" ${category === 'Boshqa' ? 'selected' : ''}>Boshqa</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="modal-duration">Davomiyligi (masalan: 45 minut)</label>
            <input type="text" id="modal-duration" required value="${duration.replace(/"/g, '&quot;')}" class="input-field">
          </div>
          <div class="form-group">
            <label for="modal-video-url">YouTube Video URL</label>
            <input type="url" id="modal-video-url" required value="${videoUrl.replace(/"/g, '&quot;')}" placeholder="https://www.youtube.com/watch?v=..." class="input-field">
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="modal-hw-id">Birlashgan Uy Vazifasi</label>
            <select id="modal-hw-id" class="input-field">
              <option value="">Topshiriq yo'q</option>
              ${homeworksData.map(hw => `
                <option value="${hw.id}" ${homeworkId === hw.id ? 'selected' : ''}>${hw.title} (${hw.difficulty})</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="modal-thumbnail-url">Dars Muqovasi (Rasm URL, nisbiy yo'l yoki kompyuterdan tanlash)</label>
          <div style="display: flex; gap: 0.5rem; width: 100%;">
            <input type="text" id="modal-thumbnail-url" value="${thumbnailUrl.replace(/"/g, '&quot;')}" placeholder="https://... yoki images/rasm.jpg yoki fayl tanlang" class="input-field" style="flex: 1;">
            <button type="button" class="btn-secondary" id="select-file-btn" style="white-space: nowrap; padding: 0.75rem 1rem; font-size: 0.85rem;">Fayl tanlash</button>
          </div>
          <input type="file" id="modal-thumbnail-file" accept="image/*" style="display: none;">
          <div id="thumbnail-preview-box" style="margin-top: 0.5rem; display: ${thumbnailUrl ? 'block' : 'none'};">
            <p style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Tanlangan rasm (Preview):</p>
            <img id="thumbnail-preview-img" src="${thumbnailUrl}" style="max-height: 80px; border-radius: 6px; border: 1px solid var(--border-color);">
          </div>
        </div>

        <div class="form-group">
          <label for="modal-description">Dars Haqida Qisqacha Tavsif</label>
          <textarea id="modal-description" required rows="3" class="input-field">${description}</textarea>
        </div>

        <div class="form-group">
          <label style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.5rem;">
            Dars Materiallari va Resurslar
            <button type="button" class="btn-secondary" id="add-resource-row-btn" style="padding:0.25rem 0.6rem; font-size:0.75rem;">+ Qo'shish</button>
          </label>
          <div class="modal-resources-list" id="modal-resources-list"></div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-secondary" id="cancel-modal-btn">Bekor qilish</button>
          <button type="submit" class="btn-primary">${isEdit ? 'Saqlash' : 'Qo\'shish'}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.add('fade-out');
    modal.addEventListener('animationend', () => modal.remove());
  };
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeModal);

  // File Upload & Preview Logic
  const fileInput = document.getElementById('modal-thumbnail-file');
  const selectFileBtn = document.getElementById('select-file-btn');
  const urlInput = document.getElementById('modal-thumbnail-url');
  const previewBox = document.getElementById('thumbnail-preview-box');
  const previewImg = document.getElementById('thumbnail-preview-img');

  selectFileBtn.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        urlInput.value = dataUrl;
        previewImg.src = dataUrl;
        previewBox.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  urlInput.addEventListener('input', () => {
    let val = urlInput.value.trim();
    const cleaned = cleanThumbnailUrl(val);
    if (val !== cleaned) {
      urlInput.value = cleaned;
    }
    if (cleaned) {
      previewImg.src = cleaned;
      previewBox.style.display = 'block';
    } else {
      previewBox.style.display = 'none';
    }
  });

  const resourcesListContainer = document.getElementById('modal-resources-list');
  
  function addResourceRow(name = '', url = '') {
    const row = document.createElement('div');
    row.className = 'resource-form-row';
    row.innerHTML = `
      <input type="text" placeholder="Material nomi" required value="${(name || '').replace(/"/g, '&quot;')}" class="input-field name-input">
      <input type="text" placeholder="Havola (URL)" required value="${(url || '').replace(/"/g, '&quot;')}" class="input-field url-input">
      <button type="button" class="remove-row-btn">&times;</button>
    `;
    row.querySelector('.remove-row-btn').addEventListener('click', () => row.remove());
    resourcesListContainer.appendChild(row);
  }

  resources.forEach(res => addResourceRow(res.name, res.url));
  if (resources.length === 0) {
    addResourceRow();
  }

  document.getElementById('add-resource-row-btn').addEventListener('click', () => addResourceRow());

  document.getElementById('lesson-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const titleVal = document.getElementById('modal-title').value.trim();
    const catVal = document.getElementById('modal-category').value;
    const durVal = document.getElementById('modal-duration').value.trim();
    const rawVideoUrl = document.getElementById('modal-video-url').value.trim();
    const videoUrlVal = formatYoutubeEmbedUrl(rawVideoUrl);
    const thumbnailUrlVal = cleanThumbnailUrl(document.getElementById('modal-thumbnail-url').value.trim());
    const hwVal = document.getElementById('modal-hw-id').value;
    const descVal = document.getElementById('modal-description').value.trim();

    const resRows = resourcesListContainer.querySelectorAll('.resource-form-row');
    const finalResources = [];
    resRows.forEach(row => {
      const name = row.querySelector('.name-input').value.trim();
      const url = row.querySelector('.url-input').value.trim();
      if (name && url) {
        finalResources.push({ name, url });
      }
    });

    if (isEdit) {
      const targetIdx = state.customLessons.findIndex(l => l.id === lessonId);
      const updatedObj = {
        id: lessonId,
        title: titleVal,
        category: catVal,
        duration: durVal,
        videoUrl: videoUrlVal,
        thumbnailUrl: thumbnailUrlVal,
        description: descVal,
        homeworkId: hwVal,
        resources: finalResources
      };

      if (targetIdx > -1) {
        state.customLessons[targetIdx] = updatedObj;
      } else {
        state.customLessons.push(updatedObj);
      }
      showToast("Dars muvaffaqiyatli tahrirlandi!", "success");
    } else {
      const newId = 'custom-' + Date.now();
      const newObj = {
        id: newId,
        title: titleVal,
        category: catVal,
        duration: durVal,
        videoUrl: videoUrlVal,
        thumbnailUrl: thumbnailUrlVal,
        description: descVal,
        homeworkId: hwVal,
        resources: finalResources
      };
      state.customLessons.push(newObj);
      showToast("Yangi dars muvaffaqiyatli qo'shildi!", "success");
    }

    saveState();
    closeModal();
    navigateTo('admin');
  });
}

// Open Add/Edit Article Modal
function openArticleModal(articleId = null) {
  const isEdit = !!articleId;
  const articles = getArticles();
  const article = isEdit ? articles.find(a => a.id === articleId) : null;

  const title = article ? article.title : '';
  const category = article ? article.category : 'Docker';
  const readTime = article ? article.readTime : '5 daqiqa';
  const summary = article ? article.summary : '';
  const content = article ? article.content : '';
  const date = article ? article.date : new Date().toISOString().substring(0, 10);

  const modal = document.createElement('div');
  modal.className = 'admin-modal-overlay';
  modal.id = 'article-modal';

  modal.innerHTML = `
    <div class="admin-modal-card wide">
      <div class="admin-modal-header">
        <h3>${isEdit ? 'Maqolani Tahrirlash' : 'Yangi Maqola Qo\'shish'}</h3>
        <button class="close-modal-btn" id="close-modal-btn">&times;</button>
      </div>
      <form id="article-form" class="admin-modal-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="modal-art-title">Maqola Sarlavhasi</label>
            <input type="text" id="modal-art-title" required value="${title.replace(/"/g, '&quot;')}" class="input-field">
          </div>
          <div class="form-group">
            <label for="modal-art-category">Kategoriya</label>
            <select id="modal-art-category" class="input-field">
              <option value="Linux" ${category === 'Linux' ? 'selected' : ''}>Linux</option>
              <option value="Git" ${category === 'Git' ? 'selected' : ''}>Git</option>
              <option value="Docker" ${category === 'Docker' ? 'selected' : ''}>Docker</option>
              <option value="CI/CD" ${category === 'CI/CD' ? 'selected' : ''}>CI/CD</option>
              <option value="Kubernetes" ${category === 'Kubernetes' ? 'selected' : ''}>Kubernetes</option>
              <option value="IaC" ${category === 'IaC' ? 'selected' : ''}>IaC</option>
              <option value="Boshqa" ${category === 'Boshqa' ? 'selected' : ''}>Boshqa</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="modal-art-readtime">O'qish vaqti (masalan: 8 daqiqa)</label>
            <input type="text" id="modal-art-readtime" required value="${readTime.replace(/"/g, '&quot;')}" class="input-field">
          </div>
          <div class="form-group">
            <label for="modal-art-date">Sana</label>
            <input type="date" id="modal-art-date" required value="${date}" class="input-field">
          </div>
        </div>

        <div class="form-group">
          <label for="modal-art-summary">Qisqacha tavsif (Ro'yxatda ko'rinadigan qism)</label>
          <textarea id="modal-art-summary" required rows="2" class="input-field">${summary}</textarea>
        </div>

        <div class="form-group">
          <label for="modal-art-content">Maqola Matni (HTML teglari ishlaydi)</label>
          <textarea id="modal-art-content" required rows="10" placeholder="Maqola matnini yozing..." class="input-field font-mono" style="font-size:0.85rem; line-height:1.4;">${content}</textarea>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-secondary" id="cancel-modal-btn">Bekor qilish</button>
          <button type="submit" class="btn-primary">${isEdit ? 'Saqlash' : 'Qo\'shish'}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.add('fade-out');
    modal.addEventListener('animationend', () => modal.remove());
  };
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeModal);

  document.getElementById('article-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const titleVal = document.getElementById('modal-art-title').value.trim();
    const catVal = document.getElementById('modal-art-category').value;
    const readVal = document.getElementById('modal-art-readtime').value.trim();
    const dateVal = document.getElementById('modal-art-date').value;
    const sumVal = document.getElementById('modal-art-summary').value.trim();
    const contentVal = document.getElementById('modal-art-content').value;

    if (isEdit) {
      const targetIdx = state.customArticles.findIndex(a => a.id === articleId);
      const updatedObj = {
        id: articleId,
        title: titleVal,
        category: catVal,
        date: dateVal,
        readTime: readVal,
        summary: sumVal,
        content: contentVal
      };

      if (targetIdx > -1) {
        state.customArticles[targetIdx] = updatedObj;
      } else {
        state.customArticles.push(updatedObj);
      }
      showToast("Maqola muvaffaqiyatli tahrirlandi!", "success");
    } else {
      const newId = 'custom-' + Date.now();
      const newObj = {
        id: newId,
        title: titleVal,
        category: catVal,
        date: dateVal,
        readTime: readVal,
        summary: sumVal,
        content: contentVal
      };
      state.customArticles.push(newObj);
      showToast("Yangi maqola muvaffaqiyatli qo'shildi!", "success");
    }

    saveState();
    closeModal();
    navigateTo('admin');
  });
}
