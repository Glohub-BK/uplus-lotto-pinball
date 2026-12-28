// Built-in Executive Team Badge & Custom Capsule Avatar Generator + High-DPI Photo Resizer
(function (global) {
  const FONT_STACK = "'Microsoft GothicNeo', 'Microsoft 고딕Neo', sans-serif";

  const BALL_COLORS = [
    '#14be8b', '#fbbf24', '#f43f5e', '#fb923c', '#ec4899',
    '#38bdf8', '#a3e635', '#22d3ee', '#a855f7', '#34d399',
    '#facc15', '#818cf8', '#f87171', '#2dd4bf', '#c084fc'
  ];

  const BADGE_PALETTES = [
    { bg1: '#22d3ee', bg2: '#1e3a8a', pill: '#0284c7' },
    { bg1: '#e6007e', bg2: '#3b0764', pill: '#e6007e' },
    { bg1: '#f59e0b', bg2: '#78350f', pill: '#d97706' },
    { bg1: '#a855f7', bg2: '#2e1065', pill: '#7c3aed' },
    { bg1: '#10b981', bg2: '#064e3b', pill: '#059669' },
    { bg1: '#fb923c', bg2: '#7c2d12', pill: '#ea580c' },
    { bg1: '#38bdf8', bg2: '#0c4a6e', pill: '#0284c7' },
    { bg1: '#f43f5e', bg2: '#881337', pill: '#e11d48' },
    { bg1: '#84cc16', bg2: '#365314', pill: '#65a30d' },
    { bg1: '#818cf8', bg2: '#312e81', pill: '#4f46e5' },
  ];

  function drawBadgeDataUrl(nameText, topLabel = 'CUSTOM', bottomLabel = 'PLAYER', paletteIdx = 0) {
    const size = 280;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const pal = BADGE_PALETTES[paletteIdx % BADGE_PALETTES.length];

    const grad = ctx.createRadialGradient(size * 0.40, size * 0.34, 18, size * 0.5, size * 0.5, size * 0.78);
    grad.addColorStop(0, pal.bg1);
    grad.addColorStop(0.62, pal.bg2);
    grad.addColorStop(1, '#0c1126');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 18, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = 'rgba(253,224,71,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 30, 0, Math.PI * 2); ctx.stroke();

    // Subtle crest silhouette
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.arc(size / 2, 86, 32, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(size / 2, 194, 70, Math.PI, Math.PI * 2); ctx.fill();

    // Top chip
    if (topLabel) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(58, 44, size - 116, 38, 19); ctx.fill(); ctx.stroke();
      ctx.font = `800 22px ${FONT_STACK}`;
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(topLabel).slice(0, 8), size / 2, 64);
    }

    // Center name
    const cleanCore = String(nameText || '참가자').trim() || '참가자';
    const mainFont = cleanCore.length > 5 ? 36 : cleanCore.length > 3 ? 44 : 54;
    ctx.font = `900 ${mainFont}px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(10, 12, 28, 0.65)';
    ctx.fillText(cleanCore.slice(0, 7), size / 2 + 2, 145);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(cleanCore.slice(0, 7), size / 2, 143);

    // Bottom chip
    if (bottomLabel) {
      ctx.fillStyle = pal.pill;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(66, 188, size - 132, 36, 18); ctx.fill(); ctx.stroke();
      ctx.font = `800 20px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(bottomLabel).slice(0, 8), size / 2, 207);
    }

    return c.toDataURL('image/jpeg', 0.90);
  }

  function makeDefaultAvatarForIndex(idx, customName, topLabel = 'CUSTOM', bottomLabel = 'PLAYER') {
    const nm = customName || `참가자 ${idx + 1}`;
    return {
      name: nm,
      color: BALL_COLORS[idx % BALL_COLORS.length],
      photo: drawBadgeDataUrl(nm, topLabel, bottomLabel, idx),
    };
  }

  function getCustomStarterParticipants(count = 6) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const nm = `참가자 ${i + 1}`;
      const av = makeDefaultAvatarForIndex(i, nm, `NO.${String(i + 1).padStart(2, '0')}`, 'CUSTOM');
      list.push({
        id: 'cust_' + (i + 1) + '_' + Math.random().toString(36).slice(2, 6),
        name: nm,
        sub: '커스텀 참가자',
        marbleLabel: nm,
        winnerOrg: '커스텀 추첨',
        winnerDisplay: nm,
        color: av.color,
        count: 1,
        photo: av.photo,
      });
    }
    return list;
  }

  // Resize & portrait-aware crop uploaded image file into crisp 280x280 JPEG Data URL
  function processPhotoFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const size = 280;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = img.height > img.width
            ? Math.max(0, Math.round((img.height - minSide) * 0.18))
            : (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.90));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  global.AvatarLib = {
    BALL_COLORS,
    drawBadgeDataUrl,
    makeDefaultAvatarForIndex,
    getCustomStarterParticipants,
    getDefaultParticipants: getCustomStarterParticipants,
    processPhotoFile,
  };
})(window);
