(function (global) {
  'use strict';

  var StarQuest = global.StarQuest || (global.StarQuest = {});

  StarQuest.LEVEL_GROUPS = [
    {
      id: 'elem',
      label: '🌱 國小字庫（教育部基本字彙）',
      levels: ['g2', 'g34', 'g56']
    },
    {
      id: 'jh',
      label: '📘 國中字庫（基礎 1200 字＋會考）',
      levels: ['jh7', 'jh8', 'jh9']
    },
    {
      id: 'sh',
      label: '🎓 高中字庫（學測 Level 3～5 核心）',
      levels: ['sh3', 'sh4', 'sh5']
    }
  ];

  StarQuest.VOCAB_LEVELS = [
    {
      id: 'g2',
      group: 'elem',
      label: '國小 2 年級',
      shortLabel: '小二啟蒙',
      badgeColor: '#38BDF8',
      description: '數字、顏色、動物、身體、家庭與基礎生活動詞'
    },
    {
      id: 'g34',
      group: 'elem',
      label: '國小 3～4 年級',
      shortLabel: '小三四',
      badgeColor: '#34D399',
      description: '星期月份、校園日常、飲食衣物與常用形容詞'
    },
    {
      id: 'g56',
      group: 'elem',
      label: '國小 5～6 年級',
      shortLabel: '小五六',
      badgeColor: '#FBBF24',
      description: '高年級核心單字、職業場所與自然科學探索'
    },
    {
      id: 'jh7',
      group: 'jh',
      label: '國中七年級',
      shortLabel: '國七',
      badgeColor: '#818CF8',
      description: '國中基礎生活交際、日常事物與基本動詞'
    },
    {
      id: 'jh8',
      group: 'jh',
      label: '國中八年級',
      shortLabel: '國八',
      badgeColor: '#A78BFA',
      description: '國中進階閱讀、健康自然與常用生活詞彙'
    },
    {
      id: 'jh9',
      group: 'jh',
      label: '國中九年級',
      shortLabel: '國九',
      badgeColor: '#C084FC',
      description: '會考核心高頻字彙、抽象概念與社會自然詞語'
    },
    {
      id: 'sh3',
      group: 'sh',
      label: '高中 Level 3',
      shortLabel: '高Level 3',
      badgeColor: '#F472B6',
      description: '學測基礎轉進階高頻單字與實用動詞形容詞'
    },
    {
      id: 'sh4',
      group: 'sh',
      label: '高中 Level 4',
      shortLabel: '高Level 4',
      badgeColor: '#FB7185',
      description: '學測閱讀核心單字、人文科普與邏輯動詞'
    },
    {
      id: 'sh5',
      group: 'sh',
      label: '高中 Level 5',
      shortLabel: '高Level 5',
      badgeColor: '#F59E0B',
      description: '學測高分關鍵詞彙、學術與抽象思考精選'
    }
  ];

  StarQuest.CATEGORIES = [
    '動物',
    '食物',
    '顏色數字',
    '身體家庭',
    '自然太空',
    '生活日常',
    '校園人物',
    '動作形容',
    '社會科技',
    '進階核心'
  ];

  StarQuest.CATEGORY_EMOJI = {
    '動物': '🐾',
    '食物': '🍽️',
    '顏色數字': '🎨',
    '身體家庭': '👨‍👩‍👧',
    '自然太空': '🌌',
    '生活日常': '🏠',
    '校園人物': '🎓',
    '動作形容': '⚡',
    '社會科技': '🛰️',
    '進階核心': '💎'
  };

  StarQuest.BUILTIN_VOCAB = [];

  StarQuest.registerVocab = function (levelId, rows) {
    if (!Array.isArray(rows)) return;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || row.length < 3) continue;
      var en = String(row[0] || '').trim().toLowerCase();
      var zh = String(row[1] || '').trim();
      var category = String(row[2] || '').trim() || '進階核心';
      var emoji = row[3] ? String(row[3]).trim() : (StarQuest.CATEGORY_EMOJI[category] || '🌟');
      if (!en || !zh) continue;
      StarQuest.BUILTIN_VOCAB.push({
        id: levelId + '_' + en,
        en: en,
        zh: zh,
        emoji: emoji,
        level: levelId,
        category: category
      });
    }
  };
})(window);
