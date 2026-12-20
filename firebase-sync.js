// Helper sinkronisasi Firebase Realtime Database untuk index.html & admin.html
(function () {
  'use strict';

  let db = null;
  let activeConfig = null;

  function resolveConfig() {
    const fileCfg = window.BORNEOKINI_FIREBASE_CONFIG || {};
    if (fileCfg.databaseURL && fileCfg.apiKey) {
      return fileCfg;
    }
    try {
      const localCfg = JSON.parse(localStorage.getItem('bm_firebase_config') || 'null');
      if (localCfg && localCfg.databaseURL && localCfg.apiKey) {
        return localCfg;
      }
    } catch (_) {}
    return null;
  }

  function isConfigured() {
    return Boolean(resolveConfig());
  }

  function init() {
    if (db) return db;
    const cfg = resolveConfig();
    if (!cfg || typeof window.firebase === 'undefined' || !window.firebase.database) {
      return null;
    }
    try {
      activeConfig = cfg;
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(cfg);
      }
      db = window.firebase.database();
      return db;
    } catch (err) {
      console.warn('Gagal inisialisasi Firebase:', err);
      return null;
    }
  }

  function normalizeBrandText(str) {
    if (typeof str !== 'string' || str.startsWith('data:')) return str;
    return str
      .replace(/(?:bidikmedia\.com|poros\s*borneo\.com)/gi, 'borneokini.com')
      .replace(/\b(?:BIDIK150|BORNEO150)\b/g, 'KINI150')
      .replace(/\b(?:BIDIKMEDIA|POROSBORNEO)\b/g, 'BORNEOKINI')
      .replace(/(?:bidik\s*media|poros\s*borneo)/gi, 'Borneo Kini')
      .replace(/paket\s+langganan\s+borneo\s+kini\s+pro\s*\+\s*/gi, 'Promo Pembaca Borneo Kini: ')
      .replace(/borneo\s+kini\s+pro/gi, 'Borneo Kini')
      .replace(/kategori\s+kalimantan(?:\s+barat)*/gi, 'kategori Daerah')
      .replace(/(?:diskon\s+)?(?:promo\s+pembaca\s+borneo\s+kini:\s*)?e-paper\s+eksklusif(?:\s+diskon)?\s*50%\s*[—–-]\s*hanya\s+rp\s*19\.000\/bulan!?/gi, 'Ikuti Liputan Terkini Kalimantan Barat & Buletin Resmi Borneo Kini');
  }

  function normalizeArticles(articles) {
    if (!Array.isArray(articles)) return articles;
    return articles.map((a) => {
      if (!a || typeof a !== 'object') return a;
      const author = a.author ? { ...a.author } : null;
      if (author) {
        const hadOldEditorial = /redaksi\s+(?:bidik\s*media|poros\s*borneo)/i.test(author.name || '');
        author.name = normalizeBrandText(author.name);
        author.role = normalizeBrandText(author.role);
        if (hadOldEditorial && ['RB', 'PB', 'RP'].includes(author.initials)) author.initials = 'BK';
      }
      const isLegacyRegional = ['kalimantan', 'nasional', 'internasional', 'megapolitan'].includes(a.category);
      const isLegacyLifestyle = a.category === 'gaya-hidup';
      let nextCat = a.category;
      let nextLabel = a.categoryLabel;
      if (isLegacyRegional) {
        nextCat = 'daerah';
        nextLabel = 'Daerah';
      } else if (isLegacyLifestyle) {
        nextCat = 'lifestyle';
        nextLabel = 'Lifestyle';
      } else if (a.category === 'olahraga') {
        nextLabel = 'Olah Raga';
      }
      return {
        ...a,
        category: nextCat,
        categoryLabel: nextLabel,
        title: normalizeBrandText(a.title),
        subtitle: normalizeBrandText(a.subtitle),
        imageCaption: normalizeBrandText(a.imageCaption),
        quote: normalizeBrandText(a.quote),
        author: author || a.author,
        tags: Array.isArray(a.tags) ? a.tags.map(normalizeBrandText) : a.tags,
        summaryPoints: Array.isArray(a.summaryPoints) ? a.summaryPoints.map(normalizeBrandText) : a.summaryPoints,
        body: Array.isArray(a.body) ? a.body.map(normalizeBrandText) : a.body
      };
    });
  }

  function normalizeBreaking(list) {
    if (!Array.isArray(list)) return list;
    return list.map((b) => {
      if (!b || typeof b !== 'object') return b;
      const rawBadge = normalizeBrandText(b.badge);
      const upper = String(rawBadge || '').toUpperCase();
      const badge = ['NASIONAL', 'INTERNASIONAL', 'MEGAPOLITAN', 'KALIMANTAN'].includes(upper)
        ? 'DAERAH'
        : rawBadge;
      return { ...b, badge, text: normalizeBrandText(b.text) };
    });
  }

  function normalizeAds(ads) {
    if (!ads || typeof ads !== 'object') return ads;
    const skipKeys = new Set(['id', 'image', 'theme', 'bg', 'accent']);
    const cleanObj = (obj) => {
      if (Array.isArray(obj)) return obj.map(cleanObj);
      if (!obj || typeof obj !== 'object') return typeof obj === 'string' ? normalizeBrandText(obj) : obj;
      const out = {};
      Object.keys(obj).forEach((k) => {
        if (k === 'image' && obj[k] === 'assets/images/logo-icon.svg') {
          out[k] = 'assets/images/logo-icon.png';
        } else {
          out[k] = skipKeys.has(k) ? obj[k] : cleanObj(obj[k]);
        }
      });
      return out;
    };
    return cleanObj(ads);
  }

  function sanitizeArray(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    return Object.values(val).filter(Boolean);
  }

  function subscribeAll(handlers) {
    const database = init();
    if (!database) return false;

    database.ref('bidikmedia/articles').on('value', (snap) => {
      const list = normalizeArticles(sanitizeArray(snap.val()));
      if (list.length > 0 && handlers.onArticles) handlers.onArticles(list);
    });

    database.ref('bidikmedia/breakingNews').on('value', (snap) => {
      const list = normalizeBreaking(sanitizeArray(snap.val()));
      if (list.length > 0 && handlers.onBreaking) handlers.onBreaking(list);
    });

    database.ref('bidikmedia/ads').on('value', (snap) => {
      const val = normalizeAds(snap.val());
      if (val && handlers.onAds) handlers.onAds(val);
    });

    database.ref('bidikmedia/comments').on('value', (snap) => {
      const val = snap.val();
      if (val && handlers.onComments) handlers.onComments(val);
    });

    database.ref('bidikmedia/pollCounts').on('value', (snap) => {
      const val = snap.val();
      if (val && handlers.onPollCounts) handlers.onPollCounts(val);
    });

    if (handlers.onConnection) {
      database.ref('.info/connected').on('value', (snap) => {
        handlers.onConnection(Boolean(snap.val()));
      });
    }

    return true;
  }

  async function savePortalState(payload) {
    const database = init();
    if (!database) return false;
    await database.ref('bidikmedia').update({
      articles: payload.articles,
      breakingNews: payload.breakingNews,
      ads: payload.ads,
      updatedAt: Date.now()
    });
    return true;
  }

  async function saveComments(articleId, list) {
    const database = init();
    if (!database) return false;
    await database.ref(`bidikmedia/comments/${articleId}`).set(list);
    return true;
  }

  async function saveAllComments(commentsMap) {
    const database = init();
    if (!database) return false;
    await database.ref('bidikmedia/comments').set(commentsMap);
    return true;
  }

  async function savePollCounts(countsMap) {
    const database = init();
    if (!database) return false;
    await database.ref('bidikmedia/pollCounts').set(countsMap);
    return true;
  }

  async function seedIfEmpty(defaultData) {
    const database = init();
    if (!database) return false;
    const snap = await database.ref('bidikmedia/articles').get();
    if (!snap.exists()) {
      const pollCounts = {};
      (defaultData.poll?.options || []).forEach((o) => {
        pollCounts[o.id] = o.votes;
      });
      await database.ref('bidikmedia').set({
        articles: defaultData.articles,
        breakingNews: defaultData.breakingNews,
        ads: {
          topLeaderboard: defaultData.ads.topLeaderboard,
          sidebarMpu: defaultData.ads.sidebarMpu,
          midBanner: defaultData.ads.midBanner,
          stickyBottom: defaultData.ads.stickyBottom
        },
        comments: defaultData.initialComments || {},
        pollCounts,
        updatedAt: Date.now()
      });
      return 'seeded';
    }
    return 'already_exists';
  }

  async function forceSeed(defaultData) {
    const database = init();
    if (!database) return false;
    const pollCounts = {};
    (defaultData.poll?.options || []).forEach((o) => {
      pollCounts[o.id] = o.votes;
    });
    await database.ref('bidikmedia').set({
      articles: defaultData.articles,
      breakingNews: defaultData.breakingNews,
      ads: {
        topLeaderboard: defaultData.ads.topLeaderboard,
        sidebarMpu: defaultData.ads.sidebarMpu,
        midBanner: defaultData.ads.midBanner,
        stickyBottom: defaultData.ads.stickyBottom
      },
      comments: defaultData.initialComments || {},
      pollCounts,
      updatedAt: Date.now()
    });
    return true;
  }

  window.BORNEOKINI_FB = {
    resolveConfig,
    isConfigured,
    init,
    subscribeAll,
    savePortalState,
    saveComments,
    saveAllComments,
    savePollCounts,
    seedIfEmpty,
    forceSeed,
    normalizeArticles,
    normalizeBreaking,
    normalizeAds
  };
})();

