(function () {
  'use strict';

  const DATA = window.POROSBORNEO_DATA;
  const DEFAULT_SNAPSHOT = JSON.parse(
    JSON.stringify({
      articles: DATA.articles,
      breakingNews: DATA.breakingNews,
      ads: DATA.ads
    })
  );

  const state = {
    theme: localStorage.getItem('nk_theme') || 'light',
    comments: JSON.parse(localStorage.getItem('nk_comments') || JSON.stringify(DATA.initialComments))
  };

  function hashPass(str) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= c + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  function getAdminCreds() {
    try {
      const saved = JSON.parse(localStorage.getItem('bm_admin_cred') || 'null');
      if (saved && saved.username && saved.hash) return saved;
    } catch (_) {}
    return { username: 'admin', hash: '4663fdbdfbb88b3c' };
  }

  function isAuthenticated() {
    return sessionStorage.getItem('bm_admin_auth') === '1' || localStorage.getItem('bm_admin_auth') === '1';
  }

  function setAuthVisibility(authed) {
    $('#admin-login-screen').classList.toggle('hidden', authed);
    $('#admin-topbar').classList.toggle('hidden', !authed);
    $('#admin-shell').classList.toggle('hidden', !authed);
  }

  const $ = (sel) => document.querySelector(sel);

  function showToast(msg) {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    $('#theme-icon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
    $('#theme-text').textContent = state.theme === 'dark' ? 'Terang' : 'Gelap';
    localStorage.setItem('nk_theme', state.theme);
  }

  const FB = window.POROSBORNEO_FB;

  function loadPersistedContent() {
    try {
      const savedArticles = localStorage.getItem('bm_articles');
      if (savedArticles) {
        const parsed = JSON.parse(savedArticles);
        if (Array.isArray(parsed) && parsed.length > 0) {
          DATA.articles = FB ? FB.normalizeArticles(parsed) : parsed;
        }
      }
      const savedBreaking = localStorage.getItem('bm_breaking');
      if (savedBreaking) {
        const parsedB = JSON.parse(savedBreaking);
        if (Array.isArray(parsedB) && parsedB.length > 0) {
          DATA.breakingNews = FB ? FB.normalizeBreaking(parsedB) : parsedB;
        }
      }
      const savedAds = localStorage.getItem('bm_ads');
      if (savedAds) {
        const rawAds = JSON.parse(savedAds);
        const parsedAds = FB ? FB.normalizeAds(rawAds) : rawAds;
        if (parsedAds && parsedAds.topLeaderboard) {
          DATA.ads.topLeaderboard = { ...DATA.ads.topLeaderboard, ...parsedAds.topLeaderboard };
        }
        if (parsedAds && parsedAds.midBanner) {
          DATA.ads.midBanner = { ...DATA.ads.midBanner, ...parsedAds.midBanner };
        }
        if (parsedAds && Array.isArray(parsedAds.sidebarMpu) && parsedAds.sidebarMpu.length > 0) {
          DATA.ads.sidebarMpu = parsedAds.sidebarMpu;
        }
        if (parsedAds && parsedAds.stickyBottom) {
          DATA.ads.stickyBottom = { ...DATA.ads.stickyBottom, ...parsedAds.stickyBottom };
        }
      }
    } catch (_) {}
  }

  function getAdsPayload() {
    return {
      topLeaderboard: DATA.ads.topLeaderboard,
      sidebarMpu: DATA.ads.sidebarMpu,
      midBanner: DATA.ads.midBanner,
      stickyBottom: DATA.ads.stickyBottom
    };
  }

  async function pushStateToServer() {
    if (window.location.protocol === 'file:') return;
    try {
      await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articles: DATA.articles,
          breakingNews: DATA.breakingNews,
          ads: getAdsPayload()
        })
      });
    } catch (_) {}
  }

  async function syncFromServerApi() {
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) return;
      const remote = await res.json();
      if (Array.isArray(remote.articles) && remote.articles.length > 0) {
        DATA.articles = FB ? FB.normalizeArticles(remote.articles) : remote.articles;
        localStorage.setItem('bm_articles', JSON.stringify(DATA.articles));
      }
      if (Array.isArray(remote.breakingNews) && remote.breakingNews.length > 0) {
        DATA.breakingNews = FB ? FB.normalizeBreaking(remote.breakingNews) : remote.breakingNews;
        localStorage.setItem('bm_breaking', JSON.stringify(DATA.breakingNews));
      }
      if (remote.ads) {
        const ads = FB ? FB.normalizeAds(remote.ads) : remote.ads;
        if (ads.topLeaderboard) DATA.ads.topLeaderboard = { ...DATA.ads.topLeaderboard, ...ads.topLeaderboard };
        if (Array.isArray(ads.sidebarMpu) && ads.sidebarMpu.length > 0) DATA.ads.sidebarMpu = ads.sidebarMpu;
        if (ads.midBanner) DATA.ads.midBanner = { ...DATA.ads.midBanner, ...ads.midBanner };
        if (ads.stickyBottom) DATA.ads.stickyBottom = { ...DATA.ads.stickyBottom, ...ads.stickyBottom };
        localStorage.setItem('bm_ads', JSON.stringify(ads));
      }
      updateBadges();
      renderManageList();
      fillAdsForm();
    } catch (_) {}
  }

  function saveStateAll() {
    localStorage.setItem('bm_articles', JSON.stringify(DATA.articles));
    localStorage.setItem('bm_breaking', JSON.stringify(DATA.breakingNews));
    localStorage.setItem('bm_ads', JSON.stringify(getAdsPayload()));
    pushStateToServer();
    if (window.POROSBORNEO_FB && window.POROSBORNEO_FB.isConfigured()) {
      window.POROSBORNEO_FB.savePortalState({
        articles: DATA.articles,
        breakingNews: DATA.breakingNews,
        ads: getAdsPayload()
      }).catch(() => {});
    }
    updateBadges();
  }

  let fbConnected = false;

  function updateFirebaseStatusUI(connected) {
    const pill = $('#fb-status-pill');
    const bannerText = $('#fb-config-status-text');
    const configured = window.POROSBORNEO_FB && window.POROSBORNEO_FB.isConfigured();
    if (!configured) {
      if (pill) {
        pill.textContent = '💾 Mode Lokal (Belum Firebase)';
        pill.classList.remove('pro-on');
      }
      if (bannerText) {
        bannerText.textContent = 'Status: Belum terhubung ke Firebase (masih menggunakan penyimpanan lokal).';
      }
      return;
    }
    if (pill) {
      pill.textContent = connected ? '🔥 Firebase: Aktif Real-time' : '🔥 Firebase: Menghubungkan...';
      pill.classList.toggle('pro-on', Boolean(connected));
    }
    if (bannerText) {
      bannerText.textContent = connected
        ? 'Status: Terhubung ke Firebase Realtime Database ✅ (Semua berita, iklan & komentar tampil live untuk semua pembaca!)'
        : 'Status: Konfigurasi tersimpan — menghubungkan ke Firebase Realtime Database...';
    }
  }

  function fillFirebaseForm() {
    const cfg = (window.POROSBORNEO_FB && window.POROSBORNEO_FB.resolveConfig()) || {};
    $('#fb-apiKey').value = cfg.apiKey || '';
    $('#fb-databaseURL').value = cfg.databaseURL || '';
    $('#fb-authDomain').value = cfg.authDomain || '';
    $('#fb-projectId').value = cfg.projectId || '';
    $('#fb-storageBucket').value = cfg.storageBucket || '';
    $('#fb-messagingSenderId').value = cfg.messagingSenderId || '';
    $('#fb-appId').value = cfg.appId || '';
    updateFirebaseStatusUI(fbConnected);
  }

  function startAdminFirebaseSync() {
    if (!window.POROSBORNEO_FB || !window.POROSBORNEO_FB.isConfigured()) {
      updateFirebaseStatusUI(fbConnected);
      syncFromServerApi();
      return;
    }
    window.POROSBORNEO_FB.seedIfEmpty(DATA).catch(() => {});
    window.POROSBORNEO_FB.subscribeAll({
      onArticles: (articles) => {
        DATA.articles = articles;
        localStorage.setItem('bm_articles', JSON.stringify(articles));
        updateBadges();
        renderManageList();
      },
      onBreaking: (breaking) => {
        DATA.breakingNews = breaking;
        localStorage.setItem('bm_breaking', JSON.stringify(breaking));
      },
      onAds: (ads) => {
        if (ads.topLeaderboard) DATA.ads.topLeaderboard = { ...DATA.ads.topLeaderboard, ...ads.topLeaderboard };
        if (Array.isArray(ads.sidebarMpu) && ads.sidebarMpu.length > 0) DATA.ads.sidebarMpu = ads.sidebarMpu;
        if (ads.midBanner) DATA.ads.midBanner = { ...DATA.ads.midBanner, ...ads.midBanner };
        if (ads.stickyBottom) DATA.ads.stickyBottom = { ...DATA.ads.stickyBottom, ...ads.stickyBottom };
        localStorage.setItem('bm_ads', JSON.stringify(ads));
        fillAdsForm();
      },
      onComments: (commentsMap) => {
        state.comments = commentsMap;
        localStorage.setItem('nk_comments', JSON.stringify(commentsMap));
        updateBadges();
        renderCommentsModerator();
      },
      onConnection: (connected) => {
        fbConnected = Boolean(connected);
        updateFirebaseStatusUI(fbConnected);
      }
    });
  }

  function updateBadges() {
    $('#admin-article-count').textContent = String(DATA.articles.length);
    const totalComments = Object.values(state.comments).reduce((acc, arr) => acc + arr.length, 0);
    $('#admin-comment-count').textContent = String(totalComments);
  }

  function switchTab(tabName) {
    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tabName);
    });
    document.querySelectorAll('.admin-panel').forEach((panel) => panel.classList.add('hidden'));
    const target = $(`#admin-tab-${tabName}`);
    if (target) target.classList.remove('hidden');

    if (tabName === 'manage') renderManageList();
    if (tabName === 'ads') fillAdsForm();
    if (tabName === 'comments') renderCommentsModerator();
    if (tabName === 'security') $('#sec-username').value = getAdminCreds().username;
    if (tabName === 'firebase') fillFirebaseForm();
  }

  function renderManageList() {
    updateBadges();
    const totalViews = DATA.articles.reduce((acc, a) => acc + (a.views || 0), 0);
    const totalComments = Object.values(state.comments).reduce((acc, arr) => acc + arr.length, 0);
    const bookmarks = JSON.parse(localStorage.getItem('nk_bookmarks') || '[]');

    $('#admin-stats-grid').innerHTML = `
      <div class="admin-stat-card"><span>Total Berita</span><strong>${DATA.articles.length}</strong></div>
      <div class="admin-stat-card"><span>Total Pembaca</span><strong>${(totalViews / 1000).toFixed(1)}rb</strong></div>
      <div class="admin-stat-card"><span>Total Komentar</span><strong>${totalComments}</strong></div>
      <div class="admin-stat-card"><span>Berita Tersimpan</span><strong>${bookmarks.length}</strong></div>
    `;

    const q = ($('#admin-manage-search').value || '').trim().toLowerCase();
    const filtered = DATA.articles.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q)
    );

    $('#admin-article-list').innerHTML =
      filtered.length === 0
        ? '<p style="color:var(--text-soft);text-align:center;padding:24px;">Tidak ada berita yang cocok.</p>'
        : filtered
            .map(
              (a) => `
            <div class="admin-article-row">
              <div class="admin-row-info">
                <div class="admin-row-title">${escapeHtml(a.title)}</div>
                <div class="admin-row-meta">
                  ${escapeHtml(a.categoryLabel)}${a.regionLabel ? ` • ${escapeHtml(a.regionLabel)}` : ''} • ${escapeHtml(a.author.name)} • ${escapeHtml(a.publishedAt)}
                  ${a.featured ? ' • <strong>[Utama]</strong>' : ''}
                  ${a.isOpinion ? ' • <strong>[Opini]</strong>' : ''}
                </div>
              </div>
              <div class="admin-row-actions">
                <button type="button" class="btn-ghost-sm" data-admin-edit="${escapeHtml(a.id)}">Edit</button>
                <button type="button" class="btn-danger-sm" data-admin-delete="${escapeHtml(a.id)}">Hapus</button>
              </div>
            </div>
          `
            )
            .join('');
  }

  function renderCommentsModerator() {
    updateBadges();
    const rows = [];
    Object.keys(state.comments).forEach((articleId) => {
      const art = DATA.articles.find((a) => a.id === articleId);
      const artTitle = art ? art.title : articleId;
      (state.comments[articleId] || []).forEach((c) => {
        rows.push({ articleId, artTitle, ...c });
      });
    });

    $('#admin-comments-list').innerHTML =
      rows.length === 0
        ? '<p style="color:var(--text-soft);text-align:center;padding:24px;">Belum ada komentar pembaca.</p>'
        : rows
            .map(
              (c) => `
            <div class="comment-admin-card">
              <div>
                <div style="font-size:12px;color:var(--accent);font-weight:700;margin-bottom:4px;">${escapeHtml(c.artTitle)}</div>
                <div style="font-size:13.5px;font-weight:700;">${escapeHtml(c.author)} <span style="font-weight:400;color:var(--text-soft);">• ${escapeHtml(c.time)}</span></div>
                <div style="font-size:13.5px;margin-top:4px;color:var(--text-muted);">${escapeHtml(c.text)}</div>
              </div>
              <button type="button" class="btn-danger-sm" data-del-comment="${escapeHtml(c.articleId)}::${escapeHtml(c.id)}">Hapus</button>
            </div>
          `
            )
            .join('');
  }

  function resetComposeForm() {
    $('#admin-edit-id').value = '';
    $('#admin-post-form').reset();
    const defaultImg = $('#post-image-preset').value;
    $('#post-image-url').value = defaultImg;
    $('#post-image-preview').src = defaultImg;
    $('#compose-heading').textContent = 'Tulis & Publikasikan Berita Baru';
    $('#admin-submit-btn').textContent = '🚀 Publikasikan Berita';
    $('#admin-cancel-edit').classList.add('hidden');
  }

  function fillAdsForm() {
    const top = DATA.ads.topLeaderboard;
    const mpu = DATA.ads.sidebarMpu[0] || {};
    const mid = DATA.ads.midBanner;
    const sticky = DATA.ads.stickyBottom;

    $('#ad-edit-top-brand').value = top.advertiser || '';
    $('#ad-edit-top-code').value = top.promoCode || '';
    $('#ad-edit-top-title').value = top.title || '';
    $('#ad-edit-top-desc').value = top.desc || '';
    $('#ad-edit-top-cta').value = top.cta || '';
    $('#ad-edit-top-img').value = top.image || 'assets/images/news-ekonomi.svg';
    $('#ad-edit-top-preview').src = top.image || 'assets/images/news-ekonomi.svg';

    $('#ad-edit-mpu-brand').value = mpu.advertiser || '';
    $('#ad-edit-mpu-kicker').value = mpu.kicker || '';
    $('#ad-edit-mpu-title').value = mpu.title || '';
    $('#ad-edit-mpu-desc').value = mpu.desc || '';
    $('#ad-edit-mpu-cta').value = mpu.cta || '';
    $('#ad-edit-mpu-code').value = mpu.promoCode || '';
    $('#ad-edit-mpu-img').value = mpu.image || 'assets/images/news-ai-tech.svg';
    $('#ad-edit-mpu-preview').src = mpu.image || 'assets/images/news-ai-tech.svg';

    $('#ad-edit-mid-title').value = mid.title || '';
    $('#ad-edit-mid-desc').value = mid.desc || '';
    $('#ad-edit-mid-img').value = mid.image || 'assets/images/ad-ev-promo.svg';
    $('#ad-edit-mid-preview').src = mid.image || 'assets/images/ad-ev-promo.svg';

    $('#ad-edit-sticky-text').value = sticky.text || '';
    $('#ad-edit-sticky-img').value = sticky.image || 'assets/images/logo-icon.png';
    $('#ad-edit-sticky-preview').src = sticky.image || 'assets/images/logo-icon.png';
  }

  function bindImageUploadField({ fileSel, urlSel, previewSel, presetSel }) {
    const fileEl = $(fileSel);
    const urlEl = $(urlSel);
    const previewEl = $(previewSel);
    const presetEl = presetSel ? $(presetSel) : null;

    if (presetEl) {
      presetEl.addEventListener('change', (e) => {
        urlEl.value = e.target.value;
        previewEl.src = e.target.value;
      });
    }

    urlEl.addEventListener('input', (e) => {
      if (e.target.value.trim()) previewEl.src = e.target.value.trim();
    });

    fileEl.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const rawUrl = reader.result;
        if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
          urlEl.value = rawUrl;
          previewEl.src = rawUrl;
          showToast('Gambar berhasil dimuat!');
          return;
        }
        const img = new Image();
        img.onload = () => {
          try {
            const maxW = 1200;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressed = canvas.toDataURL('image/jpeg', 0.82);
            urlEl.value = compressed;
            previewEl.src = compressed;
            showToast('Gambar berhasil dikompres & dimuat!');
          } catch (_) {
            urlEl.value = rawUrl;
            previewEl.src = rawUrl;
            showToast('Gambar berhasil dimuat!');
          }
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function init() {
    loadPersistedContent();
    applyTheme();
    updateBadges();
    setAuthVisibility(isAuthenticated());

    $('#toggle-login-pass').addEventListener('click', () => {
      const input = $('#login-password');
      input.type = input.type === 'password' ? 'text' : 'password';
    });

    $('#admin-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const user = $('#login-username').value.trim().toLowerCase();
      const pass = $('#login-password').value;
      const remember = $('#login-remember').checked;
      const creds = getAdminCreds();

      const userMatch =
        user === creds.username.toLowerCase() ||
        (creds.username === 'admin' && user === 'admin@porosborneo.com');
      const passMatch = hashPass(pass) === creds.hash;

      if (!userMatch || !passMatch) {
        $('#login-error').classList.remove('hidden');
        return;
      }

      $('#login-error').classList.add('hidden');
      sessionStorage.setItem('bm_admin_auth', '1');
      if (remember) localStorage.setItem('bm_admin_auth', '1');
      else localStorage.removeItem('bm_admin_auth');

      $('#admin-login-form').reset();
      setAuthVisibility(true);
      startAdminFirebaseSync();
      showToast('Selamat datang di Panel Admin Redaksi!');
    });

    $('#btn-admin-logout').addEventListener('click', () => {
      sessionStorage.removeItem('bm_admin_auth');
      localStorage.removeItem('bm_admin_auth');
      setAuthVisibility(false);
      showToast('Anda telah keluar dari Panel Admin.');
    });

    $('#admin-security-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const newUser = $('#sec-username').value.trim();
      const oldPass = $('#sec-old-pass').value;
      const newPass = $('#sec-new-pass').value;
      const creds = getAdminCreds();

      if (hashPass(oldPass) !== creds.hash) {
        showToast('Password saat ini tidak cocok.');
        return;
      }
      if (!newUser || newPass.length < 6) {
        showToast('Username wajib diisi dan password baru minimal 6 karakter.');
        return;
      }
      localStorage.setItem(
        'bm_admin_cred',
        JSON.stringify({ username: newUser, hash: hashPass(newPass) })
      );
      $('#sec-old-pass').value = '';
      $('#sec-new-pass').value = '';
      showToast('Username & password admin berhasil diperbarui!');
    });

    $('#post-category').innerHTML = DATA.categories
      .filter((c) => c.id !== 'semua')
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join('');

    const postRegionEl = $('#post-region');
    if (postRegionEl) {
      postRegionEl.innerHTML = (DATA.kalbarRegions || [{ id: 'semua', name: 'Semua Daerah' }])
        .map((r) => `<option value="${escapeHtml(r.id)}">${r.id === 'semua' ? 'Seluruh Kalbar' : escapeHtml(r.name)}</option>`)
        .join('');
    }

    $('#btn-theme-toggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
    });

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-admin-tab')));
    });

    $('#btn-go-compose').addEventListener('click', () => {
      resetComposeForm();
      switchTab('compose');
    });

    bindImageUploadField({
      fileSel: '#post-image-file',
      urlSel: '#post-image-url',
      previewSel: '#post-image-preview',
      presetSel: '#post-image-preset'
    });
    bindImageUploadField({
      fileSel: '#ad-edit-top-file',
      urlSel: '#ad-edit-top-img',
      previewSel: '#ad-edit-top-preview'
    });
    bindImageUploadField({
      fileSel: '#ad-edit-mpu-file',
      urlSel: '#ad-edit-mpu-img',
      previewSel: '#ad-edit-mpu-preview'
    });
    bindImageUploadField({
      fileSel: '#ad-edit-mid-file',
      urlSel: '#ad-edit-mid-img',
      previewSel: '#ad-edit-mid-preview'
    });
    bindImageUploadField({
      fileSel: '#ad-edit-sticky-file',
      urlSel: '#ad-edit-sticky-img',
      previewSel: '#ad-edit-sticky-preview'
    });

    $('#admin-cancel-edit').addEventListener('click', resetComposeForm);
    $('#admin-reset-form').addEventListener('click', () => setTimeout(resetComposeForm, 0));

    $('#admin-post-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = $('#admin-edit-id').value.trim();
      const title = $('#post-title').value.trim();
      const subtitle = $('#post-subtitle').value.trim();
      const category = $('#post-category').value;
      const catObj = DATA.categories.find((c) => c.id === category) || { name: 'Daerah', color: '#0d9488' };
      const regionEl = $('#post-region');
      const regionId = regionEl ? regionEl.value : 'semua';
      const regObj = (DATA.kalbarRegions || []).find((r) => r.id === regionId);
      const regionLabel = regObj && regionId !== 'semua' ? regObj.name : '';
      const readTime = Math.max(1, Number($('#post-readtime').value) || 4);
      const authorName = $('#post-author').value.trim() || 'Redaksi Poros Borneo';
      const authorRole = $('#post-role').value.trim() || 'Jurnalis';
      const image = $('#post-image-url').value.trim() || 'assets/images/news-ai-tech.svg';
      const imageCaption =
        $('#post-image-caption').value.trim() || `Ilustrasi ${title}. (Foto: Dok. Poros Borneo)`;
      const summaryLines = $('#post-summary-points')
        .value.split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const bodyParas = $('#post-body')
        .value.split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const quote =
        $('#post-quote').value.trim() ||
        'Informasi akurat dan berimbang menjadi pegangan utama masyarakat di era digital.';
      const tags = $('#post-tags')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const isFeatured = $('#post-featured').checked;
      const isBreaking = $('#post-breaking').checked;
      const isOpinion = $('#post-opinion').checked || category === 'opini';

      if (!title || !subtitle || bodyParas.length === 0) {
        showToast('Lengkapi judul, ringkasan, dan isi berita.');
        return;
      }

      const initials = authorName
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0] || '')
        .join('')
        .toUpperCase();

      const nowStr =
        new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }).format(new Date()) + ' WIB';

      if (isFeatured) {
        DATA.articles.forEach((a) => {
          a.featured = false;
        });
      }

      const existingArticle = editId ? DATA.articles.find((a) => a.id === editId) : null;
      const newId =
        editId ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 48) +
          '-' +
          Date.now().toString().slice(-4);

      const articleObj = {
        id: newId,
        title,
        subtitle,
        category,
        categoryLabel: catObj.name,
        region: regionId !== 'semua' ? regionId : '',
        regionLabel,
        author: {
          name: authorName,
          role: authorRole,
          initials: initials || 'PB',
          color: catObj.color || '#e11d48'
        },
        publishedAt: existingArticle ? existingArticle.publishedAt : nowStr,
        readTime,
        views: existingArticle ? existingArticle.views : 1,
        featured: isFeatured,
        isOpinion,
        image,
        imageCaption,
        tags: tags.length > 0 ? tags : [catObj.name, 'Poros Borneo'],
        summaryPoints:
          summaryLines.length > 0
            ? summaryLines
            : [subtitle, `Liputan mendalam kategori ${catObj.name} oleh ${authorName}.`],
        body: bodyParas,
        quote
      };

      if (editId) {
        const idx = DATA.articles.findIndex((a) => a.id === editId);
        if (idx !== -1) DATA.articles[idx] = articleObj;
      } else {
        DATA.articles.unshift(articleObj);
      }

      if (isBreaking) {
        const existingIdx = DATA.breakingNews.findIndex((b) => b.id === newId);
        const breakingItem = { id: newId, badge: catObj.name.toUpperCase(), text: title };
        if (existingIdx !== -1) DATA.breakingNews[existingIdx] = breakingItem;
        else DATA.breakingNews.unshift(breakingItem);
      }

      saveStateAll();
      resetComposeForm();
      showToast(editId ? 'Berita berhasil diperbarui di portal!' : 'Berita baru berhasil dipublikasikan ke portal!');
    });

    $('#admin-manage-search').addEventListener('input', renderManageList);

    $('#admin-article-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-admin-edit]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-admin-edit');
        const art = DATA.articles.find((a) => a.id === id);
        if (!art) return;
        $('#admin-edit-id').value = art.id;
        $('#post-title').value = art.title;
        $('#post-subtitle').value = art.subtitle;
        const catMap = {
          kalimantan: 'daerah',
          nasional: 'daerah',
          internasional: 'daerah',
          megapolitan: 'daerah',
          'gaya-hidup': 'lifestyle'
        };
        const mappedCat = catMap[art.category] || art.category;
        $('#post-category').value = DATA.categories.some((c) => c.id === mappedCat) ? mappedCat : 'daerah';
        if ($('#post-region')) $('#post-region').value = art.region || 'semua';
        $('#post-readtime').value = art.readTime;
        $('#post-author').value = art.author.name;
        $('#post-role').value = art.author.role;
        $('#post-image-url').value = art.image;
        $('#post-image-preview').src = art.image;
        $('#post-image-caption').value = art.imageCaption || '';
        $('#post-summary-points').value = (art.summaryPoints || []).join('\n');
        $('#post-body').value = (art.body || []).join('\n\n');
        $('#post-quote').value = art.quote || '';
        $('#post-tags').value = (art.tags || []).join(', ');
        $('#post-featured').checked = Boolean(art.featured);
        $('#post-opinion').checked = Boolean(art.isOpinion);
        $('#post-breaking').checked = DATA.breakingNews.some((b) => b.id === art.id);
        $('#compose-heading').textContent = 'Edit Berita';
        $('#admin-submit-btn').textContent = '💾 Simpan Perubahan';
        $('#admin-cancel-edit').classList.remove('hidden');
        switchTab('compose');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const delBtn = e.target.closest('[data-admin-delete]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-admin-delete');
        if (DATA.articles.length <= 1) {
          showToast('Minimal harus ada 1 berita di portal.');
          return;
        }
        DATA.articles = DATA.articles.filter((a) => a.id !== id);
        DATA.breakingNews = DATA.breakingNews.filter((b) => b.id !== id);
        if (!DATA.articles.some((a) => a.featured)) DATA.articles[0].featured = true;
        saveStateAll();
        renderManageList();
        showToast('Berita berhasil dihapus.');
      }
    });

    $('#admin-comments-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-comment]');
      if (!btn) return;
      const [articleId, commentId] = btn.getAttribute('data-del-comment').split('::');
      if (state.comments[articleId]) {
        state.comments[articleId] = state.comments[articleId].filter((c) => c.id !== commentId);
        localStorage.setItem('nk_comments', JSON.stringify(state.comments));
        if (window.POROSBORNEO_FB && window.POROSBORNEO_FB.isConfigured()) {
          window.POROSBORNEO_FB.saveAllComments(state.comments).catch(() => {});
        }
        renderCommentsModerator();
        showToast('Komentar dihapus.');
      }
    });

    $('#btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(DATA.articles, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'poros-borneo-articles.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('File JSON berita berhasil diunduh!');
    });

    $('#btn-reset-all-data').addEventListener('click', () => {
      localStorage.removeItem('bm_articles');
      localStorage.removeItem('bm_breaking');
      localStorage.removeItem('bm_ads');
      DATA.articles = JSON.parse(JSON.stringify(DEFAULT_SNAPSHOT.articles));
      DATA.breakingNews = JSON.parse(JSON.stringify(DEFAULT_SNAPSHOT.breakingNews));
      DATA.ads = JSON.parse(JSON.stringify(DEFAULT_SNAPSHOT.ads));
      if (window.location.protocol !== 'file:') {
        fetch('/api/state', { method: 'DELETE' }).catch(() => {});
      }
      if (window.POROSBORNEO_FB && window.POROSBORNEO_FB.isConfigured()) {
        window.POROSBORNEO_FB.forceSeed(DEFAULT_SNAPSHOT).catch(() => {});
      }
      renderManageList();
      fillAdsForm();
      showToast('Semua berita & iklan dikembalikan ke data awal!');
    });

    $('#admin-ads-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const topImg = $('#ad-edit-top-img').value.trim();
      const mpuImg = $('#ad-edit-mpu-img').value.trim();
      const midImg = $('#ad-edit-mid-img').value.trim();
      const stickyImg = $('#ad-edit-sticky-img').value.trim();

      if (!topImg || !mpuImg || !midImg || !stickyImg) {
        showToast('Semua slot iklan wajib memiliki foto/gambar!');
        return;
      }

      DATA.ads.topLeaderboard.advertiser = $('#ad-edit-top-brand').value.trim();
      DATA.ads.topLeaderboard.promoCode = $('#ad-edit-top-code').value.trim();
      DATA.ads.topLeaderboard.title = $('#ad-edit-top-title').value.trim();
      DATA.ads.topLeaderboard.desc = $('#ad-edit-top-desc').value.trim();
      DATA.ads.topLeaderboard.cta = $('#ad-edit-top-cta').value.trim();
      DATA.ads.topLeaderboard.image = topImg;

      if (!DATA.ads.sidebarMpu[0]) DATA.ads.sidebarMpu[0] = { id: 'ad-mpu-1', badge: 'IKLAN • MPU 300×350', bg: 'linear-gradient(155deg, #18181b 0%, #7f1d1d 60%, #c8102e 100%)' };
      DATA.ads.sidebarMpu[0].advertiser = $('#ad-edit-mpu-brand').value.trim();
      DATA.ads.sidebarMpu[0].kicker = $('#ad-edit-mpu-kicker').value.trim();
      DATA.ads.sidebarMpu[0].title = $('#ad-edit-mpu-title').value.trim();
      DATA.ads.sidebarMpu[0].desc = $('#ad-edit-mpu-desc').value.trim();
      DATA.ads.sidebarMpu[0].cta = $('#ad-edit-mpu-cta').value.trim();
      DATA.ads.sidebarMpu[0].promoCode = $('#ad-edit-mpu-code').value.trim();
      DATA.ads.sidebarMpu[0].image = mpuImg;

      DATA.ads.midBanner.title = $('#ad-edit-mid-title').value.trim();
      DATA.ads.midBanner.desc = $('#ad-edit-mid-desc').value.trim();
      DATA.ads.midBanner.image = midImg;

      DATA.ads.stickyBottom.text = $('#ad-edit-sticky-text').value.trim();
      DATA.ads.stickyBottom.image = stickyImg;

      saveStateAll();
      showToast('Pengaturan & foto iklan berhasil disimpan dan disinkronkan!');
    });

    // Pengaturan & Parse Config Firebase
    function collectFirebaseFormConfig() {
      return {
        apiKey: $('#fb-apiKey').value.trim(),
        authDomain: $('#fb-authDomain').value.trim(),
        databaseURL: $('#fb-databaseURL').value.trim(),
        projectId: $('#fb-projectId').value.trim(),
        storageBucket: $('#fb-storageBucket').value.trim(),
        messagingSenderId: $('#fb-messagingSenderId').value.trim(),
        appId: $('#fb-appId').value.trim()
      };
    }

    $('#btn-fb-parse').addEventListener('click', () => {
      const raw = $('#fb-paste-json').value;
      const keys = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
      let matched = 0;
      keys.forEach((k) => {
        const re = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
        const m = raw.match(re);
        if (m && m[1]) {
          const input = $(`#fb-${k}`);
          if (input) {
            input.value = m[1].trim();
            matched += 1;
          }
        }
      });
      showToast(matched > 0 ? `${matched} kolom konfigurasi Firebase berhasil terisi!` : 'Tidak ditemukan format config Firebase yang cocok.');
    });

    $('#admin-firebase-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cfg = collectFirebaseFormConfig();
      if (!cfg.apiKey || !cfg.databaseURL || !cfg.projectId) {
        showToast('apiKey, databaseURL, dan projectId wajib diisi.');
        return;
      }
      localStorage.setItem('bm_firebase_config', JSON.stringify(cfg));
      window.POROSBORNEO_FIREBASE_CONFIG = cfg;
      showToast('Konfigurasi disimpan! Menghubungkan ke Firebase... (Download firebase-config.js untuk GitHub)');
      startAdminFirebaseSync();
    });

    $('#btn-fb-seed').addEventListener('click', async () => {
      if (!window.POROSBORNEO_FB || !window.POROSBORNEO_FB.isConfigured()) {
        showToast('Simpan konfigurasi Firebase terlebih dahulu.');
        return;
      }
      try {
        await window.POROSBORNEO_FB.forceSeed(DATA);
        showToast('Seluruh berita, iklan & komentar saat ini berhasil dikirim ke Firebase!');
      } catch (err) {
        showToast('Gagal mengirim ke Firebase. Cek Database URL & Rules di Firebase Console.');
      }
    });

    $('#btn-fb-download').addEventListener('click', () => {
      const cfg = collectFirebaseFormConfig();
      const content =
        '// Konfigurasi Firebase Realtime Database untuk poros borneo.com\n' +
        'window.POROSBORNEO_FIREBASE_CONFIG = ' +
        JSON.stringify(cfg, null, 2) +
        ';\n';
      const blob = new Blob([content], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'firebase-config.js';
      a.click();
      URL.revokeObjectURL(url);
      showToast('firebase-config.js diunduh! Ganti file di folder proyek & upload ke GitHub.');
    });

    if (isAuthenticated()) startAdminFirebaseSync();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

