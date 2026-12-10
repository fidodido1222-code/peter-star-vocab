(function (global) {
  'use strict';

  var StarQuest = global.StarQuest || (global.StarQuest = {});
  var STORAGE_KEY = 'star_vocab_explorer_v1';

  StarQuest.ROCKET_ITEMS = [
    { id: 'classic', name: '探險一號', price: 0, primary: '#F43F5E', accent: '#38BDF8', desc: '經典紅藍星際巡洋艦' },
    { id: 'gold', name: '黃金彗星號', price: 40, primary: '#F59E0B', accent: '#FEF08A', desc: '閃閃發光的黃金極速飛船' },
    { id: 'mint', name: '銀河翡翠號', price: 60, primary: '#10B981', accent: '#A7F3D0', desc: '環保太陽能森林推進火箭' },
    { id: 'nebula', name: '紫晶星雲號', price: 90, primary: '#8B5CF6', accent: '#F472B6', desc: '神秘星雲驅動的夢幻旗艦' },
    { id: 'rainbow', name: '彩虹流星號', price: 130, primary: '#EC4899', accent: '#38BDF8', desc: '集滿所有星座能量的新一代火箭' }
  ];

  StarQuest.BUDDY_ITEMS = [
    { id: 'astronaut', name: 'Peter 爸爸艦長', emoji: '👨‍🚀', avatar: './assets/peter-dad-avatar.png', price: 0, desc: '隨時陪你探索宇宙、練英文的王牌艦長爸爸！' },
    { id: 'space_cat', name: '太空咪咪', emoji: '🐱', price: 35, desc: '戴著太空頭盔的可愛橘貓副駕駛' },
    { id: 'dino_pal', name: '恐龍寶寶', emoji: '🦕', price: 55, desc: '會幫你記住困難單字的恐龍博士' },
    { id: 'astro_dog', name: '柴犬艦長', emoji: '🐶', price: 80, desc: '嗅覺超靈敏的單字尋寶專家' },
    { id: 'alien_joy', name: '泡泡外星人', emoji: '👽', price: 110, desc: '熱愛英文和國字的友善星際朋友' }
  ];

  StarQuest.DEFAULT_REWARDS = [
    { id: 'rw_hug', title: 'Peter 爸爸超級大擁抱', emoji: '🤗', cost: 40, desc: '隨時出示給爸爸換一個轉圈圈大擁抱！' },
    { id: 'rw_story', title: '多聽一本睡前故事', emoji: '📚', cost: 60, desc: '今晚睡前由 Peter 爸爸多講一個精彩故事！' },
    { id: 'rw_snack', title: '週末選一個小點心', emoji: '🍦', cost: 120, desc: '週末出門可以自己挑一份喜歡的小點心！' },
    { id: 'rw_park', title: '週末放電行程指定權', emoji: '🎡', cost: 180, desc: '由你決定週末和 Peter 爸爸去哪裡玩！' }
  ];

  function cloneRewards() {
    return StarQuest.DEFAULT_REWARDS.map(function (r) {
      return Object.assign({}, r);
    });
  }

  function createDefaultState() {
    return {
      coins: 30,
      totalRoundsCompleted: 0,
      roundsSinceRest: 0,
      selectedLevels: ['g2'],
      selectedCategory: 'all',
      practiceMistakesOnly: false,
      customWords: [],
      mastered: {},
      mistakes: {},
      completedConstellations: [],
      unlockedRockets: ['classic'],
      equippedRocket: 'classic',
      unlockedBuddies: ['astronaut'],
      equippedBuddy: 'astronaut',
      rewards: cloneRewards(),
      redeemedCoupons: [],
      settings: {
        showEmojiHint: true,
        speechRate: 0.85,
        soundOn: true,
        voiceOn: true,
        pairCount: 4,
        constellationPlayMode: 'memory',
        spellDecoys: 0,
        restInterval: 5
      }
    };
  }

  function migrateSelectedLevels(rawLevels) {
    var validSet = { custom: true };
    (StarQuest.VOCAB_LEVELS || []).forEach(function (l) {
      validSet[l.id] = true;
    });

    var mapped = [];
    var seen = {};
    var list = Array.isArray(rawLevels) ? rawLevels : ['g2'];

    function pushIfValid(id) {
      if (validSet[id] && !seen[id]) {
        seen[id] = true;
        mapped.push(id);
      }
    }

    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (id === 'jh') {
        pushIfValid('jh7');
        pushIfValid('jh8');
        pushIfValid('jh9');
      } else if (id === 'sh') {
        pushIfValid('sh3');
        pushIfValid('sh4');
        pushIfValid('sh5');
      } else {
        pushIfValid(id);
      }
    }
    return mapped.length > 0 ? mapped : ['g2'];
  }

  function mergeState(saved) {
    var def = createDefaultState();
    if (!saved || typeof saved !== 'object') return def;

    var state = {
      coins: typeof saved.coins === 'number' && saved.coins >= 0 ? saved.coins : def.coins,
      totalRoundsCompleted: typeof saved.totalRoundsCompleted === 'number' ? saved.totalRoundsCompleted : 0,
      roundsSinceRest: typeof saved.roundsSinceRest === 'number' ? saved.roundsSinceRest : 0,
      selectedLevels: migrateSelectedLevels(saved.selectedLevels),
      selectedCategory: typeof saved.selectedCategory === 'string' ? saved.selectedCategory : 'all',
      practiceMistakesOnly: Boolean(saved.practiceMistakesOnly),
      customWords: Array.isArray(saved.customWords) ? saved.customWords : [],
      mastered: saved.mastered && typeof saved.mastered === 'object' ? saved.mastered : {},
      mistakes: saved.mistakes && typeof saved.mistakes === 'object' ? saved.mistakes : {},
      completedConstellations: Array.isArray(saved.completedConstellations) ? saved.completedConstellations : [],
      unlockedRockets: Array.isArray(saved.unlockedRockets) && saved.unlockedRockets.length ? saved.unlockedRockets : ['classic'],
      equippedRocket: typeof saved.equippedRocket === 'string' ? saved.equippedRocket : 'classic',
      unlockedBuddies: Array.isArray(saved.unlockedBuddies) && saved.unlockedBuddies.length ? saved.unlockedBuddies : ['astronaut'],
      equippedBuddy: typeof saved.equippedBuddy === 'string' ? saved.equippedBuddy : 'astronaut',
      rewards: Array.isArray(saved.rewards) ? saved.rewards : cloneRewards(),
      redeemedCoupons: Array.isArray(saved.redeemedCoupons) ? saved.redeemedCoupons : [],
      settings: Object.assign({}, def.settings, saved.settings || {})
    };
    return state;
  }

  var state = createDefaultState();

  function load() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        state = mergeState(JSON.parse(raw));
      }
    } catch (e) {
      state = createDefaultState();
    }
    return state;
  }

  function save() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      // Safe fallback when storage is unavailable
    }
  }

  load();

  function getAllWords() {
    var builtin = StarQuest.BUILTIN_VOCAB || [];
    var custom = (state.customWords || []).map(function (w) {
      return Object.assign({}, w, { level: 'custom', category: w.category || '進階核心' });
    });
    return builtin.concat(custom);
  }

  function normalizeEn(en) {
    return String(en || '').trim().toLowerCase();
  }

  function isValidEn(en) {
    return /^[a-zA-Z]{2,20}$/.test(String(en || '').trim());
  }

  StarQuest.Storage = {
    getState: function () {
      return state;
    },

    getSettings: function () {
      return state.settings;
    },

    updateSettings: function (patch) {
      state.settings = Object.assign({}, state.settings, patch);
      save();
      return state.settings;
    },

    getAllWords: getAllWords,

    getWordsByLevel: function (levelId) {
      if (levelId === 'custom') {
        return (state.customWords || []).slice();
      }
      return (StarQuest.BUILTIN_VOCAB || []).filter(function (w) {
        return w.level === levelId;
      });
    },

    getMistakeWords: function () {
      var all = getAllWords();
      return all.filter(function (w) {
        return (state.mistakes[w.id] || 0) > 0;
      });
    },

    getActivePool: function () {
      var pool = [];
      if (state.practiceMistakesOnly) {
        pool = this.getMistakeWords();
      } else {
        var levels = state.selectedLevels && state.selectedLevels.length ? state.selectedLevels : ['g2'];
        var all = getAllWords();
        pool = all.filter(function (w) {
          return levels.indexOf(w.level) !== -1;
        });
        if (state.selectedCategory && state.selectedCategory !== 'all') {
          var filtered = pool.filter(function (w) {
            return w.category === state.selectedCategory;
          });
          if (filtered.length >= 2) {
            pool = filtered;
          }
        }
      }

      // Deduplicate by lowercase en
      var seen = {};
      var deduped = [];
      for (var i = 0; i < pool.length; i++) {
        var key = normalizeEn(pool[i].en);
        if (!key || seen[key]) continue;
        seen[key] = true;
        deduped.push(pool[i]);
      }

      if (deduped.length < 2) {
        return {
          words: this.getWordsByLevel('g2'),
          fallbackUsed: true
        };
      }

      return {
        words: deduped,
        fallbackUsed: false
      };
    },

    toggleLevel: function (levelId) {
      var idx = state.selectedLevels.indexOf(levelId);
      if (idx !== -1) {
        if (state.selectedLevels.length <= 1) {
          return false; // Keep at least one selected
        }
        state.selectedLevels.splice(idx, 1);
      } else {
        state.selectedLevels.push(levelId);
      }
      state.practiceMistakesOnly = false;
      save();
      return true;
    },

    setSelectedLevels: function (levels) {
      if (Array.isArray(levels) && levels.length > 0) {
        state.selectedLevels = migrateSelectedLevels(levels);
        state.practiceMistakesOnly = false;
        save();
      }
    },

    selectLevelGroup: function (groupId) {
      var grp = (StarQuest.LEVEL_GROUPS || []).find(function (g) {
        return g.id === groupId;
      });
      if (!grp || !grp.levels || !grp.levels.length) return false;

      var allSelected = !state.practiceMistakesOnly && grp.levels.every(function (id) {
        return state.selectedLevels.indexOf(id) !== -1;
      });

      if (allSelected) {
        var remaining = state.selectedLevels.filter(function (id) {
          return grp.levels.indexOf(id) === -1;
        });
        if (remaining.length === 0) {
          return false; // Keep at least one level selected
        }
        state.selectedLevels = remaining;
      } else {
        grp.levels.forEach(function (id) {
          if (state.selectedLevels.indexOf(id) === -1) {
            state.selectedLevels.push(id);
          }
        });
      }
      state.practiceMistakesOnly = false;
      save();
      return true;
    },

    setCategory: function (cat) {
      state.selectedCategory = cat || 'all';
      save();
    },

    setPracticeMistakesOnly: function (flag) {
      state.practiceMistakesOnly = Boolean(flag);
      save();
    },

    addCoins: function (amount) {
      state.coins = Math.max(0, state.coins + (amount || 0));
      save();
      return state.coins;
    },

    recordMastered: function (wordId) {
      if (!wordId) return;
      state.mastered[wordId] = (state.mastered[wordId] || 0) + 1;
      if (state.mistakes[wordId]) {
        delete state.mistakes[wordId];
      }
      save();
    },

    recordMistake: function (wordId) {
      if (!wordId) return;
      state.mistakes[wordId] = (state.mistakes[wordId] || 0) + 1;
      save();
    },

    clearMistakes: function () {
      state.mistakes = {};
      state.practiceMistakesOnly = false;
      save();
    },

    completeRound: function (constellationId) {
      state.totalRoundsCompleted += 1;
      state.roundsSinceRest += 1;
      if (constellationId && state.completedConstellations.indexOf(constellationId) === -1) {
        state.completedConstellations.push(constellationId);
      }
      save();
      return {
        totalRounds: state.totalRoundsCompleted,
        roundsSinceRest: state.roundsSinceRest
      };
    },

    resetRestCounter: function () {
      state.roundsSinceRest = 0;
      save();
    },

    addCustomWord: function (en, zh, emoji) {
      var cleanEn = normalizeEn(en);
      var cleanZh = String(zh || '').trim();
      var cleanEmoji = String(emoji || '').trim() || '🌟';

      if (!isValidEn(cleanEn)) {
        return { ok: false, reason: '英文請輸入 2～20 個純英文字母（不含空白或符號）' };
      }
      if (!cleanZh) {
        return { ok: false, reason: '請輸入對應的國字中文解釋' };
      }

      var exists = state.customWords.some(function (w) {
        return normalizeEn(w.en) === cleanEn;
      });
      if (exists) {
        return { ok: false, reason: '自訂字庫中已經有「' + cleanEn + '」囉' };
      }

      var entry = {
        id: 'custom_' + cleanEn + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        en: cleanEn,
        zh: cleanZh,
        emoji: cleanEmoji,
        level: 'custom',
        category: '進階核心'
      };
      state.customWords.unshift(entry);
      save();
      return { ok: true, entry: entry };
    },

    bulkImportCustomWords: function (rawText) {
      var lines = String(rawText || '').split(/\r?\n/);
      var added = 0;
      var skipped = 0;

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;

        var parts = null;
        if (/[,，\t]/.test(line)) {
          parts = line.split(/[,，\t]+/);
        } else if (/\s+[-–—:]\s+/.test(line)) {
          parts = line.split(/\s+[-–—:]\s+/);
        } else {
          var spaceIdx = line.search(/\s+/);
          if (spaceIdx > 0) {
            parts = [line.slice(0, spaceIdx), line.slice(spaceIdx).trim()];
          }
        }

        if (!parts || parts.length < 2) {
          skipped += 1;
          continue;
        }

        var enPart = parts[0].trim();
        var zhPart = parts[1].trim();
        var emojiPart = parts[2] ? parts[2].trim() : '🌟';

        var res = this.addCustomWord(enPart, zhPart, emojiPart);
        if (res.ok) {
          added += 1;
        } else {
          skipped += 1;
        }
      }

      return { added: added, skipped: skipped };
    },

    importCustomWordsArray: function (items) {
      if (!Array.isArray(items)) return { added: 0, skipped: 0 };
      var added = 0;
      var skipped = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (!item || typeof item !== 'object') {
          skipped += 1;
          continue;
        }
        var res = this.addCustomWord(item.en, item.zh, item.emoji);
        if (res.ok) added += 1;
        else skipped += 1;
      }
      return { added: added, skipped: skipped };
    },

    deleteCustomWord: function (wordId) {
      state.customWords = state.customWords.filter(function (w) {
        return w.id !== wordId;
      });
      if (state.customWords.length === 0 && state.selectedLevels.indexOf('custom') !== -1) {
        state.selectedLevels = state.selectedLevels.filter(function (id) {
          return id !== 'custom';
        });
        if (state.selectedLevels.length === 0) {
          state.selectedLevels = ['g2'];
        }
      }
      save();
    },

    unlockAndEquipRocket: function (rocketId) {
      var item = StarQuest.ROCKET_ITEMS.find(function (r) {
        return r.id === rocketId;
      });
      if (!item) return { ok: false, reason: '找不到此火箭' };

      if (state.unlockedRockets.indexOf(rocketId) !== -1) {
        state.equippedRocket = rocketId;
        save();
        return { ok: true, equipped: true };
      }
      if (state.coins < item.price) {
        return { ok: false, reason: '星塵幣還不夠喔！多玩幾關就能收集更多 ⭐' };
      }
      state.coins -= item.price;
      state.unlockedRockets.push(rocketId);
      state.equippedRocket = rocketId;
      save();
      return { ok: true, unlocked: true };
    },

    unlockAndEquipBuddy: function (buddyId) {
      var item = StarQuest.BUDDY_ITEMS.find(function (b) {
        return b.id === buddyId;
      });
      if (!item) return { ok: false, reason: '找不到此小夥伴' };

      if (state.unlockedBuddies.indexOf(buddyId) !== -1) {
        state.equippedBuddy = buddyId;
        save();
        return { ok: true, equipped: true };
      }
      if (state.coins < item.price) {
        return { ok: false, reason: '星塵幣還不夠喔！多玩幾關就能收集更多 ⭐' };
      }
      state.coins -= item.price;
      state.unlockedBuddies.push(buddyId);
      state.equippedBuddy = buddyId;
      save();
      return { ok: true, unlocked: true };
    },

    redeemReward: function (rewardId) {
      var reward = (state.rewards || []).find(function (r) {
        return r.id === rewardId;
      });
      if (!reward) return { ok: false, reason: '找不到此獎勵項目' };
      if (state.coins < reward.cost) {
        return { ok: false, reason: '星塵幣還不夠喔！再多玩幾關就能換囉 ⭐' };
      }
      state.coins -= reward.cost;
      var coupon = {
        uid: 'cp_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        rewardId: reward.id,
        title: reward.title,
        emoji: reward.emoji || '🎁',
        cost: reward.cost,
        redeemedAt: new Date().toLocaleDateString('zh-TW'),
        used: false
      };
      state.redeemedCoupons.unshift(coupon);
      save();
      return { ok: true, coupon: coupon };
    },

    toggleCouponUsed: function (uid) {
      var coupon = (state.redeemedCoupons || []).find(function (c) {
        return c.uid === uid;
      });
      if (!coupon) return false;
      coupon.used = !coupon.used;
      save();
      return true;
    },

    deleteCoupon: function (uid) {
      state.redeemedCoupons = (state.redeemedCoupons || []).filter(function (c) {
        return c.uid !== uid;
      });
      save();
    },

    addReward: function (title, cost, emoji, desc) {
      var cleanTitle = String(title || '').trim();
      var numCost = parseInt(cost, 10);
      var cleanEmoji = String(emoji || '').trim() || '🎁';
      var cleanDesc = String(desc || '').trim() || 'Peter 爸爸準備的特別小驚喜！';

      if (!cleanTitle) {
        return { ok: false, reason: '請輸入獎勵名稱喔！' };
      }
      if (isNaN(numCost) || numCost < 10 || numCost > 9999) {
        return { ok: false, reason: '所需星塵幣請填寫 10～9999 的數字' };
      }
      var reward = {
        id: 'rw_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        title: cleanTitle,
        emoji: cleanEmoji,
        cost: numCost,
        desc: cleanDesc
      };
      state.rewards.push(reward);
      save();
      return { ok: true, reward: reward };
    },

    deleteReward: function (rewardId) {
      state.rewards = (state.rewards || []).filter(function (r) {
        return r.id !== rewardId;
      });
      save();
    }
  };
})(window);
