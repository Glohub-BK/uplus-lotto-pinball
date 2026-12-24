// Built-in Charming Illustrated Avatar Generator + Photo Resizer (100% offline self-contained)
(function (global) {
  const BALL_COLORS = [
    '#22d3ee', '#f43f5e', '#fbbf24', '#a855f7', '#a3e635',
    '#fb923c', '#38bdf8', '#ec4899', '#34d399', '#facc15',
    '#818cf8', '#f87171', '#2dd4bf', '#c084fc', '#fb7185'
  ];

  const DEFAULT_CAST = [
    { name: '민수', color: '#22d3ee', bg: ['#0ea5e9', '#1e3a8a'], skin: '#ffdbbe', hair: '#1e293b', style: 'headset', shirt: '#06b6d4' },
    { name: '지은', color: '#f43f5e', bg: ['#fb7185', '#9f1239'], skin: '#ffe0c8', hair: '#3b1f1a', style: 'starclip', shirt: '#f43f5e' },
    { name: '도윤', color: '#fbbf24', bg: ['#f59e0b', '#78350f'], skin: '#f5cfa8', hair: '#0f172a', style: 'sunglass', shirt: '#fbbf24' },
    { name: '서연', color: '#a855f7', bg: ['#c084fc', '#581c87'], skin: '#ffe4cf', hair: '#4a2511', style: 'beret', shirt: '#a855f7' },
    { name: '하준', color: '#a3e635', bg: ['#84cc16', '#365314'], skin: '#f8d2b0', hair: '#1e1b4b', style: 'cap', shirt: '#65a30d' },
    { name: '유진', color: '#fb923c', bg: ['#fb923c', '#9a3412'], skin: '#ffdfc4', hair: '#5c2d16', style: 'cat', shirt: '#ea580c' },
    { name: '시우', color: '#38bdf8', bg: ['#38bdf8', '#0c4a6e'], skin: '#f7d6ba', hair: '#1f2937', style: 'glasses', shirt: '#0284c7' },
    { name: '채원', color: '#ec4899', bg: ['#f472b6', '#831843'], skin: '#ffe4d1', hair: '#2e1a16', style: 'ribbon', shirt: '#db2777' },
    { name: '건우', color: '#facc15', bg: ['#eab308', '#713f12'], skin: '#f6d0ab', hair: '#1e293b', style: 'crown', shirt: '#ca8a04' },
    { name: '다은', color: '#34d399', bg: ['#34d399', '#065f46'], skin: '#ffe2c9', hair: '#451a03', style: 'flower', shirt: '#10b981' },
    { name: '현우', color: '#818cf8', bg: ['#818cf8', '#312e81'], skin: '#f5cfa8', hair: '#111827', style: 'spiky', shirt: '#6366f1' },
    { name: '수빈', color: '#fb7185', bg: ['#fda4af', '#881337'], skin: '#ffe5d4', hair: '#3b2016', style: 'bun', shirt: '#e11d48' },
    { name: '태양', color: '#f97316', bg: ['#fdba74', '#9a3412'], skin: '#f1c79d', hair: '#1c1917', style: 'headband', shirt: '#ea580c' },
    { name: '소율', color: '#2dd4bf', bg: ['#5eead4', '#115e59'], skin: '#ffe1c6', hair: '#4a2c1d', style: 'starclip', shirt: '#14b8a6' },
    { name: '준서', color: '#60a5fa', bg: ['#93c5fd', '#1e40af'], skin: '#f6d1ae', hair: '#0f172a', style: 'glasses', shirt: '#2563eb' },
    { name: '예린', color: '#e879f9', bg: ['#f0abfc', '#701a75'], skin: '#ffe5d0', hair: '#3d2218', style: 'ribbon', shirt: '#c026d3' },
    { name: '지호', color: '#4ade80', bg: ['#86efac', '#166534'], skin: '#f5cca6', hair: '#1e293b', style: 'cap', shirt: '#16a34a' },
    { name: '나연', color: '#fde047', bg: ['#fef08a', '#854d0e'], skin: '#ffe3ca', hair: '#4c2614', style: 'flower', shirt: '#eab308' }
  ];

  function drawAvatarDataUrl(spec) {
    const size = 160;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    // Vibrant gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, spec.bg[0]);
    grad.addColorStop(1, spec.bg[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Soft radial glow behind character
    const glow = ctx.createRadialGradient(80, 74, 12, 80, 74, 72);
    glow.addColorStop(0, 'rgba(255,255,255,0.34)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Subtle sparkles
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath(); ctx.arc(26, 30, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(136, 36, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(130, 126, 6, 0, Math.PI * 2); ctx.fill();

    // Shoulders / Shirt
    ctx.fillStyle = spec.shirt;
    ctx.beginPath();
    ctx.ellipse(80, 152, 54, 38, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(80, 122, 16, 0, Math.PI);
    ctx.fill();

    // Back hair for long styles
    if (['starclip', 'beret', 'ribbon', 'flower', 'cat', 'bun'].includes(spec.style)) {
      ctx.fillStyle = spec.hair;
      ctx.beginPath();
      ctx.ellipse(80, 92, 46, 44, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neck
    ctx.fillStyle = spec.skin;
    ctx.fillRect(70, 104, 20, 22);

    // Ears
    ctx.fillStyle = spec.skin;
    ctx.beginPath(); ctx.arc(41, 84, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(119, 84, 10, 0, Math.PI * 2); ctx.fill();

    // Face
    ctx.fillStyle = spec.skin;
    ctx.beginPath();
    ctx.arc(80, 82, 39, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    ctx.beginPath(); ctx.ellipse(57, 92, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(103, 92, 8, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes
    if (spec.style === 'sunglass') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(47, 70, 30, 18, 6);
      ctx.roundRect(83, 70, 30, 18, 6);
      ctx.fill();
      ctx.fillRect(74, 75, 12, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(52, 73, 12, 4);
      ctx.fillRect(88, 73, 12, 4);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(64, 80, 5.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(96, 80, 5.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(62, 78, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(94, 78, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    if (spec.style === 'glasses') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(64, 80, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(96, 80, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(77, 80); ctx.lineTo(83, 80); ctx.stroke();
    }

    // Happy smile
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(80, 92, 11, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    // Front hair bangs
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.arc(80, 74, 41, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(98, 60, 80, 68);
    ctx.quadraticCurveTo(60, 60, 39, 74);
    ctx.fill();

    // Accessories by style
    if (spec.style === 'headset') {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(80, 76, 44, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath(); ctx.roundRect(30, 68, 14, 28, 6); ctx.fill();
      ctx.beginPath(); ctx.roundRect(116, 68, 14, 28, 6); ctx.fill();
    } else if (spec.style === 'starclip') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(107, 57, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(105, 55, 3, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'beret') {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.ellipse(76, 44, 40, 16, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(72, 24, 6, 10);
    } else if (spec.style === 'cap') {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(80, 56, 40, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.ellipse(98, 56, 30, 8, 0.08, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'cat') {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(42, 56); ctx.lineTo(50, 22); ctx.lineTo(68, 46); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(118, 56); ctx.lineTo(110, 22); ctx.lineTo(92, 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.moveTo(48, 50); ctx.lineTo(52, 32); ctx.lineTo(62, 46); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(112, 50); ctx.lineTo(108, 32); ctx.lineTo(98, 46); ctx.closePath(); ctx.fill();
    } else if (spec.style === 'ribbon') {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath(); ctx.moveTo(80, 38); ctx.lineTo(54, 24); ctx.lineTo(58, 48); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(80, 38); ctx.lineTo(106, 24); ctx.lineTo(102, 48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.arc(80, 38, 7, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'crown') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(52, 46); ctx.lineTo(56, 20); ctx.lineTo(70, 36);
      ctx.lineTo(80, 16); ctx.lineTo(90, 36); ctx.lineTo(104, 20);
      ctx.lineTo(108, 46); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(80, 34, 4, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'flower') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.fillStyle = '#fdf2f8';
        ctx.beginPath();
        ctx.arc(108 + Math.cos(a) * 9, 54 + Math.sin(a) * 9, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(108, 54, 5.5, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'spiky') {
      ctx.fillStyle = spec.hair;
      ctx.beginPath();
      ctx.moveTo(46, 56); ctx.lineTo(56, 24); ctx.lineTo(72, 46);
      ctx.lineTo(84, 18); ctx.lineTo(96, 46); ctx.lineTo(114, 28);
      ctx.lineTo(114, 58); ctx.closePath();
      ctx.fill();
    } else if (spec.style === 'bun') {
      ctx.fillStyle = spec.hair;
      ctx.beginPath(); ctx.arc(44, 42, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(116, 42, 16, 0, Math.PI * 2); ctx.fill();
    } else if (spec.style === 'headband') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(40, 52, 80, 11);
    }

    return c.toDataURL('image/png');
  }

  function makeDefaultAvatarForIndex(idx, customName) {
    const spec = DEFAULT_CAST[idx % DEFAULT_CAST.length];
    return {
      name: customName || spec.name,
      color: BALL_COLORS[idx % BALL_COLORS.length],
      photo: drawAvatarDataUrl(spec),
    };
  }

  function getDefaultParticipants(count = 10) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const spec = DEFAULT_CAST[i % DEFAULT_CAST.length];
      const suffix = i >= DEFAULT_CAST.length ? ` ${Math.floor(i / DEFAULT_CAST.length) + 1}` : '';
      list.push({
        id: 'p_' + Date.now() + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
        name: spec.name + suffix,
        color: spec.color || BALL_COLORS[i % BALL_COLORS.length],
        count: 1,
        photo: drawAvatarDataUrl(spec),
      });
    }
    return list;
  }

  // Resize & center-crop uploaded image file into crisp 160x160 JPEG Data URL
  function processPhotoFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  global.AvatarLib = {
    BALL_COLORS,
    getDefaultParticipants,
    makeDefaultAvatarForIndex,
    processPhotoFile,
  };
})(window);
