// Volumetric 2.5D / 3D Arcade Pinball Renderer:
// Cast Floor Shadows, 3D Extruded Walls & Obstacles, Z-Height 3D Jumping Marbles,
// Glass Shards, Angelic Respawn Orbs, Dimensional Portals, Rotating Sawblades, Rank-Swap Crystals & Energy Beams!
(function (global) {
  const WALL_DEPTH = 14;

  class PinballRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.imageCache = new Map();
      this.particles = [];
      this.shards = [];
      this.rings = [];
      this.beams = [];
      this.skyBeams = [];
      this.floatTexts = [];
      this.flashAlpha = 0;
      this.flashColor = '#ffffff';
      this.showMinimap = true;
      this.reduceMotion = false;
    }

    getPhotoImage(dataUrl) {
      if (!dataUrl) return null;
      let img = this.imageCache.get(dataUrl);
      if (!img) {
        img = new Image();
        img.src = dataUrl;
        this.imageCache.set(dataUrl, img);
      }
      return img.complete && img.naturalWidth > 0 ? img : null;
    }

    spawnParticles(x, y, color, count = 10, speed = 260) {
      const cap = this.reduceMotion ? Math.ceil(count * 0.45) : count;
      for (let i = 0; i < cap; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 45,
          r: 2.5 + Math.random() * 4.5,
          color,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
        });
      }
    }

    // 3D Triangular Glass Shards for Ball Shatter!
    spawnShards(x, y, color, count = 18) {
      const cap = this.reduceMotion ? 8 : count;
      for (let i = 0; i < cap; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 180 + Math.random() * 380;
        this.shards.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 130,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 18,
          size: 7 + Math.random() * 9,
          color: i % 3 === 0 ? '#ffffff' : color,
          life: 0.75 + Math.random() * 0.45,
          maxLife: 1.2,
        });
      }
    }

    spawnRing(x, y, color, maxR = 85) {
      this.rings.push({ x, y, r: 16, maxR, color, alpha: 0.92 });
    }

    // Lightning / Warp Tether Beam between two world points (Teleport or 1st↔Last Swap!)
    spawnBeam(x1, y1, x2, y2, color1 = '#fde047', color2 = '#f43f5e', duration = 0.85) {
      this.beams.push({ x1, y1, x2, y2, color1, color2, life: duration, maxLife: duration });
    }

    // Vertical Golden Angelic Resurrection Sky-Beam!
    spawnSkyBeam(x, y, color = '#fde047') {
      this.skyBeams.push({ x, y, color, life: 0.75, maxLife: 0.75 });
    }

    spawnFloatText(x, y, text, color = '#fde047') {
      this.floatTexts.push({ x, y, vy: -95, text, color, life: 1.05, maxLife: 1.05 });
    }

    triggerFlash(color = '#ffffff', alpha = 0.22) {
      if (this.reduceMotion) return;
      this.flashColor = color;
      this.flashAlpha = Math.max(this.flashAlpha, alpha);
    }

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const sh = this.shards[i];
        sh.life -= dt;
        if (sh.life <= 0) { this.shards.splice(i, 1); continue; }
        sh.vy += 640 * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vrot * dt;
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.r += (r.maxR - r.r) * Math.min(1, dt * 10);
        r.alpha -= dt * 2.1;
        if (r.alpha <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].life -= dt;
        if (this.beams[i].life <= 0) this.beams.splice(i, 1);
      }
      for (let i = this.skyBeams.length - 1; i >= 0; i--) {
        this.skyBeams[i].life -= dt;
        if (this.skyBeams[i].life <= 0) this.skyBeams.splice(i, 1);
      }
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.life -= dt;
        ft.y += ft.vy * dt;
        if (ft.life <= 0) this.floatTexts.splice(i, 1);
      }
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.6);
      }
    }

    clearEffects() {
      this.particles.length = 0;
      this.shards.length = 0;
      this.rings.length = 0;
      this.beams.length = 0;
      this.skyBeams.length = 0;
      this.floatTexts.length = 0;
      this.flashAlpha = 0;
    }

    render(world, camera, opts = {}) {
      const ctx = this.ctx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = this.canvas.clientWidth || 800;
      const ch = this.canvas.clientHeight || 600;
      if (this.canvas.width !== Math.round(cw * dpr) || this.canvas.height !== Math.round(ch * dpr)) {
        this.canvas.width = Math.round(cw * dpr);
        this.canvas.height = Math.round(ch * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Rich studio cabinet ambient backdrop
      const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.35, 40, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.85);
      bg.addColorStop(0, '#18224a');
      bg.addColorStop(0.55, '#0c122b');
      bg.addColorStop(1, '#060916');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      const baseScale = Math.min(cw / (world.width + 52), 1.08);
      const effectiveScale = baseScale * camera.zoom;

      ctx.save();
      ctx.translate(cw * 0.5 + camera.shakeX, ch * 0.5 + camera.shakeY);
      if (camera.shakeRoll) ctx.rotate(camera.shakeRoll);
      ctx.scale(effectiveScale, effectiveScale);
      ctx.translate(-camera.x, -camera.y);

      const time = world.simTime;

      // 1. 3D Arcade Cabinet & Recessed Illuminated Playfield Deck
      this._draw3DBoardCabinet(ctx, world, time);

      // 2. Dimensional 3D Teleport Portals (Recessed Vortexes)
      this._drawPortals(ctx, world.portals || [], time);

      // 3. 3D Glass Shortcut Warp Tubes
      this._drawShortcuts(ctx, world.shortcuts, time);

      // 4. Finish Line Illuminated Checkered Arch
      this._drawFinishLine(ctx, world, time);

      // 5. 3D Extruded Metallic/Neon Walls & Hazard Gates
      this._draw3DWalls(ctx, world);

      // 6. 3D Side Jump Cannons (Springs)
      this._draw3DSprings(ctx, world.springs, time);

      // 7. 3D Wooden & Brass Waterwheels
      this._draw3DWaterwheels(ctx, world.waterwheels, time);

      // 8. 3D Oscillating Flippers
      this._draw3DFlippers(ctx, world.flippers);

      // 9. 3D Spinning Shatter Sawblades
      this._draw3DSaws(ctx, world.saws || [], time);

      // 10. 3D Levitating Rank-Swap Crystals (1st↔Last) & Mystery Boxes (?)
      this._draw3DRankSwappers(ctx, world.rankSwappers || [], time);
      this._draw3DMysteryBoxes(ctx, world.mysteryBoxes || [], time);

      // 11. 3D Metallic Plinko Pegs, 3D Diamond Pillars & Rotating Corridor Gate Bars
      this._draw3DPegs(ctx, world.pegs);
      this._draw3DDiamonds(ctx, world.diamonds || []);
      this._draw3DSpinBars(ctx, world.spinBars || [], time);

      // 12. 3D Volumetric Dome Bumpers
      this._draw3DBumpers(ctx, world.bumpers, time);

      // 13. Shockwave Rings & Warp / Swap Energy Beams
      this._drawRingsAndBeams(ctx, time);

      // 14. 3D Volumetric Marbles (sorted by z-height & rank so jumping balls fly OVER others!)
      const ranked = world.getRankedBalls();
      const winMode = opts.winMode || 'first';
      const unfinished = ranked.filter((b) => b.finishRank === null);
      const firstId = ranked.length > 0 && world.gatesOpened ? ranked[0].id : null;
      const contenderId = world.gatesOpened
        ? (winMode === 'last'
          ? (unfinished.length > 0 ? unfinished[unfinished.length - 1].id : (ranked[ranked.length - 1]?.id || null))
          : firstId)
        : null;
      const focusedBallId = opts.focusedBallId || null;

      const drawOrder = [...ranked].sort((a, b) => {
        if (a.id === focusedBallId) return 1;
        if (b.id === focusedBallId) return -1;
        if (a.id === contenderId) return 1;
        if (b.id === contenderId) return -1;
        if (Math.abs(a.z - b.z) > 2) return a.z - b.z;
        return a.y - b.y;
      });
      for (let i = 0; i < drawOrder.length; i++) {
        const b = drawOrder[i];
        this._draw3DBall(
          ctx,
          b,
          b.id === contenderId,
          b.id === firstId && firstId !== contenderId,
          b.id === focusedBallId,
          effectiveScale,
          time,
          winMode
        );
      }

      // 15. Resurrection Sky-Beams, Glass Shards, Particles & Floating Callouts
      this._drawForegroundEffects(ctx);

      ctx.restore(); // End world space

      // Photo-Finish Vignette
      if (opts.photoFinish) {
        const vig = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.25, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(244, 63, 94, 0.28)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, cw, ch);
      }

      if (this.flashAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      // Top-Left Corridor Minimap (leaves top-right completely clean for Live Ranking HUD!)
      if (this.showMinimap && cw >= 360) {
        this._drawMinimap(ctx, world, camera, cw, ch, effectiveScale, contenderId, firstId);
      }

      ctx.restore();
      return { baseScale, effectiveScale, cw, ch };
    }

    _draw3DBoardCabinet(ctx, world, time) {
      const W = world.width, H = world.height;

      // Outer 3D Arcade Cabinet Chassis Frame
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.beginPath();
      ctx.roundRect(18, 32, W - 24, H - 40, 34);
      ctx.fill();

      const chassisGrad = ctx.createLinearGradient(0, 0, W, 0);
      chassisGrad.addColorStop(0, '#334155');
      chassisGrad.addColorStop(0.06, '#64748b');
      chassisGrad.addColorStop(0.14, '#1e293b');
      chassisGrad.addColorStop(0.86, '#1e293b');
      chassisGrad.addColorStop(0.94, '#64748b');
      chassisGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = chassisGrad;
      ctx.beginPath();
      ctx.roundRect(14, 16, W - 28, H - 32, 32);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Recessed 3D Playfield Deck Surface
      const deckGrad = ctx.createLinearGradient(0, 40, 0, H - 40);
      deckGrad.addColorStop(0, '#101a3b');
      deckGrad.addColorStop(0.24, '#141c42');
      deckGrad.addColorStop(0.50, '#1b1640');
      deckGrad.addColorStop(0.76, '#131d3e');
      deckGrad.addColorStop(1, '#0f2538');
      ctx.fillStyle = deckGrad;
      ctx.beginPath();
      ctx.roundRect(40, 40, W - 80, H - 80, 22);
      ctx.fill();

      // Recessed Inner Bevel Shadow along top and left edges (depth illusion!)
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(40, 40, W - 80, H - 80, 22);
      ctx.clip();

      const topShadow = ctx.createLinearGradient(0, 40, 0, 105);
      topShadow.addColorStop(0, 'rgba(0,0,0,0.52)');
      topShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topShadow;
      ctx.fillRect(40, 40, W - 80, 65);

      const leftShadow = ctx.createLinearGradient(40, 0, 95, 0);
      leftShadow.addColorStop(0, 'rgba(0,0,0,0.44)');
      leftShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = leftShadow;
      ctx.fillRect(40, 40, 55, H - 80);

      // Subtle 3D Metallic Diamond/Grid Floor Texture + Overhead Spotlights
      ctx.strokeStyle = 'rgba(148, 163, 224, 0.065)';
      ctx.lineWidth = 1.4;
      for (let x = 100; x < W - 40; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, H - 40); ctx.stroke();
      }
      for (let y = 100; y < H - 40; y += 64) {
        ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke();
      }

      // Soft warm/cool overhead stadium spotlight pools on the playfield deck
      const spots = [
        { x: 480, y: 520, r: 340, c: 'rgba(56, 189, 248, 0.08)' },
        { x: 480, y: 1200, r: 380, c: 'rgba(251, 191, 36, 0.08)' },
        { x: 480, y: 2000, r: 400, c: 'rgba(244, 63, 94, 0.09)' },
        { x: 480, y: 2740, r: 390, c: 'rgba(168, 85, 247, 0.09)' },
        { x: 480, y: 3560, r: 340, c: 'rgba(163, 230, 53, 0.11)' },
      ];
      spots.forEach((sp) => {
        const sg = ctx.createRadialGradient(sp.x, sp.y, 10, sp.x, sp.y, sp.r);
        sg.addColorStop(0, sp.c);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sp.x - sp.r, sp.y - sp.r, sp.r * 2, sp.r * 2);
      });

      // Stage Neon Plaque Signs embossed into floor
      (world.courseDef.zones || []).forEach((z) => {
        ctx.save();
        ctx.strokeStyle = z.color;
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(76, z.y);
        ctx.lineTo(W - 76, z.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.72;
        ctx.font = '900 20px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillText(z.title, W / 2 + 2, z.y - 10);
        ctx.fillStyle = z.color;
        ctx.fillText(z.title, W / 2, z.y - 12);
        ctx.restore();
      });

      ctx.restore(); // end clip

      // Start Hopper Header (on upper cabinet bezel above reservoir)
      ctx.font = '900 16px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.fillText('▼ START HOPPER · 2027 강남영업담당 드롭 게이트 ▼', W / 2, 34);

      // 3D Chrome Arcade Side LED Chaser Bulbs
      const bulbCount = 36;
      for (let i = 0; i < bulbCount; i++) {
        const by = 85 + i * ((H - 170) / bulbCount);
        const lit = Math.floor(time * 6 + i) % 3 === 0;
        [26, W - 26].forEach((bx) => {
          if (lit) {
            ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
            ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = lit ? '#fef08a' : '#475569';
          ctx.beginPath(); ctx.arc(bx, by, lit ? 5 : 3.6, 0, Math.PI * 2); ctx.fill();
        });
      }

      ctx.restore();
    }

    // 3D Dimensional Vortex Teleport Portals (IN -> OUT)
    _drawPortals(ctx, portals, time) {
      portals.forEach((pt) => {
        // Subtle dashed connection guide between entry & exit
        ctx.save();
        ctx.strokeStyle = pt.color;
        ctx.globalAlpha = 0.14 + pt.pulse * 0.35;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = -time * 75;
        ctx.beginPath();
        ctx.moveTo(pt.inX, pt.inY);
        ctx.quadraticCurveTo((pt.inX + pt.outX) / 2 + (pt.isForward ? 60 : -60), (pt.inY + pt.outY) / 2, pt.outX, pt.outY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Draw IN portal & OUT portal as deep 3D recessed vortexes
        const drawVortex = (x, y, color, label, dir) => {
          ctx.save();
          ctx.translate(x, y);
          const r = pt.r + pt.pulse * 10;

          // Outer glow aura
          const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.55);
          aura.addColorStop(0, color);
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.45 + pt.pulse * 0.35;
          ctx.fillStyle = aura;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2); ctx.fill();

          // Deep black hole center
          ctx.globalAlpha = 1;
          const pit = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
          pit.addColorStop(0, '#020617');
          pit.addColorStop(0.65, '#0f172a');
          pit.addColorStop(1, color);
          ctx.fillStyle = pit;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

          // 4 Nested 3D rotating perspective spiral rings descending into depth!
          for (let ring = 0; ring < 4; ring++) {
            const frac = 1 - ring * 0.22;
            ctx.save();
            ctx.rotate(time * (2.6 + ring * 0.9) * dir + ring * 0.9);
            ctx.scale(1, 0.72);
            ctx.strokeStyle = ring % 2 === 0 ? color : '#ffffff';
            ctx.globalAlpha = 0.9 - ring * 0.16;
            ctx.lineWidth = 3.5 - ring * 0.5;
            ctx.setLineDash([16 * frac, 10 * frac]);
            ctx.beginPath();
            ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Chrome portal rim
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

          // Label badge
          ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#090d1f';
          ctx.lineWidth = 4;
          ctx.strokeText(label, 0, -r - 9);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(label, 0, -r - 9);
          ctx.restore();
        };

        drawVortex(pt.inX, pt.inY, pt.color, pt.isForward ? '🌀 워프 IN' : '🌀 역워프 IN', 1);
        drawVortex(pt.outX, pt.outY, pt.outColor, pt.isForward ? '✨ 워프 OUT' : '↩️ 역워프 OUT', -1);
      });
    }

    // 3D Glass Shortcut Warp Tubes
    _drawShortcuts(ctx, shortcuts, time) {
      shortcuts.forEach((sc) => {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const tracePath = (ox = 0, oy = 0) => {
          ctx.beginPath();
          sc.points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x + ox, pt.y + oy) : ctx.lineTo(pt.x + ox, pt.y + oy)));
        };

        // 1. Cast Floor Shadow
        tracePath(12, 16);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.lineWidth = 56;
        ctx.stroke();

        // 2. Outer Neon Glass Glow
        tracePath(0, 0);
        ctx.strokeStyle = sc.color;
        ctx.globalAlpha = 0.24 + sc.pulse * 0.3;
        ctx.lineWidth = 66;
        ctx.stroke();

        // 3. 3D Cylindrical Dark Glass Tube Body
        ctx.globalAlpha = 0.82;
        ctx.strokeStyle = '#071c30';
        ctx.lineWidth = 48;
        ctx.stroke();

        // 4. Inner Colored Energy Core
        ctx.globalAlpha = 0.42 + sc.pulse * 0.35;
        ctx.strokeStyle = sc.color;
        ctx.lineWidth = 30;
        ctx.stroke();

        // 5. Crisp Glass Tube Rim + Specular White Glass Highlight Strip
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = sc.color;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        tracePath(-9, -6);
        ctx.globalAlpha = 0.48;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Animated flow chevrons inside the glass cylinder
        for (let d = ((time * 195) % 72); d < sc.totalLen - 20; d += 72) {
          let pos = null;
          for (const s of sc.segs) {
            if (d <= s.endDist) {
              const t = (d - s.startDist) / s.len;
              pos = {
                x: s.a.x + (s.b.x - s.a.x) * t,
                y: s.a.y + (s.b.y - s.a.y) * t,
                ang: Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x),
              };
              break;
            }
          }
          if (!pos) continue;
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(pos.ang);
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-8, -10);
          ctx.lineTo(7, 0);
          ctx.lineTo(-8, 10);
          ctx.stroke();
          ctx.restore();
        }

        // 3D Metallic Entry Collar Ring
        const entry = sc.points[0];
        const pulseR = sc.entryRadius + Math.sin(time * 7) * 3.5;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.arc(entry.x + 6, entry.y + 8, pulseR + 3, 0, Math.PI * 2); ctx.fill();

        const rim = ctx.createRadialGradient(entry.x - 10, entry.y - 10, 6, entry.x, entry.y, pulseR + 5);
        rim.addColorStop(0, '#ffffff');
        rim.addColorStop(0.45, sc.color);
        rim.addColorStop(1, '#0c4a6e');
        ctx.strokeStyle = rim;
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(entry.x, entry.y, pulseR, 0, Math.PI * 2); ctx.stroke();

        ctx.font = '900 14px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#090d1f';
        ctx.lineWidth = 4;
        ctx.strokeText('⚡지름길', entry.x, entry.y - pulseR - 10);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('⚡지름길', entry.x, entry.y - pulseR - 10);

        ctx.restore();
      });
    }

    _drawFinishLine(ctx, world, time) {
      const y = world.finishY;
      const x1 = 430;
      const x2 = world.width - 430;
      const w = x2 - x1;

      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.fillRect(x1, y - 22, w, 44);

      const sq = 14;
      const cols = Math.ceil(w / sq);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#0f172a';
          const rx = x1 + c * sq;
          const rw = Math.min(sq, x2 - rx);
          ctx.fillRect(rx, y - sq + r * sq, rw, sq);
        }
      }

      [x1, x2].forEach((px) => {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(px, y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px - 3, y - 3, 4.5, 0, Math.PI * 2); ctx.fill();
      });

      const glow = 0.78 + Math.sin(time * 8) * 0.22;
      ctx.font = '900 26px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = glow;
      ctx.strokeStyle = '#090d1f';
      ctx.lineWidth = 6;
      ctx.strokeText('🏁 GOAL · 1등 결승선 🏁', world.width / 2, y + 52);
      ctx.fillStyle = '#fde047';
      ctx.fillText('🏁 GOAL · 1등 결승선 🏁', world.width / 2, y + 52);
      ctx.restore();
    }

    // 3D Extruded Acrylic/Chrome Walls & Hazard Gates
    _draw3DWalls(ctx, world) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass 1: Floor cast shadows
      world.walls.forEach((w) => {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(w.x1 + 10, w.y1 + WALL_DEPTH + 6);
        ctx.lineTo(w.x2 + 10, w.y2 + WALL_DEPTH + 6);
        ctx.stroke();
      });

      // Pass 2: 3D Extruded Vertical Side Wall Body
      world.walls.forEach((w) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.lineTo(w.x2, w.y2 + WALL_DEPTH);
        ctx.lineTo(w.x1, w.y1 + WALL_DEPTH);
        ctx.closePath();
        ctx.fill();

        // Dark tinted underside rail
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1 + WALL_DEPTH * 0.75);
        ctx.lineTo(w.x2, w.y2 + WALL_DEPTH * 0.75);
        ctx.stroke();
      });

      // Pass 3: Glossy Top Neon Chrome Cap Rail
      world.walls.forEach((w) => {
        ctx.strokeStyle = w.color || '#38bdf8';
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = w.color || '#38bdf8';
        ctx.lineWidth = 9;
        ctx.stroke();

        // Crisp white specular top ridge
        ctx.strokeStyle = 'rgba(255,255,255,0.78)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(w.x1 - 1, w.y1 - 1.5);
        ctx.lineTo(w.x2 - 1, w.y2 - 1.5);
        ctx.stroke();
      });

      // 3D Hopper Gates
      world.gates.forEach((g) => {
        const x2 = g.pivotX + Math.cos(g.currentAngle) * g.length;
        const y2 = g.pivotY + Math.sin(g.currentAngle) * g.length;
        // Shadow + Extrusion
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 16;
        ctx.beginPath(); ctx.moveTo(g.pivotX + 6, g.pivotY + 12); ctx.lineTo(x2 + 6, y2 + 12); ctx.stroke();

        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(g.pivotX, g.pivotY + 6); ctx.lineTo(x2, y2 + 6); ctx.stroke();

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(g.pivotX, g.pivotY); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 8;
        ctx.setLineDash([12, 12]);
        ctx.stroke();
        ctx.setLineDash([]);

        // 3D Chrome Hinge Bolt
        const hg = ctx.createRadialGradient(g.pivotX - 3, g.pivotY - 3, 1, g.pivotX, g.pivotY, 11);
        hg.addColorStop(0, '#ffffff');
        hg.addColorStop(0.5, '#cbd5e1');
        hg.addColorStop(1, '#334155');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(g.pivotX, g.pivotY, 10, 0, Math.PI * 2); ctx.fill();
      });

      ctx.restore();
    }

    // 3D Metallic Coil Spring Jump Cannons
    _draw3DSprings(ctx, springs, time) {
      springs.forEach((sp) => {
        ctx.save();
        const compress = sp.charge * 22;
        const kick = sp.fireAnim * 18;
        const topY = sp.y - 10 + compress - kick;
        const botY = sp.y + 24;
        const halfW = sp.width * 0.44;

        // Floor shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.roundRect(sp.x - halfW + 5, topY + 4, halfW * 2, botY - topY + 8, 8);
        ctx.fill();

        // 3D Chrome Coil Spring
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const coils = 4;
        for (let i = 0; i <= coils; i++) {
          const cy = botY - ((botY - topY) * i) / coils;
          const cx = sp.x + (i % 2 === 0 ? -halfW * 0.65 : halfW * 0.65);
          if (i === 0) ctx.moveTo(sp.x, botY);
          else ctx.lineTo(cx, cy);
        }
        ctx.lineTo(sp.x, topY);
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 3D Beveled Launch Pad (side + glossy top)
        ctx.fillStyle = '#365314';
        ctx.beginPath(); ctx.roundRect(sp.x - halfW, topY - 4, halfW * 2, 18, 7); ctx.fill();

        const padGrad = ctx.createLinearGradient(0, topY - 12, 0, topY + 6);
        padGrad.addColorStop(0, '#ffffff');
        padGrad.addColorStop(0.35, sp.color);
        padGrad.addColorStop(1, '#4d7c0f');
        ctx.fillStyle = padGrad;
        ctx.beginPath(); ctx.roundRect(sp.x - halfW, topY - 12, halfW * 2, 16, 7); ctx.fill();

        // Glowing 3D Direction Arrow
        const dirAngle = Math.atan2(sp.launchVy, sp.launchVx);
        const pulse = Math.sin(time * 7) * 5;
        ctx.save();
        ctx.translate(sp.x + Math.cos(dirAngle) * (44 + pulse), topY - 18 + Math.sin(dirAngle) * (44 + pulse));
        ctx.rotate(dirAngle);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.moveTo(15, 0); ctx.lineTo(-6, -10); ctx.lineTo(-6, 10); ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ecfccb';
        ctx.fillText('🚀점프', sp.x, botY + 18);
        ctx.restore();
      });
    }

    // 3D Wooden & Brass Waterwheels
    _draw3DWaterwheels(ctx, wheels, time) {
      wheels.forEach((ww) => {
        ctx.save();

        // 1. Cast Floor Shadow (offset +12, +16)
        ctx.save();
        ctx.translate(ww.x + 12, ww.y + 16);
        ctx.rotate(ww.angle);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        for (let i = 0; i < ww.blades; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / ww.blades);
          ctx.beginPath(); ctx.roundRect(14, -9, ww.radius - 12, 18, 6); ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 2. Water Spray Ring
        ctx.save();
        ctx.translate(ww.x, ww.y);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 18]);
        ctx.beginPath();
        ctx.arc(0, 0, ww.radius + 9, time * ww.omega * 0.5, time * ww.omega * 0.5 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // 3. 3D Extruded Paddle Under-Layer (+6px depth)
        ctx.save();
        ctx.translate(0, 7);
        ctx.rotate(ww.angle);
        ctx.fillStyle = '#451a03';
        for (let i = 0; i < ww.blades; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / ww.blades);
          ctx.beginPath(); ctx.roundRect(14, -8, ww.radius - 14, 16, 6); ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 4. Top Illuminated 3D Wooden & Brass Paddles
        ctx.rotate(ww.angle);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.65)';
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(0, 0, ww.radius * 0.62, 0, Math.PI * 2); ctx.stroke();

        for (let i = 0; i < ww.blades; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / ww.blades);
          const grad = ctx.createLinearGradient(0, -9, ww.radius, 9);
          grad.addColorStop(0, '#92400e');
          grad.addColorStop(0.5, ww.color);
          grad.addColorStop(1, '#fef08a');
          ctx.fillStyle = grad;
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.roundRect(14, -8.5, ww.radius - 14, 17, 6); ctx.fill(); ctx.stroke();

          // Glossy wood highlight & brass rivets
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(22, -5.5, ww.radius - 46, 3.5);
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath(); ctx.arc(ww.radius * 0.42, 0, 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ww.radius * 0.72, 0, 2.8, 0, Math.PI * 2); ctx.fill();

          // 3D Aqua Bucket Tip
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.roundRect(ww.radius - 17, -11, 15, 22, 4); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(ww.radius - 15, -9, 4, 18);
          ctx.restore();
        }

        // 3D Domed Brass Axle Cap
        const hubGrad = ctx.createRadialGradient(-7, -7, 3, 0, 0, 26);
        hubGrad.addColorStop(0, '#ffffff');
        hubGrad.addColorStop(0.28, '#fde047');
        hubGrad.addColorStop(0.7, '#b45309');
        hubGrad.addColorStop(1, '#451a03');
        ctx.fillStyle = hubGrad;
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.restore();
        ctx.restore();
      });
    }

    // 3D Oscillating Flippers
    _draw3DFlippers(ctx, flippers) {
      flippers.forEach((fl) => {
        const x2 = fl.pivotX + Math.cos(fl.angle) * fl.length;
        const y2 = fl.pivotY + Math.sin(fl.angle) * fl.length;
        ctx.save();
        ctx.lineCap = 'round';
        // Shadow
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 20;
        ctx.beginPath(); ctx.moveTo(fl.pivotX + 8, fl.pivotY + 14); ctx.lineTo(x2 + 8, y2 + 14); ctx.stroke();
        // Extrusion
        ctx.strokeStyle = '#4c1d95';
        ctx.lineWidth = 19;
        ctx.beginPath(); ctx.moveTo(fl.pivotX, fl.pivotY + 7); ctx.lineTo(x2, y2 + 7); ctx.stroke();
        // Top neon body
        ctx.strokeStyle = fl.color;
        ctx.lineWidth = 17;
        ctx.beginPath(); ctx.moveTo(fl.pivotX, fl.pivotY); ctx.lineTo(x2, y2); ctx.stroke();
        // Specular ridge
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(fl.pivotX, fl.pivotY - 2); ctx.lineTo(x2, y2 - 2); ctx.stroke();

        const pg = ctx.createRadialGradient(fl.pivotX - 3, fl.pivotY - 3, 1, fl.pivotX, fl.pivotY, 12);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(1, '#475569');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(fl.pivotX, fl.pivotY, 11, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    // NEW: 3D Spinning Metallic Shatter Sawblades!
    _draw3DSaws(ctx, saws, time) {
      saws.forEach((sw) => {
        ctx.save();
        // Cast shadow
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath(); ctx.arc(sw.x + 10, sw.y + 13, sw.r + 3, 0, Math.PI * 2); ctx.fill();

        // Danger red glow ring on floor
        ctx.strokeStyle = sw.hitFlash > 0.1 ? '#ffffff' : 'rgba(239, 68, 68, 0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r + 7 + Math.sin(time * 9) * 2, 0, Math.PI * 2); ctx.stroke();

        ctx.translate(sw.x, sw.y);
        // 3D Extruded dark blade underside
        const drawTeeth = (oy, fill) => {
          ctx.save();
          ctx.translate(0, oy);
          ctx.rotate(sw.angle);
          ctx.fillStyle = fill;
          ctx.beginPath();
          const teeth = 12;
          for (let i = 0; i < teeth; i++) {
            const a1 = (i / teeth) * Math.PI * 2;
            const a2 = ((i + 0.45) / teeth) * Math.PI * 2;
            const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
            const rOut = sw.r + 5;
            const rIn = sw.r - 8;
            if (i === 0) ctx.moveTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
            else ctx.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
            ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
            ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        drawTeeth(6, '#450a0a');
        const bladeGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, sw.r + 5);
        bladeGrad.addColorStop(0, '#f8fafc');
        bladeGrad.addColorStop(0.55, '#94a3b8');
        bladeGrad.addColorStop(0.85, '#ef4444');
        bladeGrad.addColorStop(1, '#991b1b');
        drawTeeth(0, sw.hitFlash > 0.2 ? '#ffffff' : bladeGrad);

        // 3D Hazard Warning Center Hub
        const hub = ctx.createRadialGradient(-4, -4, 2, 0, 0, 16);
        hub.addColorStop(0, '#fde047');
        hub.addColorStop(0.65, '#dc2626');
        hub.addColorStop(1, '#450a0a');
        ctx.fillStyle = hub;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Warning label
        ctx.font = '900 12px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#090d1f';
        ctx.lineWidth = 3.5;
        ctx.strokeText('💥파괴→부활', 0, -sw.r - 12);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('💥파괴→부활', 0, -sw.r - 12);

        ctx.restore();
      });
    }

    // NEW: 3D Levitating 1st ↔ Last-Place Rank-Swap Crystal!
    _draw3DRankSwappers(ctx, swappers, time) {
      swappers.forEach((rs) => {
        ctx.save();
        const ready = rs.cooldown <= 0;
        const bob = Math.sin(time * 4.2) * 7;

        // Glowing Floor Pedestal
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(rs.x + 6, rs.y + 18, rs.r * 0.9, rs.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = ready ? '#fde047' : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(rs.x, rs.y + 12, rs.r, rs.r * 0.55, 0, 0, Math.PI * 2); ctx.stroke();

        // Cooldown sweep arc if recharging
        if (!ready) {
          const prog = 1 - rs.cooldown / rs.maxCooldown;
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(rs.x, rs.y, rs.r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
          ctx.stroke();
        }

        // Levitating 3D Faceted Diamond Crystal
        ctx.translate(rs.x, rs.y - 6 + bob);
        ctx.globalAlpha = ready ? 1 : 0.42;
        const spin = Math.cos(time * 2.8) * 10;

        // Outer neon aura
        if (ready) {
          const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, rs.r * 1.4);
          aura.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
          aura.addColorStop(0.6, 'rgba(244, 63, 94, 0.25)');
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = aura;
          ctx.beginPath(); ctx.arc(0, 0, rs.r * 1.4, 0, Math.PI * 2); ctx.fill();
        }

        const topY = -28, botY = 28, midW = 24;
        // Left facet
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.moveTo(0, topY); ctx.lineTo(-midW, 0); ctx.lineTo(spin, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#be123c';
        ctx.beginPath(); ctx.moveTo(0, botY); ctx.lineTo(-midW, 0); ctx.lineTo(spin, 4); ctx.closePath(); ctx.fill();
        // Right facet
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.moveTo(0, topY); ctx.lineTo(midW, 0); ctx.lineTo(spin, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.moveTo(0, botY); ctx.lineTo(midW, 0); ctx.lineTo(spin, 4); ctx.closePath(); ctx.fill();

        // Crisp crystal edges
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, topY); ctx.lineTo(midW, 0); ctx.lineTo(0, botY); ctx.lineTo(-midW, 0); ctx.closePath();
        ctx.stroke();

        // Label
        ctx.globalAlpha = 1;
        ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#090d1f';
        ctx.lineWidth = 4;
        const txt = ready ? `🔄 ${rs.label || '1등↔꼴등'}` : `⏳ ${rs.cooldown.toFixed(0)}s`;
        ctx.strokeText(txt, 0, -35);
        ctx.fillStyle = ready ? '#fde047' : '#94a3b8';
        ctx.fillText(txt, 0, -35);

        ctx.restore();
      });
    }

    // NEW: 3D Levitating Mystery Lucky Box (?)
    _draw3DMysteryBoxes(ctx, boxes, time) {
      boxes.forEach((mb) => {
        ctx.save();
        const ready = mb.cooldown <= 0;
        const bob = Math.sin(time * 4.8 + mb.x) * 6;

        // Shadow on floor
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(mb.x + 8, mb.y + 18, 22, 11, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(mb.x, mb.y - 4 + bob);
        ctx.globalAlpha = ready ? 1 : 0.35;

        const s = 20;
        // 3D Isometric Cube Top Face
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-s, -s * 0.6); ctx.lineTo(0, -s * 1.15); ctx.lineTo(s, -s * 0.6); ctx.lineTo(0, -s * 0.05);
        ctx.closePath(); ctx.fill();
        // Left Face
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-s, -s * 0.6); ctx.lineTo(0, -s * 0.05); ctx.lineTo(0, s * 1.05); ctx.lineTo(-s, s * 0.5);
        ctx.closePath(); ctx.fill();
        // Right Face
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(s, -s * 0.6); ctx.lineTo(0, -s * 0.05); ctx.lineTo(0, s * 1.05); ctx.lineTo(s, s * 0.5);
        ctx.closePath(); ctx.fill();

        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.15); ctx.lineTo(s, -s * 0.6); ctx.lineTo(s, s * 0.5);
        ctx.lineTo(0, s * 1.05); ctx.lineTo(-s, s * 0.5); ctx.lineTo(-s, -s * 0.6);
        ctx.closePath(); ctx.stroke();

        // Bold '?' mark
        ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 4;
        ctx.strokeText('?', 0, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('?', 0, 2);

        ctx.restore();
      });
    }

    // 3D Faceted Neon Diamond Pillars (Corridor & Chamber Obstacles!)
    _draw3DDiamonds(ctx, diamonds) {
      diamonds.forEach((dm) => {
        ctx.save();
        const s = dm.size * (1 + dm.flash * 0.16);
        // Floor cast shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.moveTo(dm.x + 8, dm.y - s + 12);
        ctx.lineTo(dm.x + s + 8, dm.y + 12);
        ctx.lineTo(dm.x + 8, dm.y + s + 12);
        ctx.lineTo(dm.x - s + 8, dm.y + 12);
        ctx.closePath();
        ctx.fill();

        // 3D Extruded dark base (+8px depth)
        ctx.fillStyle = '#0c4a6e';
        ctx.beginPath();
        ctx.moveTo(dm.x, dm.y - s + 8);
        ctx.lineTo(dm.x + s, dm.y + 8);
        ctx.lineTo(dm.x, dm.y + s + 8);
        ctx.lineTo(dm.x - s, dm.y + 8);
        ctx.closePath();
        ctx.fill();

        // Top 3D beveled diamond facets
        const baseColor = dm.flash > 0.15 ? '#fef08a' : (dm.color || '#22d3ee');
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(dm.x, dm.y - s);
        ctx.lineTo(dm.x, dm.y);
        ctx.lineTo(dm.x - s, dm.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.moveTo(dm.x, dm.y - s);
        ctx.lineTo(dm.x + s, dm.y);
        ctx.lineTo(dm.x, dm.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0891b2';
        ctx.beginPath();
        ctx.moveTo(dm.x + s, dm.y);
        ctx.lineTo(dm.x, dm.y + s);
        ctx.lineTo(dm.x, dm.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#155e75';
        ctx.beginPath();
        ctx.moveTo(dm.x, dm.y + s);
        ctx.lineTo(dm.x - s, dm.y);
        ctx.lineTo(dm.x, dm.y);
        ctx.closePath();
        ctx.fill();

        // Crisp glowing border
        ctx.strokeStyle = dm.flash > 0.15 ? '#ffffff' : '#a5f3fc';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(dm.x, dm.y - s);
        ctx.lineTo(dm.x + s, dm.y);
        ctx.lineTo(dm.x, dm.y + s);
        ctx.lineTo(dm.x - s, dm.y);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
      });
    }

    // 3D Rotating Gate Spin-Bars (Corridor & Final-Throat Rotating Blockers!)
    _draw3DSpinBars(ctx, bars, time) {
      bars.forEach((sb) => {
        const cx = Math.cos(sb.angle) * sb.halfLen;
        const cy = Math.sin(sb.angle) * sb.halfLen;
        const x1 = sb.x - cx, y1 = sb.y - cy;
        const x2 = sb.x + cx, y2 = sb.y + cy;

        ctx.save();
        ctx.lineCap = 'round';
        // Cast floor shadow
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(x1 + 9, y1 + 13); ctx.lineTo(x2 + 9, y2 + 13); ctx.stroke();

        // 3D Extruded underside
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 17;
        ctx.beginPath(); ctx.moveTo(x1, y1 + 7); ctx.lineTo(x2, y2 + 7); ctx.stroke();

        // Neon glow halo
        ctx.strokeStyle = sb.color || '#22d3ee';
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 26;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        // Bright 3D energy bar top
        ctx.globalAlpha = 1;
        ctx.strokeStyle = sb.color || '#22d3ee';
        ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        // Crisp white specular core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(x1, y1 - 1.5); ctx.lineTo(x2, y2 - 1.5); ctx.stroke();

        // 3D Chrome Center Axle Hub
        const hg = ctx.createRadialGradient(sb.x - 4, sb.y - 4, 2, sb.x, sb.y, 16);
        hg.addColorStop(0, '#ffffff');
        hg.addColorStop(0.5, '#cbd5e1');
        hg.addColorStop(1, '#334155');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(sb.x, sb.y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = sb.color || '#22d3ee';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();
      });
    }

    // 3D Chrome Plinko Pegs
    _draw3DPegs(ctx, pegs) {
      pegs.forEach((p) => {
        ctx.save();
        const scale = 1 + p.flash * 0.45;
        const r = p.r * scale;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.arc(p.x + 5, p.y + 7, r, 0, Math.PI * 2); ctx.fill();
        // Base skirt
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath(); ctx.arc(p.x, p.y + 4, r, 0, Math.PI * 2); ctx.fill();

        if (p.flash > 0.05) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
          ctx.beginPath(); ctx.arc(p.x, p.y, r + 9, 0, Math.PI * 2); ctx.fill();
        }
        const grad = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, 1, p.x, p.y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, p.flash > 0.1 ? '#fde047' : '#93c5fd');
        grad.addColorStop(1, p.flash > 0.1 ? '#d97706' : '#1d4ed8');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    // 3D Volumetric Dome Pinball Bumpers
    _draw3DBumpers(ctx, bumpers, time) {
      bumpers.forEach((bm) => {
        ctx.save();
        const pop = 1 + bm.hitAnim * 0.24;
        const r = bm.r * pop;
        const liftY = bm.hitAnim * 7;

        // 1. Cast Floor Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath(); ctx.arc(bm.x + 10, bm.y + 14, r * 1.04, 0, Math.PI * 2); ctx.fill();

        // 2. Neon Glow Halo on Deck
        ctx.fillStyle = bm.color;
        ctx.globalAlpha = 0.28 + bm.hitAnim * 0.38;
        ctx.beginPath(); ctx.arc(bm.x, bm.y + 4, r + 12, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;

        // 3. 3D Cylindrical Metallic Base Skirt
        const skirtGrad = ctx.createLinearGradient(bm.x - r, bm.y, bm.x + r, bm.y);
        skirtGrad.addColorStop(0, '#0f172a');
        skirtGrad.addColorStop(0.5, '#334155');
        skirtGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = skirtGrad;
        ctx.beginPath(); ctx.arc(bm.x, bm.y + 9, r, 0, Math.PI * 2); ctx.fill();

        // 4. 3D Shaded Spherical Dome Cap
        const cy = bm.y - liftY;
        const domeGrad = ctx.createRadialGradient(bm.x - r * 0.34, cy - r * 0.36, r * 0.08, bm.x, cy, r);
        domeGrad.addColorStop(0, '#ffffff');
        domeGrad.addColorStop(0.28, bm.color);
        domeGrad.addColorStop(0.85, '#1e1b4b');
        domeGrad.addColorStop(1, '#090d1f');
        ctx.fillStyle = domeGrad;
        ctx.beginPath(); ctx.arc(bm.x, cy, r, 0, Math.PI * 2); ctx.fill();

        // Bright Arcade LED Rim
        ctx.strokeStyle = bm.hitAnim > 0.2 ? '#ffffff' : '#fde047';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(bm.x, cy, r - 3.5, 0, Math.PI * 2); ctx.stroke();

        // Top Crescent Glass Reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.ellipse(bm.x - r * 0.22, cy - r * 0.38, r * 0.38, r * 0.16, -0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.lineWidth = 3.5;
        ctx.strokeText(bm.label || '★', bm.x, cy + 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(bm.label || '★', bm.x, cy + 2);

        ctx.restore();
      });
    }

    _drawRingsAndBeams(ctx, time) {
      for (const r of this.rings) {
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = Math.max(0, r.alpha);
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Jagged Lightning / Warp Energy Beams (Teleport & 1st↔Last Swap!)
      for (const bm of this.beams) {
        const a = Math.max(0, bm.life / bm.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(bm.x1, bm.y1, bm.x2, bm.y2);
        grad.addColorStop(0, bm.color1);
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(1, bm.color2);

        const segs = 12;
        const pts = [];
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const bx = bm.x1 + (bm.x2 - bm.x1) * t;
          const by = bm.y1 + (bm.y2 - bm.y1) * t;
          const jitter = (i === 0 || i === segs) ? 0 : Math.sin(time * 42 + i * 2.4) * 24;
          pts.push({ x: bx + jitter, y: by + jitter * 0.4 });
        }

        // Glow stroke
        ctx.strokeStyle = grad;
        ctx.lineWidth = 18 * a;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        // Crisp white core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5 * a;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3D Volumetric Glass Sphere Marble with Real Z-Height & Angelic Respawn Mode!
    _draw3DBall(ctx, b, isContender, isFirstRunner, isFocused, effectiveScale, time, winMode = 'last') {
      // Special Rendering: Angelic Spirit Orb while Respawning!
      if (b.state === 'respawning') {
        const drawY = b.y - b.z * 0.65;
        ctx.save();
        // Faint floor shadow
        ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.beginPath(); ctx.ellipse(b.x + 8, b.y + 12, 16, 9, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(b.x, drawY);
        const flap = Math.sin(time * 24) * 0.35;
        // Angel Wings
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.beginPath();
          ctx.ellipse(24, -4, 16, 8, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        // Translucent Spirit Sphere
        ctx.globalAlpha = 0.82;
        const img = this.getPhotoImage(b.photo);
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.9, 0, Math.PI * 2); ctx.clip();
        if (img) ctx.drawImage(img, -b.r, -b.r, b.r * 2, b.r * 2);
        ctx.restore();

        // Golden Halo above head
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, -b.r - 10, 14, 5, 0, 0, Math.PI * 2); ctx.stroke();

        ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#090d1f';
        ctx.lineWidth = 4;
        ctx.strokeText(`👼 ${b.name} 부활 중!`, 0, b.r + 16);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(`👼 ${b.name} 부활 중!`, 0, b.r + 16);
        ctx.restore();
        return;
      }

      // 1. Velocity / Shortcut Ribbon Trail
      if (b.trail.length > 1) {
        ctx.save();
        for (let i = 0; i < b.trail.length; i++) {
          const t = b.trail[i];
          const ratio = (i + 1) / b.trail.length;
          ctx.fillStyle = b.state === 'shortcut' ? '#22d3ee' : b.color;
          ctx.globalAlpha = t.alpha * ratio * 0.42;
          ctx.beginPath();
          ctx.arc(t.x, t.y, b.r * (0.45 + ratio * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Dynamic 3D Floor Shadow (separates & shrinks as ball jumps higher in Z!)
      const z = b.z || 0;
      const zScale = 1 + z * 0.0055;
      const drawY = b.y - z * 0.65;
      const shOffX = 8 + z * 0.42;
      const shOffY = 11 + z * 0.52;
      const shScale = Math.max(0.55, 1 - z * 0.0045);

      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.18, 0.46 - z * 0.003)})`;
      ctx.beginPath();
      ctx.ellipse(b.x + shOffX, b.y + shOffY, b.r * shScale, b.r * 0.86 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Elevated 3D Marble Sphere
      ctx.save();
      ctx.translate(b.x, drawY);
      ctx.scale(zScale, zScale);

      if (isFocused) {
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([7, 6]);
        ctx.beginPath(); ctx.arc(0, 0, b.r + 12, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      if (isContender) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.34)';
        ctx.beginPath(); ctx.arc(0, 0, b.r + 9, 0, Math.PI * 2); ctx.fill();
      } else if (isFirstRunner) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.beginPath(); ctx.arc(0, 0, b.r + 7, 0, Math.PI * 2); ctx.fill();
      }

      // Squash & Stretch transform
      ctx.save();
      ctx.rotate(b.squashAngle);
      ctx.scale(b.scaleX, b.scaleY);
      ctx.rotate(-b.squashAngle);

      // Circular clipped photo
      const img = this.getPhotoImage(b.photo);
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, b.r - 2.2, 0, Math.PI * 2); ctx.clip();
      if (img) {
        ctx.drawImage(img, -(b.r - 2.2), -(b.r - 2.2), (b.r - 2.2) * 2, (b.r - 2.2) * 2);
      } else {
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      }

      // 3D Spherical Volume Shading (bright top-left dome light + deep lower-right hemisphere curve)
      const sphereShade = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.38, b.r * 0.12, 0, 0, b.r);
      sphereShade.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      sphereShade.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      sphereShade.addColorStop(0.78, 'rgba(0, 0, 0, 0.18)');
      sphereShade.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
      ctx.fillStyle = sphereShade;
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);

      // Crisp Curved Glass Specular Crescent Highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-b.r * 0.34, -b.r * 0.42, b.r * 0.34, b.r * 0.16, -0.62, 0, Math.PI * 2);
      ctx.fill();

      // Bottom subtle caustic rim light
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, b.r - 4.5, 0.25 * Math.PI, 0.72 * Math.PI); ctx.stroke();
      ctx.restore();

      // Metallic 3D Outer Rim Ring
      ctx.strokeStyle = isContender ? '#fde047' : isFirstRunner ? '#38bdf8' : b.color;
      ctx.lineWidth = isContender ? 4.4 : 3.6;
      ctx.beginPath(); ctx.arc(0, 0, b.r - 1.5, 0, Math.PI * 2); ctx.stroke();

      ctx.restore(); // end squash/stretch

      // Invulnerability Golden/Cyan Force-Field Bubble (after Respawn or Mystery Box!)
      if (b.shieldTimer > 0) {
        ctx.save();
        const pulse = 0.65 + Math.sin(time * 16) * 0.25;
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(0, 0, b.r + 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
        ctx.fill();
        ctx.restore();
      }

      // Contender Crown / 1st Place Runner Badge
      if (isContender) {
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(winMode === 'last' ? '🎯' : '👑', 0, -b.r - 9);
      } else if (isFirstRunner) {
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏃', 0, -b.r - 8);
      }

      // Crisp Name Tag Pill (scales cleanly for 81 concurrent marbles!)
      const isHero = isContender || isFirstRunner || isFocused;
      const baseFont = b.r <= 16 ? (isHero ? 13.5 : 11.5) : 13.5;
      const fontSize = effectiveScale < 0.7 ? baseFont + 1 : baseFont;
      ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif`;
      const displayName = b.name.length > 7 ? b.name.slice(0, 7) + '…' : b.name;
      const tw = ctx.measureText(displayName).width;
      const pillW = tw + (b.r <= 16 && !isHero ? 10 : 14);
      const pillH = fontSize + (b.r <= 16 && !isHero ? 5 : 7);
      const py = b.r + 3.5;

      ctx.fillStyle = isContender ? 'rgba(180, 83, 9, 0.94)' : isFirstRunner ? 'rgba(12, 74, 110, 0.92)' : 'rgba(9, 13, 31, 0.88)';
      ctx.strokeStyle = isContender ? '#fde047' : isFirstRunner ? '#38bdf8' : b.color;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-pillW / 2, py, pillW, pillH, 8); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayName, 0, py + pillH / 2 + 0.5);

      if (b.statusTag && b.statusTimer > 0) {
        ctx.font = '900 12px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        const stw = ctx.measureText(b.statusTag).width + 12;
        const sy = (isContender || isFirstRunner) ? -b.r - 46 : -b.r - 26;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-stw / 2, sy, stw, 20, 99); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillText(b.statusTag, 0, sy + 10.5);
      }

      ctx.restore();
    }

    _drawForegroundEffects(ctx) {
      // Golden Resurrection Sky-Beams
      for (const sb of this.skyBeams) {
        const a = Math.max(0, sb.life / sb.maxLife);
        ctx.save();
        ctx.globalAlpha = a * 0.72;
        const w = 52 * a;
        const grad = ctx.createLinearGradient(sb.x - w, 0, sb.x + w, 0);
        grad.addColorStop(0, 'rgba(253,224,71,0)');
        grad.addColorStop(0.5, sb.color);
        grad.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(sb.x - w, sb.y - 420, w * 2, 440);
        ctx.restore();
      }

      // 3D Flying Glass Shards
      for (const sh of this.shards) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.fillStyle = sh.color;
        ctx.beginPath();
        ctx.moveTo(0, -sh.size);
        ctx.lineTo(sh.size * 0.8, sh.size * 0.65);
        ctx.lineTo(-sh.size * 0.7, sh.size * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Floating Callouts
      for (const ft of this.floatTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = '900 24px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5.5;
        ctx.strokeStyle = 'rgba(9,13,31,0.92)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    _drawMinimap(ctx, world, camera, cw, ch, effectiveScale, contenderId, firstId) {
      const mmW = 62;
      const mmH = Math.min(ch - 140, 360);
      const mmX = 14;
      const mmY = 104;

      ctx.save();
      ctx.fillStyle = 'rgba(7, 11, 26, 0.84)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(mmX, mmY, mmW, mmH, 10); ctx.fill(); ctx.stroke();

      const sx = (mmW - 8) / world.width;
      const sy = (mmH - 8) / world.height;
      const ox = mmX + 4;
      const oy = mmY + 4;

      // Miniature winding corridor walls silhouette (just like the reference video!)
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.2;
      world.walls.forEach((w) => {
        ctx.beginPath();
        ctx.moveTo(ox + w.x1 * sx, oy + w.y1 * sy);
        ctx.lineTo(ox + w.x2 * sx, oy + w.y2 * sy);
        ctx.stroke();
      });

      const finY = oy + world.finishY * sy;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox + 16, finY); ctx.lineTo(mmX + mmW - 20, finY); ctx.stroke();

      const viewWorldH = ch / effectiveScale;
      const viewTop = Math.max(0, camera.y - viewWorldH / 2);
      const boxY = oy + viewTop * sy;
      const boxH = Math.min(mmH - (boxY - mmY) - 2, viewWorldH * sy);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(mmX + 2, boxY, mmW - 4, Math.max(14, boxH), 5); ctx.fill(); ctx.stroke();

      world.balls.forEach((b) => {
        const bx = ox + b.x * sx;
        const by = oy + b.y * sy;
        const isFirst = b.id === firstId;
        const isCont = b.id === contenderId;
        ctx.fillStyle = isFirst ? '#fde047' : b.color;
        ctx.beginPath(); ctx.arc(bx, by, (isFirst || isCont) ? 3.8 : 2.3, 0, Math.PI * 2); ctx.fill();
      });

      ctx.restore();
    }
  }

  global.PinballRenderer = PinballRenderer;
})(window);
