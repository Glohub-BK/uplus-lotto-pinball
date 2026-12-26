// Main Application: Broadcast Director Camera, Trauma Shake, Hit-Stop, Confetti Celebration & Participant Manager
(function () {
  const STORAGE_KEY = 'uplus_lotto_pinball_2027_gangnam_81_v1';

  const audio = new window.ArcadeAudio();
  const canvas = document.getElementById('game-canvas');
  const renderer = new window.PinballRenderer(canvas);

  // App State
  let participants = loadParticipants();
  let selectedCourseId = 'zigzag-corridor';
  let winMode = 'first'; // 'first' (1등 골인 당첨 기본!) | 'last' (꼴등 당첨)
  let camMode = 'auto'; // 'auto' | 'closeup' | 'wide'
  let speedMultiplier = 1;
  let phase = 'idle'; // 'idle' | 'countdown' | 'racing' | 'photo_finish' | 'winner'
  let focusedBallId = null;
  let currentLeaderId = null;
  let prevRankMap = new Map();
  let editingPhotoParticipantId = null;
  let participantSearchQuery = '';
  let activePreset = 'all';
  let lastRenderMetrics = { baseScale: 1, effectiveScale: 1, cw: 800, ch: 600 };

  // Options
  let optCountdown = true;
  let optSlowmo = true;
  let optMinimap = true;
  let optReduceMotion = false;

  // Game Feel: Gentle Stabilized Micro-Shake (ZERO roll, ZERO shake during photo-finish/winner!)
  const feel = {
    trauma: 0,
    shakeTime: 0,
    decay: 2.6,
    maxOffset: 3.6, // Kept gentle & non-nauseating!
    maxRoll: 0,     // Never tilt/rotate the camera frame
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

  // Stabilized Broadcast Director Camera (Alternating 1st ↔ Last/Contender ↔ Event Close-up ↔ Wide!)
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
    // Alternating broadcast cycle: 'WIDE_START' -> 'FIRST_PLACE' -> 'LAST_CONTENDER' -> 'WIDE_OVERVIEW' -> 'CONTENDER_PACK'
    directorState: 'WIDE_START',
    cycleIndex: 0,
    directorTimer: 0,
    closeupBallId: null,
    closeupReason: '',
    closeupCooldown: 0,
  };

  // Physics World
  let world = null;
  let winnerBall = null;
  let winnerTriggerTimer = 0;
  let photoFinishTriggered = false;
  let leaderboardTick = 0;
  let lastCommentaryAt = 0;

  // DOM References
  const el = {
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

  function getInitialRoster(preset = 'all') {
    if (window.GangnamRoster && typeof window.GangnamRoster.getPresetRoster === 'function') {
      return window.GangnamRoster.getPresetRoster(preset);
    }
    return window.AvatarLib.getDefaultParticipants(10);
  }

  function loadParticipants() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
      }
    } catch (_) {}
    return getInitialRoster('all');
  }

  function saveParticipants() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
    } catch (_) {
      // Ignore quota errors if user uploads huge number of photos
    }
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
    camera.closeupCooldown = 3.2; // Steady hold so camera never whips rapidly
  }

  function handlePhysicsEvent(type, data) {
    if (type === 'gate_open') {
      audio.playGateOpen();
      addTrauma(0.28);
      renderer.spawnParticles(data.x, data.y, '#fbbf24', 24, 340);
      setCommentary('🚦', '출발 게이트 개방! 공들이 우르르 쏟아져 내려갑니다!', true);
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
        setCommentary('💥', `${winMode === 'last' ? '유력 후보' : '선두'} ${data.ball.name} 공이 점프 범퍼에 맞아 위로 팡! 튀어올랐습니다!`);
        triggerDirectorCloseup(data.ball, '💥 유력 핀 범퍼 바운스!', 2.1);
      }
    } else if (type === 'waterwheel_hit') {
      audio.playWaterwheelHit();
      renderer.spawnParticles(data.x, data.y, '#38bdf8', 5, 190);
      const ranked = world.getRankedBalls();
      if (data.lifted && ranked.slice(0, 3).some((b) => b.id === data.ball.id)) {
        setCommentary('🎡', `${data.ball.name} 공이 물레방아에 걸려 역주행 위기!`);
        triggerDirectorCloseup(data.ball, '🎡 물레방아 방해!', 2.3);
      }
    } else if (type === 'shortcut_enter') {
      audio.playShortcutEnter();
      addTrauma(0.35);
      renderer.triggerFlash('#22d3ee', 0.16);
      renderer.spawnRing(data.x, data.y, '#22d3ee', 95);
      renderer.spawnParticles(data.x, data.y, '#22d3ee', 20, 420);
      renderer.spawnFloatText(data.x, data.y - 26, '⚡ 지름길 진입!', '#67e8f9');
      setCommentary('⚡', `${data.ball.name} 공이 ${data.shortcut.name}에 쏙 빠졌습니다! 초고속 추월!`, true);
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
      setCommentary('🚀', `옆길로 빠졌던 ${data.ball.name} 공이 점프 캐논으로 화려하게 복귀합니다!`, true);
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
          ? `${data.ball.name} 공이 ${data.portal.name}로 순식간에 점프 추월!!`
          : `으악! ${data.ball.name} 공이 역워프 포탈에 빠져 뒤로 순간이동!`,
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
      setCommentary('💥', `${data.ball.name} 공이 회전 톱날에 부서졌습니다! 곧 천사 무적으로 부활합니다!`, true);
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
      setCenterBanner(`🔄 1등(${data.firstBall.name}) ↔ 꼴등(${data.lastBall.name}) 교체!`, true);
      setTimeout(() => {
        if (phase === 'racing') setCenterBanner(null);
      }, 1500);
      setCommentary('🔄', `대반전!! ${data.triggerBall.name}의 스위치 발동으로 1등 ${data.firstBall.name} ↔ 꼴등 ${data.lastBall.name} 위치 교체!!`, true);
      triggerDirectorCloseup(data.lastBall, '🔄 1등↔꼴등 대역전!', 3.0);
    } else if (type === 'mystery_box') {
      audio.playMystery();
      addTrauma(0.24);
      renderer.spawnRing(data.x, data.y, '#fde047', 85);
      renderer.spawnParticles(data.x, data.y, '#fde047', 16, 340);
      renderer.spawnFloatText(data.x, data.y - 24, `🎲 ${data.ball.statusTag}`, '#fef08a');
      setCommentary('🎲', `${data.ball.name} 공 미스터리 박스 획득: ${data.effectName}`);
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
        feel.trauma = 0; // Perfectly steady hero shot on win!
        camera.shakeX = 0;
        camera.shakeY = 0;
        camera.shakeRoll = 0;
        renderer.triggerFlash('#fde047', 0.18);
        audio.playWinFanfare();
        const orgText = winnerBall.sub ? ` (${winnerBall.sub})` : '';
        setCenterBanner(`🎉 ${winnerBall.name} 최종 당첨! 🎉`, true);
        setCommentary('🏆', `${winnerBall.name}${orgText} 공이 최종 당첨되었습니다! 축하합니다!`, true);
      } else if (winMode === 'last') {
        const left = world.balls.length - world.finishedBalls.length;
        if (left === 1) {
          const lastSurvivor = world.balls.find((b) => b.finishRank === null);
          setCommentary('🎯', `${data.ball.name} 탈출! 이제 최후의 1인 ${lastSurvivor ? lastSurvivor.name : ''} 공만 남았습니다!`, true);
        } else {
          setCommentary('🏃', `${data.ball.name} 공 ${data.rank}번째로 통과! 남은 당첨 후보 ${left}명!`);
        }
      }
    }
  }

  function initWorld() {
    const course = window.PinballCourses.getById(selectedCourseId);
    world = new window.PhysicsWorld(course, handlePhysicsEvent);
    world.spawnBalls(participants);
    renderer.clearEffects();
    winnerBall = null;
    winnerTriggerTimer = 0;
    photoFinishTriggered = false;
    focusedBallId = null;
    currentLeaderId = null;
    prevRankMap = new Map();

    // Frame top start hopper cleanly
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

  // Start Race Flow
  let countdownTimers = [];
  function clearCountdownTimers() {
    countdownTimers.forEach(clearTimeout);
    countdownTimers = [];
  }

  function startRace() {
    if (participants.length < 1) return;
    audio.unlock();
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
      setCenterBanner('GO!', false);
      setTimeout(() => {
        if (phase === 'racing') setCenterBanner(null);
      }, 500);
    }
  }

  function backToSetup() {
    clearCountdownTimers();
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

  // Stabilized Front-Runner Lead-Change Camera Director!
  // Always prioritizes the 1st-place battle & smoothly shifts focus whenever a new ball overtakes #1!
  function updateCamera(realDt) {
    if (!world || world.balls.length === 0) return;

    const ranked = world.getRankedBalls();
    const unfinished = ranked.filter((b) => b.finishRank === null);
    const leader = ranked[0];
    const runnerUp = ranked.length >= 2 ? ranked[1] : leader;
    const thirdPlace = ranked.length >= 3 ? ranked[2] : runnerUp;

    // Detect 1st-place lead changes during racing and celebrate + focus on the new #1!
    if (phase === 'racing' && leader && world.raceElapsed > 1.2) {
      if (currentLeaderId && currentLeaderId !== leader.id) {
        setCommentary('👑', `1등 역전!! ${leader.name} 공이 선두로 치고 나갔습니다!`, true);
      }
      currentLeaderId = leader.id;
    }

    // Only in explicit 'last' mode near very end do we track remaining last ball;
    // in standard 'first' mode, ALWAYS focus on 1st place & lead changes!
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
      hudText = `🏆 최종 당첨 · ${winnerBall.name}`;
    } else if (phase === 'photo_finish' && primary) {
      // Ultra-steady close-up on the final throat & winning ball (zero shake, zero oscillation!)
      desiredX = primary.x * 0.45 + (world.width / 2) * 0.55;
      desiredY = Math.min(world.finishY + 10, primary.y + 15);
      desiredZoom = 1.42;
      hudText = `🏁 피니시 · ${primary.name}`;
    } else if (focusedObj) {
      desiredX = focusedObj.x;
      desiredY = focusedObj.y;
      desiredZoom = 1.32;
      hudText = `🎯 지정 추적 · ${focusedObj.name}`;
    } else if (camMode === 'closeup' && primary) {
      desiredX = primary.x * 0.72 + (world.width / 2) * 0.28;
      desiredY = primary.y + 20;
      desiredZoom = 1.36;
      hudText = `🔍 1등 밀착 · ${primary.name}`;
    } else if (camMode === 'wide') {
      const spanMidY = (leader.y + thirdPlace.y) * 0.5;
      desiredX = world.width / 2;
      desiredY = spanMidY + 60;
      desiredZoom = 0.78;
      hudText = '🌐 전체 통로 조감';
    } else {
      // === AUTO 1ST-PLACE LEAD-CHANGE TRACKING ===
      if (camera.closeupCooldown > 0) camera.closeupCooldown -= realDt;
      if (camera.directorTimer > 0) camera.directorTimer -= realDt;

      // Final Rotating-Gate Y-Funnel Showdown! Steadily frame the gate & jostling front-runners!
      if (primary && primary.y >= world.finishY - 460) {
        desiredX = primary.x * 0.38 + (world.width / 2) * 0.62;
        desiredY = Math.min(world.finishY - 110, primary.y + 55);
        desiredZoom = 1.24;
        hudText = `🔥 최후의 회전 관문 · 현재 1등 ${primary.name}`;
      } else if (camera.directorState === 'WIDE_START') {
        desiredX = world.width / 2;
        desiredY = Math.max(400, primary.y + 80);
        desiredZoom = 0.88;
        hudText = '🎥 스타트 출발!';
        if (camera.directorTimer <= 0) camera.directorState = 'LEAD_TRACK';
      } else if (camera.directorState === 'CLOSEUP') {
        const cb = world.balls.find((b) => b.id === camera.closeupBallId) || primary;
        // Only hold event close-up if that ball is still competitive (near the front!)
        if (Math.abs(cb.y - primary.y) > 750) {
          camera.directorState = 'LEAD_TRACK';
        } else {
          desiredX = cb.x * 0.65 + (world.width / 2) * 0.35;
          desiredY = cb.y + 15;
          desiredZoom = 1.32;
          hudText = `🎥 ${camera.closeupReason || '주요 장면'} (${cb.name})`;
          if (camera.directorTimer <= 0) camera.directorState = 'LEAD_TRACK';
        }
      } else {
        // Primary Front-Runner Focus: smoothly tracks #1 (and frames #2 when close for overtaking drama!)
        const gapY = Math.abs(primary.y - secondary.y);
        const gapX = Math.abs(primary.x - secondary.x);
        if (secondary && secondary.id !== primary.id && gapY < 260) {
          desiredX = primary.x * 0.56 + secondary.x * 0.24 + (world.width / 2) * 0.20;
          desiredY = primary.y * 0.68 + secondary.y * 0.32 + 30;
          // Auto-zoom out slightly if #1 and #2 are racing in parallel split corridors!
          desiredZoom = gapX > 420 ? 0.94 : gapY < 110 ? 1.26 : 1.14;
          hudText = `👑 1등 ${primary.name} · 추격 ${secondary.name}`;
        } else {
          desiredX = primary.x * 0.65 + (world.width / 2) * 0.35;
          desiredY = primary.y + 40;
          desiredZoom = 1.16;
          hudText = `👑 단독 1등 · ${primary.name}`;
        }
      }
    }

    // Clamp inside playfield comfortably
    desiredY = Math.max(300, Math.min(world.height - 210, desiredY));
    desiredX = Math.max(240, Math.min(world.width - 240, desiredX));

    // Deadzone filter on micro-bounces (eliminates jitter when ball bounces rapidly in corridors!)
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

    // Gentle zoom ease during long glides so focus shifts feel silky smooth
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

    // Gentle Micro-Shake (ZERO roll, ZERO shake during final funnel / photo_finish / winner!)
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

  // Main Animation Loop
  let lastFrameTs = performance.now();
  let accumulator = 0;
  const FIXED_DT = 1 / 60;

  function loop(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;

    // Hit-stop real-time countdown
    let timeScale = 1;
    if (feel.hitStopRemaining > 0) {
      feel.hitStopRemaining -= rawDt;
      timeScale = feel.hitStopRemaining > 0 ? feel.hitStopScale : 1;
    }

    // Photo-finish slow-motion check (inside the calm narrow exit throat past the spinning bar!)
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
        setCommentary('📸', `${targetBall.name} 공이 회전 관문을 뚫고 결승선 돌파 직전!`, true);
      }
    }

    // Compute simulation time scale
    let simScale = timeScale * speedMultiplier;
    if (phase === 'photo_finish') {
      simScale = 0.36; // Smooth, steady slow-motion without jarring bounce oscillation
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

    // Step physics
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

    // Periodically refresh live leaderboard DOM (every ~120ms)
    leaderboardTick += rawDt;
    if (leaderboardTick >= 0.12) {
      leaderboardTick = 0;
      if (phase !== 'idle') renderLeaderboard();
    }

    requestAnimationFrame(loop);
  }

  // Click on canvas ball to lock camera onto it!
  canvas.addEventListener('click', (e) => {
    if (!world || phase === 'idle') return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { effectiveScale, cw, ch } = lastRenderMetrics;
    const wx = (sx - cw / 2) / effectiveScale + camera.x;
    const wy = (sy - ch / 2) / effectiveScale + camera.y;

    let hitBall = null;
    let bestD = 42;
    for (const b of world.balls) {
      const d = Math.hypot(b.x - wx, b.y - wy);
      if (d < bestD) {
        bestD = d;
        hitBall = b;
      }
    }
    if (hitBall) {
      focusedBallId = hitBall.id;
      setCommentary('🎯', `${hitBall.name} 공을 집중 추적합니다!`, true);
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
    el.winnerPhoto.src = ball.photo;
    el.winnerName.textContent = ball.name;
    if (el.winnerOrg) el.winnerOrg.textContent = ball.sub || '';
    el.winnerRibbon.textContent = winMode === 'first' ? '🎉 1등 골인 · 최종 당첨 축하합니다! 🎉' : '🎉 최후의 1인 · 최종 당첨 축하합니다! 🎉';
    el.winnerSubtitle.textContent = winMode === 'first'
      ? `치열한 장애물 레이스를 뚫고 ${ball.finishTime.toFixed(2)}초 만에 가장 먼저 골인했습니다!`
      : `모든 장애물을 버텨내고 ${ball.finishTime.toFixed(2)}초 만에 최후의 주인공이 되었습니다!`;

    // Highlight badges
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

    // Top 3 Podium
    const ranked = world.getRankedBalls();
    const top3 = winMode === 'first' ? ranked.slice(0, 3) : [...ranked].reverse().slice(0, 3);
    const medals = ['🥇 1위', '🥈 2위', '🥉 3위'];
    el.winnerPodium.innerHTML = top3
      .map((b, idx) => `
        <div class="podium-item ${idx === 0 ? 'first' : ''}">
          <span class="podium-medal">${medals[idx]}</span>
          <img src="${b.photo}" alt="${escapeHtml(b.name)}" />
          <span class="podium-name">${escapeHtml(b.name)}</span>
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
    const colors = ['#fde047', '#f43f5e', '#22d3ee', '#a3e635', '#a855f7', '#fb923c', '#ffffff'];
    const pieces = [];
    const count = optReduceMotion ? 40 : 130;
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

  // === UI Rendering: Participants, Leaderboard, Course Cards ===
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function updateIdleBadges() {
    const course = window.PinballCourses.getById(selectedCourseId);
    const modeLabel = winMode === 'last' ? '꼴등 당첨' : '1등 당첨';
    el.idleCountBadge.textContent = `참가자 ${participants.length}명 · 공 ${getTotalBallCount()}개 · ${modeLabel}`;
    el.idleMapBadge.textContent = `맵: ${course.name}`;
    el.tabCount.textContent = String(participants.length);
  }

  function renderParticipantList() {
    updateIdleBadges();
    document.querySelectorAll('.chip-btn[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === activePreset);
    });
    el.participantList.innerHTML = '';
    const q = participantSearchQuery.trim().toLowerCase();
    participants.forEach((p, idx) => {
      if (q) {
        const hay = `${p.name || ''} ${p.sub || ''} ${p.code || ''}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const card = document.createElement('div');
      card.className = 'participant-card';
      const subLabel = p.sub ? `<span class="p-sub-badge">${escapeHtml(p.sub)}</span>` : '';
      card.innerHTML = `
        <button class="avatar-btn" style="border-color:${p.color}" title="클릭해서 사진 변경">
          <img src="${p.photo}" alt="${escapeHtml(p.name)}" />
        </button>
        <div class="p-meta-wrap">
          <input class="p-name-input" type="text" value="${escapeHtml(p.name)}" maxlength="16" aria-label="참가자 이름" />
          ${subLabel}
        </div>
        <div class="p-count-wrap" title="공 개수 (가중치)">
          <button class="p-count-btn" data-delta="-1">−</button>
          <span class="p-count-val">${p.count || 1}</span>
          <button class="p-count-btn" data-delta="1">+</button>
        </div>
        <button class="p-color-dot" style="background:${p.color}" title="공 테두리 색 변경"></button>
        <button class="p-del-btn" title="삭제">✕</button>
      `;

      // Avatar upload click
      card.querySelector('.avatar-btn').addEventListener('click', () => {
        editingPhotoParticipantId = p.id;
        el.inputSinglePhoto.value = '';
        el.inputSinglePhoto.click();
      });

      // Name edit
      card.querySelector('.p-name-input').addEventListener('input', (e) => {
        p.name = e.target.value.trim() || `참가자${idx + 1}`;
        saveParticipants();
        if (phase === 'idle') initWorld();
      });

      // Count +/-
      card.querySelectorAll('.p-count-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = parseInt(btn.dataset.delta, 10);
          p.count = Math.max(1, Math.min(8, (p.count || 1) + delta));
          saveParticipants();
          renderParticipantList();
          if (phase === 'idle') initWorld();
        });
      });

      // Cycle color
      card.querySelector('.p-color-dot').addEventListener('click', () => {
        const colors = window.AvatarLib.BALL_COLORS;
        const ci = colors.indexOf(p.color);
        p.color = colors[(ci + 1) % colors.length];
        saveParticipants();
        renderParticipantList();
        if (phase === 'idle') initWorld();
      });

      // Delete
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
    const unfinished = ranked.filter((b) => b.finishRank === null);
    el.lbTimer.textContent = `${world.raceElapsed.toFixed(1)}s`;
    el.lbStatusText.textContent =
      phase === 'idle' ? (winMode === 'first' ? '1등 골인 추첨 대기 중' : '꼴등 뽑기 대기 중')
      : phase === 'winner' ? `🏆 최종 당첨: ${winnerBall ? winnerBall.name : ''}`
      : `현재 1위: ${ranked[0] ? ranked[0].name : '-'} (${world.finishedBalls.length}/${world.balls.length} 골인)`;

    // Always list 1st -> 2nd -> 3rd -> ... cleanly so 1st place is unmistakably at the top!
    const nextRankMap = new Map();
    ranked.forEach((b, idx) => nextRankMap.set(b.id, idx + 1));

    // 1. Update On-Stage Top-Right Compact Live Rank Overlay (Always visible during race!)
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
          return `
            <div class="sr-item ${isFirst ? 'is-first' : ''} ${isFinished ? 'is-finished' : ''}" data-ball-id="${b.id}">
              <span class="sr-num">${isFirst ? '👑' : rank}</span>
              <img class="sr-avatar" src="${b.photo}" style="border-color:${b.color}" alt="${escapeHtml(b.name)}" />
              <span class="sr-name">${escapeHtml(b.name)}</span>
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

    // 2. Update Detailed Right Sidebar Leaderboard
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

  // Photo Upload Handlers (Single + Bulk + Drag & Drop)
  el.inputSinglePhoto.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !editingPhotoParticipantId) return;
    try {
      const dataUrl = await window.AvatarLib.processPhotoFile(file);
      const target = participants.find((p) => p.id === editingPhotoParticipantId);
      if (target) {
        target.photo = dataUrl;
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
    for (const f of files) {
      try {
        const dataUrl = await window.AvatarLib.processPhotoFile(f);
        const cleanName = f.name.replace(/\.[^.]+$/, '').slice(0, 14) || `참가자${participants.length + 1}`;
        const color = window.AvatarLib.BALL_COLORS[participants.length % window.AvatarLib.BALL_COLORS.length];
        participants.push({
          id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name: cleanName,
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

  // Wire UI Events
  document.getElementById('btn-hero-start').addEventListener('click', startRace);
  document.getElementById('btn-side-start').addEventListener('click', startRace);
  document.getElementById('btn-restart-quick').addEventListener('click', startRace);
  document.getElementById('btn-stop-to-setup').addEventListener('click', backToSetup);
  document.getElementById('btn-hero-edit').addEventListener('click', () => {
    if (window.innerWidth <= 920) openMobileDrawer('participants');
    else switchTab('participants');
  });

  document.getElementById('btn-mobile-drawer').addEventListener('click', () => openMobileDrawer());
  document.getElementById('btn-close-drawer').addEventListener('click', closeMobileDrawer);

  el.btnClearFocus.addEventListener('click', () => {
    focusedBallId = null;
    renderLeaderboard();
  });

  // Camera Mode Buttons
  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      camMode = btn.dataset.cam;
      focusedBallId = null;
      document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Speed toggle
  el.btnSpeed.addEventListener('click', () => {
    speedMultiplier = speedMultiplier === 1 ? 1.5 : speedMultiplier === 1.5 ? 2 : 1;
    el.btnSpeed.textContent = `⏩ ${speedMultiplier}x`;
  });

  // Sound toggle
  el.btnSound.addEventListener('click', () => {
    const next = !audio.enabled;
    audio.setEnabled(next);
    el.btnSound.textContent = next ? '🔊' : '🔇';
    el.btnSound.classList.toggle('off', !next);
    el.btnSound.setAttribute('aria-pressed', String(next));
  });

  // Reduce motion toggle (header + settings synced)
  const syncReduceMotion = (val) => {
    optReduceMotion = val;
    renderer.reduceMotion = val;
    el.btnReduceMotion.classList.toggle('off', val);
    el.btnReduceMotion.setAttribute('aria-pressed', String(val));
    document.getElementById('opt-reduce-motion').checked = val;
  };
  el.btnReduceMotion.addEventListener('click', () => syncReduceMotion(!optReduceMotion));
  document.getElementById('opt-reduce-motion').addEventListener('change', (e) => syncReduceMotion(e.target.checked));

  // Other Settings
  document.getElementById('opt-countdown').addEventListener('change', (e) => { optCountdown = e.target.checked; });
  document.getElementById('opt-slowmo').addEventListener('change', (e) => { optSlowmo = e.target.checked; });
  document.getElementById('opt-minimap').addEventListener('change', (e) => {
    optMinimap = e.target.checked;
    renderer.showMinimap = optMinimap;
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      winMode = btn.dataset.winmode;
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
      updateIdleBadges();
      renderLeaderboard();
    });
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Add One Participant
  document.getElementById('btn-add-one').addEventListener('click', () => {
    const sample = window.AvatarLib.makeDefaultAvatarForIndex(participants.length, `참가자${participants.length + 1}`);
    participants.push({
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: sample.name,
      color: sample.color,
      count: 1,
      photo: sample.photo,
    });
    saveParticipants();
    renderParticipantList();
    if (phase === 'idle') initWorld();
    el.participantList.scrollTop = el.participantList.scrollHeight;
  });

  // Bulk Paste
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
      const name = (m ? m[1].trim() : tok).slice(0, 16);
      const count = m ? Math.max(1, Math.min(8, parseInt(m[2], 10))) : 1;
      const old = existingByName.get(name);
      if (old) return { ...old, name, count };
      const av = window.AvatarLib.makeDefaultAvatarForIndex(idx, name);
      return {
        id: 'p_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
        name,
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

  // Search Filter & Group Presets & Color Shuffle
  const searchInputEl = document.getElementById('participant-search');
  if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
      participantSearchQuery = e.target.value || '';
      renderParticipantList();
    });
  }

  document.querySelectorAll('.chip-btn[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      activePreset = preset;
      if (['all', 'marketer', 'manager'].includes(preset)) {
        participants = getInitialRoster(preset);
      } else {
        const n = parseInt(preset, 10) || 10;
        participants = window.AvatarLib.getDefaultParticipants(n);
      }
      saveParticipants();
      renderParticipantList();
      if (phase === 'idle') initWorld();
    });
  });

  document.getElementById('btn-shuffle-colors').addEventListener('click', () => {
    const palette = [...window.AvatarLib.BALL_COLORS].sort(() => Math.random() - 0.5);
    participants.forEach((p, i) => { p.color = palette[i % palette.length]; });
    saveParticipants();
    renderParticipantList();
    if (phase === 'idle') initWorld();
  });

  document.getElementById('btn-reset-defaults').addEventListener('click', () => {
    activePreset = 'all';
    participantSearchQuery = '';
    if (searchInputEl) searchInputEl.value = '';
    participants = getInitialRoster('all');
    saveParticipants();
    renderParticipantList();
    initWorld();
  });

  // Winner Modal Actions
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
  renderCourseCards();
  renderParticipantList();
  initWorld();
  requestAnimationFrame(loop);
})();
