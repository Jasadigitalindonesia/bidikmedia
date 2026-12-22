(function () {
  'use strict';

  const DATA = window.BORNEOKINI_DATA;

  const FB = window.BORNEOKINI_FB;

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

  function saveArticlesState() {
    localStorage.setItem('bm_articles', JSON.stringify(DATA.articles));
    localStorage.setItem('bm_breaking', JSON.stringify(DATA.breakingNews));
  }

  function applyAdsContent() {
    const top = DATA.ads.topLeaderboard;
    const mid = DATA.ads.midBanner;
    const sticky = DATA.ads.stickyBottom;

    if ($('#ad-top-brand')) $('#ad-top-brand').textContent = top.advertiser;
    if ($('#ad-top-title')) $('#ad-top-title').textContent = top.title;
    if ($('#ad-top-desc')) $('#ad-top-desc').textContent = top.desc;
    if ($('#ad-top-cta')) $('#ad-top-cta').textContent = `${top.cta} →`;
    if ($('#ad-top-code')) $('#ad-top-code').textContent = top.promoCode;
    if ($('#ad-top-img') && top.image) $('#ad-top-img').src = top.image;

    if ($('#ad-mid-title')) $('#ad-mid-title').textContent = mid.title;
    if ($('#ad-mid-desc')) $('#ad-mid-desc').textContent = mid.desc;
    if ($('#ad-mid-img') && mid.image) $('#ad-mid-img').src = mid.image;
    if ($('#ad-sticky-text')) $('#ad-sticky-text').textContent = sticky.text;
    if ($('#ad-sticky-img') && sticky.image) $('#ad-sticky-img').src = sticky.image;
    renderMpuAd();
  }

  const state = {
    category: 'semua',
    region: 'semua',
    kalbarMenuOpen: false,
    search: '',
    sort: 'terbaru',
    theme: localStorage.getItem('nk_theme') || 'light',
    adFree: localStorage.getItem('nk_adfree') === 'true',
    bookmarks: JSON.parse(localStorage.getItem('nk_bookmarks') || '[]'),
    pollVote: localStorage.getItem('nk_poll_vote') || null,
    comments: JSON.parse(localStorage.getItem('nk_comments') || JSON.stringify(DATA.initialComments)),
    breakingIndex: 0,
    mpuIndex: 0,
    readerFontSize: Number(localStorage.getItem('nk_font_size') || 17),
    activeArticleId: null
  };

  // Helper: DOM selector
  const $ = (sel) => document.querySelector(sel);

  function showToast(msg) {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------------- THEME & AD-FREE ----------------
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeIcon = $('#theme-icon');
    const themeText = $('#theme-text');
    if (themeIcon) themeIcon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    if (themeText) themeText.textContent = state.theme === 'dark' ? 'Terang' : 'Gelap';
    localStorage.setItem('nk_theme', state.theme);
  }

  function applyAdFree() {
    document.body.classList.toggle('adfree-active', state.adFree);
    const btn = $('#btn-adfree-toggle');
    if (btn) btn.classList.toggle('pro-on', state.adFree);
    const label = $('#adfree-label');
    if (label) label.textContent = state.adFree ? 'Mode Bebas Iklan' : 'Mode Iklan: Aktif';
    localStorage.setItem('nk_adfree', String(state.adFree));
    renderNewsGrid();
  }

  // ---------------- TOP BAR: DATE, WEATHER ----------------
  function initTopBars() {
    const liveDate = $('#live-date');
    if (liveDate) {
      const now = new Date();
      liveDate.textContent = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);
    }

    const citySelect = $('#city-select');
    const weatherDisplay = $('#weather-display');
    if (citySelect && weatherDisplay) {
      citySelect.innerHTML = DATA.weatherCities
        .map((w) => `<option value="${escapeHtml(w.city)}">${escapeHtml(w.city)}</option>`)
        .join('');

      const updateWeather = () => {
        const selected = DATA.weatherCities.find((w) => w.city === citySelect.value) || DATA.weatherCities[0];
        weatherDisplay.textContent = `${selected.icon} ${selected.temp} ${selected.cond}`;
      };
      citySelect.addEventListener('change', updateWeather);
      updateWeather();
    }
  }

  // ---------------- BREAKING NEWS TICKER ----------------
  function renderBreaking() {
    const list = Array.isArray(DATA.breakingNews) ? DATA.breakingNews : [];
    const track = $('#breaking-track');
    if (!track || list.length === 0) return;

    const start = ((state.breakingIndex % list.length) + list.length) % list.length;
    const ordered = [...list.slice(start), ...list.slice(0, start)];
    const itemsHtml = ordered
      .map(
        (item) => `
        <div class="breaking-item" data-open-article="${escapeHtml(item.id)}">
          <span class="breaking-cat">${escapeHtml(item.badge)}</span>
          <span>${escapeHtml(item.text)}</span>
          <span class="breaking-sep" aria-hidden="true">•</span>
        </div>
      `
      )
      .join('');

    // Duplikasi daftar untuk efek running text mulus tanpa putus
    track.innerHTML = itemsHtml + itemsHtml;
    const duration = Math.max(22, ordered.length * 9);
    track.style.setProperty('--ticker-duration', `${duration}s`);
    track.style.animation = 'none';
    void track.offsetWidth;
    track.style.animation = '';
  }

  function initBreakingTicker() {
    renderBreaking();
    $('#breaking-prev').addEventListener('click', () => {
      if (!DATA.breakingNews.length) return;
      state.breakingIndex = (state.breakingIndex - 1 + DATA.breakingNews.length) % DATA.breakingNews.length;
      renderBreaking();
    });
    $('#breaking-next').addEventListener('click', () => {
      if (!DATA.breakingNews.length) return;
      state.breakingIndex = (state.breakingIndex + 1) % DATA.breakingNews.length;
      renderBreaking();
    });
  }

  // ---------------- CATEGORIES & FOOTER LINKS ----------------
  function renderCategories() {
    const regObj = (DATA.kalbarRegions || []).find((r) => r.id === state.region);
    $('#category-tabs').innerHTML = DATA.categories
      .map((c) => {
        if (c.id === 'daerah') {
          const isActive = state.category === 'daerah' || state.region !== 'semua';
          const label = state.region !== 'semua' && regObj ? `${c.name}: ${regObj.name}` : c.name;
          return `
            <button
              type="button"
              id="btn-kalbar-dropdown"
              class="cat-tab has-dropdown ${isActive ? 'active' : ''} ${state.kalbarMenuOpen ? 'dropdown-open' : ''}"
              data-cat="daerah"
              aria-haspopup="true"
              aria-expanded="${state.kalbarMenuOpen ? 'true' : 'false'}"
            >
              <span>${escapeHtml(label)}</span>
              <span class="cat-caret" aria-hidden="true">▾</span>
            </button>
          `;
        }
        return `
          <button
            type="button"
            class="cat-tab ${state.category === c.id && state.region === 'semua' ? 'active' : ''}"
            data-cat="${escapeHtml(c.id)}"
          >${escapeHtml(c.name)}</button>
        `;
      })
      .join('');

    $('#footer-rubrik').innerHTML = DATA.categories
      .filter((c) => c.id !== 'semua')
      .map(
        (c) => `<li><a href="#${escapeHtml(c.id)}" data-cat-jump="${escapeHtml(c.id)}">${escapeHtml(c.name)}</a></li>`
      )
      .join('');
  }

  function positionKalbarDropdown() {
    const menuEl = $('#kalbar-dropdown-menu');
    const btnEl = $('#btn-kalbar-dropdown');
    const navEl = document.querySelector('.category-nav');
    if (!menuEl || !btnEl || !navEl || !state.kalbarMenuOpen) return;
    const btnRect = btnEl.getBoundingClientRect();
    const navRect = navEl.getBoundingClientRect();
    const menuWidth = Math.min(380, window.innerWidth - 28);
    const desiredLeft = btnRect.left - navRect.left;
    const maxLeft = Math.max(14, window.innerWidth - menuWidth - 14);
    menuEl.style.left = `${Math.max(14, Math.min(desiredLeft, maxLeft))}px`;
  }

  function renderRegions() {
    const menuEl = $('#kalbar-dropdown-menu');
    if (!menuEl) return;
    const regions = (DATA.kalbarRegions || []).filter((r) => r.id !== 'semua');
    menuEl.innerHTML = `
      <div class="cat-dropdown-head">PILIH KABUPATEN / KOTA KALBAR (14 DAERAH)</div>
      <button
        type="button"
        class="cat-dropdown-all ${state.region === 'semua' ? 'active' : ''}"
        data-region="semua"
      >
        <span>Semua Daerah Kalimantan Barat</span>
        <span>14 Kab/Kota</span>
      </button>
      <div class="cat-dropdown-grid">
        ${regions
          .map(
            (r) => `
            <button
              type="button"
              class="cat-dropdown-item ${state.region === r.id ? 'active' : ''}"
              data-region="${escapeHtml(r.id)}"
            >${escapeHtml(r.name)}</button>
          `
          )
          .join('')}
      </div>
    `;
    menuEl.classList.toggle('hidden', !state.kalbarMenuOpen);
    positionKalbarDropdown();
  }

  function articleMatchesRegion(article, regionId) {
    if (regionId === 'semua') return true;
    if (article.region) return article.region === regionId;
    const regObj = (DATA.kalbarRegions || []).find((r) => r.id === regionId);
    if (!regObj) return true;
    const kw = regObj.name.toLowerCase();
    const hay = [
      article.title,
      article.subtitle,
      ...(article.tags || []),
      ...(article.body || [])
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(kw);
  }

  // ---------------- HERO & TRENDING ----------------
  function renderHeroAndTrending() {
    const trending = [...DATA.articles].sort((a, b) => b.views - a.views).slice(0, 5);
    $('#trending-list').innerHTML = trending
      .map(
        (a, idx) => `
        <li class="trending-item" data-open-article="${escapeHtml(a.id)}">
          <span class="trending-rank">${String(idx + 1).padStart(2, '0')}</span>
          <div>
            <div class="trending-title">${escapeHtml(a.title)}</div>
            <div class="trending-meta">${escapeHtml(a.categoryLabel)} • ${(a.views / 1000).toFixed(1)}rb dibaca</div>
          </div>
        </li>
      `
      )
      .join('');

    const heroSection = $('#hero-section');
    const isDefaultHome =
      !state.activeArticleId && state.category === 'semua' && state.region === 'semua' && !state.search.trim();

    if (heroSection) heroSection.classList.toggle('hidden', !isDefaultHome);

    if (!isDefaultHome) return;

    const mainArticle = DATA.articles.find((a) => a.featured) || DATA.articles[0];
    let subArticles = DATA.articles.filter((a) => a.subHero && a.id !== mainArticle.id).slice(0, 2);
    if (subArticles.length < 2) {
      const extras = DATA.articles.filter((a) => a.id !== mainArticle.id && !subArticles.some((s) => s.id === a.id));
      subArticles = subArticles.concat(extras).slice(0, 2);
    }

    $('#hero-primary').innerHTML = `
      <article class="hero-card" data-open-article="${escapeHtml(mainArticle.id)}">
        <div class="hero-img-wrap">
          <img src="${escapeHtml(mainArticle.image)}" alt="${escapeHtml(mainArticle.title)}" />
          <div class="hero-badge-row">
            <span class="headline-pill">BERITA UTAMA</span>
            <span class="cat-pill">${escapeHtml(mainArticle.categoryLabel)}</span>
          </div>
        </div>
        <div class="hero-content">
          <h1>${escapeHtml(mainArticle.title)}</h1>
          <p>${escapeHtml(mainArticle.subtitle)}</p>
          <div class="meta-row">
            <span class="author-inline">
              <span class="avatar-dot" style="background:${escapeHtml(mainArticle.author.color)}">${escapeHtml(mainArticle.author.initials)}</span>
              ${escapeHtml(mainArticle.author.name)}
            </span>
            <span>${escapeHtml(mainArticle.publishedAt)} • ${mainArticle.readTime} mnt baca</span>
          </div>
        </div>
      </article>
    `;

    $('#hero-secondary').innerHTML = subArticles
      .map(
        (a) => `
        <article class="sub-hero-card" data-open-article="${escapeHtml(a.id)}">
          <div class="sub-hero-img">
            <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" />
          </div>
          <div class="sub-hero-body">
            <span class="cat-pill">${escapeHtml(a.categoryLabel)}</span>
            <h3>${escapeHtml(a.title)}</h3>
            <div class="meta-row">
              <span>${escapeHtml(a.author.name)}</span>
              <span>${a.readTime} mnt</span>
            </div>
          </div>
        </article>
      `
      )
      .join('');
  }

  // ---------------- SHORTS ----------------
  function renderShorts() {
    $('#shorts-grid').innerHTML = DATA.shorts
      .map(
        (s) => `
        <div class="short-card" data-open-article="${escapeHtml(s.articleId)}">
          <img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" />
          <div class="short-overlay">
            <div class="short-top">
              <span class="short-tag">${escapeHtml(s.tag)}</span>
              <span class="short-dur">▶ ${escapeHtml(s.duration)}</span>
            </div>
            <h4>${escapeHtml(s.title)}</h4>
          </div>
        </div>
      `
      )
      .join('');
  }

  // ---------------- NEWS GRID + NATIVE SPONSORED AD ----------------
  function getFilteredArticles() {
    let list = [...DATA.articles];
    if (state.category !== 'semua') {
      if (state.category === 'daerah') {
        list = list.filter((a) => a.category === 'daerah' || a.category === 'kalimantan' || Boolean(a.region));
      } else if (state.category === 'lifestyle') {
        list = list.filter((a) => a.category === 'lifestyle' || a.category === 'gaya-hidup');
      } else {
        list = list.filter((a) => a.category === state.category);
      }
    }
    if (state.region !== 'semua') {
      list = list.filter((a) => articleMatchesRegion(a, state.region));
    }
    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.categoryLabel.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (state.sort === 'populer') {
      list.sort((a, b) => b.views - a.views);
    } else if (state.sort === 'singkat') {
      list.sort((a, b) => a.readTime - b.readTime);
    }
    return list;
  }

  function renderFilterStatus(count) {
    const bar = $('#filter-status-bar');
    const q = state.search.trim();
    if (state.activeArticleId || (state.category === 'semua' && state.region === 'semua' && !q)) {
      bar.classList.add('hidden');
      if (!state.activeArticleId) $('#feed-title').textContent = 'Berita Terbaru';
      return;
    }
    const catObj = DATA.categories.find((c) => c.id === state.category);
    const regObj = (DATA.kalbarRegions || []).find((r) => r.id === state.region);
    const parts = [];
    if (state.category !== 'semua' && catObj) parts.push(`Kategori: ${catObj.name}`);
    if (state.region !== 'semua' && regObj) parts.push(`Daerah: ${regObj.name}`);
    if (q) parts.push(`Pencarian: "${q}"`);
    $('#filter-status-text').textContent = `${parts.join(' • ')} — ${count} artikel ditemukan`;
    if (state.region !== 'semua' && regObj) {
      $('#feed-title').textContent = `Berita ${regObj.name}`;
    } else if (catObj && state.category !== 'semua') {
      $('#feed-title').textContent = `Rubrik ${catObj.name}`;
    } else {
      $('#feed-title').textContent = 'Hasil Pencarian';
    }
    bar.classList.remove('hidden');
  }

  function renderNewsGrid() {
    const list = getFilteredArticles();
    renderFilterStatus(list.length);

    if (list.length === 0) {
      $('#news-grid').innerHTML = `
        <div class="sidebar-card" style="grid-column: 1 / -1; text-align: center; padding: 36px;">
          <h3>Tidak ada berita yang cocok</h3>
          <p style="color: var(--text-muted);">Belum ada berita pada kategori atau daerah ini, atau coba kata kunci lain.</p>
          <button type="button" class="btn-primary-sm" id="empty-reset-btn">Tampilkan Semua Berita</button>
        </div>
      `;
      const emptyReset = $('#empty-reset-btn');
      if (emptyReset) emptyReset.addEventListener('click', resetFilters);
      return;
    }

    const cardsHtml = [];
    list.forEach((a) => {
      const commentCount = (state.comments[a.id] || []).length;

      cardsHtml.push(`
        <article class="news-card ${a.isOpinion ? 'is-opinion' : ''}">
          <div class="news-thumb" data-open-article="${escapeHtml(a.id)}">
            <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" />
          </div>
          <div class="news-card-body">
            <div class="news-card-top">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="cat-pill">${escapeHtml(a.categoryLabel)}</span>
                ${a.regionLabel ? `<span class="region-badge">${escapeHtml(a.regionLabel)}</span>` : ''}
              </div>
            </div>
            <h3 class="news-card-title" data-open-article="${escapeHtml(a.id)}">${escapeHtml(a.title)}</h3>
            <p class="news-card-excerpt">${escapeHtml(a.subtitle)}</p>
            <div class="meta-row">
              <span>${escapeHtml(a.author.name)} • ${escapeHtml(a.publishedAt)} • ${a.readTime} mnt baca</span>
              <span>${commentCount} Komentar</span>
            </div>
          </div>
        </article>
      `);
    });

    $('#news-grid').innerHTML = cardsHtml.join('');
  }

  // ---------------- LIVE POLLING ----------------
  function renderPoll() {
    const qEl = $('#poll-question');
    if (!qEl) return;
    qEl.textContent = DATA.poll.question;
    const total = DATA.poll.options.reduce((acc, o) => acc + o.votes + (state.pollVote === o.id ? 1 : 0), 0);
    $('#poll-total-votes').textContent = `${total.toLocaleString('id-ID')} suara`;

    $('#poll-options').innerHTML = DATA.poll.options
      .map((o) => {
        const v = o.votes + (state.pollVote === o.id ? 1 : 0);
        const pct = Math.round((v / total) * 100);
        const showPct = Boolean(state.pollVote);
        return `
          <button type="button" class="poll-option-btn ${state.pollVote === o.id ? 'voted' : ''}" data-poll-opt="${escapeHtml(o.id)}">
            <span class="poll-bar-fill" style="width:${showPct ? pct : 0}%"></span>
            <span class="poll-option-content">
              <span>${escapeHtml(o.label)}</span>
              ${showPct ? `<strong>${pct}%</strong>` : ''}
            </span>
          </button>
        `;
      })
      .join('');

    $('#poll-footnote').textContent = state.pollVote
      ? 'Terima kasih! Suara Anda telah tercatat dalam jajak pendapat.'
      : 'Pilih salah satu opsi untuk melihat hasil langsung.';
  }

  // ---------------- ADS SYSTEM ----------------
  function renderMpuAd() {
    const list = DATA.ads.sidebarMpu;
    const ad = list[state.mpuIndex % list.length];
    const card = $('#ad-mpu-card');
    card.style.background = ad.bg;
    $('#ad-mpu-badge').textContent = ad.badge;
    $('#ad-mpu-kicker').textContent = ad.kicker;
    $('#ad-mpu-title').textContent = ad.title;
    $('#ad-mpu-desc').textContent = ad.desc;
    $('#ad-mpu-cta').textContent = ad.cta;
    $('#ad-mpu-advertiser').textContent = `oleh ${ad.advertiser}`;
    if ($('#ad-mpu-img')) $('#ad-mpu-img').src = ad.image || 'assets/images/news-ai-tech.svg';
  }

  function openAdPromoModal(adKey) {
    let adObj;
    if (adKey === 'topLeaderboard') adObj = DATA.ads.topLeaderboard;
    else if (adKey === 'midBanner') adObj = DATA.ads.midBanner;
    else if (adKey === 'nativeFeed') adObj = DATA.ads.nativeFeed;
    else if (adKey === 'inArticle') adObj = DATA.ads.inArticle;
    else if (adKey === 'stickyBottom') adObj = {
      advertiser: DATA.ads.stickyBottom.advertiser,
      title: DATA.ads.stickyBottom.text,
      desc: 'Nikmati akses bebas iklan ke seluruh berita, arsip data, dan buletin akhir pekan.',
      promoCode: DATA.ads.stickyBottom.promoCode
    };
    else adObj = DATA.ads.sidebarMpu[state.mpuIndex % DATA.ads.sidebarMpu.length];

    $('#generic-modal-title').textContent = `Promo Mitra: ${adObj.advertiser}`;
    $('#generic-modal-body').innerHTML = `
      <span class="sponsored-badge" style="margin-bottom:10px;display:inline-block;">PENAWARAN RESMI PEMBACA BORNEO KINI</span>
      <h2 style="margin:6px 0 10px;">${escapeHtml(adObj.title)}</h2>
      <p style="color:var(--text-muted);margin-bottom:18px;">${escapeHtml(adObj.desc || '')}</p>
      <div class="sidebar-card" style="background:var(--surface-alt);margin-bottom:18px;">
        <div style="font-size:12px;color:var(--text-soft);">Kode Promo Eksklusif</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:4px;">
          <strong style="font-size:22px;letter-spacing:0.06em;color:var(--accent);">${escapeHtml(adObj.promoCode || 'BORNEOKINI')}</strong>
          <button type="button" class="btn-primary-sm" id="copy-promo-btn" data-code="${escapeHtml(adObj.promoCode || 'BORNEOKINI')}">Salin Kode</button>
        </div>
      </div>
      <p style="font-size:12.5px;color:var(--text-soft);">Halaman pratinjau iklan interaktif ini adalah bagian dari simulasi ekosistem periklanan borneokini.com.</p>
    `;
    $('#generic-modal').classList.remove('hidden');

    $('#copy-promo-btn').addEventListener('click', (e) => {
      const code = e.currentTarget.getAttribute('data-code');
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      showToast(`Kode promo "${code}" disalin!`);
    });
  }

  function openMediaKitModal() {
    $('#generic-modal-title').textContent = 'Pasang Iklan & Media Kit borneokini.com';
    $('#generic-modal-body').innerHTML = `
      <p style="margin-top:0;color:var(--text-muted);">Jangkau <strong>2,4 juta pembaca aktif bulanan</strong> (72% usia 20–42 tahun, urban &amp; melek teknologi) melalui berbagai format iklan berperforma tinggi:</p>
      <div class="rate-card-grid">
        <div class="rate-card-item">
          <strong>1. Leaderboard Billboard (970×110)</strong>
          <div class="rate-price">Rp18 Juta / minggu</div>
          <small style="color:var(--text-soft);">Posisi paling atas, CTR rata-rata 2,8%</small>
        </div>
        <div class="rate-card-item">
          <strong>2. Sidebar Sticky MPU (300×350)</strong>
          <div class="rate-price">Rp11 Juta / minggu</div>
          <small style="color:var(--text-soft);">Visibilitas tinggi di kolom kanan desktop</small>
        </div>
        <div class="rate-card-item">
          <strong>3. Native Advertorial + Sosial Media</strong>
          <div class="rate-price">Rp14 Juta / tayang</div>
          <small style="color:var(--text-soft);">Artikel berlabel Bersponsor di feed utama</small>
        </div>
        <div class="rate-card-item">
          <strong>4. Paket Takeover + Sticky Anchor</strong>
          <div class="rate-price">Rp35 Juta / minggu</div>
          <small style="color:var(--text-soft);">Eksposur maksimal seluruh kanal</small>
        </div>
      </div>
      <form id="mediakit-booking-form" class="comment-form" style="margin-bottom:0;">
        <input type="text" placeholder="Nama Perusahaan / Brand" required />
        <input type="email" placeholder="Email PIC Pemasaran" required />
        <textarea rows="2" placeholder="Format iklan yang diminati & jadwal tayang..." required></textarea>
        <button type="submit" class="btn-primary-full">Kirim Permintaan Proposal Iklan</button>
      </form>
    `;
    $('#generic-modal').classList.remove('hidden');

    $('#mediakit-booking-form').addEventListener('submit', (e) => {
      e.preventDefault();
      $('#generic-modal').classList.add('hidden');
      showToast('Permintaan Media Kit terkirim! Tim Komersial kami akan menghubungi Anda.');
    });
  }

  function openInfoModal(title, bodyText) {
    $('#generic-modal-title').textContent = title;
    $('#generic-modal-body').innerHTML = `<p style="margin:0;color:var(--text-muted);line-height:1.7;">${escapeHtml(bodyText)}</p>`;
    $('#generic-modal').classList.remove('hidden');
  }

  // ---------------- BOOKMARKS & DRAWER ----------------
  function updateBookmarkUI() {
    const savedCountEl = $('#saved-count');
    if (savedCountEl) savedCountEl.textContent = String(state.bookmarks.length);
    localStorage.setItem('nk_bookmarks', JSON.stringify(state.bookmarks));
    renderNewsGrid();
    renderSavedDrawer();
  }

  function toggleBookmark(articleId) {
    const exists = state.bookmarks.includes(articleId);
    if (exists) {
      state.bookmarks = state.bookmarks.filter((id) => id !== articleId);
      showToast('Dihapus dari daftar tersimpan');
    } else {
      state.bookmarks.push(articleId);
      showToast('Artikel disimpan untuk dibaca nanti');
    }
    updateBookmarkUI();
    if (state.activeArticleId === articleId) {
      updateModalBookmarkBtn(articleId);
    }
  }

  function renderSavedDrawer() {
    const listEl = $('#saved-drawer-list');
    if (!listEl) return;
    if (state.bookmarks.length === 0) {
      listEl.innerHTML = `<p style="color:var(--text-soft);text-align:center;margin-top:24px;">Belum ada artikel tersimpan. Klik tombol 🔖 Simpan pada berita mana saja.</p>`;
      return;
    }
    listEl.innerHTML = state.bookmarks
      .map((id) => DATA.articles.find((a) => a.id === id))
      .filter(Boolean)
      .map(
        (a) => `
        <div class="saved-item">
          <span class="cat-pill" style="align-self:flex-start;">${escapeHtml(a.categoryLabel)}</span>
          <strong style="cursor:pointer;" data-open-article="${escapeHtml(a.id)}">${escapeHtml(a.title)}</strong>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-soft);">
            <span>${a.readTime} mnt baca</span>
            <button type="button" class="btn-ghost-sm" data-toggle-bookmark="${escapeHtml(a.id)}">Hapus</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  // ---------------- ARTICLE READER MODAL ----------------
  function updateModalBookmarkBtn(articleId) {
    const btn = $('#modal-bookmark-btn');
    if (!btn) return;
    const saved = state.bookmarks.includes(articleId);
    btn.textContent = saved ? 'Tersimpan' : 'Simpan';
  }

  function renderCommentsSection(articleId) {
    const list = state.comments[articleId] || [];
    return `
      <section class="comments-section" id="comments-section">
        <h3>Komentar (${list.length})</h3>
        <form class="comment-form" id="article-comment-form">
          <div class="comment-form-row">
            <input type="text" id="comment-author-input" placeholder="Nama Anda" required />
            <input type="email" id="comment-email-input" placeholder="Email (opsional)" />
          </div>
          <textarea id="comment-text-input" rows="3" placeholder="Tulis komentar yang sopan dan relevan..." required></textarea>
          <button type="submit" class="btn-primary-sm" style="align-self:flex-start;">KIRIM KOMENTAR</button>
        </form>
        <div id="comments-list">
          ${
            list.length === 0
              ? '<p style="color:var(--text-soft);">Jadilah yang pertama memberikan komentar untuk berita ini.</p>'
              : list
                  .map(
                    (c) => `
                  <div class="comment-item">
                    <div class="comment-head">
                      <strong>${escapeHtml(c.author)}</strong>
                      <span style="color:var(--text-soft);">${escapeHtml(c.time)}</span>
                    </div>
                    <div>${escapeHtml(c.text)}</div>
                    <button type="button" class="like-btn" data-like-comment="${escapeHtml(c.id)}">👍 Bermanfaat (${c.likes})</button>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </section>
    `;
  }

  const DEFAULT_PAGE_TITLE = 'borneokini.com — Portal Berita Kalimantan Barat';

  function openArticleModal(articleId, skipPushState) {
    const article = DATA.articles.find((a) => a.id === articleId);
    if (!article) return;

    const isSameArticle =
      state.activeArticleId === articleId &&
      $('#article-page-view') &&
      !$('#article-page-view').classList.contains('hidden');
    state.activeArticleId = articleId;
    document.documentElement.style.setProperty('--reader-font-size', `${state.readerFontSize}px`);
    document.title = `${article.title} — borneokini.com`;
    $('#article-breadcrumb').textContent = article.regionLabel
      ? `Beranda / ${article.categoryLabel} / ${article.regionLabel}`
      : `Beranda / ${article.categoryLabel}`;
    updateModalBookmarkBtn(articleId);

    const paragraphsHtml = article.body
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    const related = DATA.articles.filter((a) => a.id !== article.id).slice(0, 4);
    const midAd = DATA.ads.midBanner || DATA.ads.topLeaderboard;

    $('#article-reader-body').innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <span class="cat-pill">${escapeHtml(article.categoryLabel)}</span>
        ${article.regionLabel ? `<span class="region-badge">${escapeHtml(article.regionLabel)}</span>` : ''}
      </div>
      <h1 class="reader-title" id="article-modal-title">${escapeHtml(article.title)}</h1>
      <p class="reader-subtitle">${escapeHtml(article.subtitle)}</p>

      <div class="reader-byline">
        <span class="avatar-dot" style="background:${escapeHtml(article.author.color)}">${escapeHtml(article.author.initials)}</span>
        <strong>${escapeHtml(article.author.name)}</strong>
        <span>•</span>
        <span>${escapeHtml(article.publishedAt)}</span>
        <span>•</span>
        <span>${article.readTime} mnt baca</span>
      </div>

      <div class="reader-hero-img">
        <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.title)}" />
      </div>
      <div class="reader-caption">${escapeHtml(article.imageCaption)}</div>

      <div class="reader-body">
        ${paragraphsHtml}
        <blockquote class="reader-quote">“${escapeHtml(article.quote)}”</blockquote>
      </div>

      <div class="reader-share-bar">
        <span class="reader-share-label">Bagikan:</span>
        <button type="button" class="share-pill-btn share-fb" data-share="fb">Facebook</button>
        <button type="button" class="share-pill-btn share-wa" data-share="wa">WhatsApp</button>
        <button type="button" class="share-pill-btn share-x" data-share="x">𝕏 / Twitter</button>
        <button type="button" class="share-pill-btn share-copy" data-share="copy">Salin Link</button>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
        ${article.tags.map((t) => `<span class="btn-ghost-sm" data-tag-search="${escapeHtml(t)}">#${escapeHtml(t)}</span>`).join('')}
      </div>

      ${
        midAd
          ? `
        <div class="reader-ad-box" data-open-ad="midBanner">
          <div>
            <span class="ad-label">${escapeHtml(midAd.badge || 'IKLAN')}</span>
            <h4>${escapeHtml(midAd.title)}</h4>
            <p>${escapeHtml(midAd.desc || '')}</p>
          </div>
          <button type="button" class="ad-cta-btn">${escapeHtml(midAd.cta || 'Selengkapnya')}</button>
        </div>
      `
          : ''
      }

      ${renderCommentsSection(articleId)}

      <div class="related-section">
        <h3 class="related-section-head">BERITA TERKAIT</h3>
        <div class="related-grid">
          ${related
            .map(
              (r) => `
              <div class="related-card" data-open-article="${escapeHtml(r.id)}">
                <div class="related-thumb">
                  <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.title)}" />
                </div>
                <div class="related-body">
                  <span class="cat-pill">${escapeHtml(r.categoryLabel)}</span>
                  <h4>${escapeHtml(r.title)}</h4>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `;

    const topAd = $('#slot-top-leaderboard');
    if (topAd) topAd.classList.add('hidden');
    const filterBar = $('#filter-status-bar');
    if (filterBar) filterBar.classList.add('hidden');
    const heroSec = $('#hero-section');
    if (heroSec) heroSec.classList.add('hidden');
    const midBannerSec = $('#slot-mid-banner');
    if (midBannerSec) midBannerSec.classList.add('hidden');
    const feedSec = $('#feed-section');
    if (feedSec) feedSec.classList.add('hidden');
    const pageView = $('#article-page-view');
    if (pageView) pageView.classList.remove('hidden');
    const savedBackdrop = $('#saved-drawer-backdrop');
    if (savedBackdrop) savedBackdrop.classList.add('hidden');

    if (!skipPushState && window.history && window.history.pushState) {
      const targetUrl = `${window.location.pathname}?artikel=${encodeURIComponent(articleId)}`;
      if (window.location.search !== `?artikel=${encodeURIComponent(articleId)}`) {
        window.history.pushState({ articleId }, '', targetUrl);
      }
    }
    if (!isSameArticle) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function closeArticleModal(skipPushState) {
    const pageView = $('#article-page-view');
    if (pageView) pageView.classList.add('hidden');
    const topAd = $('#slot-top-leaderboard');
    if (topAd) topAd.classList.remove('hidden');
    const midBannerSec = $('#slot-mid-banner');
    if (midBannerSec) midBannerSec.classList.remove('hidden');
    const feedSec = $('#feed-section');
    if (feedSec) feedSec.classList.remove('hidden');
    state.activeArticleId = null;
    renderHeroAndTrending();
    renderFilterStatus(getFilteredArticles().length);
    document.title = DEFAULT_PAGE_TITLE;

    if (!skipPushState && window.history && window.history.pushState && window.location.search.includes('artikel=')) {
      window.history.pushState({}, '', window.location.pathname);
    }
  }

  // ---------------- RESET & NAVIGATION ----------------
  function resetFilters() {
    closeArticleModal();
    state.category = 'semua';
    state.region = 'semua';
    state.kalbarMenuOpen = false;
    state.search = '';
    $('#search-input').value = '';
    $('#search-clear').classList.add('hidden');
    renderCategories();
    renderRegions();
    renderHeroAndTrending();
    renderNewsGrid();
  }

  // ---------------- EVENT WIRING ----------------
  function bindEvents() {
    const themeToggleBtn = $('#btn-theme-toggle');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme();
      });
    }

    const adFreeBtn = $('#btn-adfree-toggle');
    if (adFreeBtn) {
      adFreeBtn.addEventListener('click', () => {
        state.adFree = !state.adFree;
        applyAdFree();
        showToast(state.adFree ? 'Mode Bebas Iklan (Pro) diaktifkan' : 'Mode Iklan kembali aktif');
      });
    }

    $('#brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      resetFilters();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Search
    const searchInput = $('#search-input');
    const searchClear = $('#search-clear');
    searchInput.addEventListener('input', () => {
      if (state.activeArticleId) closeArticleModal();
      state.search = searchInput.value;
      searchClear.classList.toggle('hidden', !state.search);
      renderHeroAndTrending();
      renderNewsGrid();
    });
    searchClear.addEventListener('click', () => {
      state.search = '';
      searchInput.value = '';
      searchClear.classList.add('hidden');
      renderHeroAndTrending();
      renderNewsGrid();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape') {
        if (state.kalbarMenuOpen) {
          state.kalbarMenuOpen = false;
          renderCategories();
          renderRegions();
        }
        $('#generic-modal').classList.add('hidden');
        const savedBackdrop = $('#saved-drawer-backdrop');
        if (savedBackdrop) savedBackdrop.classList.add('hidden');
      }
    });

    window.addEventListener('resize', positionKalbarDropdown);

    // Sort
    $('#sort-select').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderNewsGrid();
    });

    $('#btn-reset-filters').addEventListener('click', resetFilters);

    // Ad Rotate & Ad CTAs
    const rotateMpuBtn = $('#btn-rotate-mpu');
    if (rotateMpuBtn) {
      rotateMpuBtn.addEventListener('click', () => {
        state.mpuIndex = (state.mpuIndex + 1) % DATA.ads.sidebarMpu.length;
        renderMpuAd();
      });
    }
    setInterval(() => {
      state.mpuIndex = (state.mpuIndex + 1) % DATA.ads.sidebarMpu.length;
      renderMpuAd();
    }, 12000);

    if ($('#ad-top-cta')) $('#ad-top-cta').addEventListener('click', () => openAdPromoModal('topLeaderboard'));
    if ($('#ad-mpu-cta')) $('#ad-mpu-cta').addEventListener('click', () => openAdPromoModal('sidebarMpu'));
    if ($('#ad-mid-cta')) $('#ad-mid-cta').addEventListener('click', () => openAdPromoModal('midBanner'));
    if ($('#ad-sticky-cta')) $('#ad-sticky-cta').addEventListener('click', () => openAdPromoModal('stickyBottom'));

    // Media Kit Triggers
    const openMediakitBtn = $('#btn-open-mediakit');
    if (openMediakitBtn) openMediakitBtn.addEventListener('click', openMediaKitModal);
    const sidebarMediakitBtn = $('#btn-sidebar-mediakit');
    if (sidebarMediakitBtn) sidebarMediakitBtn.addEventListener('click', openMediaKitModal);
    const footerMediakitBtn = $('#footer-mediakit');
    if (footerMediakitBtn) footerMediakitBtn.addEventListener('click', openMediaKitModal);

    // Saved Drawer (if present)
    const closeSavedDrawer = $('#close-saved-drawer');
    const savedDrawerBackdrop = $('#saved-drawer-backdrop');
    if (closeSavedDrawer && savedDrawerBackdrop) {
      closeSavedDrawer.addEventListener('click', () => savedDrawerBackdrop.classList.add('hidden'));
      savedDrawerBackdrop.addEventListener('click', (e) => {
        if (e.target.id === 'saved-drawer-backdrop') savedDrawerBackdrop.classList.add('hidden');
      });
    }

    // Article page controls & modals close
    const backBtn = $('#btn-back-to-portal');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        closeArticleModal();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    window.addEventListener('popstate', () => {
      const id = new URLSearchParams(window.location.search).get('artikel');
      if (id) openArticleModal(id, true);
      else closeArticleModal(true);
    });
    const closeGenericModal = $('#close-generic-modal');
    const genericModal = $('#generic-modal');
    if (closeGenericModal && genericModal) {
      closeGenericModal.addEventListener('click', () => genericModal.classList.add('hidden'));
      genericModal.addEventListener('click', (e) => {
        if (e.target.id === 'generic-modal') genericModal.classList.add('hidden');
      });
    }

    const fontInc = $('#font-inc');
    if (fontInc) {
      fontInc.addEventListener('click', () => {
        state.readerFontSize = Math.min(22, state.readerFontSize + 1);
        document.documentElement.style.setProperty('--reader-font-size', `${state.readerFontSize}px`);
        localStorage.setItem('nk_font_size', String(state.readerFontSize));
      });
    }
    const fontDec = $('#font-dec');
    if (fontDec) {
      fontDec.addEventListener('click', () => {
        state.readerFontSize = Math.max(14, state.readerFontSize - 1);
        document.documentElement.style.setProperty('--reader-font-size', `${state.readerFontSize}px`);
        localStorage.setItem('nk_font_size', String(state.readerFontSize));
      });
    }
    const modalBookmarkBtn = $('#modal-bookmark-btn');
    if (modalBookmarkBtn) {
      modalBookmarkBtn.addEventListener('click', () => {
        if (state.activeArticleId) toggleBookmark(state.activeArticleId);
      });
    }

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const regBtn = e.target.closest('[data-region]');
      if (regBtn) {
        const chosenRegion = regBtn.getAttribute('data-region');
        state.region = chosenRegion;
        state.category = chosenRegion === 'semua' ? 'daerah' : 'semua';
        state.kalbarMenuOpen = false;
        closeArticleModal();
        renderCategories();
        renderRegions();
        renderHeroAndTrending();
        renderNewsGrid();
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        const chosenCat = catBtn.getAttribute('data-cat');
        if (chosenCat === 'daerah') {
          state.kalbarMenuOpen = !state.kalbarMenuOpen;
          if (state.region === 'semua') state.category = 'daerah';
          closeArticleModal();
          renderCategories();
          renderRegions();
          renderHeroAndTrending();
          renderNewsGrid();
          return;
        }
        state.category = chosenCat;
        state.region = 'semua';
        state.kalbarMenuOpen = false;
        closeArticleModal();
        renderCategories();
        renderRegions();
        renderHeroAndTrending();
        renderNewsGrid();
        return;
      }

      if (state.kalbarMenuOpen && !e.target.closest('#kalbar-dropdown-menu')) {
        state.kalbarMenuOpen = false;
        renderCategories();
        renderRegions();
      }

      const catJump = e.target.closest('[data-cat-jump]');
      if (catJump) {
        e.preventDefault();
        state.category = catJump.getAttribute('data-cat-jump');
        state.region = 'semua';
        state.kalbarMenuOpen = false;
        closeArticleModal();
        renderCategories();
        renderRegions();
        renderHeroAndTrending();
        renderNewsGrid();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const closeAdBtn = e.target.closest('[data-close-ad]');
      if (closeAdBtn) {
        const targetId = closeAdBtn.getAttribute('data-close-ad');
        const slot = document.getElementById(targetId);
        if (slot) slot.classList.add('hidden');
        if (targetId === 'slot-sticky-bottom') document.body.style.paddingBottom = '0px';
        showToast('Slot iklan ditutup sementara');
        return;
      }

      const bookmarkBtn = e.target.closest('[data-toggle-bookmark]');
      if (bookmarkBtn) {
        e.stopPropagation();
        toggleBookmark(bookmarkBtn.getAttribute('data-toggle-bookmark'));
        return;
      }

      const openAdEl = e.target.closest('[data-open-ad]');
      if (openAdEl) {
        openAdPromoModal(openAdEl.getAttribute('data-open-ad'));
        return;
      }

      const openArtEl = e.target.closest('[data-open-article]');
      if (openArtEl) {
        openArticleModal(openArtEl.getAttribute('data-open-article'));
        return;
      }

      const pollBtn = e.target.closest('[data-poll-opt]');
      if (pollBtn) {
        const prevVote = state.pollVote;
        const chosen = pollBtn.getAttribute('data-poll-opt');
        state.pollVote = chosen;
        localStorage.setItem('nk_poll_vote', state.pollVote);
        if (window.BORNEOKINI_FB && window.BORNEOKINI_FB.isConfigured()) {
          const counts = {};
          DATA.poll.options.forEach((o) => {
            let v = o.votes;
            if (prevVote === o.id) v = Math.max(0, v - 1);
            if (chosen === o.id) v += 1;
            o.votes = v;
            counts[o.id] = v;
          });
          window.BORNEOKINI_FB.savePollCounts(counts).catch(() => {});
        }
        renderPoll();
        showToast('Suara Anda dalam polling telah direkam!');
        return;
      }

      const shareBtn = e.target.closest('[data-share]');
      if (shareBtn) {
        const mode = shareBtn.getAttribute('data-share');
        const pageUrl = encodeURIComponent(window.location.href);
        const pageTitle = encodeURIComponent(document.title);
        if (mode === 'copy') {
          if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(() => {});
          showToast('Tautan artikel berhasil disalin!');
        } else if (mode === 'wa') {
          window.open(`https://wa.me/?text=${pageTitle}%20${pageUrl}`, '_blank', 'noopener,noreferrer');
        } else if (mode === 'fb') {
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`, '_blank', 'noopener,noreferrer');
        } else {
          window.open(`https://twitter.com/intent/tweet?text=${pageTitle}&url=${pageUrl}`, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      const tagBtn = e.target.closest('[data-tag-search]');
      if (tagBtn) {
        const tag = tagBtn.getAttribute('data-tag-search');
        closeArticleModal();
        state.category = 'semua';
        state.search = tag;
        $('#search-input').value = tag;
        $('#search-clear').classList.remove('hidden');
        renderCategories();
        renderHeroAndTrending();
        renderNewsGrid();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const likeBtn = e.target.closest('[data-like-comment]');
      if (likeBtn && state.activeArticleId) {
        const cid = likeBtn.getAttribute('data-like-comment');
        const list = state.comments[state.activeArticleId] || [];
        const target = list.find((c) => c.id === cid);
        if (target) {
          target.likes += 1;
          localStorage.setItem('nk_comments', JSON.stringify(state.comments));
          if (window.BORNEOKINI_FB && window.BORNEOKINI_FB.isConfigured()) {
            window.BORNEOKINI_FB.saveComments(state.activeArticleId, list).catch(() => {});
          }
          const sec = $('#comments-section');
          if (sec) sec.outerHTML = renderCommentsSection(state.activeArticleId);
        }
        return;
      }

      const infoLink = e.target.closest('[data-info]');
      if (infoLink) {
        e.preventDefault();
        const title = infoLink.getAttribute('data-info');
        openInfoModal(
          title,
          `${title} — borneokini.com berkomitmen menjunjung tinggi akurasi, verifikasi berlapis, pemisahan tegas antara konten redaksi dan konten komersial (berlabel Iklan / Bersponsor), serta perlindungan privasi pembaca sesuai Pedoman Media Siber Dewan Pers.`
        );
      }
    });

    // Submit comment inside article modal
    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'article-comment-form' && state.activeArticleId) {
        e.preventDefault();
        const author = $('#comment-author-input').value.trim();
        const text = $('#comment-text-input').value.trim();
        if (!author || !text) return;

        if (!state.comments[state.activeArticleId]) state.comments[state.activeArticleId] = [];
        state.comments[state.activeArticleId].unshift({
          id: 'c-' + Date.now(),
          author,
          time: 'Baru saja',
          text,
          likes: 0
        });
        localStorage.setItem('nk_comments', JSON.stringify(state.comments));
        if (window.BORNEOKINI_FB && window.BORNEOKINI_FB.isConfigured()) {
          window.BORNEOKINI_FB.saveComments(state.activeArticleId, state.comments[state.activeArticleId]).catch(() => {});
        }
        const sec = $('#comments-section');
        if (sec) sec.outerHTML = renderCommentsSection(state.activeArticleId);
        renderNewsGrid();
        showToast('Komentar berhasil ditambahkan!');
      }
    });

    // Cookie Banner (if present)
    const cookieBanner = $('#cookie-banner');
    if (cookieBanner && !localStorage.getItem('nk_cookie_ok')) {
      cookieBanner.classList.remove('hidden');
      const cookieAccept = $('#cookie-accept');
      const cookieSettings = $('#cookie-settings');
      if (cookieAccept) {
        cookieAccept.addEventListener('click', () => {
          localStorage.setItem('nk_cookie_ok', '1');
          cookieBanner.classList.add('hidden');
        });
      }
      if (cookieSettings) {
        cookieSettings.addEventListener('click', () => {
          openInfoModal(
            'Pengaturan Privasi & Cookie',
            'Kami menggunakan cookie esensial untuk menyimpan preferensi tampilan portal.'
          );
        });
      }
    }

    // Sinkronisasi real-time jika ada berita/iklan baru dari tab admin.html
    window.addEventListener('storage', (e) => {
      if (['bm_articles', 'bm_breaking', 'bm_ads', 'nk_comments'].includes(e.key)) {
        if (e.key === 'nk_comments' && e.newValue) {
          try {
            state.comments = JSON.parse(e.newValue);
          } catch (_) {}
        }
        loadPersistedContent();
        applyAdsContent();
        renderBreaking();
        renderHeroAndTrending();
        renderNewsGrid();
        showToast('Konten portal diperbarui oleh Redaksi!');
      }
    });
  }

  function startRealtimeSync() {
    if (window.BORNEOKINI_FB && window.BORNEOKINI_FB.isConfigured()) {
      window.BORNEOKINI_FB.seedIfEmpty(DATA).catch(() => {});
      window.BORNEOKINI_FB.subscribeAll({
        onArticles: (articles) => {
          DATA.articles = articles;
          localStorage.setItem('bm_articles', JSON.stringify(articles));
          renderHeroAndTrending();
          renderNewsGrid();
          const urlArticleId = new URLSearchParams(window.location.search).get('artikel');
          if (state.activeArticleId) openArticleModal(state.activeArticleId, true);
          else if (urlArticleId) openArticleModal(urlArticleId, true);
        },
        onBreaking: (breaking) => {
          DATA.breakingNews = breaking;
          localStorage.setItem('bm_breaking', JSON.stringify(breaking));
          state.breakingIndex = 0;
          renderBreaking();
        },
        onAds: (ads) => {
          if (ads.topLeaderboard) DATA.ads.topLeaderboard = { ...DATA.ads.topLeaderboard, ...ads.topLeaderboard };
          if (Array.isArray(ads.sidebarMpu) && ads.sidebarMpu.length > 0) DATA.ads.sidebarMpu = ads.sidebarMpu;
          if (ads.midBanner) DATA.ads.midBanner = { ...DATA.ads.midBanner, ...ads.midBanner };
          if (ads.stickyBottom) DATA.ads.stickyBottom = { ...DATA.ads.stickyBottom, ...ads.stickyBottom };
          localStorage.setItem('bm_ads', JSON.stringify(ads));
          applyAdsContent();
        },
        onComments: (commentsMap) => {
          state.comments = commentsMap;
          localStorage.setItem('nk_comments', JSON.stringify(commentsMap));
          renderNewsGrid();
          if (state.activeArticleId) {
            const sec = $('#comments-section');
            if (sec) sec.outerHTML = renderCommentsSection(state.activeArticleId);
          }
        },
        onPollCounts: (counts) => {
          DATA.poll.options.forEach((o) => {
            if (typeof counts[o.id] === 'number') o.votes = counts[o.id];
          });
          renderPoll();
        }
      });
      return;
    }
    syncFromServerApi();
  }

  async function syncFromServerApi() {
    if (window.location.protocol === 'file:') return;
    try {
      let res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) {
        res = await fetch('portal-state.json', { cache: 'no-store' });
      }
      if (!res.ok) return;
      const remote = await res.json();
      let changed = false;
      if (Array.isArray(remote.articles) && remote.articles.length > 0) {
        DATA.articles = FB ? FB.normalizeArticles(remote.articles) : remote.articles;
        localStorage.setItem('bm_articles', JSON.stringify(DATA.articles));
        changed = true;
      }
      if (Array.isArray(remote.breakingNews) && remote.breakingNews.length > 0) {
        DATA.breakingNews = FB ? FB.normalizeBreaking(remote.breakingNews) : remote.breakingNews;
        localStorage.setItem('bm_breaking', JSON.stringify(DATA.breakingNews));
        changed = true;
      }
      if (remote.ads) {
        remote.ads = FB ? FB.normalizeAds(remote.ads) : remote.ads;
        if (remote.ads.topLeaderboard) DATA.ads.topLeaderboard = { ...DATA.ads.topLeaderboard, ...remote.ads.topLeaderboard };
        if (Array.isArray(remote.ads.sidebarMpu) && remote.ads.sidebarMpu.length > 0) DATA.ads.sidebarMpu = remote.ads.sidebarMpu;
        if (remote.ads.midBanner) DATA.ads.midBanner = { ...remote.ads.midBanner, ...remote.ads.midBanner };
        if (remote.ads.stickyBottom) DATA.ads.stickyBottom = { ...DATA.ads.stickyBottom, ...remote.ads.stickyBottom };
        localStorage.setItem('bm_ads', JSON.stringify(remote.ads));
        changed = true;
      }
      if (changed) {
        applyAdsContent();
        renderBreaking();
        renderHeroAndTrending();
        renderNewsGrid();
        const urlArticleId = new URLSearchParams(window.location.search).get('artikel');
        if (state.activeArticleId) openArticleModal(state.activeArticleId, true);
        else if (urlArticleId) openArticleModal(urlArticleId, true);
      }
    } catch (_) {}
  }

  // ---------------- BOOTSTRAP ----------------
  function init() {
    loadPersistedContent();
    applyTheme();
    applyAdFree();
    applyAdsContent();
    initTopBars();
    initBreakingTicker();
    renderCategories();
    renderRegions();
    renderHeroAndTrending();
    renderMpuAd();
    renderNewsGrid();
    bindEvents();
    const initialArticleId = new URLSearchParams(window.location.search).get('artikel');
    if (initialArticleId) openArticleModal(initialArticleId, true);
    startRealtimeSync();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

