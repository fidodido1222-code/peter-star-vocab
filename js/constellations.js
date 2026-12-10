(function (global) {
  'use strict';

  var StarQuest = global.StarQuest || (global.StarQuest = {});

  StarQuest.CONSTELLATIONS = [
    {
      id: 'space_cat',
      name: '太空貓座',
      emoji: '🐱',
      color: '#70E4FF',
      lore: '會用鬍鬚偵測英文單字能量的小貓星座！',
      stars: [
        { x: 96, y: 30 },
        { x: 118, y: 52 },
        { x: 168, y: 52 },
        { x: 192, y: 28 },
        { x: 204, y: 74 },
        { x: 145, y: 92 },
        { x: 90, y: 78 },
        { x: 238, y: 102 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 0],
        [4, 7]
      ]
    },
    {
      id: 'rocket_dino',
      name: '火箭恐龍座',
      emoji: '🦕',
      color: '#6EE7B7',
      lore: '背上裝著迷你推進器，最愛吃星星餅乾的恐龍！',
      stars: [
        { x: 74, y: 42 },
        { x: 104, y: 32 },
        { x: 122, y: 64 },
        { x: 170, y: 68 },
        { x: 214, y: 84 },
        { x: 248, y: 102 },
        { x: 174, y: 104 },
        { x: 126, y: 104 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [3, 6],
        [2, 7]
      ]
    },
    {
      id: 'galaxy_whale',
      name: '銀河鯨魚座',
      emoji: '🐳',
      color: '#38BDF8',
      lore: '在星雲海裡優雅游動，噴出閃亮字母泡泡的鯨魚！',
      stars: [
        { x: 66, y: 72 },
        { x: 108, y: 44 },
        { x: 162, y: 42 },
        { x: 208, y: 66 },
        { x: 252, y: 46 },
        { x: 254, y: 94 },
        { x: 164, y: 96 },
        { x: 104, y: 96 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [3, 5],
        [3, 6],
        [6, 7],
        [7, 0]
      ]
    },
    {
      id: 'moon_bunny',
      name: '月球玉兔座',
      emoji: '🐰',
      color: '#F9A8D4',
      lore: '住在月亮旁邊，每天聽小朋友唸單字的小兔子！',
      stars: [
        { x: 124, y: 20 },
        { x: 138, y: 54 },
        { x: 172, y: 20 },
        { x: 162, y: 56 },
        { x: 186, y: 86 },
        { x: 150, y: 108 },
        { x: 114, y: 88 },
        { x: 220, y: 96 }
      ],
      edges: [
        [0, 1],
        [1, 3],
        [3, 2],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 1],
        [4, 7]
      ]
    },
    {
      id: 'star_ship',
      name: '星際飛船座',
      emoji: '🚀',
      color: '#FBBF24',
      lore: '專屬於小小探險家的黃金旗艦星座！',
      stars: [
        { x: 160, y: 18 },
        { x: 190, y: 48 },
        { x: 194, y: 86 },
        { x: 226, y: 106 },
        { x: 160, y: 100 },
        { x: 94, y: 106 },
        { x: 126, y: 86 },
        { x: 130, y: 48 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [2, 4],
        [4, 6],
        [6, 5],
        [6, 7],
        [7, 0]
      ]
    },
    {
      id: 'cosmic_dolphin',
      name: '宇宙海豚座',
      emoji: '🐬',
      color: '#60A5FA',
      lore: '喜歡跳過流星弧線的快樂海豚星座！',
      stars: [
        { x: 64, y: 84 },
        { x: 98, y: 52 },
        { x: 146, y: 32 },
        { x: 196, y: 42 },
        { x: 236, y: 68 },
        { x: 262, y: 90 },
        { x: 176, y: 76 },
        { x: 128, y: 74 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [4, 6],
        [6, 7],
        [7, 0]
      ]
    },
    {
      id: 'bright_crown',
      name: '閃亮王冠座',
      emoji: '👑',
      color: '#FDE047',
      lore: '集滿所有配對寶石就會閃閃發光的榮耀王冠！',
      stars: [
        { x: 74, y: 44 },
        { x: 116, y: 68 },
        { x: 160, y: 26 },
        { x: 204, y: 68 },
        { x: 246, y: 44 },
        { x: 230, y: 102 },
        { x: 160, y: 102 },
        { x: 90, y: 102 }
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 0]
      ]
    },
    {
      id: 'happy_alien',
      name: '微笑外星座',
      emoji: '👽',
      color: '#A78BFA',
      lore: '來自泡泡星系的友善外星小夥伴，每天跟你打招呼！',
      stars: [
        { x: 160, y: 20 },
        { x: 114, y: 46 },
        { x: 206, y: 46 },
        { x: 96, y: 80 },
        { x: 224, y: 80 },
        { x: 132, y: 106 },
        { x: 188, y: 106 },
        { x: 160, y: 74 }
      ],
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 4],
        [3, 5],
        [4, 6],
        [5, 6],
        [1, 7],
        [2, 7]
      ]
    }
  ];

  /**
   * Renders an interactive SVG of the constellation scaled to `totalStars` (4..8).
   */
  StarQuest.renderConstellationSVG = function (constellation, litCount, totalStars) {
    var count = Math.max(2, Math.min(constellation.stars.length, totalStars || constellation.stars.length));
    var stars = constellation.stars.slice(0, count);
    var lit = Math.max(0, Math.min(count, litCount || 0));
    var complete = lit >= count;
    var color = constellation.color || '#70E4FF';
    var uid = constellation.id + '_' + count;

    var guideLines = [];
    var activeLines = [];

    for (var i = 0; i < constellation.edges.length; i++) {
      var edge = constellation.edges[i];
      var a = edge[0];
      var b = edge[1];
      if (a >= count || b >= count) continue;
      var sa = stars[a];
      var sb = stars[b];
      guideLines.push(
        '<line x1="' + sa.x + '" y1="' + sa.y + '" x2="' + sb.x + '" y2="' + sb.y +
        '" stroke="rgba(148, 163, 184, 0.25)" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" />'
      );
      if (a < lit && b < lit) {
        activeLines.push(
          '<line x1="' + sa.x + '" y1="' + sa.y + '" x2="' + sb.x + '" y2="' + sb.y +
          '" stroke="' + color + '" stroke-width="3.2" stroke-linecap="round" opacity="0.92" />'
        );
      }
    }

    // Ensure sequential connection visual if subset edges are sparse
    if (count < constellation.stars.length) {
      for (var k = 0; k < count - 1; k++) {
        var alreadyConnected = constellation.edges.some(function (e) {
          return (e[0] === k && e[1] === k + 1) || (e[1] === k && e[0] === k + 1);
        });
        if (!alreadyConnected) {
          var p1 = stars[k];
          var p2 = stars[k + 1];
          guideLines.push(
            '<line x1="' + p1.x + '" y1="' + p1.y + '" x2="' + p2.x + '" y2="' + p2.y +
            '" stroke="rgba(148, 163, 184, 0.2)" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" />'
          );
          if (k < lit && k + 1 < lit) {
            activeLines.push(
              '<line x1="' + p1.x + '" y1="' + p1.y + '" x2="' + p2.x + '" y2="' + p2.y +
              '" stroke="' + color + '" stroke-width="3" stroke-linecap="round" opacity="0.88" />'
            );
          }
        }
      }
    }

    var starNodes = stars.map(function (pt, idx) {
      var isLit = idx < lit;
      if (isLit) {
        return (
          '<g class="star-node is-lit">' +
            '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="' + (complete ? 13 : 10) + '" fill="' + color + '" opacity="0.24" />' +
            '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="5.2" fill="#FFFBEB" stroke="' + color + '" stroke-width="2.2" />' +
          '</g>'
        );
      }
      return (
        '<g class="star-node">' +
          '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="4" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />' +
        '</g>'
      );
    });

    return (
      '<svg class="constellation-svg ' + (complete ? 'is-complete' : '') + '" viewBox="0 0 320 126" role="img" aria-label="' + constellation.name + '">' +
        '<defs>' +
          '<filter id="glow_' + uid + '" x="-30%" y="-30%" width="160%" height="160%">' +
            '<feGaussianBlur stdDeviation="2.5" result="blur"/>' +
            '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        '<g>' + guideLines.join('') + '</g>' +
        '<g filter="url(#glow_' + uid + ')">' + activeLines.join('') + '</g>' +
        '<g>' + starNodes.join('') + '</g>' +
      '</svg>'
    );
  };
})(window);
