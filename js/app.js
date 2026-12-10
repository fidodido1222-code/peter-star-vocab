(function (global) {
  'use strict';

  var SQ = global.StarQuest;
  var Storage = SQ.Storage;
  var AudioFX = SQ.Audio;

  var currentScreen = 'home';
  var lastGameMode = 'constellation';
  var toastTimer = null;
  var restTimer = null;

  // Mode 1 state
  var constState = {
    constellation: null,
    constellationIdx: 0,
    pairs: [],
    cards: [],
    selectedIndices: [],
    matchedPairIds: {},
    litCount: 0,
    locked: false,
    peekTimer: null,
    peekCountdownTimer: null,
    hintTimer: null
  };

  // Mode 2 state
  var rocketState = {
    queue: [],
    currentIndex: 0,
    slots: [],
    tiles: [],
    locked: false,
    hadMistakeOnCurrent: false,
    advanceTimer: null
  };

  // Word Dex state
  var dexFilter = 'g2';
  var dexVisibleLimit = 80;
  var dadGreetingIdx = 0;

  var PETER_QUOTES = {
    home: [
      '寶貝準備好起飛了嗎？今天和 Peter 爸爸一起點亮新星座吧！',
      '每天認識幾個新單字，Peter 爸爸陪你成為宇宙單字王！',
      '不管國小還是國高中單字，一題一題慢慢破關就對了！',
      '集滿 ⭐ 星塵幣，還能去太空基地換 Peter 爸爸獎勵券喔！'
    ],
    match: [
      'Peter 爸爸拍拍手！眼睛超尖、配對超準！',
      '太棒了！又替太空夥伴點亮一顆閃亮星星！',
      'Peter 爸爸為你驕傲，繼續保持這個節奏！',
      '答對囉！你的英文記憶力越來越厲害了！'
    ],
    spellSuccess: [
      'Peter 爸爸拍拍手！',
      '太強了！Peter 爸爸給你一個大讚！',
      '不愧是 Peter 爸爸的王牌太空員！'
    ],
    spellRetry: [
      '沒關係！Peter 爸爸陪你～綠色字母對囉，再調一下金色位置！',
      'Peter 爸爸加油打氣：再聽一次英文發音，你一定拼得出來！'
    ],
    winConstellation: [
      'Peter 爸爸：「這座星座因你而閃閃發亮，真是太厲害了！」',
      'Peter 爸爸：「每配對成功一次，你的宇宙就更寬廣囉！」'
    ],
    winRocket: [
      'Peter 爸爸：「飛船順利升空啦！為你的專注和勇氣鼓掌！」',
      'Peter 爸爸：「引擎全滿起飛！下一趟星際冒險等你喔！」'
    ]
  };

  function pickQuote(category) {
    var list = PETER_QUOTES[category] || [];
    if (!list.length) return '';
    return list[Math.floor(Math.random() * list.length)];
  }

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function getLevelLabel(levelId) {
    if (levelId === 'custom') return '自訂字庫';
    var found = SQ.VOCAB_LEVELS.find(function (l) {
      return l.id === levelId;
    });
    return found ? found.shortLabel : levelId;
  }

  function getActiveLevelSummary() {
    var st = Storage.getState();
    if (st.practiceMistakesOnly) {
      return '錯題複習 (' + Storage.getMistakeWords().length + '字)';
    }
    var labels = st.selectedLevels.map(getLevelLabel);
    if (labels.length <= 2) return labels.join(' + ');
    return labels[0] + ' 等 ' + labels.length + ' 級';
  }

  function renderRocketSVG(rocketId, withFlame) {
    var item = SQ.ROCKET_ITEMS.find(function (r) {
      return r.id === rocketId;
    }) || SQ.ROCKET_ITEMS[0];
    var flameHtml = withFlame
      ? '<path d="M40 84 Q50 112 60 84 Z" fill="#FFE066"/><path d="M44 84 Q50 104 56 84 Z" fill="#FF6B35"/>'
      : '<path d="M43 84 Q50 99 57 84 Z" fill="#FDBA74" opacity="0.85"/>';

    return (
      '<svg viewBox="0 0 100 112" width="100%" height="100%" aria-hidden="true">' +
        flameHtml +
        '<path d="M32 62 L18 82 L34 78 Z" fill="' + item.primary + '"/>' +
        '<path d="M68 62 L82 82 L66 78 Z" fill="' + item.primary + '"/>' +
        '<path d="M50 12 C34 28 31 52 34 78 L66 78 C69 52 66 28 50 12 Z" fill="#F8FAFC"/>' +
        '<path d="M50 12 C41 22 37 32 36 40 L64 40 C63 32 59 22 50 12 Z" fill="' + item.primary + '"/>' +
        '<circle cx="50" cy="52" r="9.5" fill="' + item.accent + '" stroke="#1E293B" stroke-width="2.5"/>' +
        '<circle cx="47" cy="49" r="2.8" fill="#FFFFFF" opacity="0.85"/>' +
        '<rect x="37" y="65" width="26" height="8.5" rx="3" fill="#0F172A" opacity="0.86"/>' +
        '<text x="50" y="71.3" text-anchor="middle" fill="#FDE047" font-size="6.1" font-weight="900" font-family="sans-serif" letter-spacing="0.5">PETER</text>' +
        '<rect x="38" y="78" width="24" height="6" rx="3" fill="#475569"/>' +
      '</svg>'
    );
  }

  function syncCoinsAndToggles() {
    var st = Storage.getState();
    $('home-coins').textContent = st.coins;
    var coinEls = document.querySelectorAll('.js-coins-display');
    for (var i = 0; i < coinEls.length; i++) {
      coinEls[i].textContent = st.coins;
    }

    var soundBtn = $('btn-toggle-sound');
    var voiceBtn = $('btn-toggle-voice');
    soundBtn.textContent = st.settings.soundOn ? '🔊' : '🔇';
    soundBtn.classList.toggle('is-off', !st.settings.soundOn);
    voiceBtn.textContent = st.settings.voiceOn ? '🗣️' : '🤫';
    voiceBtn.classList.toggle('is-off', !st.settings.voiceOn);
  }

  function showScreen(name) {
    clearModeTimers();
    currentScreen = name;
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.remove('is-active');
    }
    var target = $('screen-' + name);
    if (target) target.classList.add('is-active');

    if (name === 'home') renderHome();
    else if (name === 'vocab') renderVocabScreen();
    else if (name === 'dex') renderDexScreen();
    else if (name === 'base') renderBaseScreen();
    global.scrollTo(0, 0);
  }

  function clearModeTimers() {
    clearTimeout(constState.peekTimer);
    clearInterval(constState.peekCountdownTimer);
    clearTimeout(constState.hintTimer);
    clearTimeout(rocketState.advanceTimer);
  }

  // ================= HOME =================
  function renderHome() {
    var st = Storage.getState();
    var poolInfo = Storage.getActivePool();
    var summary = getActiveLevelSummary();

    $('home-level-summary').textContent = summary;
    $('stat-mastered').textContent = Object.keys(st.mastered).length;
    $('stat-constellations').textContent = st.completedConstellations.length;
    $('stat-pool-count').textContent = poolInfo.words.length;

    $('hero-rocket-svg').innerHTML = renderRocketSVG(st.equippedRocket, true);
    var buddy = SQ.BUDDY_ITEMS.find(function (b) {
      return b.id === st.equippedBuddy;
    }) || SQ.BUDDY_ITEMS[0];
    if (buddy.avatar) {
      $('hero-buddy-badge').innerHTML =
        '<img src="' + escapeHtml(buddy.avatar) + '" class="dad-avatar-xs" alt="" onerror="this.style.display=\'none\'" />' +
        '<span>' + escapeHtml(buddy.name) + '</span>';
    } else {
      $('hero-buddy-badge').textContent = buddy.emoji + ' ' + buddy.name;
    }
    $('dad-greeting-text').textContent = PETER_QUOTES.home[dadGreetingIdx % PETER_QUOTES.home.length];
    syncCoinsAndToggles();
  }

  // ================= MODE 1: CONSTELLATION =================
  function startConstellationRound(advanceConstellation) {
    clearModeTimers();
    lastGameMode = 'constellation';
    showScreen('constellation');

    var st = Storage.getState();
    var settings = st.settings;
    var poolInfo = Storage.getActivePool();
    if (poolInfo.fallbackUsed) {
      showToast('目前選取的題庫不足 2 字，已先自動載入小二基礎字庫');
    }

    var pairCount = Math.min(settings.pairCount || 4, poolInfo.words.length);
    var chosenWords = shuffle(poolInfo.words).slice(0, pairCount);

    if (advanceConstellation || !constState.constellation) {
      constState.constellationIdx = (constState.constellationIdx + (advanceConstellation ? 1 : 0)) % SQ.CONSTELLATIONS.length;
    }
    constState.constellation = SQ.CONSTELLATIONS[constState.constellationIdx];
    constState.pairs = chosenWords;
    constState.selectedIndices = [];
    constState.matchedPairIds = {};
    constState.litCount = 0;
    constState.locked = false;

    var cards = [];
    chosenWords.forEach(function (w) {
      cards.push({
        uid: w.id + '_en',
        wordId: w.id,
        type: 'en',
        text: w.en,
        emoji: w.emoji,
        word: w
      });
      cards.push({
        uid: w.id + '_zh',
        wordId: w.id,
        type: 'zh',
        text: w.zh,
        emoji: w.emoji,
        word: w
      });
    });

    var isOpenMode = settings.constellationPlayMode === 'open';
    constState.cards = shuffle(cards).map(function (c) {
      c.flipped = isOpenMode;
      c.matched = false;
      return c;
    });

    $('const-level-label').textContent = getActiveLevelSummary();
    $('const-emoji').textContent = constState.constellation.emoji;
    $('const-name').textContent = constState.constellation.name;
    $('const-dad-cheer').style.display = 'none';
    syncConstellationStage();
    updateConstModeButtons();
    renderConstellationGrid();

    if (!isOpenMode) {
      runInitialPeek();
    } else {
      $('const-peek-banner').style.display = 'none';
    }
  }

  function runInitialPeek() {
    constState.locked = true;
    constState.cards.forEach(function (c) {
      c.flipped = true;
    });
    renderConstellationGrid();

    var banner = $('const-peek-banner');
    var sec = 2.5;
    banner.style.display = 'block';
    banner.textContent = '👀 先記住星星位置！即將蓋牌…';

    constState.peekTimer = setTimeout(function () {
      constState.cards.forEach(function (c) {
        if (!c.matched) c.flipped = false;
      });
      constState.locked = false;
      banner.style.display = 'none';
      renderConstellationGrid();
    }, sec * 1000);
  }

  function updateConstModeButtons() {
    var mode = Storage.getSettings().constellationPlayMode;
    $('btn-mode-memory').classList.toggle('is-active', mode === 'memory');
    $('btn-mode-open').classList.toggle('is-active', mode === 'open');
  }

  function syncConstellationStage() {
    var total = constState.pairs.length;
    $('const-progress-text').textContent = '已點亮 ' + constState.litCount + ' / ' + total + ' 顆星';
    $('constellation-svg-wrap').innerHTML = SQ.renderConstellationSVG(
      constState.constellation,
      constState.litCount,
      total
    );
  }

  function renderConstellationGrid() {
    var grid = $('constellation-grid');
    var totalCards = constState.cards.length;
    grid.className = 'cards-grid ' + (totalCards <= 8 ? 'cols-4' : totalCards === 12 ? 'cols-4' : 'cols-4');
    var showEmoji = Storage.getSettings().showEmojiHint;

    grid.innerHTML = constState.cards
      .map(function (c, idx) {
        var classes = ['star-card', 'type-' + c.type];
        if (c.flipped) classes.push('is-flipped');
        if (c.matched) classes.push('is-matched');
        if (constState.selectedIndices.indexOf(idx) !== -1) classes.push('is-selected');
        if (c.hinted) classes.push('is-hinted');
        if (c.wrong) classes.push('is-wrong');

        var badgeText = c.type === 'en' ? 'EN' : '國字';
        var backIcon = c.type === 'en' ? '🌟' : '🪐';
        var emojiHtml = showEmoji && c.type === 'zh' ? '<div class="card-emoji">' + escapeHtml(c.emoji) + '</div>' : '';

        return (
          '<button class="' + classes.join(' ') + '" data-idx="' + idx + '" type="button" aria-label="' + escapeHtml(c.text) + '">' +
            '<div class="star-card-inner">' +
              '<div class="star-card-face star-card-back">' +
                '<span class="star-card-back-icon">' + backIcon + '</span>' +
                '<span class="star-card-back-lang">' + badgeText + '</span>' +
              '</div>' +
              '<div class="star-card-face star-card-front">' +
                '<span class="card-badge">' + badgeText + '</span>' +
                emojiHtml +
                '<span class="card-word">' + escapeHtml(c.text) + '</span>' +
              '</div>' +
            '</div>' +
          '</button>'
        );
      })
      .join('');
  }

  function handleConstellationCardTap(idx) {
    if (constState.locked) return;
    var card = constState.cards[idx];
    if (!card || card.matched) return;
    if (constState.selectedIndices.indexOf(idx) !== -1) {
      // Allow re-speaking English card if tapped again
      if (card.type === 'en') AudioFX.speakEn(card.word.en);
      return;
    }

    AudioFX.playFlip();
    card.flipped = true;
    constState.selectedIndices.push(idx);
    if (card.type === 'en') {
      AudioFX.speakEn(card.word.en);
    }
    renderConstellationGrid();

    if (constState.selectedIndices.length < 2) return;

    var idxA = constState.selectedIndices[0];
    var idxB = constState.selectedIndices[1];
    var cardA = constState.cards[idxA];
    var cardB = constState.cards[idxB];

    constState.locked = true;

    if (cardA.wordId === cardB.wordId && cardA.type !== cardB.type) {
      // Match!
      setTimeout(function () {
        cardA.matched = true;
        cardB.matched = true;
        constState.matchedPairIds[cardA.wordId] = true;
        constState.litCount += 1;
        constState.selectedIndices = [];
        constState.locked = false;

        AudioFX.playMatch();
        AudioFX.speakEn(cardA.word.en);
        Storage.addCoins(5);
        Storage.recordMastered(cardA.wordId);
        syncCoinsAndToggles();
        syncConstellationStage();
        renderConstellationGrid();
        $('const-dad-cheer-text').textContent = pickQuote('match');
        $('const-dad-cheer').style.display = 'inline-flex';

        if (constState.litCount >= constState.pairs.length) {
          handleRoundComplete('constellation');
        }
      }, 240);
    } else {
      // Mismatch - gentle feedback, no penalty
      AudioFX.playMismatch();
      cardA.wrong = true;
      cardB.wrong = true;
      if (cardA.type !== cardB.type) {
        Storage.recordMistake(cardA.wordId);
      }
      renderConstellationGrid();

      var isOpenMode = Storage.getSettings().constellationPlayMode === 'open';
      setTimeout(function () {
        cardA.wrong = false;
        cardB.wrong = false;
        if (!isOpenMode) {
          cardA.flipped = false;
          cardB.flipped = false;
        }
        constState.selectedIndices = [];
        constState.locked = false;
        renderConstellationGrid();
      }, 820);
    }
  }

  function triggerConstellationHint() {
    if (constState.locked) return;
    var mode = Storage.getSettings().constellationPlayMode;
    AudioFX.playClick();

    if (mode === 'memory') {
      constState.locked = true;
      var changed = [];
      constState.cards.forEach(function (c) {
        if (!c.matched && !c.flipped) {
          c.flipped = true;
          changed.push(c);
        }
      });
      renderConstellationGrid();
      constState.hintTimer = setTimeout(function () {
        changed.forEach(function (c) {
          if (!c.matched) c.flipped = false;
        });
        constState.locked = false;
        renderConstellationGrid();
      }, 1500);
    } else {
      var unmatched = constState.cards.find(function (c) {
        return !c.matched;
      });
      if (!unmatched) return;
      constState.cards.forEach(function (c) {
        c.hinted = c.wordId === unmatched.wordId;
      });
      AudioFX.speakEn(unmatched.word.en);
      renderConstellationGrid();
      constState.hintTimer = setTimeout(function () {
        constState.cards.forEach(function (c) {
          c.hinted = false;
        });
        renderConstellationGrid();
      }, 1600);
    }
  }

  // ================= MODE 2: ROCKET SPELLING =================
  function startRocketMission() {
    clearModeTimers();
    lastGameMode = 'rocket';
    showScreen('rocket');

    var poolInfo = Storage.getActivePool();
    if (poolInfo.fallbackUsed) {
      showToast('目前選取的題庫不足 2 字，已先自動載入小二基礎字庫');
    }

    var count = Math.min(5, poolInfo.words.length);
    rocketState.queue = shuffle(poolInfo.words).slice(0, count);
    rocketState.currentIndex = 0;

    $('rocket-level-label').textContent = getActiveLevelSummary();
    renderRocketVisual(false, false);
    loadRocketQuestion();
  }

  function renderRocketVisual(boosting, launching) {
    var st = Storage.getState();
    var box = $('rocket-visual-box');
    box.classList.remove('is-boosting', 'is-launching');
    box.innerHTML = renderRocketSVG(st.equippedRocket, boosting || launching);
    if (boosting) {
      void box.offsetWidth;
      box.classList.add('is-boosting');
    }
    if (launching) {
      void box.offsetWidth;
      box.classList.add('is-launching');
    }

    var total = rocketState.queue.length || 5;
    var done = rocketState.currentIndex;
    $('rocket-progress-text').textContent = done + ' / ' + total + ' 題';
    $('rocket-energy-fill').style.width = Math.round((done / total) * 100) + '%';

    var dots = [];
    for (var i = 0; i < total; i++) {
      var cls = 'mission-dot';
      if (i < done) cls += ' is-done';
      else if (i === done) cls += ' is-current';
      dots.push('<span class="' + cls + '"></span>');
    }
    $('rocket-mission-dots').innerHTML = dots.join('');
  }

  function loadRocketQuestion() {
    var word = rocketState.queue[rocketState.currentIndex];
    if (!word) return;

    rocketState.locked = false;
    rocketState.hadMistakeOnCurrent = false;
    var letters = word.en.toLowerCase().split('');
    rocketState.slots = letters.map(function () {
      return { tileId: null, lockedCorrect: false, wrongFlash: false };
    });

    var tileChars = letters.slice();
    var decoys = Storage.getSettings().spellDecoys || 0;
    var alphabet = 'abcdefghijklmnopqrstuvwxyz';
    for (var d = 0; d < decoys; d++) {
      tileChars.push(alphabet.charAt(Math.floor(Math.random() * alphabet.length)));
    }

    var shuffled = shuffle(tileChars);
    // Avoid exact identity order if length > 2
    if (shuffled.join('') === word.en.toLowerCase() && shuffled.length > 2) {
      shuffled.reverse();
    }

    rocketState.tiles = shuffled.map(function (ch, idx) {
      return {
        id: 't_' + idx + '_' + ch,
        char: ch,
        used: false
      };
    });

    var showEmoji = Storage.getSettings().showEmojiHint;
    $('spell-word-level').textContent = getLevelLabel(word.level);
    $('spell-word-cat').textContent = word.category || '核心單字';
    $('spell-emoji').textContent = word.emoji || '🌟';
    $('spell-emoji').style.display = showEmoji ? 'inline' : 'none';
    $('spell-zh').textContent = word.zh;

    setSpellFeedback('', '');
    renderRocketVisual(false, false);
    renderSpellingBoard();

    setTimeout(function () {
      if (currentScreen === 'rocket') {
        AudioFX.speakEn(word.en);
      }
    }, 220);
  }

  function setSpellFeedback(text, kind) {
    var el = $('spell-feedback');
    if (!text) {
      el.style.display = 'none';
      el.className = 'feedback-banner';
      el.textContent = '';
      return;
    }
    el.style.display = 'inline-flex';
    el.className = 'feedback-banner ' + (kind === 'success' ? 'is-success' : 'is-retry');
    el.textContent = text;
  }

  function renderSpellingBoard() {
    var area = $('spelling-area');
    var word = rocketState.queue[rocketState.currentIndex];
    var isCompact = (word && word.en.length >= 7) || rocketState.tiles.length >= 8;
    area.classList.toggle('is-compact', Boolean(isCompact));

    var slotsHtml = rocketState.slots
      .map(function (slot, idx) {
        var tile = slot.tileId
          ? rocketState.tiles.find(function (t) { return t.id === slot.tileId; })
          : null;
        var cls = ['letter-slot'];
        if (tile) cls.push('is-filled');
        if (slot.lockedCorrect) cls.push('is-locked');
        if (slot.wrongFlash) cls.push('is-wrong');
        return (
          '<button class="' + cls.join(' ') + '" data-slot-idx="' + idx + '" type="button" aria-label="第' + (idx + 1) + '格">' +
            (tile ? escapeHtml(tile.char) : '') +
          '</button>'
        );
      })
      .join('');

    var tilesHtml = rocketState.tiles
      .map(function (tile) {
        var cls = ['letter-tile'];
        if (tile.used) cls.push('is-used');
        return (
          '<button class="' + cls.join(' ') + '" data-tile-id="' + tile.id + '" type="button" aria-label="字母 ' + tile.char.toUpperCase() + '">' +
            escapeHtml(tile.char) +
          '</button>'
        );
      })
      .join('');

    $('spell-slots').innerHTML = slotsHtml;
    $('spell-tiles').innerHTML = tilesHtml;
  }

  function placeTileInSlot(tileId, targetSlotIdx) {
    if (rocketState.locked) return;
    var tile = rocketState.tiles.find(function (t) {
      return t.id === tileId && !t.used;
    });
    if (!tile) return;

    var slotIndex = typeof targetSlotIdx === 'number' ? targetSlotIdx : -1;
    if (slotIndex < 0 || rocketState.slots[slotIndex].tileId !== null) {
      slotIndex = rocketState.slots.findIndex(function (s) {
        return s.tileId === null;
      });
    }
    if (slotIndex === -1) return;

    tile.used = true;
    rocketState.slots[slotIndex].tileId = tile.id;
    rocketState.slots[slotIndex].wrongFlash = false;
    AudioFX.playTileTap();
    renderSpellingBoard();
    checkSpellingCompletion();
  }

  function removeSlotTile(slotIdx) {
    if (rocketState.locked) return;
    var slot = rocketState.slots[slotIdx];
    if (!slot || !slot.tileId || slot.lockedCorrect) return;

    var tile = rocketState.tiles.find(function (t) {
      return t.id === slot.tileId;
    });
    if (tile) tile.used = false;
    slot.tileId = null;
    slot.wrongFlash = false;
    AudioFX.playClick();
    renderSpellingBoard();
  }

  function checkSpellingCompletion() {
    var allFilled = rocketState.slots.every(function (s) {
      return s.tileId !== null;
    });
    if (!allFilled) return;

    var word = rocketState.queue[rocketState.currentIndex];
    var target = word.en.toLowerCase();
    var assembled = rocketState.slots
      .map(function (s) {
        var t = rocketState.tiles.find(function (item) {
          return item.id === s.tileId;
        });
        return t ? t.char : '';
      })
      .join('');

    if (assembled === target) {
      rocketState.locked = true;
      rocketState.slots.forEach(function (s) {
        s.lockedCorrect = true;
      });
      renderSpellingBoard();
      AudioFX.playWordComplete();
      AudioFX.speakEn(word.en);
      Storage.addCoins(8);
      if (!rocketState.hadMistakeOnCurrent) {
        Storage.recordMastered(word.id);
      }
      syncCoinsAndToggles();

      setSpellFeedback(pickQuote('spellSuccess') + ' ' + word.en + ' = ' + word.zh + ' (+8 ⭐)', 'success');
      rocketState.currentIndex += 1;
      var isFinished = rocketState.currentIndex >= rocketState.queue.length;
      renderRocketVisual(true, isFinished);

      rocketState.advanceTimer = setTimeout(function () {
        if (isFinished) {
          handleRoundComplete('rocket');
        } else {
          loadRocketQuestion();
        }
      }, 1250);
    } else {
      // Gentle encouragement: lock correct letters green, return only wrong letters!
      rocketState.locked = true;
      rocketState.hadMistakeOnCurrent = true;
      Storage.recordMistake(word.id);
      AudioFX.playMismatch();

      var rightCount = 0;
      rocketState.slots.forEach(function (s, idx) {
        var t = rocketState.tiles.find(function (item) {
          return item.id === s.tileId;
        });
        if (t && t.char === target.charAt(idx)) {
          s.lockedCorrect = true;
          rightCount += 1;
        } else {
          s.wrongFlash = true;
        }
      });

      setSpellFeedback(
        rightCount > 0 ? PETER_QUOTES.spellRetry[0] : PETER_QUOTES.spellRetry[1],
        'retry'
      );
      renderSpellingBoard();

      setTimeout(function () {
        rocketState.slots.forEach(function (s) {
          if (s.wrongFlash && s.tileId) {
            var t = rocketState.tiles.find(function (item) {
              return item.id === s.tileId;
            });
            if (t) t.used = false;
            s.tileId = null;
            s.wrongFlash = false;
          }
        });
        rocketState.locked = false;
        renderSpellingBoard();
      }, 700);
    }
  }

  function spellHintNextLetter() {
    if (rocketState.locked) return;
    var word = rocketState.queue[rocketState.currentIndex];
    if (!word) return;
    var target = word.en.toLowerCase();

    var emptyIdx = rocketState.slots.findIndex(function (s) {
      return s.tileId === null;
    });
    if (emptyIdx === -1) return;

    var neededChar = target.charAt(emptyIdx);
    var availableTile = rocketState.tiles.find(function (t) {
      return !t.used && t.char === neededChar;
    });

    if (!availableTile) {
      // Free a non-locked slot holding that char
      var wrongSlotIdx = rocketState.slots.findIndex(function (s) {
        if (!s.tileId || s.lockedCorrect) return false;
        var t = rocketState.tiles.find(function (item) { return item.id === s.tileId; });
        return t && t.char === neededChar;
      });
      if (wrongSlotIdx !== -1) {
        removeSlotTile(wrongSlotIdx);
        availableTile = rocketState.tiles.find(function (t) {
          return !t.used && t.char === neededChar;
        });
      }
    }

    if (availableTile) {
      availableTile.used = true;
      rocketState.slots[emptyIdx].tileId = availableTile.id;
      rocketState.slots[emptyIdx].lockedCorrect = true;
      AudioFX.playTileTap();
      renderSpellingBoard();
      checkSpellingCompletion();
    }
  }

  function clearUnlockedSpellSlots() {
    if (rocketState.locked) return;
    rocketState.slots.forEach(function (s) {
      if (s.tileId && !s.lockedCorrect) {
        var t = rocketState.tiles.find(function (item) { return item.id === s.tileId; });
        if (t) t.used = false;
        s.tileId = null;
        s.wrongFlash = false;
      }
    });
    AudioFX.playClick();
    renderSpellingBoard();
  }

  function skipRocketWord() {
    if (rocketState.locked) return;
    var poolInfo = Storage.getActivePool();
    var current = rocketState.queue[rocketState.currentIndex];
    var candidates = poolInfo.words.filter(function (w) {
      return !current || w.id !== current.id;
    });
    if (candidates.length > 0) {
      rocketState.queue[rocketState.currentIndex] = candidates[Math.floor(Math.random() * candidates.length)];
    }
    AudioFX.playClick();
    loadRocketQuestion();
  }

  // Pointer drag & drop for spelling tiles (with 10px threshold)
  function initTileDragAndTap() {
    var tray = $('spell-tiles');
    var drag = null;

    tray.addEventListener('pointerdown', function (e) {
      var btn = e.target.closest('.letter-tile');
      if (!btn || btn.classList.contains('is-used') || rocketState.locked) return;
      var tileId = btn.getAttribute('data-tile-id');
      var tile = rocketState.tiles.find(function (t) { return t.id === tileId && !t.used; });
      if (!tile) return;

      drag = {
        tileId: tileId,
        char: tile.char,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        ghost: null
      };
    });

    global.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      if (!drag.active && Math.hypot(dx, dy) >= 10) {
        drag.active = true;
        var ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = drag.char;
        document.body.appendChild(ghost);
        drag.ghost = ghost;
      }
      if (drag.active && drag.ghost) {
        drag.ghost.style.left = e.clientX + 'px';
        drag.ghost.style.top = e.clientY + 'px';
        highlightDropSlot(e.clientX, e.clientY);
      }
    });

    function endDrag(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var currentDrag = drag;
      drag = null;

      if (currentDrag.ghost) {
        currentDrag.ghost.remove();
      }
      clearDropHighlights();

      if (!currentDrag.active) {
        placeTileInSlot(currentDrag.tileId, -1);
      } else {
        var slotEl = findSlotUnderPoint(e.clientX, e.clientY);
        if (slotEl) {
          var sIdx = parseInt(slotEl.getAttribute('data-slot-idx'), 10);
          placeTileInSlot(currentDrag.tileId, sIdx);
        }
      }
    }

    global.addEventListener('pointerup', endDrag);
    global.addEventListener('pointercancel', endDrag);
  }

  function findSlotUnderPoint(x, y) {
    var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var i = 0; i < els.length; i++) {
      var slot = els[i].closest ? els[i].closest('.letter-slot') : null;
      if (slot) return slot;
    }
    return null;
  }

  function highlightDropSlot(x, y) {
    clearDropHighlights();
    var slot = findSlotUnderPoint(x, y);
    if (slot && !slot.classList.contains('is-filled')) {
      slot.classList.add('is-drop-target');
    }
  }

  function clearDropHighlights() {
    var highlighted = document.querySelectorAll('.letter-slot.is-drop-target');
    for (var i = 0; i < highlighted.length; i++) {
      highlighted[i].classList.remove('is-drop-target');
    }
  }

  // ================= ROUND WIN & EYE REST =================
  function handleRoundComplete(mode) {
    AudioFX.playWin();
    var bonus = 20;
    Storage.addCoins(bonus);
    var constId = mode === 'constellation' && constState.constellation ? constState.constellation.id : null;
    var progress = Storage.completeRound(constId);
    syncCoinsAndToggles();

    var modal = $('win-modal');
    if (mode === 'constellation') {
      var c = constState.constellation;
      $('win-hero-visual').textContent = c.emoji;
      $('win-title').textContent = '成功點亮「' + c.name + '」！';
      $('win-dad-quote').textContent = pickQuote('winConstellation');
      $('win-subtitle').textContent = c.lore;
      $('win-constellation-preview').innerHTML = SQ.renderConstellationSVG(c, constState.pairs.length, constState.pairs.length);
      $('win-constellation-preview').style.display = 'flex';
      $('btn-win-next').textContent = '✨ 探索下一個星座';
      $('btn-win-switch').textContent = '🚀 換玩字母修飛船';
    } else {
      $('win-hero-visual').textContent = '🚀✨';
      $('win-title').textContent = '飛船能量 100%！成功升空！';
      $('win-dad-quote').textContent = pickQuote('winRocket');
      $('win-subtitle').textContent = '你成功拼出全部單字，Peter 爸爸和太空夥伴們為你歡呼！';
      $('win-constellation-preview').style.display = 'none';
      $('btn-win-next').textContent = '🚀 再修一艘新飛船';
      $('btn-win-switch').textContent = '✨ 換玩銀河星座配對';
    }
    $('win-reward-pill').textContent = '⭐ 過關獎勵 +' + bonus + ' 星塵幣';
    modal.classList.add('is-open');

    var restInterval = Storage.getSettings().restInterval;
    if (restInterval > 0 && progress.roundsSinceRest >= restInterval) {
      modal.setAttribute('data-pending-rest', 'true');
    } else {
      modal.removeAttribute('data-pending-rest');
    }
  }

  function checkAndShowRestModal() {
    var modal = $('win-modal');
    if (modal.getAttribute('data-pending-rest') === 'true') {
      modal.removeAttribute('data-pending-rest');
      openRestModal();
      return true;
    }
    return false;
  }

  function openRestModal() {
    Storage.resetRestCounter();
    var restModal = $('rest-modal');
    var sec = 20;
    $('rest-countdown').textContent = '⏳ 建議休息 ' + sec + ' 秒';
    restModal.classList.add('is-open');
    clearInterval(restTimer);
    restTimer = setInterval(function () {
      sec -= 1;
      if (sec <= 0) {
        clearInterval(restTimer);
        $('rest-countdown').textContent = '✅ 眼睛充電完成！';
      } else {
        $('rest-countdown').textContent = '⏳ 建議休息 ' + sec + ' 秒';
      }
    }, 1000);
  }

  // ================= VOCAB MANAGER & SETTINGS =================
  function renderVocabScreen() {
    var st = Storage.getState();
    var poolInfo = Storage.getActivePool();
    $('vocab-active-count').textContent = poolInfo.words.length;

    // Grouped level chips
    var levelById = {};
    SQ.VOCAB_LEVELS.forEach(function (l) {
      levelById[l.id] = l;
    });

    var groupsHtml = (SQ.LEVEL_GROUPS || []).map(function (grp) {
      var allSelected = !st.practiceMistakesOnly && grp.levels.every(function (id) {
        return st.selectedLevels.indexOf(id) !== -1;
      });
      var grpCount = grp.levels.reduce(function (sum, id) {
        return sum + Storage.getWordsByLevel(id).length;
      }, 0);

      var chipsHtml = grp.levels.map(function (id) {
        var lvl = levelById[id];
        if (!lvl) return '';
        var selected = !st.practiceMistakesOnly && st.selectedLevels.indexOf(id) !== -1;
        var count = Storage.getWordsByLevel(id).length;
        return (
          '<button class="chip-toggle ' + (selected ? 'is-selected' : '') + '" data-level-id="' + id + '" type="button">' +
            '<span>' + (selected ? '✅' : '⬜') + '</span>' +
            '<span>' + escapeHtml(lvl.label) + ' (' + count + ')</span>' +
          '</button>'
        );
      }).join('');

      return (
        '<div class="level-group-box">' +
          '<div class="level-group-head">' +
            '<span class="level-group-title">' + escapeHtml(grp.label) + '・共 ' + grpCount + ' 字</span>' +
            '<button class="group-toggle-btn ' + (allSelected ? 'is-all' : '') + '" data-group-id="' + grp.id + '" type="button">' +
              (allSelected ? '✅ 已全選本階段' : '＋ 全選本階段') +
            '</button>' +
          '</div>' +
          '<div class="chips-wrap">' + chipsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    var customCount = st.customWords.length;
    var customSelected = !st.practiceMistakesOnly && st.selectedLevels.indexOf('custom') !== -1;
    var customHtml =
      '<div class="level-group-box">' +
        '<div class="chips-wrap">' +
          '<button class="chip-toggle ' + (customSelected ? 'is-selected' : '') + '" data-level-id="custom" type="button">' +
            '<span>' + (customSelected ? '✅' : '⬜') + '</span>' +
            '<span>⭐ 自訂字庫 (' + customCount + ')</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    $('level-chips').className = 'level-groups-stack';
    $('level-chips').innerHTML = groupsHtml + customHtml;

    var mistakes = Storage.getMistakeWords();
    $('mistake-chip-wrap').innerHTML =
      '<button id="btn-toggle-mistakes" class="chip-toggle is-mistake ' + (st.practiceMistakesOnly ? 'is-selected' : '') + '" type="button">' +
        '🎯 只複習錯題本 (' + mistakes.length + ' 字)' +
      '</button>' +
      (mistakes.length > 0
        ? '<button id="btn-clear-mistakes" class="secondary-btn" type="button">🧹 清空錯題紀錄</button>'
        : '');

    // Category chips
    var cats = ['all'].concat(SQ.CATEGORIES);
    $('category-chips').innerHTML = cats
      .map(function (cat) {
        var active = st.selectedCategory === cat;
        var label = cat === 'all' ? '全部主題' : cat;
        return (
          '<button class="chip-toggle ' + (active ? 'is-selected' : '') + '" data-cat="' + escapeHtml(cat) + '" type="button">' +
            escapeHtml(label) +
          '</button>'
        );
      })
      .join('');

    syncSettingsSegmented();
    renderCustomWordsList();
    renderManageRewardsList();
  }

  function renderManageRewardsList() {
    var rewards = Storage.getState().rewards || [];
    var container = $('manage-rewards-list');
    if (!container) return;
    if (!rewards.length) {
      container.innerHTML = '<p class="section-desc">目前沒有獎勵項目，可由上方表單新增！</p>';
      return;
    }
    container.innerHTML = rewards
      .map(function (r) {
        return (
          '<div class="custom-row">' +
            '<div>' +
              '<span>' + escapeHtml(r.emoji || '🎁') + ' </span>' +
              '<strong>' + escapeHtml(r.title) + '</strong>' +
              ' <span style="color:#fde68a;">(' + r.cost + ' ⭐)</span>' +
            '</div>' +
            '<button class="danger-btn js-del-reward" data-id="' + escapeHtml(r.id) + '" type="button">刪除</button>' +
          '</div>'
        );
      })
      .join('');
  }

  function syncSettingsSegmented() {
    var settings = Storage.getSettings();
    syncSegmentedGroup('set-emoji-hint', String(settings.showEmojiHint));
    syncSegmentedGroup('set-speech-rate', String(settings.speechRate));
    syncSegmentedGroup('set-pair-count', String(settings.pairCount));
    syncSegmentedGroup('set-spell-decoys', String(settings.spellDecoys));
    syncSegmentedGroup('set-rest-interval', String(settings.restInterval));
  }

  function syncSegmentedGroup(containerId, activeVal) {
    var btns = $(containerId).querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var val = btns[i].getAttribute('data-val');
      // Handle float comparison like 0.7 / 0.85 / 1.0
      var match = val === activeVal || (Number(val) === Number(activeVal) && !isNaN(Number(val)) && activeVal !== 'true' && activeVal !== 'false');
      btns[i].classList.toggle('is-active', match);
    }
  }

  function renderCustomWordsList() {
    var list = Storage.getState().customWords;
    var container = $('custom-words-list');
    if (!list.length) {
      container.innerHTML = '<p class="section-desc">目前還沒有自訂單字，上方可隨時新增喔！</p>';
      return;
    }
    container.innerHTML = list
      .map(function (w) {
        return (
          '<div class="custom-row">' +
            '<div>' +
              '<span>' + escapeHtml(w.emoji) + ' </span>' +
              '<strong>' + escapeHtml(w.en) + '</strong>' +
              ' <span style="color:#fde68a;">' + escapeHtml(w.zh) + '</span>' +
            '</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button class="secondary-btn js-speak-custom" data-en="' + escapeHtml(w.en) + '" type="button" style="min-height:34px;padding:4px 10px;">🔊</button>' +
              '<button class="danger-btn js-del-custom" data-id="' + escapeHtml(w.id) + '" type="button">刪除</button>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  // ================= WORD DEX =================
  function renderDexScreen() {
    var st = Storage.getState();
    var filters = [{ id: 'all', label: '全部單字' }].concat(
      SQ.VOCAB_LEVELS.map(function (l) {
        return { id: l.id, label: l.shortLabel };
      }),
      [
        { id: 'custom', label: '自訂字庫' },
        { id: 'mistakes', label: '錯題本' }
      ]
    );

    $('dex-filter-chips').innerHTML = filters
      .map(function (f) {
        return (
          '<button class="chip-toggle ' + (dexFilter === f.id ? 'is-selected' : '') + '" data-dex-filter="' + f.id + '" type="button">' +
            escapeHtml(f.label) +
          '</button>'
        );
      })
      .join('');

    var query = ($('dex-search').value || '').trim().toLowerCase();
    var words = Storage.getAllWords();

    if (dexFilter === 'mistakes') {
      words = Storage.getMistakeWords();
    } else if (dexFilter !== 'all') {
      words = words.filter(function (w) {
        return w.level === dexFilter;
      });
    }

    if (query) {
      words = words.filter(function (w) {
        return w.en.toLowerCase().indexOf(query) !== -1 || w.zh.indexOf(query) !== -1;
      });
    }

    var grid = $('dex-grid');
    var summaryEl = $('dex-summary');
    var moreWrap = $('dex-more-wrap');

    if (!words.length) {
      summaryEl.textContent = '共 0 個符合的單字';
      grid.innerHTML = '<p class="section-desc">這個分類目前沒有符合的單字喔！</p>';
      moreWrap.innerHTML = '';
      return;
    }

    var shown = words.slice(0, dexVisibleLimit);
    summaryEl.textContent = '共 ' + words.length + ' 個單字（目前顯示前 ' + shown.length + ' 個）';

    grid.innerHTML = shown
      .map(function (w) {
        var count = st.mastered[w.id] || 0;
        var stars = count > 0 ? '⭐'.repeat(Math.min(3, count)) : '未熟練';
        return (
          '<button class="word-item" data-speak-en="' + escapeHtml(w.en) + '" type="button">' +
            '<div class="word-item-top">' +
              '<span class="word-item-en">' + escapeHtml(w.en) + '</span>' +
              '<span>' + escapeHtml(w.emoji || '🌟') + '</span>' +
            '</div>' +
            '<div class="word-item-zh">' + escapeHtml(w.zh) + '</div>' +
            '<div class="word-item-meta">' +
              '<span>' + escapeHtml(getLevelLabel(w.level)) + '</span>' +
              '<span>' + stars + '</span>' +
            '</div>' +
          '</button>'
        );
      })
      .join('');

    if (words.length > dexVisibleLimit) {
      var remaining = words.length - dexVisibleLimit;
      moreWrap.innerHTML =
        '<button id="btn-dex-more" class="secondary-btn dex-load-more" type="button">' +
          '顯示更多單字 (+' + Math.min(80, remaining) + '，還有 ' + remaining + ' 字)' +
        '</button>';
    } else {
      moreWrap.innerHTML = '';
    }
  }

  // ================= SPACE BASE =================
  function renderBaseScreen() {
    var st = Storage.getState();
    syncCoinsAndToggles();

    $('rewards-shop-grid').innerHTML = (st.rewards || []).map(function (item) {
      var canAfford = st.coins >= item.cost;
      return (
        '<div class="shop-card">' +
          '<div style="font-size:2.4rem;line-height:1.1;">' + escapeHtml(item.emoji || '🎁') + '</div>' +
          '<strong>' + escapeHtml(item.title) + '</strong>' +
          '<span class="section-desc" style="font-size:0.78rem;">' + escapeHtml(item.desc || '') + '</span>' +
          '<button class="' + (canAfford ? 'primary-btn' : 'secondary-btn') + ' js-redeem-reward" data-id="' + escapeHtml(item.id) + '" type="button" style="width:100%;margin-top:auto;">' +
            '⭐ ' + item.cost + ' 兌換券' +
          '</button>' +
        '</div>'
      );
    }).join('');

    var coupons = st.redeemedCoupons || [];
    var couponsSection = $('redeemed-coupons-section');
    if (coupons.length > 0) {
      couponsSection.style.display = 'flex';
      $('redeemed-coupons-list').innerHTML = coupons.map(function (cp) {
        return (
          '<div class="coupon-ticket ' + (cp.used ? 'is-used' : '') + '">' +
            '<div class="coupon-info">' +
              '<span style="font-size:1.7rem;">' + escapeHtml(cp.emoji || '🎁') + '</span>' +
              '<div>' +
                '<div style="font-weight:800;">' + escapeHtml(cp.title) + (cp.used ? '（已使用）' : '') + '</div>' +
                '<div style="font-size:0.76rem;color:#cbd5e1;">兌換日期：' + escapeHtml(cp.redeemedAt || '') + '・花費 ' + cp.cost + ' ⭐</div>' +
              '</div>' +
            '</div>' +
            '<div class="coupon-actions">' +
              '<button class="secondary-btn js-toggle-coupon" data-uid="' + escapeHtml(cp.uid) + '" type="button" style="min-height:36px;padding:4px 10px;">' +
                (cp.used ? '↩️ 設為未使用' : '✅ 爸爸已核銷') +
              '</button>' +
              '<button class="danger-btn js-del-coupon" data-uid="' + escapeHtml(cp.uid) + '" type="button">移除</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else {
      couponsSection.style.display = 'none';
      $('redeemed-coupons-list').innerHTML = '';
    }

    $('rockets-shop-grid').innerHTML = SQ.ROCKET_ITEMS.map(function (item) {
      var unlocked = st.unlockedRockets.indexOf(item.id) !== -1;
      var equipped = st.equippedRocket === item.id;
      var btnLabel = equipped ? '✅ 使用中' : unlocked ? '🚀 換乘這艘' : '⭐ ' + item.price + ' 解鎖';
      return (
        '<div class="shop-card ' + (equipped ? 'is-equipped' : '') + '">' +
          '<div style="width:68px;height:68px;">' + renderRocketSVG(item.id, equipped) + '</div>' +
          '<strong>' + escapeHtml(item.name) + '</strong>' +
          '<span class="section-desc" style="font-size:0.78rem;">' + escapeHtml(item.desc) + '</span>' +
          '<button class="' + (equipped ? 'secondary-btn' : 'primary-btn') + ' js-buy-rocket" data-id="' + item.id + '" type="button" style="width:100%;margin-top:auto;">' +
            btnLabel +
          '</button>' +
        '</div>'
      );
    }).join('');

    $('buddies-shop-grid').innerHTML = SQ.BUDDY_ITEMS.map(function (item) {
      var unlocked = st.unlockedBuddies.indexOf(item.id) !== -1;
      var equipped = st.equippedBuddy === item.id;
      var btnLabel = equipped ? '✅ 陪伴中' : unlocked ? '🌟 請他出勤' : '⭐ ' + item.price + ' 解鎖';
      var visualHtml = item.avatar
        ? '<img src="' + escapeHtml(item.avatar) + '" class="dad-avatar-md" alt="' + escapeHtml(item.name) + '" onerror="this.style.display=\'none\'" />'
        : '<div style="font-size:2.6rem;line-height:1.1;">' + escapeHtml(item.emoji) + '</div>';
      return (
        '<div class="shop-card ' + (equipped ? 'is-equipped' : '') + '">' +
          visualHtml +
          '<strong>' + escapeHtml(item.name) + '</strong>' +
          '<span class="section-desc" style="font-size:0.78rem;">' + escapeHtml(item.desc) + '</span>' +
          '<button class="' + (equipped ? 'secondary-btn' : 'primary-btn') + ' js-buy-buddy" data-id="' + item.id + '" type="button" style="width:100%;margin-top:auto;">' +
            btnLabel +
          '</button>' +
        '</div>'
      );
    }).join('');
  }

  // ================= STARFIELD CANVAS =================
  function initStarfield() {
    var canvas = $('starfield-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var stars = [];

    function resize() {
      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
      var count = Math.min(90, Math.floor((canvas.width * canvas.height) / 14000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.6 + 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.phase += s.speed;
        var alpha = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = 'rgba(226, 232, 240, ' + alpha.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      global.requestAnimationFrame(draw);
    }

    resize();
    global.addEventListener('resize', resize);
    draw();
  }

  // ================= EVENT WIRING =================
  function bindEvents() {
    document.addEventListener(
      'pointerdown',
      function () {
        AudioFX.unlock();
      },
      { once: true }
    );

    // Home navigation
    $('btn-start-constellation').addEventListener('click', function () {
      AudioFX.playClick();
      startConstellationRound(false);
    });
    $('btn-start-rocket').addEventListener('click', function () {
      AudioFX.playClick();
      startRocketMission();
    });
    $('btn-home-level').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('vocab');
    });
    $('btn-open-vocab-top').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('vocab');
    });
    $('btn-nav-vocab').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('vocab');
    });
    $('btn-nav-dex').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('dex');
    });
    $('btn-nav-base').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('base');
    });
    $('btn-dad-greeting').addEventListener('click', function () {
      dadGreetingIdx = (dadGreetingIdx + 1) % PETER_QUOTES.home.length;
      $('dad-greeting-text').textContent = PETER_QUOTES.home[dadGreetingIdx];
      AudioFX.playClick();
    });

    // Sound / Voice quick toggles
    $('btn-toggle-sound').addEventListener('click', function () {
      var cur = Storage.getSettings().soundOn;
      Storage.updateSettings({ soundOn: !cur });
      syncCoinsAndToggles();
      if (!cur) AudioFX.playClick();
    });
    $('btn-toggle-voice').addEventListener('click', function () {
      var cur = Storage.getSettings().voiceOn;
      Storage.updateSettings({ voiceOn: !cur });
      syncCoinsAndToggles();
      if (!cur) AudioFX.speakEn('Hello!');
    });

    // Back home buttons
    var backBtns = document.querySelectorAll('.btn-back-home');
    for (var i = 0; i < backBtns.length; i++) {
      backBtns[i].addEventListener('click', function () {
        AudioFX.playClick();
        showScreen('home');
      });
    }

    // Mode 1 controls
    $('btn-const-level').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('vocab');
    });
    $('btn-mode-memory').addEventListener('click', function () {
      Storage.updateSettings({ constellationPlayMode: 'memory' });
      startConstellationRound(false);
    });
    $('btn-mode-open').addEventListener('click', function () {
      Storage.updateSettings({ constellationPlayMode: 'open' });
      startConstellationRound(false);
    });
    $('btn-const-hint').addEventListener('click', triggerConstellationHint);
    $('btn-const-restart').addEventListener('click', function () {
      AudioFX.playClick();
      startConstellationRound(true);
    });
    $('constellation-grid').addEventListener('click', function (e) {
      var cardBtn = e.target.closest('.star-card');
      if (!cardBtn) return;
      var idx = parseInt(cardBtn.getAttribute('data-idx'), 10);
      handleConstellationCardTap(idx);
    });

    // Mode 2 controls
    $('btn-rocket-level').addEventListener('click', function () {
      AudioFX.playClick();
      showScreen('vocab');
    });
    $('btn-spell-speak').addEventListener('click', function () {
      var word = rocketState.queue[rocketState.currentIndex];
      if (word) AudioFX.speakEn(word.en);
    });
    $('btn-spell-slow').addEventListener('click', function () {
      var word = rocketState.queue[rocketState.currentIndex];
      if (word) AudioFX.speakEn(word.en, 0.62);
    });
    $('spell-slots').addEventListener('click', function (e) {
      var slotBtn = e.target.closest('.letter-slot');
      if (!slotBtn) return;
      removeSlotTile(parseInt(slotBtn.getAttribute('data-slot-idx'), 10));
    });
    $('btn-spell-hint').addEventListener('click', spellHintNextLetter);
    $('btn-spell-clear').addEventListener('click', clearUnlockedSpellSlots);
    $('btn-spell-skip').addEventListener('click', skipRocketWord);
    initTileDragAndTap();

    // Desktop keyboard support for Mode 2
    global.addEventListener('keydown', function (e) {
      if (currentScreen !== 'rocket' || rocketState.locked) return;
      if ($('win-modal').classList.contains('is-open') || $('rest-modal').classList.contains('is-open')) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        var ch = e.key.toLowerCase();
        var tile = rocketState.tiles.find(function (t) {
          return !t.used && t.char === ch;
        });
        if (tile) placeTileInSlot(tile.id, -1);
      } else if (e.key === 'Backspace') {
        for (var idx = rocketState.slots.length - 1; idx >= 0; idx--) {
          if (rocketState.slots[idx].tileId && !rocketState.slots[idx].lockedCorrect) {
            removeSlotTile(idx);
            break;
          }
        }
      }
    });

    // Win modal & Rest modal
    $('btn-win-next').addEventListener('click', function () {
      $('win-modal').classList.remove('is-open');
      if (checkAndShowRestModal()) return;
      if (lastGameMode === 'constellation') startConstellationRound(true);
      else startRocketMission();
    });
    $('btn-win-switch').addEventListener('click', function () {
      $('win-modal').classList.remove('is-open');
      if (checkAndShowRestModal()) return;
      if (lastGameMode === 'constellation') startRocketMission();
      else startConstellationRound(false);
    });
    $('btn-win-home').addEventListener('click', function () {
      $('win-modal').classList.remove('is-open');
      showScreen('home');
      checkAndShowRestModal();
    });
    $('btn-rest-done').addEventListener('click', function () {
      clearInterval(restTimer);
      $('rest-modal').classList.remove('is-open');
      AudioFX.playClick();
    });

    // Vocab Manager events
    $('level-chips').addEventListener('click', function (e) {
      var groupBtn = e.target.closest('[data-group-id]');
      if (groupBtn) {
        var groupId = groupBtn.getAttribute('data-group-id');
        var groupOk = Storage.selectLevelGroup(groupId);
        if (!groupOk) {
          showToast('至少要保留一個字庫等級喔！');
          return;
        }
        AudioFX.playClick();
        renderVocabScreen();
        return;
      }

      var btn = e.target.closest('[data-level-id]');
      if (!btn) return;
      var id = btn.getAttribute('data-level-id');
      if (id === 'custom' && Storage.getState().customWords.length === 0) {
        showToast('請先在下方新增至少一個自訂單字喔！');
        return;
      }
      var ok = Storage.toggleLevel(id);
      if (!ok) {
        showToast('至少要保留一個字庫等級喔！');
        return;
      }
      AudioFX.playClick();
      renderVocabScreen();
    });

    $('mistake-chip-wrap').addEventListener('click', function (e) {
      if (e.target.closest('#btn-toggle-mistakes')) {
        var cur = Storage.getState().practiceMistakesOnly;
        if (!cur && Storage.getMistakeWords().length === 0) {
          showToast('太厲害了，目前沒有錯題紀錄！');
          return;
        }
        Storage.setPracticeMistakesOnly(!cur);
        AudioFX.playClick();
        renderVocabScreen();
      } else if (e.target.closest('#btn-clear-mistakes')) {
        Storage.clearMistakes();
        showToast('已清空錯題紀錄');
        renderVocabScreen();
      }
    });

    $('category-chips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cat]');
      if (!btn) return;
      Storage.setCategory(btn.getAttribute('data-cat'));
      AudioFX.playClick();
      renderVocabScreen();
    });

    function bindSegmentedSetting(id, key, parseFn) {
      $(id).addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-val]');
        if (!btn) return;
        var patch = {};
        patch[key] = parseFn(btn.getAttribute('data-val'));
        Storage.updateSettings(patch);
        AudioFX.playClick();
        syncSettingsSegmented();
      });
    }

    bindSegmentedSetting('set-emoji-hint', 'showEmojiHint', function (v) { return v === 'true'; });
    bindSegmentedSetting('set-speech-rate', 'speechRate', parseFloat);
    bindSegmentedSetting('set-pair-count', 'pairCount', function (v) { return parseInt(v, 10); });
    bindSegmentedSetting('set-spell-decoys', 'spellDecoys', function (v) { return parseInt(v, 10); });
    bindSegmentedSetting('set-rest-interval', 'restInterval', function (v) { return parseInt(v, 10); });

    $('custom-word-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var en = $('input-custom-en').value;
      var zh = $('input-custom-zh').value;
      var emoji = $('input-custom-emoji').value;
      var res = Storage.addCustomWord(en, zh, emoji);
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      $('input-custom-en').value = '';
      $('input-custom-zh').value = '';
      $('input-custom-emoji').value = '';
      if (Storage.getState().selectedLevels.indexOf('custom') === -1) {
        Storage.toggleLevel('custom');
      }
      AudioFX.playMatch();
      showToast('已新增「' + res.entry.en + ' = ' + res.entry.zh + '」並啟用自訂字庫！');
      renderVocabScreen();
    });

    $('btn-bulk-import').addEventListener('click', function () {
      var text = $('input-bulk-words').value;
      var res = Storage.bulkImportCustomWords(text);
      if (res.added > 0 && Storage.getState().selectedLevels.indexOf('custom') === -1) {
        Storage.toggleLevel('custom');
      }
      AudioFX.playClick();
      showToast('匯入完成：成功 ' + res.added + ' 字，略過 ' + res.skipped + ' 行');
      if (res.added > 0) $('input-bulk-words').value = '';
      renderVocabScreen();
    });

    $('btn-export-json').addEventListener('click', function () {
      var list = Storage.getState().customWords;
      var blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'star-vocab-custom-words.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('已匯出 ' + list.length + ' 個自訂單字');
    });

    $('input-import-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '[]'));
          var res = Storage.importCustomWordsArray(parsed);
          if (res.added > 0 && Storage.getState().selectedLevels.indexOf('custom') === -1) {
            Storage.toggleLevel('custom');
          }
          showToast('JSON 匯入成功 ' + res.added + ' 字（略過 ' + res.skipped + ' 筆）');
          renderVocabScreen();
        } catch (err) {
          showToast('JSON 格式不正確，請確認檔案內容');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('custom-words-list').addEventListener('click', function (e) {
      var speakBtn = e.target.closest('.js-speak-custom');
      if (speakBtn) {
        AudioFX.speakEn(speakBtn.getAttribute('data-en'));
        return;
      }
      var delBtn = e.target.closest('.js-del-custom');
      if (delBtn) {
        Storage.deleteCustomWord(delBtn.getAttribute('data-id'));
        AudioFX.playClick();
        renderVocabScreen();
      }
    });

    $('custom-reward-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('input-reward-title').value;
      var cost = $('input-reward-cost').value;
      var emoji = $('input-reward-emoji').value;
      var res = Storage.addReward(title, cost, emoji);
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      $('input-reward-title').value = '';
      $('input-reward-cost').value = '';
      $('input-reward-emoji').value = '';
      AudioFX.playMatch();
      showToast('🎁 已新增獎勵「' + res.reward.title + '」!');
      renderVocabScreen();
    });

    $('manage-rewards-list').addEventListener('click', function (e) {
      var delBtn = e.target.closest('.js-del-reward');
      if (!delBtn) return;
      Storage.deleteReward(delBtn.getAttribute('data-id'));
      AudioFX.playClick();
      renderVocabScreen();
    });

    // Word Dex events
    $('dex-filter-chips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-dex-filter]');
      if (!btn) return;
      dexFilter = btn.getAttribute('data-dex-filter');
      dexVisibleLimit = 80;
      AudioFX.playClick();
      renderDexScreen();
    });
    $('dex-search').addEventListener('input', function () {
      dexVisibleLimit = 80;
      renderDexScreen();
    });
    $('dex-more-wrap').addEventListener('click', function (e) {
      if (!e.target.closest('#btn-dex-more')) return;
      dexVisibleLimit += 80;
      AudioFX.playClick();
      renderDexScreen();
    });
    $('dex-grid').addEventListener('click', function (e) {
      var card = e.target.closest('[data-speak-en]');
      if (!card) return;
      AudioFX.speakEn(card.getAttribute('data-speak-en'));
    });

    // Space Base events
    $('rewards-shop-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.js-redeem-reward');
      if (!btn) return;
      var res = Storage.redeemReward(btn.getAttribute('data-id'));
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      AudioFX.playWin();
      showToast('🎟️ 兌換成功！快把「' + res.coupon.title + '」拿給 Peter 爸爸看吧！');
      renderBaseScreen();
    });
    $('redeemed-coupons-list').addEventListener('click', function (e) {
      var toggleBtn = e.target.closest('.js-toggle-coupon');
      if (toggleBtn) {
        Storage.toggleCouponUsed(toggleBtn.getAttribute('data-uid'));
        AudioFX.playClick();
        renderBaseScreen();
        return;
      }
      var delBtn = e.target.closest('.js-del-coupon');
      if (delBtn) {
        Storage.deleteCoupon(delBtn.getAttribute('data-uid'));
        AudioFX.playClick();
        renderBaseScreen();
      }
    });
    $('rockets-shop-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.js-buy-rocket');
      if (!btn) return;
      var res = Storage.unlockAndEquipRocket(btn.getAttribute('data-id'));
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      AudioFX.playUnlock();
      showToast(res.unlocked ? '🎉 解鎖並裝備新火箭！' : '🚀 已切換火箭塗裝！');
      renderBaseScreen();
    });
    $('buddies-shop-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.js-buy-buddy');
      if (!btn) return;
      var res = Storage.unlockAndEquipBuddy(btn.getAttribute('data-id'));
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      AudioFX.playUnlock();
      showToast(res.unlocked ? '🎉 新夥伴加入太空隊！' : '👨‍🚀 已切換出勤夥伴！');
      renderBaseScreen();
    });
  }

  function init() {
    initStarfield();
    bindEvents();
    renderHome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
