// Unified 3-Mode Arcade Pinball Controller: kickoff81 | leaders7 | custom
(function () {
  const params = new URLSearchParams(window.location.search);
  const rawMode = (params.get('mode') || window.PINBALL_FORCE_MODE || 'kickoff81').toLowerCase();
  const APP_MODE = (rawMode === 'leaders7' || rawMode === '7teams')
    ? 'leaders7'
    : (rawMode === 'custom' ? 'custom' : 'kickoff81');

  const MODE_META = {
    kickoff81: {
      storageKey: 'uplus_pinball_v2_kickoff81',
      title: '2027 강남영업담당 시무식 81인 3D 구슬 추첨기 · D:TAIL 강남',
      badge: 'STAGE 01 · KICKOFF 81',
      headerTitle: '강남영업담당 시무식 81인 3D 추첨기',
      idleChip: '🏁 2027 D:TAIL 강남 · 시무식 81인 전체 추첨',
      idleHeading: '행운의 1등 주인공은 누구일까요?',
      idleDesc: '강남영업담당 <strong>마케터·구성원 61인과 직영점장 20인</strong>의 사진·이름이 담긴 3D 구슬들이 지그재그 통로, 물레방아, 순간이동, 톱날 부활, 1등↔꼴등 교체와 최후의 회전 차단기를 뚫고 <strong>가장 먼저 1등으로 골인</strong>하면 당첨됩니다!',
      heroEditLabel: '📸 참가자·사진 편집',
      tabLabel: '참가자',
      rankTitle: '🏆 실시간 순위',
      searchPlaceholder: '🔍 이름 또는 소속팀 · 직영점 빠른 검색...',
      dropzoneHint: '여기에 사진을 드래그해서 놓으면 공이 바로 추가됩니다! (개별 공 사진 클릭으로도 변경 가능)',
      resetLabel: '강남영업담당 시무식 전체 81인 명단으로 복원',
      ribbonFirst: '🎉 2027 강남영업담당 시무식 · 1등 최종 당첨 축하합니다! 🎉',
      presets: [
        { id: 'all', label: '전체 81인' },
        { id: 'marketer', label: '마케터 61인' },
        { id: 'manager', label: '점장 20인' },
      ],
      defaultPreset: 'all',
    },
    leaders7: {
      storageKey: 'uplus_pinball_v2_leaders7',
      photoMapKey: 'uplus_pinball_v2_leaders7_photos',
      title: '2027 강남영업담당 7대 영업팀장 3D 구슬 추첨기 · D:TAIL 강남',
      badge: 'STAGE 02 · 7 LEADERS',
      headerTitle: '강남영업담당 7개 영업팀장 3D 추첨기',
      idleChip: '🏁 2027 D:TAIL 강남 · 7개 영업팀 스페셜 추첨',
      idleHeading: '행운의 1등 영업팀장님은 누구일까요?',
      idleDesc: '강남영업담당 <strong>7개 소매영업팀(경인 · 남부 · 서초 · 수원 · 안산 · 인천 · 평택)</strong> 영업팀장 구슬들이 지그재그 통로, 물레방아, 순간이동, 톱날 부활, 1등↔꼴등 교체와 최후의 회전 차단기를 뚫고 <strong>가장 먼저 1등으로 골인</strong>하면 최종 당첨됩니다!',
      heroEditLabel: '📸 팀장 프로필·사진 관리',
      tabLabel: '영업팀',
      rankTitle: '🏆 7개 영업팀 실시간 순위',
      searchPlaceholder: '🔍 영업팀명 또는 팀장님 성함 빠른 검색...',
      dropzoneHint: '각 영업팀장의 원형 이미지(또는 [📸 사진] 버튼)를 클릭하면 실사 사진으로 바로 교체·저장됩니다!',
      resetLabel: '강남영업담당 7개 영업팀장 기본 명단으로 복원',
      ribbonFirst: '🎉 2027 강남영업담당 7개 영업팀 · 최종 당첨 축하합니다! 🎉',
      presets: [
        { id: '7teams', label: '7개 영업팀장 (7인)' },
      ],
      defaultPreset: '7teams',
    },
    custom: {
      storageKey: 'uplus_pinball_v2_custom',
      title: '2027 D:TAIL 강남 커스텀 자유 추첨 3D 핀볼',
      badge: 'STAGE 03 · CUSTOM LAB',
      headerTitle: '커스텀 자유 추첨 3D 통로 구슬 추첨기',
      idleChip: '🎲 FREE SANDBOX · 내 맘대로 커스텀 추첨',
      idleHeading: '원하는 명단으로 바로 추첨해 보세요!',
      idleDesc: '우측 패널에서 <strong>명단 붙여넣기(<code>이름*3</code> 가중치 지원)</strong>나 <strong>사진 드래그앤드롭</strong>으로 원하는 참가자를 자유롭게 구성하고 공정한 3D 핀볼 레이스를 시작할 수 있습니다!',
      heroEditLabel: '📝 명단·사진 바로 입력',
      tabLabel: '커스텀',
      rankTitle: '🏆 실시간 순위',
      searchPlaceholder: '🔍 커스텀 참가자 검색...',
      dropzoneHint: '사진 여러 장을 여기에 드래그해서 놓으면 파일명으로 참가자가 자동 생성됩니다!',
      resetLabel: '커스텀 기본 6인 명단으로 초기화',
      ribbonFirst: '🎉 커스텀 추첨 · 1등 최종 당첨 축하합니다! 🎉',
      presets: [
        { id: 'custom6', label: '6인 기본' },
        { id: 'custom10', label: '10인 확장' },
        { id: 'custom2', label: '2인 대결' },
      ],
      defaultPreset: 'custom6',
    },
  };

  const CFG = MODE_META[APP_MODE];
  document.title = CFG.title;
  document.body.dataset.appmode = APP_MODE;

  const audio = new window.ArcadeAudio();
  audio.setDefaultMode(APP_MODE);
  const canvas = document.getElementById('game-canvas');
  const renderer = new window.PinballRenderer(canvas);

  let customPhotoMap = APP_MODE === 'leaders7' ? loadCustomPhotoMap() : {};
  let activePreset = CFG.defaultPreset;
  let participants = loadParticipants();
  let selectedCourseId = 'zigzag-corridor';
  let winMode = 'first';
  let camMode = 'auto';
  let speedMultiplier = 1;
  let phase = 'idle';
  let focusedBallId = null;
  let currentLeaderId = null;
  let prevRankMap = new Map();
  let editingPhotoParticipantId = null;
  let participantSearchQuery = '';
  let lastRenderMetrics = { baseScale: 1, effectiveScale: 1, cw: 800, ch: 600 };

  let optCountdown = true;
  let optSlowmo = true;
  let optMinimap = true;
  let optReduceMotion = false;

  const feel = {
    trauma: 0,
    shakeTime: 0,
    decay: 2.6,
    maxOffset: 3.6,
    maxRoll: 0,
    hitStopId: 0,
    hitStopScale: 1,
    hitStopRemaining: 0,
  };

  function addTrauma(amount) {
    if (optReduceMotion || phase === 'photo_finish' || phase === 'winner') return;
    feel.trauma = Math.min(0.75, feel.trauma + amount * 0.55);
  }

  function triggerHitStop(duration = 0.036, slow = 0.22) {
    if (optReduceMotion || phase === 'photo_finish' || phase === 'winner') return;
    if (feel.hitStopRemaining > 0.01) return;
    feel.hitStopId++;
    feel.hitStopScale = slow;
    feel.hitStopRemaining = duration;
  }

  const camera = {
    x: 480,
    y: 420,
    zoom: 0.92,
    vx: 0,
    vy: 0,
    targetX: 480,
    targetY: 420,
    targetZoom: 0.92,
    smoothedFocusX: 480,
    smoothedFocusY: 420,
    shakeX: 0,
    shakeY: 0,
    shakeRoll: 0,
    directorState: 'WIDE_START',
    cycleIndex: 0,
    directorTimer: 0,
    closeupBallId: null,
    closeupReason: '',
    closeupCooldown: 0,
  };

  let world = null;
  let winnerBall = null;
  let winnerTriggerTimer = 0;
  let photoFinishTriggered = false;
  let leaderboardTick = 0;
  let lastCommentaryAt = 0;

  const el = {
    brandBadge: document.getElementById('brand-badge'),
    brandTitle: document.getElementById('brand-title'),
    idleChip: document.getElementById('idle-chip'),
    idleHeading: document.getElementById('idle-heading'),
    idleDesc: document.getElementById('idle-desc'),
    btnHeroEdit: document.getElementById('btn-hero-edit'),
    tabParticipantsLabel: document.getElementById('tab-participants-label'),
    stageRankTitle: document.getElementById('stage-rank-title'),
    presetRow: document.getElementById('preset-row'),
    syncHintBar: document.getElementById('sync-hint-bar'),
    syncStatusPill: document.getElementById('sync-status-pill'),
    participantSearch: document.getElementById('participant-search'),
    btnResetDefaults: document.getElementById('btn-reset-defaults'),
    camHud: document.getElementById('cam-hud'),
    camHudText: document.getElementById('cam-hud-text'),
    btnClearFocus: document.getElementById('btn-clear-focus'),
    commentaryBar: document.getElementById('commentary-bar'),
    commentaryIcon: document.getElementById('commentary-icon'),
    commentaryText: document.getElementById('commentary-text'),
    stageRankHud: document.getElementById('stage-rank-hud'),
    stageRankList: document.getElementById('stage-rank-list'),
    centerBanner: document.getElementById('center-banner'),
    centerBannerText: document.getElementById('center-banner-text'),
    idleOverlay: document.getElementById('idle-overlay'),
    idleCountBadge: document.getElementById('idle-count-badge'),
    idleMapBadge: document.getElementById('idle-map-badge'),
    raceControls: document.getElementById('race-controls'),
    btnSpeed: document.getElementById('btn-speed'),
    btnSound: document.getElementById('btn-sound'),
    btnReduceMotion: document.getElementById('btn-reduce-motion'),
    sidePanel: document.getElementById('side-panel'),
    tabCount: document.getElementById('tab-count'),
    participantList: document.getElementById('participant-list'),
    leaderboardList: document.getElementById('leaderboard-list'),
    lbStatusText: document.getElementById('lb-status-text'),
    lbTimer: document.getElementById('lb-timer'),
    courseCards: document.getElementById('course-cards'),
    bulkBox: document.getElementById('bulk-text-box'),
    bulkTextarea: document.getElementById('bulk-textarea'),
    photoDropzone: document.getElementById('photo-dropzone'),
    inputSinglePhoto: document.getElementById('input-single-photo'),
    inputBulkPhotos: document.getElementById('input-bulk-photos'),
    winnerModal: document.getElementById('winner-modal'),
    winnerRibbon: document.getElementById('winner-ribbon'),
    winnerPhoto: document.getElementById('winner-photo'),
    winnerName: document.getElementById('winner-name'),
    winnerOrg: document.getElementById('winner-org'),
    winnerSubtitle: document.getElementById('winner-subtitle'),
    winnerBadges: document.getElementById('winner-badges'),
    winnerPodium: document.getElementById('winner-podium'),
    confettiCanvas: document.getElementById('confetti-canvas'),
  };

  function applyModeChrome() {
    el.brandBadge.textContent = CFG.badge;
    el.brandTitle.textContent = CFG.headerTitle;
    el.idleChip.textContent = CFG.idleChip;
    el.idleHeading.textContent = CFG.idleHeading;
    el.idleDesc.innerHTML = CFG.idleDesc;
    el.btnHeroEdit.textContent = CFG.heroEditLabel;
    el.tabParticipantsLabel.textContent = CFG.tabLabel;
    el.stageRankTitle.textContent = CFG.rankTitle;
    el.participantSearch.placeholder = CFG.searchPlaceholder;
    el.photoDropzone.textContent = CFG.dropzoneHint;
    el.btnResetDefaults.textContent = CFG.resetLabel;
    el.syncHintBar.classList.toggle('hidden', APP_MODE !== 'leaders7');

    document.querySelectorAll('.mode-pill[data-appmode]').forEach((a) => {
      a.classList.toggle('active', a.dataset.appmode === APP_MODE);
    });

    // Build preset chips dynamically for this mode
    el.presetRow.innerHTML = `<span class="preset-label">프리셋:</span>`
      + CFG.presets.map((pr) => `<button class="chip-btn ${pr.id === activePreset ? 'active' : ''}" data-preset="${pr.id}">${pr.label}</button>`).join('')
      + `<button id="btn-shuffle-colors" class="chip-btn" title="공 색상 랜덤 섞기">🎨 색 섞기</button>`;

    el.presetRow.querySelectorAll('.chip-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePreset = btn.dataset.preset;
        participants = getInitialRoster(activePreset);
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      });
    });

    const shuffleBtn = document.getElementById('btn-shuffle-colors');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        const palette = [...window.AvatarLib.BALL_COLORS].sort(() => Math.random() - 0.5);
        participants.forEach((p, i) => { p.color = palette[i % palette.length]; });
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      });
    }
  }

  function loadCustomPhotoMap() {
    if (!CFG.photoMapKey) return {};
    try {
      const raw = localStorage.getItem(CFG.photoMapKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
      // Migrate from legacy key if present
      const legacy = localStorage.getItem('uplus_lotto_pinball_2027_7teams_photos_v1');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveCustomPhotoMap() {
    if (!CFG.photoMapKey) return;
    try {
      localStorage.setItem(CFG.photoMapKey, JSON.stringify(customPhotoMap));
    } catch (_) {}
  }

  function applyCustomPhotos(list) {
    if (APP_MODE !== 'leaders7') return list;
    list.forEach((p) => {
      if (p.id && customPhotoMap[p.id]) {
        p.photo = customPhotoMap[p.id];
        p.hasRealPhoto = true;
      }
    });
    return list;
  }

  function getInitialRoster(preset = CFG.defaultPreset) {
    if (APP_MODE === 'leaders7' && window.GangnamRoster7) {
      return applyCustomPhotos(window.GangnamRoster7.getPresetRoster());
    }
    if (APP_MODE === 'custom') {
      const n = preset === 'custom10' ? 10 : preset === 'custom2' ? 2 : 6;
      return window.AvatarLib.getCustomStarterParticipants(n);
    }
    if (window.GangnamRoster81) {
      return window.GangnamRoster81.getPresetRoster(preset);
    }
    return window.AvatarLib.getCustomStarterParticipants(6);
  }

  function loadParticipants() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length >= 2) return applyCustomPhotos(parsed);
      }
    } catch (_) {}
    return getInitialRoster(CFG.defaultPreset);
  }

  function saveParticipants() {
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify(participants));
    } catch (_) {}
  }

  async function pushCustomPhotosToServer() {
    if (APP_MODE !== 'leaders7') return;
    try {
      if (!/^https?:$/i.test(window.location.protocol)) return;
      const resp = await fetch('./__submit?mode=submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project: 'uplus-pinball-leaders7',
          updatedAt: new Date().toISOString(),
          customPhotos: customPhotoMap,
        }),
      });
      if (resp.ok && el.syncStatusPill) {
        el.syncStatusPill.textContent = '☁️ 서버 저장됨';
      }
    } catch (_) {}
  }

  async function hydrateCustomPhotosFromServer() {
    if (APP_MODE !== 'leaders7') return;
    try {
      if (!/^https?:$/i.test(window.location.protocol)) return;
      const resp = await fetch('./__submission.json', { cache: 'no-store' });
      if (!resp.ok) return;
      const json = await resp.json();
      if (json && json.hasSaved && json.data && json.data.customPhotos && typeof json.data.customPhotos === 'object') {
        let changed = false;
        for (const [pid, uri] of Object.entries(json.data.customPhotos)) {
          if (typeof uri === 'string' && uri.startsWith('data:image/') && customPhotoMap[pid] !== uri) {
            customPhotoMap[pid] = uri;
            changed = true;
          }
        }
        if (changed) {
          saveCustomPhotoMap();
          applyCustomPhotos(participants);
          saveParticipants();
          renderParticipantList();
          if (phase === 'idle') initWorld();
          if (el.syncStatusPill) el.syncStatusPill.textContent = '☁️ 서버 동기화됨';
        }
      }
    } catch (_) {}
  }

  function withJosa(word, withBatchim, withoutBatchim) {
    const s = String(word || '').trim();
    if (!s) return '';
    const code = s.charCodeAt(s.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      return s + (((code - 0xAC00) % 28) > 0 ? withBatchim : withoutBatchim);
    }
    return s + withBatchim;
  }

  function formatBallCallout(b) {
    if (!b) return '';
    if (b.teamShort && b.name) return `${b.teamShort} ${b.name}`;
    return b.name || '';
  }

  function formatFullWinnerAnnouncement(b) {
    if (!b) return '';
    const org = (b.winnerOrg || b.sub || '').trim();
    const disp = (b.winnerDisplay || b.name || '').trim();
    if (APP_MODE === 'leaders7' && org && disp) return `${org} ${disp}`;
    if (org && disp && org !== '커스텀 추첨' && org !== '커스텀 참가자') return `${disp} (${org})`;
    return disp || org;
  }

  function getTotalBallCount() {
    return participants.reduce((acc, p) => acc + Math.max(1, parseInt(p.count, 10) || 1), 0);
  }

  function setCommentary(icon, text, force = false) {
    const now = performance.now();
    if (!force && now - lastCommentaryAt < 1100) return;
    lastCommentaryAt = now;
    el.commentaryIcon.textContent = icon;
    el.commentaryText.textContent = text;
    el.commentaryBar.classList.remove('hidden', 'pop');
    void el.commentaryBar.offsetWidth;
    el.commentaryBar.classList.add('pop');
  }

  function setCenterBanner(text, small = false) {
    if (!text) {
      el.centerBanner.classList.add('hidden');
      return;
    }
    el.centerBannerText.textContent = text;
    el.centerBannerText.classList.toggle('small-text', small);
    el.centerBanner.classList.remove('hidden');
    el.centerBannerText.style.animation = 'none';
    void el.centerBannerText.offsetWidth;
    el.centerBannerText.style.animation = '';
  }

  function triggerDirectorCloseup(ball, reason, duration = 2.6) {
    if (camMode !== 'auto' || focusedBallId || phase !== 'racing') return;
    if (camera.closeupCooldown > 0) return;
    camera.directorState = 'CLOSEUP';
    camera.closeupBallId = ball.id;
    camera.closeupReason = reason;
    camera.directorTimer = duration;
    camera.closeupCooldown = 3.2;
  }

  function handlePhysicsEvent(type, data) {
    if (type === 'gate_open') {
      audio.playGateOpen();
      addTrauma(0.28);
      renderer.spawnParticles(data.x, data.y, '#fbbf24', 24, 340);
      setCommentary('🚦', '출발 게이트 개방! 구슬들이 우르르 쏟아져 내려갑니다!', true);
    } else if (type === 'peg_hit') {
      audio.playPegHit(data.speed);
      if (data.speed > 260) {
        renderer.spawnParticles(data.x, data.y, '#fde047', 4, 150);
      }
    } else if (type === 'bumper_hit') {
      audio.playBumperHit();
      addTrauma(0.10);
      renderer.spawnRing(data.bumper.x, data.bumper.y, data.bumper.color, data.bumper.r * 2.4);
      renderer.spawnParticles(data.x, data.y, data.bumper.color, 12, 340);
      renderer.spawnFloatText(data.x, data.y - 20, data.bumper.label || 'BOING!', '#fde047');

      const ranked = world.getRankedBalls();
      const unfinished = ranked.filter((b) => b.finishRank === null);
      const keyBall = winMode === 'last'
        ? (unfinished.length > 0 ? unfinished[unfinished.length - 1] : null)
        : ranked[0];
      if (keyBall && keyBall.id === data.ball.id) {
        setCommentary('💥', `${winMode === 'last' ? '유력 후보' : '선두'} ${formatBallCallout(data.ball)} 공이 점프 범퍼에 튀어올랐습니다!`);
        triggerDirectorCloseup(data.ball, '💥 범퍼 바운스!', 2.1);
      }
    } else if (type === 'waterwheel_hit') {
      audio.playWaterwheelHit();
      renderer.spawnParticles(data.x, data.y, '#38bdf8', 5, 190);
      const ranked = world.getRankedBalls();
      if (data.lifted && ranked.slice(0, 3).some((b) => b.id === data.ball.id)) {
        setCommentary('🎡', `${formatBallCallout(data.ball)} 공이 회전 장애물에 걸려 역주행 위기!`);
        triggerDirectorCloseup(data.ball, '🎡 회전 관문 충돌!', 2.3);
      }
    } else if (type === 'shortcut_enter') {
      audio.playShortcutEnter();
      addTrauma(0.35);
      renderer.triggerFlash('#22d3ee', 0.16);
      renderer.spawnRing(data.x, data.y, '#22d3ee', 95);
      renderer.spawnParticles(data.x, data.y, '#22d3ee', 20, 420);
      renderer.spawnFloatText(data.x, data.y - 26, '⚡ 지름길 진입!', '#67e8f9');
      setCommentary('⚡', `${formatBallCallout(data.ball)} 공이 ${data.shortcut.name}에 진입! 초고속 추월!`, true);
      triggerDirectorCloseup(data.ball, '⚡ 지름길 질주!', 2.8);
    } else if (type === 'shortcut_exit') {
      renderer.spawnRing(data.x, data.y, '#67e8f9', 80);
      renderer.spawnParticles(data.x, data.y, '#ffffff', 16, 360);
      renderer.spawnFloatText(data.x, data.y - 16, 'BOOST OUT!', '#a3e635');
    } else if (type === 'spring_charge') {
      renderer.spawnParticles(data.x, data.y, '#a3e635', 6, 120);
    } else if (type === 'spring_launch') {
      audio.playSpringLaunch();
      addTrauma(0.38);
      triggerHitStop(0.038, 0.2);
      renderer.spawnRing(data.x, data.y, '#a3e635', 95);
      renderer.spawnParticles(data.x, data.y, '#a3e635', 22, 460);
      renderer.spawnFloatText(data.x, data.y - 28, '🚀 슈퍼 점프!', '#bef264');
      setCommentary('🚀', `${formatBallCallout(data.ball)} 공이 점프 캐논으로 화려하게 복귀합니다!`, true);
      triggerDirectorCloseup(data.ball, '🚀 사이드 점프!', 2.5);
    } else if (type === 'teleport') {
      audio.playTeleport(data.portal.isForward);
      addTrauma(0.32);
      renderer.triggerFlash(data.portal.color, 0.16);
      renderer.spawnBeam(data.fromX, data.fromY, data.toX, data.toY, data.portal.color, data.portal.outColor, 0.72);
      renderer.spawnRing(data.fromX, data.fromY, data.portal.color, 85);
      renderer.spawnRing(data.toX, data.toY, data.portal.outColor, 95);
      renderer.spawnParticles(data.toX, data.toY, data.portal.outColor, 20, 400);
      renderer.spawnFloatText(data.toX, data.toY - 26, data.portal.isForward ? '🌀 순간이동!' : '🌀 역워프!', data.portal.outColor);
      setCommentary(
        '🌀',
        data.portal.isForward
          ? `${formatBallCallout(data.ball)} 공이 ${data.portal.name}로 순식간에 점프 추월!!`
          : `으악! ${formatBallCallout(data.ball)} 공이 역워프 포탈에 빠져 뒤로 순간이동!`,
        true
      );
      triggerDirectorCloseup(data.ball, data.portal.isForward ? '🌀 순간이동 돌파!' : '🌀 역워프 함정!', 2.6);
    } else if (type === 'ball_shatter') {
      audio.playShatter();
      addTrauma(0.45);
      triggerHitStop(0.055, 0.12);
      renderer.triggerFlash('#ef4444', 0.2);
      renderer.spawnShards(data.x, data.y, data.ball.color, 20);
      renderer.spawnRing(data.x, data.y, '#ef4444', 100);
      renderer.spawnFloatText(data.x, data.y - 24, '💥 산산조각! 부활!', '#fca5a5');
      setCommentary('💥', `${formatBallCallout(data.ball)} 공이 회전 톱날에 부서졌습니다! 곧 천사 무적으로 부활합니다!`, true);
      const ranked = world.getRankedBalls();
      if (ranked.slice(0, 3).some((b) => b.id === data.ball.id)) {
        triggerDirectorCloseup(data.ball, '💥 파괴 & 부활!', 2.6);
      }
    } else if (type === 'ball_revive') {
      audio.playRevive();
      addTrauma(0.22);
      renderer.spawnSkyBeam(data.x, data.y, '#fde047');
      renderer.spawnRing(data.x, data.y, '#fde047', 90);
      renderer.spawnParticles(data.x, data.y, '#fef08a', 18, 320);
      renderer.spawnFloatText(data.x, data.y - 26, '👼 무적 부활!', '#fef08a');
    } else if (type === 'rank_swap') {
      audio.playRankSwap();
      addTrauma(0.62);
      triggerHitStop(0.07, 0.14);
      renderer.triggerFlash('#fde047', 0.26);
      renderer.spawnBeam(data.firstOldX, data.firstOldY, data.lastOldX, data.lastOldY, '#fde047', '#f43f5e', 1.15);
      renderer.spawnRing(data.firstBall.x, data.firstBall.y, '#f43f5e', 120);
      renderer.spawnRing(data.lastBall.x, data.lastBall.y, '#fde047', 135);
      renderer.spawnParticles(data.lastBall.x, data.lastBall.y, '#fde047', 26, 460);
      renderer.spawnParticles(data.firstBall.x, data.firstBall.y, '#f43f5e', 22, 420);
      renderer.spawnFloatText(data.lastBall.x, data.lastBall.y - 30, '👑 꼴등 → 1등 대역전!', '#fde047');
      renderer.spawnFloatText(data.firstBall.x, data.firstBall.y - 30, '😱 1등 → 꼴등 추락!', '#fda4af');
      setCenterBanner(`🔄 ${formatBallCallout(data.firstBall)} ↔ ${formatBallCallout(data.lastBall)} 교체!`, true);
      setTimeout(() => {
        if (phase === 'racing') setCenterBanner(null);
      }, 1500);
      setCommentary('🔄', `대반전!! ${formatBallCallout(data.triggerBall)}의 스위치 발동으로 ${formatBallCallout(data.firstBall)} ↔ ${formatBallCallout(data.lastBall)} 위치 교체!!`, true);
      triggerDirectorCloseup(data.lastBall, '🔄 1등↔꼴등 대역전!', 3.0);
    } else if (type === 'mystery_box') {
      audio.playMystery();
      addTrauma(0.24);
      renderer.spawnRing(data.x, data.y, '#fde047', 85);
      renderer.spawnParticles(data.x, data.y, '#fde047', 16, 340);
      renderer.spawnFloatText(data.x, data.y - 24, `🎲 ${data.ball.statusTag}`, '#fef08a');
      setCommentary('🎲', `${formatBallCallout(data.ball)} 미스터리 박스 획득: ${data.effectName}`);
    } else if (type === 'ball_finished') {
      renderer.spawnParticles(data.x, data.y, data.ball.color, 30, 520);
      renderer.spawnParticles(data.x, data.y, '#fde047', 24, 480);
      renderer.spawnRing(data.x, data.y, '#fde047', 130);

      const isTargetWinner =
        (winMode === 'first' && data.rank === 1) ||
        (winMode === 'last' && data.rank === world.balls.length);

      if (isTargetWinner && !winnerBall) {
        winnerBall = data.ball;
        phase = 'winner';
        winnerTriggerTimer = 1.35;
        feel.trauma = 0;
        camera.shakeX = 0;
        camera.shakeY = 0;
        camera.shakeRoll = 0;
        renderer.triggerFlash('#fde047', 0.18);
        audio.playWinFanfare();
        const fullTitle = formatFullWinnerAnnouncement(winnerBall);
        setCenterBanner(`🎉 ${fullTitle} 최종 당첨! 🎉`, true);
        setCommentary('🏆', `${withJosa(fullTitle, '이', '가')} 최종 당첨되었습니다! 축하합니다!`, true);
      } else if (winMode === 'last') {
        const left = world.balls.length - world.finishedBalls.length;
        if (left === 1) {
          const lastSurvivor = world.balls.find((b) => b.finishRank === null);
          setCommentary('🎯', `${formatBallCallout(data.ball)} 통과! 이제 최후의 1인 ${lastSurvivor ? formatBallCallout(lastSurvivor) : ''} 공만 남았습니다!`, true);
        } else {
          setCommentary('🏃', `${formatBallCallout(data.ball)} ${data.rank}번째로 통과! 남은 당첨 후보 ${left}명!`);
        }
      }
    }
  }

  function initWorld() {
    const course = window.PinballCourses.getById(selectedCourseId);
    world = new window.PhysicsWorld(course, handlePhysicsEvent, winMode);
    world.spawnBalls(participants);
    renderer.clearEffects();
    winnerBall = null;
    winnerTriggerTimer = 0;
    photoFinishTriggered = false;
    focusedBallId = null;
    currentLeaderId = null;
    prevRankMap = new Map();

    camera.x = world.width / 2;
    camera.y = 430;
    camera.zoom = 0.94;
    camera.vx = 0;
    camera.vy = 0;
    camera.targetX = world.width / 2;
    camera.targetY = 430;
    camera.targetZoom = 0.94;
    camera.smoothedFocusX = world.width / 2;
    camera.smoothedFocusY = 430;
    camera.shakeX = 0;
    camera.shakeY = 0;
    camera.shakeRoll = 0;
    camera.directorState = 'WIDE_START';
    camera.cycleIndex = 0;
    camera.directorTimer = 0;
    camera.closeupBallId = null;
    camera.closeupCooldown = 0;
    feel.trauma = 0;

    updateIdleBadges();
    renderLeaderboard();
  }

  let countdownTimers = [];
  function clearCountdownTimers() {
    countdownTimers.forEach(clearTimeout);
    countdownTimers = [];
  }

  function startRace() {
    if (participants.length < 1) return;
    audio.unlock();
    audio.stopBgm();
    syncBgmPreviewBtn(false);
    clearCountdownTimers();
    hideWinnerModal();
    closeMobileDrawer();

    initWorld();
    el.idleOverlay.classList.add('hidden');
    el.raceControls.classList.remove('hidden');
    el.camHud.classList.remove('hidden');
    el.stageRankHud.classList.remove('hidden');
    switchTab('leaderboard');

    if (optCountdown) {
      phase = 'countdown';
      setCommentary('🎬', '곧 출발 게이트가 열립니다! 행운의 주인공은?', true);
      const seq = ['3', '2', '1', 'GO!'];
      seq.forEach((label, idx) => {
        const id = setTimeout(() => {
          audio.playCountdown(label);
          setCenterBanner(label, false);
          if (label === 'GO!') {
            phase = 'racing';
            world.openGates();
            audio.startRaceBgm();
            camera.directorState = 'WIDE_START';
            camera.directorTimer = 2.0;
            setTimeout(() => {
              if (phase === 'racing') setCenterBanner(null);
            }, 620);
          }
        }, idx * 620);
        countdownTimers.push(id);
      });
    } else {
      phase = 'racing';
      world.openGates();
      audio.startRaceBgm();
      setCenterBanner('GO!', false);
      setTimeout(() => {
        if (phase === 'racing') setCenterBanner(null);
      }, 500);
    }
  }

  function backToSetup() {
    clearCountdownTimers();
    audio.stopBgm();
    syncBgmPreviewBtn(false);
    hideWinnerModal();
    phase = 'idle';
    setCenterBanner(null);
    el.idleOverlay.classList.remove('hidden');
    el.raceControls.classList.add('hidden');
    el.camHud.classList.add('hidden');
    el.stageRankHud.classList.add('hidden');
    el.commentaryBar.classList.add('hidden');
    initWorld();
    switchTab('participants');
  }

  function updateCamera(realDt) {
    if (!world || world.balls.length === 0) return;

    const ranked = world.getRankedBalls();
    const unfinished = ranked.filter((b) => b.finishRank === null);
    const leader = ranked[0];
    const runnerUp = ranked.length >= 2 ? ranked[1] : leader;
    const thirdPlace = ranked.length >= 3 ? ranked[2] : runnerUp;

    if (phase === 'racing' && leader && world.raceElapsed > 1.2) {
      if (currentLeaderId && currentLeaderId !== leader.id) {
        setCommentary('👑', `1등 역전!! ${formatBallCallout(leader)} 공이 선두로 치고 나갔습니다!`, true);
      }
      currentLeaderId = leader.id;
    }

    const primary = (winMode === 'last' && unfinished.length <= 2 && unfinished.length > 0)
      ? unfinished[unfinished.length - 1]
      : (unfinished.length > 0 ? unfinished[0] : leader);
    const secondary = (winMode === 'last' && unfinished.length === 2)
      ? unfinished[0]
      : (unfinished.length >= 2 ? unfinished[1] : runnerUp);

    let hudText = '👑 1등 추적 · 대기 중';
    const focusedObj = focusedBallId ? world.balls.find((b) => b.id === focusedBallId) : null;

    let desiredX = world.width / 2;
    let desiredY = 420;
    let desiredZoom = 0.94;

    if (phase === 'idle' || phase === 'countdown') {
      desiredX = world.width / 2;
      desiredY = 420;
      desiredZoom = 0.94;
      hudText = '🎥 출발 게이트 대기';
    } else if (phase === 'winner' && winnerBall) {
      desiredX = winnerBall.x * 0.65 + (world.width / 2) * 0.35;
      desiredY = Math.min(world.finishY + 15, winnerBall.y);
      desiredZoom = 1.42;
      hudText = `🏆 최종 당첨 · ${formatFullWinnerAnnouncement(winnerBall)}`;
    } else if (phase === 'photo_finish' && primary) {
      desiredX = primary.x * 0.45 + (world.width / 2) * 0.55;
      desiredY = Math.min(world.finishY + 10, primary.y + 15);
      desiredZoom = 1.42;
      hudText = `🏁 피니시 · ${formatBallCallout(primary)}`;
    } else if (focusedObj) {
      desiredX = focusedObj.x;
      desiredY = focusedObj.y;
      desiredZoom = 1.32;
      hudText = `🎯 지정 추적 · ${formatBallCallout(focusedObj)}`;
    } else if (camMode === 'closeup' && primary) {
      desiredX = primary.x * 0.72 + (world.width / 2) * 0.28;
      desiredY = primary.y + 20;
      desiredZoom = 1.36;
      hudText = `🔍 1등 밀착 · ${formatBallCallout(primary)}`;
    } else if (camMode === 'wide') {
      const spanMidY = (leader.y + thirdPlace.y) * 0.5;
      desiredX = world.width / 2;
      desiredY = spanMidY + 60;
      desiredZoom = 0.78;
      hudText = '🌐 전체 통로 조감';
    } else {
      if (camera.closeupCooldown > 0) camera.closeupCooldown -= realDt;
      if (camera.directorTimer > 0) camera.directorTimer -= realDt;

      if (primary && primary.y >= world.finishY - 460) {
        desiredX = primary.x * 0.38 + (world.width / 2) * 0.62;
        desiredY = Math.min(world.finishY - 110, primary.y + 55);
        desiredZoom = 1.24;
        hudText = `🔥 최후의 회전 관문 · 현재 1등 ${formatBallCallout(primary)}`;
      } else if (camera.directorState === 'WIDE_START') {
        desiredX = world.width / 2;
        desiredY = Math.max(400, primary.y + 80);
        desiredZoom = 0.88;
        hudText = '🎥 스타트 출발!';
        if (camera.directorTimer <= 0) camera.directorState = 'LEAD_TRACK';
      } else if (camera.directorState === 'CLOSEUP') {
        const cb = world.balls.find((b) => b.id === camera.closeupBallId) || primary;
        if (Math.abs(cb.y - primary.y) > 750) {
          camera.directorState = 'LEAD_TRACK';
        } else {
          desiredX = cb.x * 0.65 + (world.width / 2) * 0.35;
          desiredY = cb.y + 15;
          desiredZoom = 1.32;
          hudText = `🎥 ${camera.closeupReason || '주요 장면'} (${formatBallCallout(cb)})`;
          if (camera.directorTimer <= 0) camera.directorState = 'LEAD_TRACK';
        }
      } else {
        const gapY = Math.abs(primary.y - secondary.y);
        const gapX = Math.abs(primary.x - secondary.x);
        if (secondary && secondary.id !== primary.id && gapY < 260) {
          desiredX = primary.x * 0.56 + secondary.x * 0.24 + (world.width / 2) * 0.20;
          desiredY = primary.y * 0.68 + secondary.y * 0.32 + 30;
          desiredZoom = gapX > 420 ? 0.94 : gapY < 110 ? 1.26 : 1.14;
          hudText = `👑 1등 ${formatBallCallout(primary)} · 추격 ${formatBallCallout(secondary)}`;
        } else {
          desiredX = primary.x * 0.65 + (world.width / 2) * 0.35;
          desiredY = primary.y + 40;
          desiredZoom = 1.16;
          hudText = `👑 단독 1등 · ${formatBallCallout(primary)}`;
        }
      }
    }

    desiredY = Math.max(300, Math.min(world.height - 210, desiredY));
    desiredX = Math.max(240, Math.min(world.width - 240, desiredX));

    const dxFocus = desiredX - camera.smoothedFocusX;
    const dyFocus = desiredY - camera.smoothedFocusY;
    const focusDist = Math.hypot(dxFocus, dyFocus);
    if (focusDist > 20) {
      const followRate = (phase === 'photo_finish' || phase === 'winner') ? 3.2 : 4.4;
      const alpha = 1 - Math.exp(-followRate * realDt);
      camera.smoothedFocusX += dxFocus * alpha;
      camera.smoothedFocusY += dyFocus * alpha;
    }

    camera.targetX = camera.smoothedFocusX;
    camera.targetY = camera.smoothedFocusY;

    const travelDist = Math.hypot(camera.targetX - camera.x, camera.targetY - camera.y);
    const glideZoomDip = Math.min(0.20, Math.max(0, (travelDist - 260) / 1400));
    camera.targetZoom = Math.max(0.76, desiredZoom - glideZoomDip);

    const posEase = 1 - Math.exp(-3.6 * realDt);
    const zoomEase = 1 - Math.exp(-2.6 * realDt);
    const stepX = (camera.targetX - camera.x) * posEase;
    const stepY = (camera.targetY - camera.y) * posEase;
    const maxStep = 1450 * realDt;
    const stepLen = Math.hypot(stepX, stepY);
    if (stepLen > maxStep && stepLen > 0) {
      camera.x += (stepX / stepLen) * maxStep;
      camera.y += (stepY / stepLen) * maxStep;
    } else {
      camera.x += stepX;
      camera.y += stepY;
    }
    camera.zoom += (camera.targetZoom - camera.zoom) * zoomEase;

    const inFinalCalmZone = primary && primary.y >= world.finishY - 460;
    if (phase === 'photo_finish' || phase === 'winner' || optReduceMotion || inFinalCalmZone) {
      feel.trauma = 0;
      camera.shakeX *= Math.max(0, 1 - realDt * 12);
      camera.shakeY *= Math.max(0, 1 - realDt * 12);
      camera.shakeRoll = 0;
      if (Math.abs(camera.shakeX) < 0.05) camera.shakeX = 0;
      if (Math.abs(camera.shakeY) < 0.05) camera.shakeY = 0;
    } else if (feel.trauma > 0) {
      feel.trauma = Math.max(0, feel.trauma - feel.decay * realDt);
      const shake = feel.trauma * feel.trauma;
      feel.shakeTime += realDt * 22;
      camera.shakeX = feel.maxOffset * shake * Math.sin(feel.shakeTime * 1.5);
      camera.shakeY = feel.maxOffset * shake * Math.sin(feel.shakeTime * 2.1);
      camera.shakeRoll = 0;
      if (feel.trauma === 0) {
        camera.shakeX = 0;
        camera.shakeY = 0;
      }
    }

    el.camHudText.textContent = hudText;
    el.btnClearFocus.classList.toggle('hidden', !focusedBallId);
  }

  let lastFrameTs = performance.now();
  let accumulator = 0;
  const FIXED_DT = 1 / 60;

  function loop(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;

    let timeScale = 1;
    if (feel.hitStopRemaining > 0) {
      feel.hitStopRemaining -= rawDt;
      timeScale = feel.hitStopRemaining > 0 ? feel.hitStopScale : 1;
    }

    if (phase === 'racing' && world) {
      const rankedNow = world.getRankedBalls();
      const leadNow = rankedNow[0];
      audio.setBgmClimax(Boolean(leadNow && leadNow.y >= world.finishY * 0.72));
    }

    if (phase === 'racing' && optSlowmo && !photoFinishTriggered && world) {
      const ranked = world.getRankedBalls();
      const unfinished = ranked.filter((b) => b.finishRank === null);
      const targetBall = winMode === 'first'
        ? ranked[0]
        : (unfinished.length === 1 ? unfinished[0] : null);

      if (targetBall && targetBall.finishRank === null && targetBall.y >= world.finishY - 125) {
        photoFinishTriggered = true;
        phase = 'photo_finish';
        feel.trauma = 0;
        audio.playPhotoFinish();
        setCenterBanner('🏁 PHOTO FINISH!', true);
        setCommentary('📸', `${formatFullWinnerAnnouncement(targetBall)} 공이 회전 관문을 뚫고 결승선 돌파 직전!`, true);
      }
    }

    let simScale = timeScale * speedMultiplier;
    if (phase === 'photo_finish') {
      simScale = 0.36;
    } else if (phase === 'winner') {
      simScale = 0.45;
      if (winnerTriggerTimer > 0) {
        winnerTriggerTimer -= rawDt;
        if (winnerTriggerTimer <= 0) {
          setCenterBanner(null);
          showWinnerModal(winnerBall);
        }
      }
    }

    if (world) {
      accumulator += rawDt * simScale;
      let steps = 0;
      while (accumulator >= FIXED_DT && steps < 4) {
        world.step(FIXED_DT);
        accumulator -= FIXED_DT;
        steps++;
      }
      if (steps >= 4) accumulator = 0;
    }

    renderer.updateEffects(rawDt);
    updateCamera(rawDt);

    lastRenderMetrics = renderer.render(world, camera, {
      focusedBallId,
      photoFinish: phase === 'photo_finish',
      winMode,
    });

    leaderboardTick += rawDt;
    if (leaderboardTick >= 0.12) {
      leaderboardTick = 0;
      if (phase !== 'idle') renderLeaderboard();
    }

    requestAnimationFrame(loop);
  }

  canvas.addEventListener('click', (e) => {
    if (!world || phase === 'idle') return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { effectiveScale, cw, ch } = lastRenderMetrics;
    const wx = (sx - cw / 2) / effectiveScale + camera.x;
    const wy = (sy - ch / 2) / effectiveScale + camera.y;

    let hitBall = null;
    let bestD = 44;
    for (const b of world.balls) {
      const d = Math.hypot(b.x - wx, b.y - wy);
      if (d < bestD) {
        bestD = d;
        hitBall = b;
      }
    }
    if (hitBall) {
      focusedBallId = hitBall.id;
      setCommentary('🎯', `${formatBallCallout(hitBall)} 공을 집중 추적합니다!`, true);
      renderLeaderboard();
    } else if (focusedBallId) {
      focusedBallId = null;
      renderLeaderboard();
    }
  });

  // === Winner Celebration Modal + Confetti Fireworks ===
  let confettiAnimId = null;
  function showWinnerModal(ball) {
    if (!ball) return;
    const orgLabel = (ball.winnerOrg || ball.sub || '').trim();
    const dispName = (ball.winnerDisplay || ball.name || '').trim();
    const fullTitle = formatFullWinnerAnnouncement(ball);

    el.winnerPhoto.src = ball.photo;
    el.winnerName.textContent = dispName;
    if (el.winnerOrg) {
      el.winnerOrg.textContent = orgLabel;
      el.winnerOrg.classList.toggle('hidden', !orgLabel);
    }
    el.winnerRibbon.textContent = winMode === 'first' ? CFG.ribbonFirst : '🎉 최후의 1인 · 최종 당첨 축하합니다! 🎉';
    el.winnerSubtitle.textContent = winMode === 'first'
      ? `치열한 장애물 레이스를 뚫고 ${withJosa(fullTitle, '이', '가')} ${ball.finishTime.toFixed(2)}초 만에 가장 먼저 골인했습니다!`
      : `모든 장애물을 버텨내고 ${withJosa(fullTitle, '이', '가')} ${ball.finishTime.toFixed(2)}초 만에 최후의 주인공이 되었습니다!`;

    const badges = [`⏱️ 완주 ${ball.finishTime.toFixed(2)}초`];
    if (ball.stats.swaps > 0) badges.push(`🔄 1등↔꼴등 교체 ${ball.stats.swaps}회`);
    if (ball.stats.teleports > 0) badges.push(`🌀 순간이동 ${ball.stats.teleports}회`);
    if (ball.stats.revives > 0) badges.push(`👼 파괴 후 부활 ${ball.stats.revives}회`);
    if (ball.stats.shortcutsUsed > 0) badges.push(`⚡ 지름길 ${ball.stats.shortcutsUsed}회`);
    if (ball.stats.springJumps > 0) badges.push(`🚀 점프 캐논 ${ball.stats.springJumps}회`);
    if (ball.stats.bumperHits > 0) badges.push(`💥 범퍼 바운스 ${ball.stats.bumperHits}회`);
    if (ball.stats.waterwheelHits > 0) badges.push(`🎡 물레방아 돌파 ${ball.stats.waterwheelHits}회`);
    el.winnerBadges.innerHTML = badges
      .map((t) => `<span class="winner-badge-pill">${escapeHtml(t)}</span>`)
      .join('');

    const ranked = world.getRankedBalls();
    const top3 = winMode === 'first' ? ranked.slice(0, 3) : [...ranked].reverse().slice(0, 3);
    const medals = ['🥇 1위', '🥈 2위', '🥉 3위'];
    el.winnerPodium.innerHTML = top3
      .map((b, idx) => `
        <div class="podium-item ${idx === 0 ? 'first' : ''}">
          <span class="podium-medal">${medals[idx]}</span>
          <img src="${b.photo}" alt="${escapeHtml(b.name)}" />
          <span class="podium-name">${escapeHtml(b.teamShort ? `${b.teamShort} · ${b.name}` : b.name)}</span>
          <span class="podium-time">${b.finishTime ? b.finishTime.toFixed(2) + 's' : Math.round((b.y / world.finishY) * 100) + '%'}</span>
        </div>
      `)
      .join('');

    el.winnerModal.classList.remove('hidden');
    startConfetti();
  }

  function hideWinnerModal() {
    el.winnerModal.classList.add('hidden');
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
  }

  function startConfetti() {
    const cc = el.confettiCanvas;
    const ctx = cc.getContext('2d');
    const resize = () => {
      cc.width = window.innerWidth;
      cc.height = window.innerHeight;
    };
    resize();
    const colors = ['#fde047', '#e6007e', '#22d3ee', '#a3e635', '#a855f7', '#fb923c', '#ffffff'];
    const pieces = [];
    const count = optReduceMotion ? 40 : 140;
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * cc.width,
        y: -20 - Math.random() * cc.height * 0.6,
        w: 7 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 180,
        vy: 140 + Math.random() * 240,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        color: colors[i % colors.length],
      });
    }
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, cc.width, cc.height);
      pieces.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > cc.height + 30) {
          p.y = -20;
          p.x = Math.random() * cc.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      confettiAnimId = requestAnimationFrame(tick);
    };
    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
    confettiAnimId = requestAnimationFrame(tick);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function updateIdleBadges() {
    const course = window.PinballCourses.getById(selectedCourseId);
    const modeLabel = winMode === 'last' ? '꼴등 당첨' : '1등 당첨';
    const unit = APP_MODE === 'leaders7' ? `참가팀 ${participants.length}개` : `참가자 ${participants.length}명`;
    el.idleCountBadge.textContent = `${unit} · 공 ${getTotalBallCount()}개 · ${modeLabel}`;
    el.idleMapBadge.textContent = `맵: ${course.name}`;
    el.tabCount.textContent = String(participants.length);
  }

  function triggerPhotoPickerFor(participantId) {
    editingPhotoParticipantId = participantId;
    el.inputSinglePhoto.value = '';
    el.inputSinglePhoto.click();
  }

  function renderParticipantList() {
    updateIdleBadges();
    el.presetRow.querySelectorAll('.chip-btn[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === activePreset);
    });
    el.participantList.innerHTML = '';
    const q = participantSearchQuery.trim().toLowerCase();
    const showPhotoBtn = APP_MODE === 'leaders7' || APP_MODE === 'custom';

    participants.forEach((p, idx) => {
      if (q) {
        const hay = `${p.name || ''} ${p.sub || ''} ${p.teamShort || ''} ${p.code || ''}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const card = document.createElement('div');
      card.className = 'participant-card';
      const subLabel = p.sub ? `<span class="p-sub-badge">${escapeHtml(p.sub)}</span>` : '';
      const camBadge = showPhotoBtn ? '<span class="avatar-cam-badge">📷</span>' : '';
      const photoBtn = showPhotoBtn ? '<button class="p-photo-upload-btn" title="프로필 사진 파일 선택">📸 사진</button>' : '';

      card.innerHTML = `
        <button class="avatar-btn" style="border-color:${p.color}" title="클릭해서 사진 변경">
          <img src="${p.photo}" alt="${escapeHtml(p.name)}" />
          ${camBadge}
        </button>
        <div class="p-meta-wrap">
          <input class="p-name-input" type="text" value="${escapeHtml(p.name)}" maxlength="18" aria-label="참가자 이름" />
          ${subLabel}
        </div>
        ${photoBtn}
        <div class="p-count-wrap" title="공 개수 (가중치)">
          <button class="p-count-btn" data-delta="-1">−</button>
          <span class="p-count-val">${p.count || 1}</span>
          <button class="p-count-btn" data-delta="1">+</button>
        </div>
        <button class="p-color-dot" style="background:${p.color}" title="공 테두리 색 변경"></button>
        <button class="p-del-btn" title="삭제">✕</button>
      `;

      card.querySelector('.avatar-btn').addEventListener('click', () => triggerPhotoPickerFor(p.id));
      const upBtn = card.querySelector('.p-photo-upload-btn');
      if (upBtn) upBtn.addEventListener('click', () => triggerPhotoPickerFor(p.id));

      card.querySelector('.p-name-input').addEventListener('input', (e) => {
        const nextName = e.target.value.trim() || `참가자${idx + 1}`;
        p.name = nextName;
        p.winnerDisplay = nextName;
        if (p.teamShort) {
          const core = nextName.replace(/\s*팀장$/, '').trim();
          p.marbleLabel = `${p.teamShort.replace(/소매$/, '')} · ${core}`;
        } else {
          p.marbleLabel = nextName;
        }
        saveParticipants();
        if (phase === 'idle') initWorld();
      });

      card.querySelectorAll('.p-count-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = parseInt(btn.dataset.delta, 10);
          p.count = Math.max(1, Math.min(8, (p.count || 1) + delta));
          saveParticipants();
          renderParticipantList();
          if (phase === 'idle') initWorld();
        });
      });

      card.querySelector('.p-color-dot').addEventListener('click', () => {
        const colors = window.AvatarLib.BALL_COLORS;
        const ci = colors.indexOf(p.color);
        p.color = colors[(ci + 1) % colors.length];
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      });

      card.querySelector('.p-del-btn').addEventListener('click', () => {
        if (participants.length <= 2) {
          alert('최소 2명 이상의 참가자가 필요합니다!');
          return;
        }
        participants = participants.filter((item) => item.id !== p.id);
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      });

      el.participantList.appendChild(card);
    });
  }

  function renderLeaderboard() {
    if (!world) return;
    const ranked = world.getRankedBalls();
    el.lbTimer.textContent = `${world.raceElapsed.toFixed(1)}s`;
    el.lbStatusText.textContent =
      phase === 'idle' ? (winMode === 'first' ? '1등 골인 추첨 대기 중' : '꼴등 뽑기 대기 중')
      : phase === 'winner' ? `🏆 최종 당첨: ${winnerBall ? formatFullWinnerAnnouncement(winnerBall) : ''}`
      : `현재 1위: ${ranked[0] ? formatBallCallout(ranked[0]) : '-'} (${world.finishedBalls.length}/${world.balls.length} 골인)`;

    const nextRankMap = new Map();
    ranked.forEach((b, idx) => nextRankMap.set(b.id, idx + 1));

    if (el.stageRankList) {
      el.stageRankList.innerHTML = ranked
        .slice(0, 12)
        .map((b, idx) => {
          const rank = idx + 1;
          const isFirst = rank === 1;
          const isFinished = b.finishRank !== null;
          const prev = prevRankMap.get(b.id);
          const arrow = (prev && prev > rank) ? '▲' : (prev && prev < rank) ? '▼' : '';
          const badge = isFinished ? `✓#${b.finishRank}` : (isFirst ? '1등' : arrow || `#${rank}`);
          const teamChip = b.teamShort ? `<span class="sr-team-chip">${escapeHtml(b.teamShort)}</span>` : '';
          return `
            <div class="sr-item ${isFirst ? 'is-first' : ''} ${isFinished ? 'is-finished' : ''}" data-ball-id="${b.id}">
              <span class="sr-num">${isFirst ? '👑' : rank}</span>
              <img class="sr-avatar" src="${b.photo}" style="border-color:${b.color}" alt="${escapeHtml(b.name)}" />
              <div class="sr-name-wrap">
                ${teamChip}
                <span class="sr-name">${escapeHtml(b.name)}</span>
              </div>
              <span class="sr-badge">${badge}</span>
            </div>
          `;
        })
        .join('');

      el.stageRankList.querySelectorAll('.sr-item').forEach((row) => {
        row.addEventListener('click', (e) => {
          e.stopPropagation();
          const bid = row.dataset.ballId;
          focusedBallId = focusedBallId === bid ? null : bid;
          renderLeaderboard();
        });
      });
    }

    el.leaderboardList.innerHTML = ranked
      .map((b, idx) => {
        const rank = idx + 1;
        const pct = Math.min(100, Math.max(0, Math.round(((b.y - 200) / (world.finishY - 200)) * 100)));
        const isFirst = rank === 1 && world.gatesOpened;
        const isFocused = b.id === focusedBallId;
        const prev = prevRankMap.get(b.id);
        const moveTag = (prev && prev > rank) ? ' ▲' : (prev && prev < rank) ? ' ▼' : '';

        let tagHtml = `<span class="lb-tag">${pct}%${moveTag}</span>`;
        if (b.finishRank !== null) {
          tagHtml = `<span class="lb-tag finished">🏁 ${b.finishRank}위 · ${b.finishTime.toFixed(1)}s</span>`;
        } else if (b.state === 'shortcut') {
          tagHtml = `<span class="lb-tag shortcut">⚡ 지름길</span>`;
        } else if (b.statusTag) {
          tagHtml = `<span class="lb-tag jump">${escapeHtml(b.statusTag)}</span>`;
        } else if (isFirst) {
          tagHtml = `<span class="lb-tag finished">👑 1등 · ${pct}%</span>`;
        }

        return `
          <div class="lb-row ${isFirst ? 'leader' : ''} ${isFocused ? 'focused' : ''}" data-ball-id="${b.id}">
            <div class="lb-rank">${rank === 1 ? '👑' : rank}</div>
            <img class="lb-avatar" src="${b.photo}" style="border-color:${b.color}" alt="${escapeHtml(b.name)}" />
            <div class="lb-info">
              <div class="lb-name">${escapeHtml(b.name)}${b.sub ? `<span class="lb-sub">${escapeHtml(b.sub)}</span>` : ''}</div>
              <div class="lb-bar-wrap"><div class="lb-bar" style="width:${pct}%;background:${b.color}"></div></div>
            </div>
            ${tagHtml}
          </div>
        `;
      })
      .join('');

    prevRankMap = nextRankMap;

    el.leaderboardList.querySelectorAll('.lb-row').forEach((row) => {
      row.addEventListener('click', () => {
        const bid = row.dataset.ballId;
        focusedBallId = focusedBallId === bid ? null : bid;
        closeMobileDrawer();
        renderLeaderboard();
      });
    });
  }

  function renderCourseCards() {
    el.courseCards.innerHTML = window.PinballCourses.list
      .map((c) => `
        <button class="course-card ${c.id === selectedCourseId ? 'active' : ''}" data-course="${c.id}">
          <div class="course-card-title">${escapeHtml(c.name)}</div>
          <div class="course-card-desc">${escapeHtml(c.desc)}</div>
        </button>
      `)
      .join('');

    el.courseCards.querySelectorAll('.course-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCourseId = btn.dataset.course;
        renderCourseCards();
        if (phase === 'idle') initWorld();
      });
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-content').forEach((s) => s.classList.toggle('active', s.id === `tab-${tabName}`));
  }

  function openMobileDrawer(tabName) {
    if (tabName) switchTab(tabName);
    el.sidePanel.classList.add('open');
  }

  function closeMobileDrawer() {
    el.sidePanel.classList.remove('open');
  }

  // Photo Upload Handlers
  el.inputSinglePhoto.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !editingPhotoParticipantId) return;
    try {
      const dataUrl = await window.AvatarLib.processPhotoFile(file);
      const target = participants.find((p) => p.id === editingPhotoParticipantId);
      if (target) {
        target.photo = dataUrl;
        target.hasRealPhoto = true;
        if (APP_MODE === 'leaders7') {
          customPhotoMap[target.id] = dataUrl;
          saveCustomPhotoMap();
          if (el.syncStatusPill) el.syncStatusPill.textContent = '💾 사진 저장됨';
          pushCustomPhotosToServer();
        }
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      }
    } catch (_) {
      alert('사진을 불러오지 못했습니다. 다른 이미지 파일을 시도해 주세요.');
    }
  });

  async function addPhotosAsParticipants(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    if (APP_MODE === 'leaders7' && files.length === 1) {
      const stem = files[0].name.replace(/\.[^.]+$/, '').trim();
      const matched = participants.find((p) =>
        (p.leaderName && stem.includes(p.leaderName)) ||
        (p.teamShort && stem.includes(p.teamShort.replace(/소매$/, '')))
      );
      if (matched) {
        try {
          const dataUrl = await window.AvatarLib.processPhotoFile(files[0]);
          matched.photo = dataUrl;
          matched.hasRealPhoto = true;
          customPhotoMap[matched.id] = dataUrl;
          saveCustomPhotoMap();
          saveParticipants();
          pushCustomPhotosToServer();
          renderParticipantList();
          if (phase === 'idle') initWorld();
          return;
        } catch (_) {}
      }
    }

    for (const f of files) {
      try {
        const dataUrl = await window.AvatarLib.processPhotoFile(f);
        const cleanName = f.name.replace(/\.[^.]+$/, '').slice(0, 14) || `참가자${participants.length + 1}`;
        const color = window.AvatarLib.BALL_COLORS[participants.length % window.AvatarLib.BALL_COLORS.length];
        participants.push({
          id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name: cleanName,
          sub: APP_MODE === 'custom' ? '커스텀 참가자' : '',
          marbleLabel: cleanName,
          winnerOrg: APP_MODE === 'custom' ? '커스텀 추첨' : '',
          winnerDisplay: cleanName,
          color,
          count: 1,
          photo: dataUrl,
        });
      } catch (_) {}
    }
    saveParticipants();
    renderParticipantList();
    if (phase === 'idle') initWorld();
  }

  el.inputBulkPhotos.addEventListener('change', async (e) => {
    await addPhotosAsParticipants(e.target.files || []);
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    el.photoDropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.photoDropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    el.photoDropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.photoDropzone.classList.remove('dragover');
    });
  });
  el.photoDropzone.addEventListener('drop', async (e) => {
    if (e.dataTransfer && e.dataTransfer.files) {
      await addPhotosAsParticipants(e.dataTransfer.files);
    }
  });

  document.getElementById('btn-hero-start').addEventListener('click', startRace);
  document.getElementById('btn-side-start').addEventListener('click', startRace);
  document.getElementById('btn-restart-quick').addEventListener('click', startRace);
  document.getElementById('btn-stop-to-setup').addEventListener('click', backToSetup);
  el.btnHeroEdit.addEventListener('click', () => {
    if (window.innerWidth <= 920) openMobileDrawer('participants');
    else switchTab('participants');
    if (APP_MODE === 'custom') {
      el.bulkBox.classList.remove('hidden');
      el.bulkTextarea.value = participants
        .map((p) => ((p.count || 1) > 1 ? `${p.name}*${p.count}` : p.name))
        .join(', ');
      el.bulkTextarea.focus();
    }
  });

  document.getElementById('btn-mobile-drawer').addEventListener('click', () => openMobileDrawer());
  document.getElementById('btn-close-drawer').addEventListener('click', closeMobileDrawer);

  el.btnClearFocus.addEventListener('click', () => {
    focusedBallId = null;
    renderLeaderboard();
  });

  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      camMode = btn.dataset.cam;
      focusedBallId = null;
      document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  el.btnSpeed.addEventListener('click', () => {
    speedMultiplier = speedMultiplier === 1 ? 1.5 : speedMultiplier === 1.5 ? 2 : 1;
    el.btnSpeed.textContent = `⏩ ${speedMultiplier}x`;
  });

  el.btnSound.addEventListener('click', () => {
    const next = !audio.enabled;
    audio.setEnabled(next);
    el.btnSound.textContent = next ? '🔊' : '🔇';
    el.btnSound.classList.toggle('off', !next);
    el.btnSound.setAttribute('aria-pressed', String(next));
  });

  // === RPG BGM Controls ===
  const bgmQuickSelect = document.getElementById('bgm-quick-select');
  const bgmSettingSelect = document.getElementById('bgm-setting-select');
  const btnBgmPreview = document.getElementById('btn-bgm-preview');
  const btnBgmUpload = document.getElementById('btn-bgm-upload');
  const inputBgmFile = document.getElementById('input-bgm-file');
  const bgmVolRange = document.getElementById('bgm-volume');
  const bgmVolVal = document.getElementById('bgm-volume-val');

  function syncBgmPreviewBtn(isPlayingPreview) {
    if (!btnBgmPreview) return;
    btnBgmPreview.textContent = isPlayingPreview ? '⏹ 미리듣기 정지' : '▶ BGM 미리듣기';
  }

  function syncBgmSelects(val) {
    if (bgmQuickSelect && Array.from(bgmQuickSelect.options).some((o) => o.value === val)) {
      bgmQuickSelect.value = val;
    }
    if (bgmSettingSelect && Array.from(bgmSettingSelect.options).some((o) => o.value === val)) {
      bgmSettingSelect.value = val;
    }
  }

  function ensureCustomBgmOption(fileName) {
    const label = `📁 ${fileName.length > 18 ? fileName.slice(0, 16) + '…' : fileName}`;
    [bgmQuickSelect, bgmSettingSelect].forEach((sel) => {
      if (!sel) return;
      let opt = Array.from(sel.options).find((o) => o.value === 'custom_file');
      if (!opt) {
        opt = document.createElement('option');
        opt.value = 'custom_file';
        sel.insertBefore(opt, sel.options[sel.options.length - 1]);
      }
      opt.textContent = label;
      sel.value = 'custom_file';
    });
  }

  if (bgmQuickSelect) {
    bgmQuickSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val === 'pick_file') {
        syncBgmSelects(audio.bgmSelection);
        if (inputBgmFile) inputBgmFile.click();
        return;
      }
      audio.setBgmSelection(val);
      syncBgmSelects(val);
      if (val === 'off') syncBgmPreviewBtn(false);
    });
  }

  if (bgmSettingSelect) {
    bgmSettingSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      audio.setBgmSelection(val);
      syncBgmSelects(val);
      if (val === 'off') syncBgmPreviewBtn(false);
    });
  }

  if (btnBgmPreview) {
    btnBgmPreview.addEventListener('click', () => {
      const on = audio.togglePreviewBgm();
      syncBgmSelects(audio.bgmSelection);
      syncBgmPreviewBtn(on);
    });
  }

  if (btnBgmUpload && inputBgmFile) {
    btnBgmUpload.addEventListener('click', () => inputBgmFile.click());
  }

  if (inputBgmFile) {
    inputBgmFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      audio.loadCustomBgmFile(file);
      ensureCustomBgmOption(file.name);
      e.target.value = '';
    });
  }

  if (bgmVolRange) {
    bgmVolRange.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      if (bgmVolVal) bgmVolVal.textContent = `${pct}%`;
      audio.setBgmVolume(pct / 100);
    });
  }

  const syncReduceMotion = (val) => {
    optReduceMotion = val;
    renderer.reduceMotion = val;
    el.btnReduceMotion.classList.toggle('off', val);
    el.btnReduceMotion.setAttribute('aria-pressed', String(val));
    document.getElementById('opt-reduce-motion').checked = val;
  };
  el.btnReduceMotion.addEventListener('click', () => syncReduceMotion(!optReduceMotion));
  document.getElementById('opt-reduce-motion').addEventListener('change', (e) => syncReduceMotion(e.target.checked));

  document.getElementById('opt-countdown').addEventListener('change', (e) => { optCountdown = e.target.checked; });
  document.getElementById('opt-slowmo').addEventListener('change', (e) => { optSlowmo = e.target.checked; });
  document.getElementById('opt-minimap').addEventListener('change', (e) => {
    optMinimap = e.target.checked;
    renderer.showMinimap = optMinimap;
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      winMode = btn.dataset.winmode;
      if (world && typeof world.setWinMode === 'function') world.setWinMode(winMode);
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
      updateIdleBadges();
      renderLeaderboard();
    });
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btn-add-one').addEventListener('click', () => {
    const idx = participants.length;
    const sample = window.AvatarLib.makeDefaultAvatarForIndex(idx, `참가자 ${idx + 1}`, `NO.${String(idx + 1).padStart(2, '0')}`, 'CUSTOM');
    participants.push({
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: sample.name,
      sub: APP_MODE === 'custom' ? '커스텀 참가자' : '',
      marbleLabel: sample.name,
      winnerOrg: APP_MODE === 'custom' ? '커스텀 추첨' : '',
      winnerDisplay: sample.name,
      color: sample.color,
      count: 1,
      photo: sample.photo,
    });
    saveParticipants();
    renderParticipantList();
    if (phase === 'idle') initWorld();
    el.participantList.scrollTop = el.participantList.scrollHeight;
  });

  document.getElementById('btn-bulk-text-toggle').addEventListener('click', () => {
    el.bulkBox.classList.toggle('hidden');
    if (!el.bulkBox.classList.contains('hidden')) {
      el.bulkTextarea.value = participants
        .map((p) => ((p.count || 1) > 1 ? `${p.name}*${p.count}` : p.name))
        .join(', ');
      el.bulkTextarea.focus();
    }
  });
  document.getElementById('btn-bulk-cancel').addEventListener('click', () => el.bulkBox.classList.add('hidden'));
  document.getElementById('btn-bulk-apply').addEventListener('click', () => {
    const raw = el.bulkTextarea.value.trim();
    if (!raw) return;
    const tokens = raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    if (tokens.length < 2) {
      alert('최소 2명 이상의 이름을 입력해 주세요!');
      return;
    }
    const existingByName = new Map(participants.map((p) => [p.name, p]));
    const nextList = tokens.map((tok, idx) => {
      const m = tok.match(/^(.+?)\s*[*xX×]\s*(\d+)$/);
      const name = (m ? m[1].trim() : tok).slice(0, 18);
      const count = m ? Math.max(1, Math.min(8, parseInt(m[2], 10))) : 1;
      const old = existingByName.get(name);
      if (old) return { ...old, name, count };
      const av = window.AvatarLib.makeDefaultAvatarForIndex(idx, name, `NO.${String(idx + 1).padStart(2, '0')}`, 'CUSTOM');
      return {
        id: 'p_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
        name,
        sub: APP_MODE === 'custom' ? '커스텀 참가자' : '',
        marbleLabel: name,
        winnerOrg: APP_MODE === 'custom' ? '커스텀 추첨' : '',
        winnerDisplay: name,
        color: av.color,
        count,
        photo: av.photo,
      };
    });
    participants = nextList;
    saveParticipants();
    el.bulkBox.classList.add('hidden');
    renderParticipantList();
    if (phase === 'idle') initWorld();
  });

  el.participantSearch.addEventListener('input', (e) => {
    participantSearchQuery = e.target.value || '';
    renderParticipantList();
  });

  el.btnResetDefaults.addEventListener('click', () => {
    activePreset = CFG.defaultPreset;
    participantSearchQuery = '';
    el.participantSearch.value = '';
    participants = getInitialRoster(CFG.defaultPreset);
    saveParticipants();
    renderParticipantList();
    initWorld();
  });

  document.getElementById('btn-win-replay').addEventListener('click', startRace);
  document.getElementById('btn-win-exclude').addEventListener('click', () => {
    if (winnerBall && participants.length > 2) {
      participants = participants.filter((p) => p.id !== winnerBall.participantId);
      saveParticipants();
      renderParticipantList();
      startRace();
    } else {
      alert('남은 참가자가 2명 이하라 제외할 수 없습니다!');
    }
  });
  document.getElementById('btn-win-close').addEventListener('click', hideWinnerModal);

  // Boot!
  applyModeChrome();
  renderCourseCards();
  renderParticipantList();
  initWorld();
  hydrateCustomPhotosFromServer();
  requestAnimationFrame(loop);
})();
