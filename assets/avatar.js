// Orthographic character rig. Coordinates are in model space, with +z toward the viewer.
(() => {
  const canvas = document.querySelector('.portrait canvas');
  const badge = document.querySelector('.avatar canvas');
  let ctx = (canvas || badge).getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const skin = ['#f2ad76', '#f8bc86', '#e69a68'];
  const blue = ['#98bfe5', '#aed2ee', '#82a8d2'];
  const navy = ['#203b60', '#28496e', '#192f50'];
  const cream = ['#f1dfb9', '#f8e8c8', '#e0cda9'];
  const hair = ['#713d29', '#824b30', '#542e24'];

  function polygon(color, points) {
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = .34;
    ctx.stroke();
  }

  function line(color, width, points) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Connect elliptical cross-sections [height, centre x, half width, depth, centre z].
  // Each surface has a sunlit face, a midtone and a shadow.
  function solid(colors, sections, yaw = 0, sides = 12) {
    const rings = sections.map(([y, cx, w, d, cz = 0]) =>
      Array.from({length: sides}, (_, i) => {
        const angle = (i + .5) * 2 * PI / sides;
        const x = cx + w * sin(angle), z = cz + d * cos(angle);
        return [x * cos(yaw) + z * sin(yaw), y, z * cos(yaw) - x * sin(yaw)];
      }));
    polygon(colors[0], rings[0]);
    for (let j = 1; j < rings.length; j++) {
      const top = rings[j - 1], bottom = rings[j];
      for (let i = 0; i < sides; i++) {
        const next = (i + 1) % sides;
        const dx = top[next][0] - top[i][0] + bottom[next][0] - bottom[i][0];
        if (dx <= 0) continue;
        const slope = (bottom[next][2] - bottom[i][2]) / dx;
        const face = slope > .32 ? 1 : slope < -.38 ? 2 : 0;
        polygon(colors[face], [top[i], top[next], bottom[next], bottom[i]]);
      }
    }
  }

  function leg(side, shift) {
    const ankle = side * 32;
    solid(cream, [
      [187, side * 17 + shift, 20, 19], [220, side * 19 + shift, 19, 19],
      [281, side * 26 + shift * .45, 15, 15, 4], [348, ankle, 13, 12]
    ]);
    shoe(side, ankle);
  }

  function shoe(side, ankle) {
    solid(skin, [[344, ankle, 9, 9], [367, ankle, 9, 9]]);
    solid(['#dfcfaf','#ebdbba','#c8b895'], [
      [341, ankle, 14.3, 13], [352, ankle, 14, 13], [354, ankle, 12, 11]
    ]);
    ctx.save();
    ctx.translate(ankle, 0);
    ctx.scale(side, 1);
    polygon('#fdfaf0', [[-12,376],[23,376],[27,380],[26,387],[17,390],[-5,388],[-13,384]]);
    polygon('#c8d1d2', [[-13,379],[-6,382],[-5,388],[-13,384]]);
    polygon('#365b8d', [[-12,364],[-7,361],[7,362],[9,357],[14,357],[20,367],[26,374],[27,380],[18,384],[3,383],[-13,378]]);
    polygon('#254776', [[-12,364],[-6,367],[-4,381],[-13,378]]);
    polygon('#4974a3', [[5,365],[13,358],[20,368],[25,374],[20,377],[9,373]]);
    for (let i = 0; i < 3; i++)
      line('#fff9ea', 2.3, [[4 + i * 3,365 + i * 4],[13 + i * 3,363 + i * 4]]);
    ctx.restore();
  }

  function head(turn, tilt) {
    ctx.save();
    ctx.translate(0, 75);
    ctx.rotate(tilt);
    ctx.translate(0, -75);
    solid(hair, [[9,0,17,19],[20,0,31,28],[45,0,32,27],[58,0,27,22],[65,0,15,16]], turn);
    solid(skin, [[20,0,21,20],[33,0,25,25],[51,0,23,24],[64,1,18,20],[71,2,10,14]], turn);
    // Attach the profile and the smile to the same turning face.
    const face = (x,y,z) => [x * cos(turn) + z * sin(turn), y];
    polygon('#eea573', [[-19,42],[-26,41],[-28,46],[-25,52],[-19,53]]);
    polygon('#de9061', [face(1,38,25),face(8,49,32),face(1,51,25)]);
    line('#88452f', 1.9, [face(-6,56,24),face(-3,58,24),face(2,59,24),face(7,58,24),face(10,55,23)]);
    ctx.translate(17 * sin(turn), 0);
    polygon('#643520', [[-31,37],[-35,26],[-26,16],[-21,10],[-9,6],[0,9],[9,7],[22,10],[30,21],[35,30],[31,38],[23,42],[21,28],[12,22],[3,23],[-10,24],[-21,42]]);
    polygon('#83482c', [[1,23],[-6,21],[-11,25],[-17,37],[-25,42],[-35,41],[-42,34],[-35,33],[-28,28],[-22,16],[-14,10],[-5,9],[1,13]]);
    polygon('#955636', [[-38,34],[-30,31],[-22,22],[-18,14],[-10,10],[-4,11],[-13,15],[-21,28],[-31,35]]);
    polygon('#6b3826', [[-42,34],[-34,38],[-24,36],[-17,31],[-10,23],[-14,34],[-21,42],[-31,44],[-38,40]]);
    polygon('#7a4229', [[0,23],[2,13],[11,9],[22,13],[31,25],[38,28],[35,35],[28,38],[20,34],[13,22],[7,20]]);
    polygon('#925031', [[3,15],[11,11],[19,14],[26,23],[32,27],[26,26],[17,18],[10,15]]);
    ctx.restore();
  }

  function wavingArm(t, energy) {
    solid(blue, [[91,-34,7,12],[100,-42,12,13],[116,-53,17,14],[132,-64,14,12],[137,-66,7,9]]);
    solid(['#a5cbea','#bbdaf2','#8bb5da'], [[109,-65,11,9],[117,-66,17,15],[133,-66,15,14],[138,-66,8,8]]);
    ctx.save();
    ctx.translate(-66, 123);
    ctx.rotate(-.15 + .27 * sin(t) * energy);
    solid(skin, [[-39,0,6,6],[-8,0,9,9],[1,0,8,8],[5,0,5,6]], .12);
    waveHand(t, energy);
    ctx.restore();
  }

  function waveHand(t, energy, accent = "#e6a22c") {
    ctx.translate(0, -37);
    ctx.rotate(.16 * sin(t - .65) * energy);
    const turn = .22 * sin(t + .4);
    for (const [x,y,angle] of [[-7,-27,-.29],[-2,-33,-.12],[3,-35,.05],[8,-31,.18],[14,-20,.69]]) {
      ctx.save();
      ctx.translate(x * .72, -12);
      ctx.rotate(angle);
      solid(skin, [[y + 12,0,1.35,1.4],[y + 14,0,2.4,2.4],[0,0,2.55,2.5]], turn, 8);
      ctx.restore();
    }
    solid(skin, [[-17,0,8,4],[-12,0,10,5],[-5,1,9,5],[2,0,6,6]], turn);
    if (energy > .15) {
      ctx.globalAlpha = energy;
      line(accent, 4, [[-25,-26],[-34,-35]]);
      line(accent, 4, [[-28,-12],[-41,-14]]);
    }
    ctx.restore();
  }

  function draw(time) {
    if (!canvas) {
      const scale = badge.width / 112;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 112, 112);
      ctx.translate(56, 0);
    } else {
      ctx.setTransform(canvas.width / 320, 0, 0, canvas.height / 400, 0, 0);
      ctx.clearRect(0, 0, 320, 400);
      ctx.translate(160, 3);
    }
    const sway = sin(time * 1.45), shift = sway * 4;
    const phase = time * 7.8;
    const energy = Math.min(1, Math.max(0, .62 + 1.1 * cos(time * 1.65 - 1)));
    leg(1, shift);
    leg(-1, shift);
    ctx.translate(shift, 192);
    ctx.rotate(.023 * sway);
    ctx.translate(0, -192 + 1.25 * sin(2.9 * time));
    ctx.save();
    ctx.translate(39, 96);
    ctx.rotate(-.12 + .047 * sin(time * 1.45 - .8));
    solid(blue, [[-5,-3,6,7],[3,0,12,11],[51,5,12,12]]);
    solid(skin, [[48,5,9,9],[92,3,6,6],[102,3,9,6],[115,2,7,5],[119,1,4,4]]);
    line('#dd8e61', 1.1, [[2,110],[1,118]]);
    line('#dd8e61', 1.1, [[6,109],[5,117]]);
    solid(blue, [[43,5,13,13],[47,5,14,14],[59,5,13,13]]);
    ctx.restore();
    if (canvas) wavingArm(phase, energy);
    torso();
    head(.29 + .14 * sin(time * 1.45 + .55), -.06 + .04 * sway);
  }

  function torso() {
    solid(blue, [[85,0,26,19],[183,0,37,20],[197,0,37,21],[201,0,32,19]]);
    solid(navy, [[74,0,21,18],[79,0,26,20],[94,0,30,22]]);
    solid(skin, [[56,0,11,11],[83,0,11,12],[99,0,5,7]]);
    for (const [y,w,base] of [[85,37,34],[115,36,35],[140,37,36],[165,39,37]]) {
      solid(navy, [[y,0,y === 85 ? 26 : w - 2,20],[y + 5,0,w,23],[y + 22,0,w + 1,24],[y === 85 ? 116 : y + 26,0,base,21]], .08);
      polygon('#172f50', [[-base + 1,y+23],[0,y+25],[base - 1,y+23],[base - 3,y+26],[0,y+28],[-base + 3,y+26]]);
    }
    polygon('#b8dcf5', [[-14,84],[0,97],[13,84],[6,112],[5,191],[-5,191],[-4,111]]);
    polygon('#edaa74', [[-10,81],[10,81],[1,99]]);
    polygon('#c4e2f6', [[-11,77],[-18,85],[-11,99],[-4,90]]);
    polygon('#c4e2f6', [[11,77],[18,85],[12,99],[5,90]]);
    for (const y of [118,144,170]) {
      ctx.fillStyle = '#fffbee';
      ctx.beginPath();
      ctx.arc(.8,y,1.9,0,2*PI);
      ctx.fill();
    }
  }

  // A stationary crop of the original model for the navigation badge.
  if (!canvas) {
    draw(0);
    const companion = document.querySelector(".companion canvas");
    if (companion) {
      ctx = companion.getContext("2d");
      startCompanion(companion, { ctx, line, solid, skin, cream, blue, head, torso, shoe, waveHand });
    }
    return;
  }
  if (badge) {
    draw(0);
    badge.getContext("2d").drawImage(canvas, 208, 6, 224, 224, 0, 0, 240, 240);
  }
  let frame, last = -Infinity;
  function animate(now) {
    if (now - last >= 1000 / 30 - 1) {
      draw(now / 1000);
      last = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    if (motion.matches) draw(0);
    else frame = requestAnimationFrame(animate);
  }
  motion.addEventListener('change', updateMotion);
  updateMotion();
})();
