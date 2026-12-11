// Helper sinkronisasi Firebase Realtime Database untuk index.html & admin.html
(function () {
  'use strict';

  let db = null;
  let activeConfig = null;

  function resolveConfig() {
    const fileCfg = window.BIDIKMEDIA_FIREBASE_CONFIG || {};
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

  function sanitizeArray(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    return Object.values(val).filter(Boolean);
  }

  function subscribeAll(handlers) {
    const database = init();
    if (!database) return false;

    database.ref('bidikmedia/articles').on('value', (snap) => {
      const list = sanitizeArray(snap.val());
      if (list.length > 0 && handlers.onArticles) handlers.onArticles(list);
    });

    database.ref('bidikmedia/breakingNews').on('value', (snap) => {
      const list = sanitizeArray(snap.val());
      if (list.length > 0 && handlers.onBreaking) handlers.onBreaking(list);
    });

    database.ref('bidikmedia/ads').on('value', (snap) => {
      const val = snap.val();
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

  window.BIDIKMEDIA_FB = {
    resolveConfig,
    isConfigured,
    init,
    subscribeAll,
    savePortalState,
    saveComments,
    saveAllComments,
    savePollCounts,
    seedIfEmpty,
    forceSeed
  };
})();

