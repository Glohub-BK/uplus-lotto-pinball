// 3 Long Winding Corridor 3D Marble Race Courses (Inspired by Zigzag Corridor Marble Roulette + 3D Chaos Gimmicks!)
(function (global) {
  function makeDiamondGrid(rows, startY, rowGap, minX, maxX, cols, size = 21) {
    const list = [];
    for (let r = 0; r < rows; r++) {
      const isOdd = r % 2 === 1;
      const count = isOdd ? cols - 1 : cols;
      const span = maxX - minX;
      const step = span / Math.max(1, cols - 1);
      const offsetX = isOdd ? step * 0.5 : 0;
      for (let c = 0; c < count; c++) {
        list.push({
          x: minX + offsetX + c * step,
          y: startY + r * rowGap,
          size,
          color: '#22d3ee',
          flash: 0,
        });
      }
    }
    return list;
  }

  function makeCorridorChevronPegs(startX, startY, endX, endY, count, radius = 10) {
    const pegs = [];
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      pegs.push({
        x: startX + (endX - startX) * t,
        y: startY + (endY - startY) * t,
        r: radius,
        flash: 0,
      });
    }
    return pegs;
  }

  const COURSES = [
    {
      id: 'zigzag-corridor',
      name: '3D 지그재그 대역전 통로 (추천)',
      desc: '긴 사선 통로·갈림길 분기·다이아몬드 방·물레방아·순간이동·파괴 부활을 지나 최후의 회전 차단기 1인 출구로 골인!',
      width: 960,
      height: 5380,
      finishY: 4930,
      spawnArea: { minX: 138, maxX: 822, minY: 56, maxY: 184 },
      gates: [
        { pivotX: 280, pivotY: 235, length: 200, closedAngle: 0, openAngle: 1.42 },
        { pivotX: 680, pivotY: 235, length: 200, closedAngle: Math.PI, openAngle: Math.PI - 1.42 },
      ],
      zones: [
        { y: 290, title: 'ZONE 1 · 급경사 지그재그 롱 통로', color: '#38bdf8' },
        { y: 1210, title: 'ZONE 2 · 삼각 갈림길 · 고속관 vs 물레방아', color: '#fbbf24' },
        { y: 2100, title: 'ZONE 3 · 다이아몬드 방 & 톱날 파괴·부활 통로', color: '#f43f5e' },
        { y: 3120, title: 'ZONE 4 · 회전 관문 통로 & 1등↔꼴등 교체', color: '#a855f7' },
        { y: 4220, title: 'FINAL · 회전 차단기 최후의 1인 출구!', color: '#a3e635' },
      ],
      build() {
        const W = this.width, H = this.height, F = this.finishY;
        const walls = [
          // Outer safety frame
          { x1: 40, y1: 40, x2: 40, y2: H - 40, color: '#38bdf8' },
          { x1: W - 40, y1: 40, x2: W - 40, y2: H - 40, color: '#38bdf8' },
          { x1: 40, y1: 40, x2: W - 40, y2: 40, color: '#38bdf8' },

          // === ZONE 1: Wide 81-Ball Start Hopper -> Drop Chute -> Long Diagonal Corridors ===
          { x1: 112, y1: 48, x2: 112, y2: 190, color: '#22d3ee' },
          { x1: 848, y1: 48, x2: 848, y2: 190, color: '#22d3ee' },
          { x1: 112, y1: 190, x2: 280, y2: 235, color: '#22d3ee' },
          { x1: 848, y1: 190, x2: 680, y2: 235, color: '#22d3ee' },
          { x1: 280, y1: 235, x2: 280, y2: 285, color: '#22d3ee' },
          { x1: 680, y1: 235, x2: 680, y2: 285, color: '#22d3ee' },
          // Long diagonal chute going DOWN-LEFT (width ~230px)
          { x1: 280, y1: 285, x2: 90, y2: 650, color: '#22d3ee' },
          { x1: 680, y1: 285, x2: 375, y2: 650, color: '#22d3ee' },
          // Bank wall on left
          { x1: 90, y1: 650, x2: 90, y2: 830, color: '#38bdf8' },
          // Long diagonal chute going DOWN-RIGHT (width ~235px)
          { x1: 90, y1: 830, x2: 610, y2: 1185, color: '#22d3ee' },
          { x1: 375, y1: 650, x2: 870, y2: 990, color: '#22d3ee' },
          // Right turn bank leading into Chamber 2
          { x1: 870, y1: 990, x2: 870, y2: 1250, color: '#38bdf8' },

          // === ZONE 2: Split Fork Chamber (Giant Triangle Splitter -> Left Narrow Chute vs Right Waterwheel Chute) ===
          { x1: 610, y1: 1185, x2: 88, y2: 1365, color: '#fbbf24' }, // Left entry roof
          { x1: 88, y1: 1365, x2: 88, y2: 1920, color: '#fbbf24' },  // Left corridor outer wall
          { x1: 870, y1: 1250, x2: 870, y2: 1920, color: '#fbbf24' }, // Right corridor outer wall
          // Center Giant Triangle Splitter (divides flow into Left vs Right long passages!)
          { x1: 480, y1: 1315, x2: 315, y2: 1645, color: '#f43f5e' },
          { x1: 480, y1: 1315, x2: 645, y2: 1645, color: '#f43f5e' },
          { x1: 315, y1: 1645, x2: 315, y2: 1855, color: '#f43f5e' },
          { x1: 645, y1: 1645, x2: 645, y2: 1855, color: '#f43f5e' },
          { x1: 315, y1: 1855, x2: 480, y2: 1960, color: '#f43f5e' },
          { x1: 645, y1: 1855, x2: 480, y2: 1960, color: '#f43f5e' },
          // Merge funnel below split corridors
          { x1: 88, y1: 1920, x2: 260, y2: 2075, color: '#fbbf24' },
          { x1: 870, y1: 1920, x2: 700, y2: 2075, color: '#fbbf24' },

          // === ZONE 3: Diamond Peg Chamber -> Wavy Slanted Long Corridor with Saw & Side Jump ===
          { x1: 260, y1: 2075, x2: 95, y2: 2180, color: '#22d3ee' },
          { x1: 700, y1: 2075, x2: 865, y2: 2180, color: '#22d3ee' },
          { x1: 95, y1: 2180, x2: 95, y2: 2540, color: '#22d3ee' },
          { x1: 865, y1: 2180, x2: 865, y2: 2540, color: '#22d3ee' },
          // Narrowing into long slanted chute to LEFT
          { x1: 95, y1: 2540, x2: 330, y2: 2685, color: '#f43f5e' },
          { x1: 865, y1: 2540, x2: 615, y2: 2745, color: '#f43f5e' },
          // Long slanted left corridor (sealed continuously into Zone 4 roof so zero balls leak into voids!)
          { x1: 330, y1: 2685, x2: 85, y2: 2895, color: '#f43f5e' },
          { x1: 615, y1: 2745, x2: 370, y2: 3020, color: '#f43f5e' },
          // Outer left jump pocket (clean exit arc into Zone 4!)
          { x1: 85, y1: 2895, x2: 85, y2: 3130, color: '#a3e635' },
          { x1: 85, y1: 3130, x2: 205, y2: 3165, color: '#a3e635' },
          // Outer safety seals blocking accidental outer-void falls on left/right margins
          { x1: 40, y1: 650, x2: 90, y2: 650, color: '#1e3a5f' },
          { x1: 40, y1: 1365, x2: 88, y2: 1365, color: '#1e3a5f' },
          { x1: 40, y1: 2180, x2: 95, y2: 2180, color: '#1e3a5f' },
          { x1: 40, y1: 2895, x2: 85, y2: 2895, color: '#1e3a5f' },
          { x1: 40, y1: 3920, x2: 95, y2: 3920, color: '#1e3a5f' },
          { x1: 870, y1: 990, x2: 920, y2: 990, color: '#1e3a5f' },
          { x1: 865, y1: 2180, x2: 920, y2: 2180, color: '#1e3a5f' },
          { x1: 875, y1: 3425, x2: 920, y2: 3425, color: '#1e3a5f' },
          { x1: 875, y1: 4235, x2: 920, y2: 4235, color: '#1e3a5f' },

          // === ZONE 4: Long S-Curve Corridor with Spinning Gate Bars & 1st↔Last Swap ===
          // Long chute slanting DOWN-RIGHT (sealed continuous corridor!)
          { x1: 205, y1: 3165, x2: 650, y2: 3530, color: '#a855f7' },
          { x1: 370, y1: 3020, x2: 875, y2: 3425, color: '#a855f7' },
          { x1: 875, y1: 3425, x2: 875, y2: 3695, color: '#a855f7' },
          // Long chute slanting DOWN-LEFT into Zone 5
          { x1: 875, y1: 3695, x2: 345, y2: 4085, color: '#a855f7' },
          { x1: 650, y1: 3530, x2: 95, y2: 3920, color: '#a855f7' },
          { x1: 95, y1: 3920, x2: 95, y2: 4160, color: '#22d3ee' },
          { x1: 95, y1: 4160, x2: 260, y2: 4240, color: '#22d3ee' },
          { x1: 345, y1: 4085, x2: 875, y2: 4235, color: '#22d3ee' },

          // === FINAL SHOWDOWN: Diamond Chamber -> Steep Y-Funnel -> Narrow 1-Ball Pipe w/ Rotating Gate Bar! ===
          { x1: 95, y1: 4240, x2: 95, y2: 4595, color: '#22d3ee' },
          { x1: 875, y1: 4235, x2: 875, y2: 4595, color: '#22d3ee' },
          // Steep Y-funnel walls (just like the reference Shorts climax!)
          { x1: 95, y1: 4595, x2: 426, y2: 4865, color: '#fde047' },
          { x1: 875, y1: 4595, x2: 534, y2: 4865, color: '#fde047' },
          // Narrow vertical 1-ball finish throat -> flares into wide trophy basin below finishY!
          { x1: 426, y1: 4865, x2: 426, y2: 4975, color: '#fde047' },
          { x1: 534, y1: 4865, x2: 534, y2: 4975, color: '#fde047' },
          { x1: 426, y1: 4975, x2: 90, y2: 5055, color: '#38bdf8' },
          { x1: 534, y1: 4975, x2: 870, y2: 5055, color: '#38bdf8' },
          { x1: 90, y1: 5055, x2: 90, y2: H - 45, color: '#38bdf8' },
          { x1: 870, y1: 5055, x2: 870, y2: H - 45, color: '#38bdf8' },
          { x1: 90, y1: H - 45, x2: 870, y2: H - 45, color: '#fde047' },
        ];

        // 3D Glowing Cyan Diamond Pillars (iconic marble-race corridor obstacles!)
        const diamonds = [
          // Corridor 1 slanted obstacles
          { x: 420, y: 405, size: 19, color: '#22d3ee', flash: 0 },
          { x: 265, y: 550, size: 19, color: '#22d3ee', flash: 0 },
          { x: 350, y: 840, size: 20, color: '#22d3ee', flash: 0 },
          { x: 525, y: 955, size: 20, color: '#22d3ee', flash: 0 },
          { x: 695, y: 1065, size: 19, color: '#22d3ee', flash: 0 },
          // Zone 3 Diamond Peg Chamber (3 crisp staggered rows!)
          ...makeDiamondGrid(3, 2225, 92, 200, 760, 5, 22),
          // Final Showdown Diamond Chamber right above the Y-funnel!
          ...makeDiamondGrid(3, 4330, 88, 210, 750, 5, 22),
        ];

        // Rotating Gate Bars (회전 차단 막대 — causes epic lead changes in corridors & right above final exit!)
        const spinBars = [
          // Zone 1 mid-corridor spinner
          { x: 475, y: 910, halfLen: 72, angle: 0.3, omega: 2.3, color: '#38bdf8' },
          // Zone 2 Left fast corridor gatekeeper!
          { x: 202, y: 1620, halfLen: 78, angle: 0.1, omega: -2.6, color: '#22d3ee' },
          // Zone 4 corridor spinners (shuffles 1st/2nd/3rd in the long S-corridor!)
          { x: 540, y: 3325, halfLen: 76, angle: 0.8, omega: 2.5, color: '#a855f7' },
          { x: 645, y: 3725, halfLen: 68, angle: 1.4, omega: -2.5, color: '#f43f5e' },
          // FINAL CLIMAX: Rotating Cyan Gate Bar right above the narrow 1-ball finish throat!
          { x: 480, y: 4830, halfLen: 96, angle: 0.2, omega: 2.35, color: '#22d3ee' },
        ];

        const pegs = [
          ...makeCorridorChevronPegs(210, 680, 640, 970, 3, 10),
          { x: 200, y: 1455, r: 10, flash: 0 },
          { x: 200, y: 1785, r: 10, flash: 0 },
          { x: 385, y: 2860, r: 10, flash: 0 },
          { x: 255, y: 2955, r: 10, flash: 0 },
          { x: 750, y: 3565, r: 10, flash: 0 },
          { x: 230, y: 4040, r: 10, flash: 0 },
        ];

        // Selective high-impact 3D bounce bumpers (only at key corridor corners, NOT pinball clutter!)
        const bumpers = [
          { x: 165, y: 740, r: 28, power: 580, color: '#f43f5e', label: 'TURN!', hitAnim: 0 },
          { x: 800, y: 1120, r: 28, power: 580, color: '#fbbf24', label: 'TURN!', hitAnim: 0 },
          { x: 480, y: 2570, r: 30, power: 620, color: '#f43f5e', label: 'BOING!', hitAnim: 0 },
          { x: 795, y: 3570, r: 28, power: 600, color: '#a855f7', label: 'FLIP!', hitAnim: 0 },
        ];

        // 3D Wooden Waterwheels embedded inside corridor sections
        const waterwheels = [
          // Zone 2 Right Corridor Waterwheel (interferes with balls taking the right split!)
          { x: 758, y: 1625, radius: 96, blades: 6, angle: 0.4, omega: -2.0, color: '#f59e0b', name: '우측 통로 물레방아' },
          // Zone 4 lower corridor waterwheel
          { x: 355, y: 3910, radius: 95, blades: 6, angle: 0.9, omega: 2.1, color: '#fb923c', name: '하단 통로 물레방아' },
        ];

        const flippers = [
          { pivotX: 106, pivotY: 4592, length: 136, baseAngle: 0.36, amp: 0.46, freq: 2.3, phase: 0, color: '#a855f7' },
          { pivotX: 864, pivotY: 4592, length: 136, baseAngle: Math.PI - 0.36, amp: -0.46, freq: 2.3, phase: Math.PI, color: '#a855f7' },
        ];

        // Secret Glass Shortcut Turbo Tube bypassing Zone 2-3!
        const shortcuts = [
          {
            id: 'sc-left-express',
            name: '좌측 비밀 지름길관',
            color: '#22d3ee',
            entryRadius: 34,
            speed: 1320,
            exitBoost: { vx: 210, vy: 520 },
            points: [
              { x: 130, y: 1410 },
              { x: 64, y: 1700 },
              { x: 64, y: 2040 },
              { x: 165, y: 2225 },
            ],
          },
        ];

        // Side Jump Cannon at the bottom of the Zone 3 left drop corner (launches forward into Zone 4!)
        const springs = [
          { x: 145, y: 3105, width: 88, launchVx: 560, launchVy: -420, color: '#a3e635', charge: 0, label: 'JUMP!' },
        ];

        // 3D Dimensional Teleport Portals along the corridors
        const portals = [
          {
            id: 'pt-corridor-warp',
            name: '우측 워프 지름길',
            inX: 795, inY: 1850,
            outX: 690, outY: 2560,
            r: 32,
            color: '#38bdf8',
            outColor: '#fde047',
            isForward: true,
            exitVx: -180,
            exitVy: 420,
            pulse: 0,
          },
        ];

        // 3D Spinning Shatter Sawblades (Respawn strictly INSIDE the upstream corridor — real setback, zero free-fall skip!)
        const saws = [
          { x: 565, y: 2635, r: 26, angle: 0, omega: 5.8, color: '#ef4444', hitFlash: 0, respawnX: 480, respawnY: 2200, respawnJitter: 95 },
          { x: 805, y: 3605, r: 24, angle: 0.8, omega: -6.2, color: '#ef4444', hitFlash: 0, respawnX: 455, respawnY: 3205, respawnJitter: 28 },
        ];

        // 3D 1st ↔ Last-Place Rank-Swap Crystal inside Zone 4!
        const rankSwappers = [
          { x: 455, y: 3260, r: 30, cooldown: 0, maxCooldown: 8.5, pulse: 0, label: '1등↔꼴등' },
        ];

        // 3D Mystery Lucky Boxes inside corridors
        const mysteryBoxes = [
          { x: 265, y: 745, r: 25, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
          { x: 480, y: 2095, r: 26, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
          { x: 480, y: 4165, r: 26, cooldown: 0, maxCooldown: 5.0, pulse: 0 },
        ];

        return { walls, diamonds, spinBars, pegs, bumpers, waterwheels, flippers, shortcuts, springs, portals, saws, rankSwappers, mysteryBoxes };
      },
    },
    {
      id: 'twin-tunnel',
      name: '트윈 하이웨이 롱 터널',
      desc: '좌우 2개의 긴 평행 통로가 순간이동과 회전 관문으로 교차하며 막판 1등 역전이 쏟아지는 고속 레이스!',
      width: 960,
      height: 5380,
      finishY: 4930,
      spawnArea: { minX: 138, maxX: 822, minY: 56, maxY: 184 },
      gates: [
        { pivotX: 270, pivotY: 235, length: 210, closedAngle: 0, openAngle: 1.42 },
        { pivotX: 690, pivotY: 235, length: 210, closedAngle: Math.PI, openAngle: Math.PI - 1.42 },
      ],
      zones: [
        { y: 290, title: 'ZONE 1 · 중앙 분기점 스타트', color: '#38bdf8' },
        { y: 1220, title: 'ZONE 2 · 좌/우 평행 지그재그 터널', color: '#22d3ee' },
        { y: 2450, title: 'ZONE 3 · 중앙 합류 & 1등↔꼴등 교체', color: '#fbbf24' },
        { y: 3560, title: 'ZONE 4 · 트윈 회전 차단기 협곡', color: '#a855f7' },
        { y: 4320, title: 'FINAL · 회전 차단기 최후의 결승!', color: '#a3e635' },
      ],
      build() {
        const W = this.width, H = this.height;
        const walls = [
          { x1: 40, y1: 40, x2: 40, y2: H - 40, color: '#38bdf8' },
          { x1: W - 40, y1: 40, x2: W - 40, y2: H - 40, color: '#38bdf8' },
          { x1: 40, y1: 40, x2: W - 40, y2: 40, color: '#38bdf8' },
          // Wide 81-Ball Top Hopper -> Top split wedge right below start gate
          { x1: 112, y1: 48, x2: 112, y2: 190, color: '#22d3ee' },
          { x1: 848, y1: 48, x2: 848, y2: 190, color: '#22d3ee' },
          { x1: 112, y1: 190, x2: 270, y2: 235, color: '#22d3ee' },
          { x1: 848, y1: 190, x2: 690, y2: 235, color: '#22d3ee' },
          { x1: 270, y1: 235, x2: 270, y2: 260, color: '#22d3ee' },
          { x1: 690, y1: 235, x2: 690, y2: 260, color: '#22d3ee' },
          { x1: 270, y1: 260, x2: 90, y2: 450, color: '#22d3ee' },
          { x1: 690, y1: 260, x2: 870, y2: 450, color: '#22d3ee' },
          // Center divider spine separating Twin Tunnels from y=420 to y=2280
          { x1: 480, y1: 410, x2: 390, y2: 580, color: '#f43f5e' },
          { x1: 480, y1: 410, x2: 570, y2: 580, color: '#f43f5e' },
          { x1: 390, y1: 580, x2: 390, y2: 1200, color: '#f43f5e' },
          { x1: 570, y1: 580, x2: 570, y2: 1200, color: '#f43f5e' },
          { x1: 390, y1: 1200, x2: 465, y2: 1460, color: '#f43f5e' },
          { x1: 570, y1: 1200, x2: 495, y2: 1460, color: '#f43f5e' },
          { x1: 465, y1: 1460, x2: 465, y2: 2220, color: '#f43f5e' },
          { x1: 495, y1: 1460, x2: 495, y2: 2220, color: '#f43f5e' },
          // Left & Right outer zigzag walls along the Twin Tunnels
          { x1: 90, y1: 450, x2: 90, y2: 1120, color: '#22d3ee' },
          { x1: 90, y1: 1120, x2: 220, y2: 1320, color: '#22d3ee' },
          { x1: 220, y1: 1320, x2: 85, y2: 1620, color: '#22d3ee' },
          { x1: 85, y1: 1620, x2: 85, y2: 2280, color: '#22d3ee' },
          { x1: 870, y1: 450, x2: 870, y2: 1120, color: '#22d3ee' },
          { x1: 870, y1: 1120, x2: 740, y2: 1320, color: '#22d3ee' },
          { x1: 740, y1: 1320, x2: 875, y2: 1620, color: '#22d3ee' },
          { x1: 875, y1: 1620, x2: 875, y2: 2280, color: '#22d3ee' },
          // Merge into Zone 3 central arena
          { x1: 85, y1: 2280, x2: 220, y2: 2450, color: '#fbbf24' },
          { x1: 875, y1: 2280, x2: 740, y2: 2450, color: '#fbbf24' },
          { x1: 220, y1: 2450, x2: 95, y2: 2660, color: '#fbbf24' },
          { x1: 740, y1: 2450, x2: 865, y2: 2660, color: '#fbbf24' },
          { x1: 95, y1: 2660, x2: 95, y2: 3320, color: '#fbbf24' },
          { x1: 865, y1: 2660, x2: 865, y2: 3320, color: '#fbbf24' },
          // Zone 4 Canyon Funnel
          { x1: 95, y1: 3320, x2: 280, y2: 3560, color: '#a855f7' },
          { x1: 865, y1: 3320, x2: 680, y2: 3560, color: '#a855f7' },
          { x1: 280, y1: 3560, x2: 280, y2: 4120, color: '#a855f7' },
          { x1: 680, y1: 3560, x2: 680, y2: 4120, color: '#a855f7' },
          { x1: 280, y1: 4120, x2: 95, y2: 4320, color: '#22d3ee' },
          { x1: 680, y1: 4120, x2: 865, y2: 4320, color: '#22d3ee' },
          // Final Y-funnel & narrow 1-ball exit pipe -> wide trophy basin!
          { x1: 95, y1: 4320, x2: 95, y2: 4595, color: '#22d3ee' },
          { x1: 865, y1: 4320, x2: 865, y2: 4595, color: '#22d3ee' },
          { x1: 95, y1: 4595, x2: 426, y2: 4865, color: '#fde047' },
          { x1: 865, y1: 4595, x2: 534, y2: 4865, color: '#fde047' },
          { x1: 426, y1: 4865, x2: 426, y2: 4975, color: '#fde047' },
          { x1: 534, y1: 4865, x2: 534, y2: 4975, color: '#fde047' },
          { x1: 426, y1: 4975, x2: 90, y2: 5055, color: '#38bdf8' },
          { x1: 534, y1: 4975, x2: 870, y2: 5055, color: '#38bdf8' },
          { x1: 90, y1: 5055, x2: 90, y2: H - 45, color: '#38bdf8' },
          { x1: 870, y1: 5055, x2: 870, y2: H - 45, color: '#38bdf8' },
          { x1: 90, y1: H - 45, x2: 870, y2: H - 45, color: '#fde047' },
        ];

        const diamonds = [
          // Left tunnel diamonds
          { x: 240, y: 690, size: 20, color: '#22d3ee', flash: 0 },
          { x: 240, y: 940, size: 20, color: '#22d3ee', flash: 0 },
          { x: 275, y: 1730, size: 20, color: '#22d3ee', flash: 0 },
          // Right tunnel diamonds
          { x: 720, y: 690, size: 20, color: '#38bdf8', flash: 0 },
          { x: 720, y: 940, size: 20, color: '#38bdf8', flash: 0 },
          { x: 685, y: 1730, size: 20, color: '#38bdf8', flash: 0 },
          // Zone 3 diamond grid
          ...makeDiamondGrid(3, 2720, 95, 220, 740, 5, 21),
          // Final diamond grid
          ...makeDiamondGrid(2, 4395, 92, 220, 740, 5, 22),
        ];

        const spinBars = [
          { x: 240, y: 1120, halfLen: 72, angle: 0, omega: 2.5, color: '#22d3ee' },
          { x: 720, y: 1120, halfLen: 72, angle: 1.0, omega: -2.5, color: '#38bdf8' },
          { x: 480, y: 3710, halfLen: 95, angle: 0.4, omega: 2.6, color: '#a855f7' },
          { x: 480, y: 3980, halfLen: 95, angle: 1.9, omega: -2.8, color: '#f43f5e' },
          { x: 480, y: 4830, halfLen: 96, angle: 0.2, omega: 2.35, color: '#22d3ee' },
        ];

        const pegs = [
          { x: 180, y: 1510, r: 10, flash: 0 },
          { x: 780, y: 1510, r: 10, flash: 0 },
          { x: 350, y: 3170, r: 11, flash: 0 },
          { x: 610, y: 3170, r: 11, flash: 0 },
        ];

        const bumpers = [
          { x: 480, y: 2560, r: 30, power: 610, color: '#f43f5e', label: 'POP!', hitAnim: 0 },
          { x: 480, y: 3280, r: 30, power: 600, color: '#fbbf24', label: 'UP!', hitAnim: 0 },
        ];

        const waterwheels = [
          { x: 275, y: 2020, radius: 98, blades: 6, angle: 0, omega: 2.0, color: '#f59e0b', name: '좌측 터널 물레방아' },
          { x: 685, y: 2020, radius: 98, blades: 6, angle: 0.6, omega: -2.0, color: '#fb923c', name: '우측 터널 물레방아' },
        ];

        const flippers = [];
        const shortcuts = [
          {
            id: 'sc-twin-r',
            name: '우측 고속 워프관',
            color: '#22d3ee',
            entryRadius: 36,
            speed: 1360,
            exitBoost: { vx: -200, vy: 560 },
            points: [
              { x: 825, y: 2700 },
              { x: 890, y: 3100 },
              { x: 890, y: 3580 },
              { x: 740, y: 4180 },
            ],
          },
        ];
        const springs = [];
        const portals = [
          { id: 'pt-cross-1', name: '터널 크로스 워프', inX: 165, inY: 1960, outX: 745, outY: 2590, r: 32, color: '#38bdf8', outColor: '#fde047', isForward: true, exitVx: -140, exitVy: 420, pulse: 0 },
        ];
        const saws = [
          { x: 480, y: 3080, r: 31, angle: 0, omega: 6.0, color: '#ef4444', hitFlash: 0, respawnX: 480, respawnY: 2610, respawnJitter: 90 },
        ];
        const rankSwappers = [
          { x: 480, y: 2450, r: 30, cooldown: 0, maxCooldown: 8.5, pulse: 0, label: '1등↔꼴등' },
        ];
        const mysteryBoxes = [
          { x: 240, y: 815, r: 25, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
          { x: 720, y: 815, r: 25, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
          { x: 480, y: 4240, r: 26, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
        ];

        return { walls, diamonds, spinBars, pegs, bumpers, waterwheels, flippers, shortcuts, springs, portals, saws, rankSwappers, mysteryBoxes };
      },
    },
    {
      id: 'chaos-citadel',
      name: '대혼돈 회전 관문 시타델',
      desc: '연속 3단 회전 차단기 관문, 쌍둥이 물레방아, 톱날 파괴존, 1등↔꼴등 교체까지 극강의 역전 드라마 코스!',
      width: 960,
      height: 5380,
      finishY: 4930,
      spawnArea: { minX: 138, maxX: 822, minY: 56, maxY: 184 },
      gates: [
        { pivotX: 280, pivotY: 235, length: 200, closedAngle: 0, openAngle: 1.42 },
        { pivotX: 680, pivotY: 235, length: 200, closedAngle: Math.PI, openAngle: Math.PI - 1.42 },
      ],
      zones: [
        { y: 290, title: 'ZONE 1 · 1차 회전 관문 깔때기', color: '#38bdf8' },
        { y: 1260, title: 'ZONE 2 · 쌍둥이 물레방아 & 순간이동', color: '#fbbf24' },
        { y: 2360, title: 'ZONE 3 · 2차 회전 관문 & 파괴 톱날', color: '#f43f5e' },
        { y: 3420, title: 'ZONE 4 · 지그재그 역전 통로', color: '#a855f7' },
        { y: 4320, title: 'FINAL · 3차 회전 관문 최후의 승부!', color: '#a3e635' },
      ],
      build() {
        const W = this.width, H = this.height;
        const walls = [
          { x1: 40, y1: 40, x2: 40, y2: H - 40, color: '#38bdf8' },
          { x1: W - 40, y1: 40, x2: W - 40, y2: H - 40, color: '#38bdf8' },
          { x1: 40, y1: 40, x2: W - 40, y2: 40, color: '#38bdf8' },
          // Wide 81-Ball Top Hopper -> Gate 1 Funnel (y = 260..1120)
          { x1: 112, y1: 48, x2: 112, y2: 190, color: '#22d3ee' },
          { x1: 848, y1: 48, x2: 848, y2: 190, color: '#22d3ee' },
          { x1: 112, y1: 190, x2: 280, y2: 235, color: '#22d3ee' },
          { x1: 848, y1: 190, x2: 680, y2: 235, color: '#22d3ee' },
          { x1: 280, y1: 235, x2: 280, y2: 270, color: '#22d3ee' },
          { x1: 680, y1: 235, x2: 680, y2: 270, color: '#22d3ee' },
          { x1: 280, y1: 270, x2: 110, y2: 480, color: '#22d3ee' },
          { x1: 680, y1: 270, x2: 850, y2: 480, color: '#22d3ee' },
          { x1: 110, y1: 480, x2: 110, y2: 780, color: '#22d3ee' },
          { x1: 850, y1: 480, x2: 850, y2: 780, color: '#22d3ee' },
          { x1: 110, y1: 780, x2: 420, y2: 1050, color: '#fbbf24' },
          { x1: 850, y1: 780, x2: 540, y2: 1050, color: '#fbbf24' },
          { x1: 420, y1: 1050, x2: 420, y2: 1165, color: '#fbbf24' },
          { x1: 540, y1: 1050, x2: 540, y2: 1165, color: '#fbbf24' },
          // Zone 2 Waterwheel Arena
          { x1: 420, y1: 1165, x2: 95, y2: 1320, color: '#fbbf24' },
          { x1: 540, y1: 1165, x2: 865, y2: 1320, color: '#fbbf24' },
          { x1: 95, y1: 1320, x2: 95, y2: 2150, color: '#fbbf24' },
          { x1: 865, y1: 1320, x2: 865, y2: 2150, color: '#fbbf24' },
          // Gate 2 Funnel (y = 2150..2980)
          { x1: 95, y1: 2150, x2: 420, y2: 2450, color: '#f43f5e' },
          { x1: 865, y1: 2150, x2: 540, y2: 2450, color: '#f43f5e' },
          { x1: 420, y1: 2450, x2: 420, y2: 2580, color: '#f43f5e' },
          { x1: 540, y1: 2450, x2: 540, y2: 2580, color: '#f43f5e' },
          { x1: 420, y1: 2580, x2: 100, y2: 2770, color: '#f43f5e' },
          { x1: 540, y1: 2580, x2: 860, y2: 2770, color: '#f43f5e' },
          // Zone 4 Zigzag Corridor
          { x1: 100, y1: 2770, x2: 100, y2: 3320, color: '#a855f7' },
          { x1: 860, y1: 2770, x2: 860, y2: 3180, color: '#a855f7' },
          { x1: 100, y1: 3320, x2: 630, y2: 3680, color: '#a855f7' },
          { x1: 860, y1: 3180, x2: 860, y2: 3780, color: '#a855f7' },
          { x1: 860, y1: 3780, x2: 330, y2: 4160, color: '#a855f7' },
          { x1: 630, y1: 3680, x2: 95, y2: 4040, color: '#a855f7' },
          { x1: 95, y1: 4040, x2: 95, y2: 4595, color: '#22d3ee' },
          { x1: 330, y1: 4160, x2: 865, y2: 4310, color: '#22d3ee' },
          { x1: 865, y1: 4310, x2: 865, y2: 4595, color: '#22d3ee' },
          // Gate 3 Final Y-Funnel & Finish Pipe -> wide trophy basin!
          { x1: 95, y1: 4595, x2: 426, y2: 4865, color: '#fde047' },
          { x1: 865, y1: 4595, x2: 534, y2: 4865, color: '#fde047' },
          { x1: 426, y1: 4865, x2: 426, y2: 4975, color: '#fde047' },
          { x1: 534, y1: 4865, x2: 534, y2: 4975, color: '#fde047' },
          { x1: 426, y1: 4975, x2: 90, y2: 5055, color: '#38bdf8' },
          { x1: 534, y1: 4975, x2: 870, y2: 5055, color: '#38bdf8' },
          { x1: 90, y1: 5055, x2: 90, y2: H - 45, color: '#38bdf8' },
          { x1: 870, y1: 5055, x2: 870, y2: H - 45, color: '#38bdf8' },
          { x1: 90, y1: H - 45, x2: 870, y2: H - 45, color: '#fde047' },
        ];

        const diamonds = [
          ...makeDiamondGrid(2, 540, 95, 220, 740, 5, 21),
          ...makeDiamondGrid(2, 2870, 95, 220, 740, 5, 21),
          ...makeDiamondGrid(3, 4345, 88, 210, 750, 5, 22),
        ];

        const spinBars = [
          { x: 480, y: 1030, halfLen: 100, angle: 0, omega: 2.3, color: '#fbbf24' },
          { x: 480, y: 2430, halfLen: 100, angle: 0.7, omega: -2.4, color: '#f43f5e' },
          { x: 525, y: 3825, halfLen: 75, angle: 0.2, omega: 2.6, color: '#a855f7' },
          { x: 480, y: 4830, halfLen: 96, angle: 0.3, omega: 2.35, color: '#22d3ee' },
        ];

        const pegs = [];
        const bumpers = [
          { x: 480, y: 1480, r: 32, power: 640, color: '#f43f5e', label: 'UP!', hitAnim: 0 },
          { x: 760, y: 3695, r: 28, power: 600, color: '#fbbf24', label: 'TURN!', hitAnim: 0 },
        ];

        const waterwheels = [
          { x: 295, y: 1750, radius: 118, blades: 6, angle: 0, omega: 2.0, color: '#f59e0b', name: '좌측 물레방아' },
          { x: 665, y: 1750, radius: 118, blades: 6, angle: 0.5, omega: -2.0, color: '#fb923c', name: '우측 물레방아' },
        ];

        const flippers = [];
        const shortcuts = [
          {
            id: 'sc-citadel-l',
            name: '시타델 비밀 지름길',
            color: '#22d3ee',
            entryRadius: 36,
            speed: 1360,
            exitBoost: { vx: 220, vy: 540 },
            points: [
              { x: 135, y: 1410 },
              { x: 65, y: 1920 },
              { x: 65, y: 2560 },
              { x: 185, y: 2840 },
            ],
          },
        ];
        const springs = [];
        const portals = [
          { id: 'pt-c1', name: '시타델 워프', inX: 800, inY: 1460, outX: 685, outY: 2790, r: 32, color: '#38bdf8', outColor: '#fde047', isForward: true, exitVx: -140, exitVy: 420, pulse: 0 },
        ];
        const saws = [
          { x: 350, y: 3170, r: 30, angle: 0, omega: 6.2, color: '#ef4444', hitFlash: 0, respawnX: 480, respawnY: 2765, respawnJitter: 75 },
          { x: 610, y: 3170, r: 30, angle: 1.0, omega: -6.2, color: '#ef4444', hitFlash: 0, respawnX: 480, respawnY: 2765, respawnJitter: 75 },
        ];
        const rankSwappers = [
          { x: 480, y: 1985, r: 30, cooldown: 0, maxCooldown: 8.5, pulse: 0, label: '1등↔꼴등' },
          { x: 480, y: 3420, r: 30, cooldown: 0, maxCooldown: 8.5, pulse: 0, label: '대역전!' },
        ];
        const mysteryBoxes = [
          { x: 480, y: 760, r: 26, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
          { x: 480, y: 4240, r: 26, cooldown: 0, maxCooldown: 4.5, pulse: 0 },
        ];

        return { walls, diamonds, spinBars, pegs, bumpers, waterwheels, flippers, shortcuts, springs, portals, saws, rankSwappers, mysteryBoxes };
      },
    },
  ];

  global.PinballCourses = {
    list: COURSES,
    getById(id) {
      return COURSES.find((c) => c.id === id) || COURSES[0];
    },
  };
})(window);
