// 8-Substep Fair 2.5D/3D Pinball Physics Engine:
// Walls, Pegs, Bumpers, Waterwheels, Flippers, Shortcut Tubes, Side Jump Cannons,
// Teleport Portals, Shatter Sawblades + Angelic Respawn, 1st↔Last Rank Swappers, Mystery Boxes & 3D Z-Height Arcs!
(function (global) {
  const BALL_RADIUS = 20;
  const GRAVITY = 880;
  const MAX_SPEED = 1540;
  const SUBSTEPS = 8;

  function computeBallRadius(totalBalls) {
    if (totalBalls > 48) return 15;
    if (totalBalls > 24) return 17;
    return BALL_RADIUS;
  }

  function closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return { x: x1, y: y1, t: 0 };
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return { x: x1 + t * dx, y: y1 + t * dy, t };
  }

  function precomputeShortcut(sc) {
    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < sc.points.length - 1; i++) {
      const a = sc.points[i];
      const b = sc.points[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      segs.push({ a, b, len, startDist: totalLen, endDist: totalLen + len });
      totalLen += len;
    }
    return { ...sc, segs, totalLen, pulse: 0 };
  }

  function sampleShortcut(sc, dist) {
    if (dist <= 0) return { x: sc.points[0].x, y: sc.points[0].y, angle: 0 };
    for (let i = 0; i < sc.segs.length; i++) {
      const s = sc.segs[i];
      if (dist <= s.endDist || i === sc.segs.length - 1) {
        const localT = s.len > 0 ? Math.min(1, Math.max(0, (dist - s.startDist) / s.len)) : 1;
        return {
          x: s.a.x + (s.b.x - s.a.x) * localT,
          y: s.a.y + (s.b.y - s.a.y) * localT,
          angle: Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x),
        };
      }
    }
    const last = sc.points[sc.points.length - 1];
    return { x: last.x, y: last.y, angle: Math.PI / 2 };
  }

  class PhysicsWorld {
    constructor(courseDef, onEvent, winMode = 'first') {
      this.courseDef = courseDef;
      this.onEvent = onEvent || (() => {});
      this.winMode = winMode === 'last' ? 'last' : 'first';
      this.width = courseDef.width;
      this.height = courseDef.height;
      this.finishY = courseDef.finishY;
      this.resetCourse();
    }

    setWinMode(mode) {
      this.winMode = mode === 'last' ? 'last' : 'first';
    }

    resetCourse() {
      const built = this.courseDef.build();
      this.walls = built.walls;
      this.diamonds = (built.diamonds || []).map((d) => ({ ...d, flash: 0 }));
      this.spinBars = (built.spinBars || []).map((sb) => ({ ...sb }));
      this.pegs = built.pegs;
      this.bumpers = built.bumpers;
      this.waterwheels = built.waterwheels;
      this.flippers = built.flippers.map((f) => ({ ...f, angle: f.baseAngle, omega: 0 }));
      this.shortcuts = built.shortcuts.map(precomputeShortcut);
      this.springs = built.springs.map((s) => ({ ...s, charge: 0, fireAnim: 0 }));
      this.portals = (built.portals || []).map((p) => ({ ...p, pulse: 0 }));
      this.saws = (built.saws || []).map((s) => ({ ...s, hitFlash: 0 }));
      this.rankSwappers = (built.rankSwappers || []).map((r) => ({ ...r, cooldown: 0, pulse: 0 }));
      this.mysteryBoxes = (built.mysteryBoxes || []).map((m) => ({ ...m, cooldown: 0, pulse: 0 }));
      this.gates = this.courseDef.gates.map((g) => ({ ...g, currentAngle: g.closedAngle }));
      this.gateOpenProgress = 0;
      this.gatesOpened = false;
      this.balls = [];
      this.finishedBalls = [];
      this.simTime = 0;
      this.raceElapsed = 0;
    }

    spawnBalls(participants) {
      this.balls = [];
      this.finishedBalls = [];
      const expanded = [];
      participants.forEach((p) => {
        const cnt = Math.max(1, Math.min(10, parseInt(p.count, 10) || 1));
        for (let i = 0; i < cnt; i++) {
          expanded.push({ ...p, ballIndex: i + 1, totalCopies: cnt });
        }
      });

      // Fair Fisher-Yates shuffle every race
      for (let i = expanded.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [expanded[i], expanded[j]] = [expanded[j], expanded[i]];
      }

      const ballR = computeBallRadius(expanded.length);
      const area = this.courseDef.spawnArea;
      const spanW = area.maxX - area.minX;
      const minStepX = ballR * 2 + 10;
      const maxCols = Math.max(4, Math.floor((spanW - minStepX * 0.5) / minStepX) + 1);
      let cols = Math.min(maxCols, Math.max(4, Math.ceil(Math.sqrt(expanded.length * 3.2))));
      if (expanded.length <= 8) {
        cols = Math.min(maxCols, expanded.length);
      } else if (Math.ceil(expanded.length / cols) > 5) {
        cols = maxCols;
      }
      const spacingX = cols > 1 ? Math.min(72, (spanW - minStepX * 0.5) / (cols - 1)) : 0;
      const spacingY = ballR * 2 + 4;
      const totalGridW = (cols - 1) * spacingX + (expanded.length > cols ? spacingX * 0.5 : 0);
      const baseLeftX = (area.minX + area.maxX) / 2 - totalGridW / 2;

      expanded.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const hexOffset = (row % 2 === 1 && cols > 1) ? spacingX * 0.5 : 0;
        const jitterX = (Math.random() - 0.5) * 6.0;
        const jitterY = (Math.random() - 0.5) * 3.0;
        const x = Math.min(area.maxX, Math.max(area.minX, baseLeftX + col * spacingX + hexOffset + jitterX));
        const y = Math.max(48 + ballR, (area.maxY - 6) - row * spacingY + jitterY);
        this.balls.push({
          id: 'b_' + idx + '_' + Math.random().toString(36).slice(2, 6),
          participantId: item.id,
          name: item.name,
          teamShort: item.teamShort || '',
          leaderName: item.leaderName || '',
          marbleLabel: item.marbleLabel || '',
          sub: item.sub || '',
          winnerOrg: item.winnerOrg || item.sub || '',
          winnerDisplay: item.winnerDisplay || item.name,
          group: item.group || '',
          color: item.color,
          photo: item.photo,
          x,
          y,
          bestY: y,
          noProgressTimer: 0,
          z: 0,
          vz: 0,
          vx: (Math.random() - 0.5) * 44,
          vy: 0,
          r: ballR,
          rot: 0,
          scaleX: 1,
          scaleY: 1,
          squashAngle: 0,
          state: 'racing',
          shortcut: null,
          shortcutDist: 0,
          shortcutCooldown: 0,
          portalCooldown: 0,
          shieldTimer: 0,
          respawnTimer: 0,
          respawnFromX: 0,
          respawnFromY: 0,
          respawnToX: 0,
          respawnToY: 0,
          springObj: null,
          springTimer: 0,
          stuckTimer: 0,
          phaseSlipTimer: 0,
          finishRank: null,
          finishTime: null,
          statusTag: '',
          statusTimer: 0,
          trail: [],
          stats: {
            bumperHits: 0,
            shortcutsUsed: 0,
            springJumps: 0,
            waterwheelHits: 0,
            teleports: 0,
            revives: 0,
            swaps: 0,
          },
        });
      });
    }

    openGates() {
      this.gatesOpened = true;
      this.raceElapsed = 0;
      this.onEvent('gate_open', { x: this.width / 2, y: 245 });
    }

    _corridorGuideX(y, currentX) {
      const cid = this.courseDef.id;
      if (cid === 'zigzag-corridor') {
        if (y < 660) return 260;
        if (y < 1180) return 680;
        if (y < 1960) return currentX < 480 ? 200 : 760;
        if (y < 2540) return 480;
        if (y < 3060) return 200;
        if (y < 3520) return 680;
        if (y < 4080) return 220;
        return 480;
      }
      if (cid === 'twin-tunnel') {
        if (y < 2260) return currentX < 480 ? 240 : 720;
        return 480;
      }
      // chaos-citadel
      if (y < 2700) return 480;
      if (y < 3280) return 480;
      if (y < 3720) return 720;
      if (y < 4120) return 230;
      return 480;
    }

    step(dt) {
      if (dt <= 0) return;
      this.simTime += dt;
      if (this.gatesOpened) {
        this.raceElapsed += dt;
        this.gateOpenProgress = Math.min(1, this.gateOpenProgress + dt * 4.2);
      }

      this.gates.forEach((g) => {
        const ease = 1 - Math.pow(1 - this.gateOpenProgress, 3);
        g.currentAngle = g.closedAngle + (g.openAngle - g.closedAngle) * ease;
      });

      this.pegs.forEach((p) => { if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 4.5); });
      this.diamonds.forEach((d) => { if (d.flash > 0) d.flash = Math.max(0, d.flash - dt * 4.5); });
      this.bumpers.forEach((b) => { if (b.hitAnim > 0) b.hitAnim = Math.max(0, b.hitAnim - dt * 5.0); });
      this.shortcuts.forEach((sc) => { if (sc.pulse > 0) sc.pulse = Math.max(0, sc.pulse - dt * 2.2); });
      this.springs.forEach((sp) => { if (sp.fireAnim > 0) sp.fireAnim = Math.max(0, sp.fireAnim - dt * 4.0); });
      this.portals.forEach((pt) => { if (pt.pulse > 0) pt.pulse = Math.max(0, pt.pulse - dt * 2.4); });
      this.saws.forEach((sw) => {
        sw.angle += sw.omega * dt;
        if (sw.hitFlash > 0) sw.hitFlash = Math.max(0, sw.hitFlash - dt * 3.5);
      });
      this.rankSwappers.forEach((rs) => {
        if (rs.cooldown > 0) rs.cooldown = Math.max(0, rs.cooldown - dt);
        if (rs.pulse > 0) rs.pulse = Math.max(0, rs.pulse - dt * 2.0);
      });
      this.mysteryBoxes.forEach((mb) => {
        if (mb.cooldown > 0) mb.cooldown = Math.max(0, mb.cooldown - dt);
        if (mb.pulse > 0) mb.pulse = Math.max(0, mb.pulse - dt * 2.5);
      });

      const subDt = dt / SUBSTEPS;

      for (let s = 0; s < SUBSTEPS; s++) {
        const subTime = this.simTime - dt + (s + 1) * subDt;

        this.waterwheels.forEach((w) => {
          w.angle += w.omega * subDt;
        });

        this.spinBars.forEach((sb) => {
          sb.angle += sb.omega * subDt;
        });

        this.flippers.forEach((f) => {
          const prevAngle = f.angle;
          const wave = Math.sin(subTime * f.freq + f.phase);
          const flick = wave > 0.55 ? Math.pow((wave - 0.55) / 0.45, 0.7) : -0.15;
          f.angle = f.baseAngle - f.amp * flick;
          f.omega = (f.angle - prevAngle) / subDt;
        });

        for (let i = 0; i < this.balls.length; i++) {
          const b = this.balls[i];
          if (b.shortcutCooldown > 0) b.shortcutCooldown -= subDt;
          if (b.portalCooldown > 0) b.portalCooldown -= subDt;
          if (b.shieldTimer > 0) b.shieldTimer -= subDt;
          if (b.phaseSlipTimer > 0) b.phaseSlipTimer -= subDt;

          if (b.z > 0 || b.vz !== 0) {
            b.vz -= 680 * subDt;
            b.z += b.vz * subDt;
            if (b.z <= 0) {
              b.z = 0;
              b.vz = Math.abs(b.vz) > 90 ? -b.vz * 0.25 : 0;
            }
          }

          if (b.state === 'respawning') {
            b.respawnTimer -= subDt;
            const t = Math.min(1, Math.max(0, 1 - b.respawnTimer / 1.35));
            const ease = 1 - Math.pow(1 - t, 3);
            b.x = b.respawnFromX + (b.respawnToX - b.respawnFromX) * ease;
            b.y = b.respawnFromY + (b.respawnToY - b.respawnFromY) * ease;
            b.z = 35 + Math.sin(t * Math.PI) * 45;
            b.vx = 0;
            b.vy = 0;
            if (b.respawnTimer <= 0) {
              b.state = 'racing';
              b.x = b.respawnToX;
              b.y = b.respawnToY;
              b.z = 42;
              b.vz = -80;
              b.vx = (Math.random() - 0.5) * 260;
              b.vy = -120;
              b.stats.revives++;
              b.shieldTimer = b.stats.revives >= 2 ? 14.0 : 5.4;
              b.statusTag = '👼 무적 부활!';
              b.statusTimer = 2.6;
              this._squash(b, 1.35, 0.72, 0);
              this.onEvent('ball_revive', { ball: b, x: b.x, y: b.y });
            }
            continue;
          }

          if (b.state === 'shortcut') {
            b.shortcutDist += b.shortcut.speed * subDt;
            const sample = sampleShortcut(b.shortcut, b.shortcutDist);
            b.x = sample.x;
            b.y = sample.y;
            b.z = 16;
            b.vx = Math.cos(sample.angle) * b.shortcut.speed;
            b.vy = Math.sin(sample.angle) * b.shortcut.speed;
            b.rot += 16 * subDt;
            if (b.shortcutDist >= b.shortcut.totalLen) {
              const sc = b.shortcut;
              b.state = 'racing';
              b.shortcut = null;
              b.shortcutCooldown = 1.6;
              b.vx = sc.exitBoost.vx + (Math.random() - 0.5) * 90;
              b.vy = sc.exitBoost.vy;
              b.vz = 220;
              this._squash(b, 1.32, 0.72, Math.atan2(b.vy, b.vx));
              this.onEvent('shortcut_exit', { ball: b, shortcut: sc, x: b.x, y: b.y });
            }
            continue;
          }

          if (b.state === 'spring') {
            b.springTimer -= subDt;
            const sp = b.springObj;
            b.x += (sp.x - b.x) * Math.min(1, subDt * 18);
            b.y = sp.y - b.r + 12 * (1 - Math.max(0, b.springTimer / 0.22));
            sp.charge = Math.min(1, 1 - Math.max(0, b.springTimer / 0.22));
            if (b.springTimer <= 0) {
              b.state = 'racing';
              b.vx = sp.launchVx + (Math.random() - 0.5) * 85;
              b.vy = sp.launchVy + (Math.random() - 0.5) * 60;
              b.vz = 360;
              b.springObj = null;
              b.stats.springJumps++;
              b.statusTag = '🚀 점프!';
              b.statusTimer = 2.0;
              sp.charge = 0;
              sp.fireAnim = 1;
              this._squash(b, 0.72, 1.35, Math.atan2(b.vy, b.vx));
              this.onEvent('spring_launch', { ball: b, spring: sp, x: sp.x, y: sp.y });
            }
            continue;
          }

          // Gravity & air drag (identical for every ball)
          b.vy += GRAVITY * subDt;
          const drag = Math.pow(0.996, subDt * 60);
          b.vx *= drag;
          b.vy *= drag;

          const spd = Math.hypot(b.vx, b.vy);
          if (spd > MAX_SPEED) {
            const k = MAX_SPEED / spd;
            b.vx *= k;
            b.vy *= k;
          }

          b.x += b.vx * subDt;
          b.y += b.vy * subDt;
          b.rot += (b.vx / b.r) * subDt * 0.65;

          // Collisions: Static Walls
          for (let w = 0; w < this.walls.length; w++) {
            const wall = this.walls[w];
            this._collideSegment(b, wall.x1, wall.y1, wall.x2, wall.y2, 0, 0, 0.62, 6);
          }

          // Collisions: Start Gates
          if (this.gateOpenProgress < 0.92) {
            for (let g = 0; g < this.gates.length; g++) {
              const gt = this.gates[g];
              const gx2 = gt.pivotX + Math.cos(gt.currentAngle) * gt.length;
              const gy2 = gt.pivotY + Math.sin(gt.currentAngle) * gt.length;
              this._collideSegment(b, gt.pivotX, gt.pivotY, gx2, gy2, 0, 0, 0.45, 7);
            }
          }

          // Collisions: 3D Diamond Pillars
          for (let di = 0; di < this.diamonds.length; di++) {
            const dm = this.diamonds[di];
            const rad = dm.size;
            if (Math.abs(b.x - dm.x) > rad + b.r + 8 || Math.abs(b.y - dm.y) > rad + b.r + 8) continue;
            const top = [dm.x, dm.y - rad];
            const right = [dm.x + rad, dm.y];
            const bot = [dm.x, dm.y + rad];
            const left = [dm.x - rad, dm.y];
            const edges = [
              [top, right], [right, bot], [bot, left], [left, top],
            ];
            for (let ei = 0; ei < 4; ei++) {
              const e = edges[ei];
              const hit = this._collideSegment(b, e[0][0], e[0][1], e[1][0], e[1][1], 0, 0, 0.72, 3);
              if (hit && hit.impact > 65) {
                dm.flash = 1;
                if (Math.abs(b.x - dm.x) < 4 && b.y < dm.y) {
                  b.vx += (Math.random() < 0.5 ? -1 : 1) * 55;
                }
                this.onEvent('peg_hit', { ball: b, speed: hit.impact, x: hit.cx, y: hit.cy });
              }
            }
          }

          // Collisions: Rotating Gate Spin-Bars
          for (let sbi = 0; sbi < this.spinBars.length; sbi++) {
            const sb = this.spinBars[sbi];
            const isFinalGateBar = sb.y > this.finishY - 210;
            if (!isFinalGateBar && b.phaseSlipTimer > 0) continue;
            const dxH = b.x - sb.x;
            const dyH = b.y - sb.y;
            const bound = sb.halfLen + b.r + 14;
            if (dxH * dxH + dyH * dyH > bound * bound) continue;
            const cx = Math.cos(sb.angle) * sb.halfLen;
            const cy = Math.sin(sb.angle) * sb.halfLen;
            const hit1 = this._collideRotatingSegment(b, sb.x, sb.y, sb.x + cx, sb.y + cy, sb.omega, 0.76, 8);
            const hit2 = this._collideRotatingSegment(b, sb.x, sb.y, sb.x - cx, sb.y - cy, sb.omega, 0.76, 8);
            const hit = hit1 || hit2;
            if (hit && hit.impact > 90) {
              this.onEvent('waterwheel_hit', { ball: b, wheel: sb, x: hit.cx, y: hit.cy, lifted: b.vy < -140 });
            }
          }

          // Collisions: Pegs
          for (let p = 0; p < this.pegs.length; p++) {
            const peg = this.pegs[p];
            const dx = b.x - peg.x;
            const dy = b.y - peg.y;
            const minDist = b.r + peg.r;
            const dSq = dx * dx + dy * dy;
            if (dSq < minDist * minDist && dSq > 1e-6) {
              const d = Math.sqrt(dSq);
              const nx = dx / d;
              const ny = dy / d;
              b.x += nx * (minDist - d);
              b.y += ny * (minDist - d);
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                const rest = 0.72;
                b.vx -= (1 + rest) * vn * nx;
                b.vy -= (1 + rest) * vn * ny;
                if (Math.abs(nx) < 0.08) b.vx += (Math.random() < 0.5 ? -1 : 1) * 48;
                if (Math.abs(vn) > 65) {
                  peg.flash = 1;
                  this.onEvent('peg_hit', { ball: b, peg, speed: Math.abs(vn), x: peg.x, y: peg.y });
                }
              }
            }
          }

          // Collisions: High-Bounce 3D Dome Bumpers
          for (let k = 0; k < this.bumpers.length; k++) {
            const bm = this.bumpers[k];
            const dx = b.x - bm.x;
            const dy = b.y - bm.y;
            const minDist = b.r + bm.r;
            const dSq = dx * dx + dy * dy;
            if (dSq < minDist * minDist && dSq > 1e-6) {
              const d = Math.sqrt(dSq);
              const nx = dx / d;
              const ny = dy / d;
              b.x += nx * (minDist - d + 1.5);
              b.y += ny * (minDist - d + 1.5);
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 120) {
                const kick = Math.max(bm.power, Math.abs(vn) * 1.28);
                const upBias = ny < 0.25 ? -145 : 0;
                b.vx = nx * kick + (Math.random() - 0.5) * 65;
                b.vy = ny * kick + upBias;
                b.vz = Math.max(b.vz, 240);
                bm.hitAnim = 1;
                b.stats.bumperHits++;
                this._squash(b, 0.74, 1.32, Math.atan2(ny, nx));
                this.onEvent('bumper_hit', { ball: b, bumper: bm, x: bm.x + nx * bm.r, y: bm.y + ny * bm.r });
              }
            }
          }

          // Collisions: Rotating 3D Waterwheels
          for (let w = 0; w < this.waterwheels.length; w++) {
            if (b.phaseSlipTimer > 0) break;
            const ww = this.waterwheels[w];
            const distHubSq = (b.x - ww.x) ** 2 + (b.y - ww.y) ** 2;
            const maxR = ww.radius + b.r + 16;
            if (distHubSq > maxR * maxR) continue;

            const hubR = 24;
            const minHub = b.r + hubR;
            if (distHubSq < minHub * minHub && distHubSq > 1e-6) {
              const d = Math.sqrt(distHubSq);
              const nx = (b.x - ww.x) / d;
              const ny = (b.y - ww.y) / d;
              b.x += nx * (minHub - d);
              b.y += ny * (minHub - d);
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                b.vx -= 1.6 * vn * nx;
                b.vy -= 1.6 * vn * ny;
              }
            }

            for (let bi = 0; bi < ww.blades; bi++) {
              const ang = ww.angle + (bi * Math.PI * 2) / ww.blades;
              const x2 = ww.x + Math.cos(ang) * ww.radius;
              const y2 = ww.y + Math.sin(ang) * ww.radius;
              const hit = this._collideRotatingSegment(b, ww.x, ww.y, x2, y2, ww.omega, 0.52, 8);
              if (hit && hit.impact > 95) {
                b.stats.waterwheelHits++;
                this.onEvent('waterwheel_hit', {
                  ball: b,
                  wheel: ww,
                  x: hit.cx,
                  y: hit.cy,
                  lifted: b.vy < -110,
                });
              }
            }
          }

          // Collisions: Oscillating Flippers
          for (let fi = 0; fi < this.flippers.length; fi++) {
            const fl = this.flippers[fi];
            const x2 = fl.pivotX + Math.cos(fl.angle) * fl.length;
            const y2 = fl.pivotY + Math.sin(fl.angle) * fl.length;
            const hit = this._collideRotatingSegment(b, fl.pivotX, fl.pivotY, x2, y2, fl.omega, 0.78, 9);
            if (hit && hit.impact > 110) {
              b.vz = Math.max(b.vz, 190);
              this.onEvent('peg_hit', { ball: b, speed: hit.impact * 1.4, x: hit.cx, y: hit.cy });
            }
          }

          // 3D Dimensional Teleport Portals
          if (b.state === 'racing' && b.finishRank === null && b.portalCooldown <= 0) {
            for (let pi = 0; pi < this.portals.length; pi++) {
              const pt = this.portals[pi];
              const d = Math.hypot(b.x - pt.inX, b.y - pt.inY);
              if (d < pt.r + b.r * 0.45) {
                const fromX = b.x, fromY = b.y;
                b.x = pt.outX + (Math.random() - 0.5) * 18;
                b.y = pt.outY;
                b.vx = pt.exitVx + (Math.random() - 0.5) * 90;
                b.vy = pt.exitVy;
                b.z = 38;
                b.vz = 190;
                b.portalCooldown = 2.4;
                b.trail = [];
                b.stats.teleports++;
                b.statusTag = pt.isForward ? '🌀 워프 돌파!' : '🌀 역워프!';
                b.statusTimer = 2.4;
                pt.pulse = 1;
                this._squash(b, 0.65, 1.42, 0);
                this.onEvent('teleport', { ball: b, portal: pt, fromX, fromY, toX: b.x, toY: b.y });
                break;
              }
            }
          }

          // 3D Shatter Sawblades + Angelic Respawn
          if (b.state === 'racing' && b.finishRank === null) {
            for (let si = 0; si < this.saws.length; si++) {
              const sw = this.saws[si];
              const d = Math.hypot(b.x - sw.x, b.y - sw.y);
              if (d < sw.r + b.r - 4) {
                if (b.shieldTimer > 0) {
                  const nx = (b.x - sw.x) / Math.max(1, d);
                  const ny = (b.y - sw.y) / Math.max(1, d);
                  b.x = sw.x + nx * (sw.r + b.r + 3);
                  b.y = sw.y + ny * (sw.r + b.r + 3);
                  b.vx = nx * 460;
                  b.vy = ny * 460;
                  this.onEvent('peg_hit', { ball: b, speed: 400, x: b.x, y: b.y });
                } else {
                  sw.hitFlash = 1;
                  b.state = 'respawning';
                  b.respawnTimer = 1.35;
                  b.respawnFromX = b.x;
                  b.respawnFromY = b.y;
                  if (typeof sw.respawnX === 'number' && typeof sw.respawnY === 'number') {
                    const jitter = sw.respawnJitter || 28;
                    b.respawnToX = sw.respawnX + (Math.random() - 0.5) * jitter * 2;
                    b.respawnToY = sw.respawnY;
                  } else {
                    b.respawnToX = Math.min(this.width - 200, Math.max(200, sw.x));
                    b.respawnToY = Math.max(360, sw.y + (sw.respawnOffsetY || -300));
                  }
                  b.trail = [];
                  b.statusTag = '💥 부활 대기!';
                  b.statusTimer = 1.5;
                  this.onEvent('ball_shatter', { ball: b, saw: sw, x: b.x, y: b.y });
                  break;
                }
              }
            }
          }
          if (b.state !== 'racing') continue;

          // 3D 1st ↔ Last-Place Rank Swapper Crystal
          if (b.finishRank === null) {
            for (let ri = 0; ri < this.rankSwappers.length; ri++) {
              const rs = this.rankSwappers[ri];
              if (rs.cooldown > 0) continue;
              const d = Math.hypot(b.x - rs.x, b.y - rs.y);
              if (d < rs.r + b.r * 0.7) {
                const active = this.getRankedBalls().filter((x) => x.finishRank === null && x.state === 'racing');
                if (active.length >= 2) {
                  const first = active[0];
                  const last = active[active.length - 1];
                  if (first.id !== last.id && first.y - last.y > 110) {
                    rs.cooldown = rs.maxCooldown;
                    rs.pulse = 1;
                    const fx = first.x, fy = first.y, fvx = first.vx, fvy = first.vy;
                    const lx = last.x, ly = last.y, lvx = last.vx, lvy = last.vy;
                    first.x = lx; first.y = ly; first.vx = lvx * 0.5; first.vy = Math.min(180, lvy * 0.5);
                    last.x = fx; last.y = fy; last.vx = fvx * 0.5; last.vy = Math.max(120, fvy * 0.6);
                    first.z = 48; first.vz = 200;
                    last.z = 48; last.vz = 260;
                    first.shieldTimer = Math.max(first.shieldTimer, 1.5);
                    last.shieldTimer = Math.max(last.shieldTimer, 1.8);
                    first.trail = [];
                    last.trail = [];
                    first.statusTag = '😱 꼴등 추락!';
                    first.statusTimer = 3.0;
                    last.statusTag = '👑 역전 1등!';
                    last.statusTimer = 3.2;
                    first.stats.swaps++;
                    last.stats.swaps++;
                    this.onEvent('rank_swap', {
                      triggerBall: b,
                      firstBall: first,
                      lastBall: last,
                      swapper: rs,
                      firstOldX: fx, firstOldY: fy,
                      lastOldX: lx, lastOldY: ly,
                    });
                  }
                }
                break;
              }
            }
          }

          // 3D Mystery Lucky Box (?)
          if (b.finishRank === null) {
            for (let mi = 0; mi < this.mysteryBoxes.length; mi++) {
              const mb = this.mysteryBoxes[mi];
              if (mb.cooldown > 0) continue;
              const d = Math.hypot(b.x - mb.x, b.y - mb.y);
              if (d < mb.r + b.r * 0.75) {
                mb.cooldown = mb.maxCooldown;
                mb.pulse = 1;
                const roll = Math.floor(Math.random() * 4);
                let effectName = '';
                if (roll === 0) {
                  b.vy += 520;
                  b.vz = 220;
                  b.statusTag = '⚡ 터보 부스트!';
                  b.statusTimer = 2.2;
                  effectName = '터보 부스트 가속!';
                } else if (roll === 1) {
                  b.shieldTimer = 4.5;
                  b.statusTag = '🛡️ 황금 방어막!';
                  b.statusTimer = 3.5;
                  effectName = '4.5초 무적 방어막 획득!';
                } else if (roll === 2) {
                  b.vy = -760;
                  b.vx += (Math.random() - 0.5) * 320;
                  b.vz = 340;
                  b.statusTag = '🎈 슈퍼 점프!';
                  b.statusTimer = 2.0;
                  effectName = '반중력 슈퍼 점프!';
                } else {
                  this.balls.forEach((other) => {
                    if (other.id === b.id || other.state !== 'racing') return;
                    const odx = other.x - b.x;
                    const ody = other.y - b.y;
                    const od = Math.hypot(odx, ody);
                    if (od > 1 && od < 220) {
                      other.vx += (odx / od) * 560;
                      other.vy += (ody / od) * 460 - 220;
                      other.vz = 240;
                    }
                  });
                  b.statusTag = '💥 충격파 방출!';
                  b.statusTimer = 2.2;
                  effectName = '주변 경쟁자 튕겨내기 충격파!';
                }
                this.onEvent('mystery_box', { ball: b, box: mb, effectName, x: mb.x, y: mb.y });
                break;
              }
            }
          }

          // Shortcut Turbo Tube intake
          if (b.state === 'racing' && b.shortcutCooldown <= 0) {
            for (let scIdx = 0; scIdx < this.shortcuts.length; scIdx++) {
              const sc = this.shortcuts[scIdx];
              const entry = sc.points[0];
              const d = Math.hypot(b.x - entry.x, b.y - entry.y);
              if (d < sc.entryRadius) {
                b.state = 'shortcut';
                b.shortcut = sc;
                b.shortcutDist = 0;
                b.stats.shortcutsUsed++;
                b.statusTag = '⚡ 지름길!';
                b.statusTimer = 2.6;
                sc.pulse = 1;
                this.onEvent('shortcut_enter', { ball: b, shortcut: sc, x: entry.x, y: entry.y });
                break;
              }
            }
          }

          // Side Jump Cannon trigger
          if (b.state === 'racing') {
            for (let spIdx = 0; spIdx < this.springs.length; spIdx++) {
              const sp = this.springs[spIdx];
              if (
                Math.abs(b.x - sp.x) < sp.width * 0.54 &&
                b.y + b.r >= sp.y - 18 &&
                b.y - b.r <= sp.y + 20 &&
                b.vy >= -45
              ) {
                b.state = 'spring';
                b.springObj = sp;
                b.springTimer = 0.22;
                b.vx = 0;
                b.vy = 0;
                this.onEvent('spring_charge', { ball: b, spring: sp, x: sp.x, y: sp.y });
                break;
              }
            }
          }

          // Check Finish Line crossing
          if (b.state === 'racing' && b.y >= this.finishY && b.finishRank === null) {
            b.finishRank = this.finishedBalls.length + 1;
            b.finishTime = this.raceElapsed;
            b.statusTag = b.finishRank === 1 ? '👑 1등 골인!' : `🏁 ${b.finishRank}위`;
            b.statusTimer = 99;
            this.finishedBalls.push(b);
            this.onEvent('ball_finished', { ball: b, rank: b.finishRank, x: b.x, y: this.finishY });
          }

          // World bounds clamp
          if (b.x < 40 + b.r) { b.x = 40 + b.r; if (b.vx < 0) b.vx = -b.vx * 0.6; }
          if (b.x > this.width - 40 - b.r) { b.x = this.width - 40 - b.r; if (b.vx > 0) b.vx = -b.vx * 0.6; }
          if (b.y > this.height - 50 - b.r) {
            b.y = this.height - 50 - b.r;
            if (b.vy > 0) b.vy = -b.vy * 0.35;
            b.vx *= 0.96;
          }
        }

        // Fair Symmetric Ball-vs-Ball Elastic Collisions
        for (let i = 0; i < this.balls.length; i++) {
          const a = this.balls[i];
          if (a.state !== 'racing') continue;
          for (let j = i + 1; j < this.balls.length; j++) {
            const b = this.balls[j];
            if (b.state !== 'racing') continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minD = a.r + b.r;
            const dSq = dx * dx + dy * dy;
            if (dSq < minD * minD && dSq > 1e-6) {
              const d = Math.sqrt(dSq);
              const nx = dx / d;
              const ny = dy / d;
              const overlap = (minD - d) * 0.5;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const vn = rvx * nx + rvy * ny;
              if (vn < 0) {
                const rest = 0.68;
                const imp = -(1 + rest) * vn * 0.5;
                a.vx -= imp * nx;
                a.vy -= imp * ny;
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
            }
          }
        }
      }

      // Per-frame spring recovery, trails, and symmetric anti-stuck watchdog for all balls
      for (let i = 0; i < this.balls.length; i++) {
        const b = this.balls[i];
        b.scaleX += (1 - b.scaleX) * Math.min(1, dt * 14);
        b.scaleY += (1 - b.scaleY) * Math.min(1, dt * 14);
        if (Math.abs(1 - b.scaleX) < 0.005) b.scaleX = 1;
        if (Math.abs(1 - b.scaleY) < 0.005) b.scaleY = 1;

        if (b.statusTimer > 0 && b.finishRank === null) {
          b.statusTimer -= dt;
          if (b.statusTimer <= 0) b.statusTag = '';
        }

        const speed = Math.hypot(b.vx, b.vy);
        if ((speed > 420 || b.state === 'shortcut' || b.z > 14) && b.state !== 'respawning') {
          b.trail.push({ x: b.x, y: b.y - b.z * 0.65, alpha: b.state === 'shortcut' ? 0.95 : 0.68 });
          if (b.trail.length > 15) b.trail.shift();
        } else if (b.trail.length > 0) {
          b.trail.shift();
        }
        for (let t = 0; t < b.trail.length; t++) {
          b.trail[t].alpha *= 0.89;
        }

        if (this.gatesOpened && b.state === 'racing' && b.finishRank === null) {
          if (b.y > b.bestY + 14) {
            b.bestY = b.y;
            b.noProgressTimer = 0;
          } else {
            b.noProgressTimer += dt;
          }

          if (speed < 36) {
            b.stuckTimer += dt;
            if (b.stuckTimer > 0.8) {
              b.stuckTimer = 0;
              const guideX = this._corridorGuideX(b.y, b.x);
              b.vx += Math.sign(guideX - b.x || (Math.random() < 0.5 ? -1 : 1)) * (150 + Math.random() * 120);
              b.vy -= 200 + Math.random() * 90;
              b.vz = 150;
              this._squash(b, 0.82, 1.22, -Math.PI / 2);
            }
          } else {
            b.stuckTimer = Math.max(0, b.stuckTimer - dt * 2);
          }

          // Symmetric anti-oscillation nudge so no ball gets trapped forever behind a waterwheel or corner
          if (b.noProgressTimer > 2.6) {
            const inZigzagLeftPocket = this.courseDef.id === 'zigzag-corridor' && b.x < 235 && b.y > 2930 && b.y < 3190;
            if (inZigzagLeftPocket && this.springs.length > 0) {
              const sp = this.springs[0];
              b.vx += (sp.x - b.x) * 4.5;
              b.vy = Math.max(b.vy, 140);
              b.noProgressTimer = 0.8;
            } else {
              b.phaseSlipTimer = Math.max(b.phaseSlipTimer, 1.0);
              const guideX = this._corridorGuideX(b.y + 40, b.x);
              b.vx += (guideX - b.x) * 1.0 + (Math.random() - 0.5) * 160;
              b.vy = Math.max(b.vy + 240, 290);
              b.vz = Math.max(b.vz, 130);
              b.noProgressTimer = 0.8;
            }
          }
        }
      }
    }

    _squash(b, sx, sy, angle) {
      b.scaleX = sx;
      b.scaleY = sy;
      b.squashAngle = angle;
    }

    _collideSegment(b, x1, y1, x2, y2, surfVx, surfVy, restitution, thickness) {
      const cp = closestPointOnSegment(b.x, b.y, x1, y1, x2, y2);
      const dx = b.x - cp.x;
      const dy = b.y - cp.y;
      const minD = b.r + thickness;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 1e-6) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const ny = dy / d;
        b.x += nx * (minD - d);
        b.y += ny * (minD - d);

        const rvx = b.vx - surfVx;
        const rvy = b.vy - surfVy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          b.vx -= (1 + restitution) * vn * nx;
          b.vy -= (1 + restitution) * vn * ny;
          const tx = -ny;
          const ty = nx;
          const vt = rvx * tx + rvy * ty;
          b.vx -= vt * 0.04 * tx;
          b.vy -= vt * 0.04 * ty;
          return { impact: Math.abs(vn), cx: cp.x, cy: cp.y };
        }
      }
      return null;
    }

    _collideRotatingSegment(b, px, py, x2, y2, omega, restitution, thickness) {
      const cp = closestPointOnSegment(b.x, b.y, px, py, x2, y2);
      const dx = b.x - cp.x;
      const dy = b.y - cp.y;
      const minD = b.r + thickness;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 1e-6) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const ny = dy / d;
        b.x += nx * (minD - d);
        b.y += ny * (minD - d);

        const rx = cp.x - px;
        const ry = cp.y - py;
        const surfVx = -omega * ry;
        const surfVy = omega * rx;

        const rvx = b.vx - surfVx;
        const rvy = b.vy - surfVy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          b.vx -= (1 + restitution) * vn * nx;
          b.vy -= (1 + restitution) * vn * ny;
          const tx = -ny;
          const ty = nx;
          const vt = rvx * tx + rvy * ty;
          b.vx -= vt * 0.12 * tx;
          b.vy -= vt * 0.12 * ty;
          return { impact: Math.abs(vn), cx: cp.x, cy: cp.y };
        }
      }
      return null;
    }

    getRankedBalls() {
      return [...this.balls].sort((a, b) => {
        if (a.finishRank !== null && b.finishRank !== null) return a.finishRank - b.finishRank;
        if (a.finishRank !== null) return -1;
        if (b.finishRank !== null) return 1;
        return b.y - a.y;
      });
    }
  }

  global.PhysicsWorld = PhysicsWorld;
})(window);
