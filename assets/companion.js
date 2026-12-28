// Uses the original avatar's model coordinates. Only this controller owns the
// homepage canvas. The profile image and construction scene use their own poses.
function startCompanion(canvas, rig) {
  const { ctx, line, solid, skin, cream, blue, head, torso, shoe, waveHand } = rig;
  const { sin, cos, PI, abs, min, max } = Math;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const control = document.querySelector(".motion-button");
  const still = () => reduce.matches || document.body.classList.contains("paused");
  const actor = canvas.parentElement;
  const ground = document.querySelector(".ground");
  const dock = document.querySelector(".dock");
  const clamp = n => max(0, min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const random = (lo, hi) => mix(lo, hi, Math.random());
  const actions = ["think", "look up", "look around", "tilt", "hair", "stretch",
    "shift", "fold", "wave", "pat", "lean", "straighten", "glance"];

  let state, age, duration, gesture, bag = [], untilSeat, reaction, cooldown;
  const stepLength = 132; // Model units travelled while one foot is planted.
  let walkDirection = 1;
  let time = 0, travel = 0, stride = 0, facing = 0, step = 0, arrival = 0;
  let home, side, distance, previous, frame, dirty = true;
  let locked = !!document.querySelector("dialog[open]");
  let leaving = false;

  function enter(next, seconds = Infinity) {
    state = next;
    age = 0;
    duration = seconds;
    actor.dataset.state = next;
  }

  function pause() {
    enter("idle", random(1, 2));
  }

  function nextAction() {
    switch (state) {
      case "idle":
        if (untilSeat <= 0 && travel === 1) {
          enter("sitting-down", 1.65);
          return;
        }
        if (!bag.length) bag = actions.filter(name => name !== gesture);
        // Only lean where the side of the alcove can support the pose.
        const allowed = bag.filter(name => travel === 1 || name !== "lean");
        gesture = allowed[Math.floor(Math.random() * allowed.length)] || "shift";
        if (allowed.length) bag.splice(bag.indexOf(gesture), 1);
        else bag = [];
        actor.dataset.gesture = gesture;
        enter(gesture === "lean" ? "leaning" : "gesture", random(2.5, 4));
        break;
      case "sitting-down": enter("seated", random(4.5, 8)); break;
      case "seated": enter("standing-up", 1.55); break;
      case "standing-up":
        untilSeat = random(26, 48);
        pause();
        break;
      default: pause();
    }
  }

  // Joint angles are relative to a hanging arm. Raise the upper arm and
  // rotate the forearm separately, with a small delay at the wrist.
  function arm(sideSign, pose, swing) {
    const { wave, lift, chin, hair, fold, pat, stretch, sit, lean } = pose;
    const left = sideSign < 0;
    const raise = left ? lift : 0;
    const think = left ? chin : 0;
    const brush = left ? 0 : hair;
    const rest = left ? 0 : lean;
    const tap = left ? 0 : pat;
    const upper = .13 + .035 * sin(time * 1.6 + sideSign) + swing +
      raise * .61 + stretch * 2.25 + brush * 2.03 - fold * .19 +
      think * .05 + rest * .47 + sit * .23 * (1 - think) - tap * .16;
    const lower = .06 + swing * .97 + raise * (2.95 + .28 * wave * sin(age * 7.8)) +
      stretch * 2.77 - think * (2.51 + .065 * sin(time * 6)) + brush * (3.97 + .13 * sin(4 * age)) -
      fold * (left ? 1.92 : 1.72) - sit * .86 * (1 - think) - tap * .22 + rest * .88;
    const armLength = 53 - 32 * think - 10 * fold - 12 * sit * (1 - think) - 11 * abs(swing);
    ctx.save();
    ctx.scale(-sideSign, 1);
    ctx.translate(-36, 94);
    ctx.rotate(upper);
    ctx.scale(1, armLength / 53);
    solid(blue, [[-6,0,7,9],[2,0,12,13],[45,0,12,12],[54,0,10,10]]);
    solid(["#a5cbea","#bbdaf2","#8bb5da"], [[40,0,13,13],[50,0,14,14],[56,0,10,10]]);
    ctx.translate(0, 53);
    ctx.scale(1, 53 / armLength);
    ctx.rotate(lower - upper);
    ctx.scale(1, 1 - .1 * abs(swing) + .21 * brush + .15 * think);
    solid(skin, [[-5,0,8,9],[7,0,9,10],[39,0,6.4,7]]);
    if (raise > .68) {
      ctx.rotate(PI);
      waveHand(age * 7.8, wave, "#568fb9");
    } else {
      ctx.translate(0, 37);
      ctx.rotate(.11 * sideSign + .2 * tap);
      solid(skin, [[0,0,6.5,6],[8,0,8,7],[19,1,7,6],[24,1,4,4]]);
      line("#dd8e61", 1.2, [[-3,15],[-3,22]]);
      line("#dd8e61", 1.2, [[1,16],[1,23]]);
    }
    ctx.restore();
  }

  function chair(opacity) {
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    for (const s of [-1,1]) {
      line("#49698a", 9, [[s * 49,278],[s * 59,378]]);
      line("#7b9fbd", 8, [[s * 38,209],[s * 42,362]]);
    }
    ctx.fillStyle = "#648db1";
    ctx.beginPath();
    ctx.roundRect(-61, 186, 122, 70, 13);
    ctx.fill();
    ctx.fillStyle = "#f7f0db";
    ctx.beginPath();
    ctx.roundRect(-58, 183, 116, 65, 11);
    ctx.fill();
    line("#446585", 16, [[-57,289],[57,289]]);
    line("#fff7e5", 15, [[-57,282],[57,282]]);
    ctx.restore();
  }

  function leg(s, shift, drop, sit) {
    // Phase 0–1 plants the shoe against the moving body, 1–2 swings it
    // forward. Mirror the distance, never the timing of the foot lift.
    const phase = (stride + (s < 0 ? 1 : 0)) % 2;
    const swing = max(0, phase - 1);
    const advance = (.5 - phase + 2 * smooth(swing)) * stepLength * step * walkDirection;
    const lift = sin(PI * swing) ** 2 * step;
    const ankle = s * (32 - step * 24 + sit * 11) + advance;
    const knee = s * (26 - step * 14 + sit * 13) + shift * .45 + advance * .44 + walkDirection * lift * 30;
    const footY = 348 - lift * 26;
    const kneeY = 281 + drop * .13 - lift * 12 - sit * 11;
    // Foreshorten the thighs as the pelvis lowers. The feet stay planted.
    solid(cream, [
      [187 + drop, s * 17 + shift, 20,19],
      [mix(219 + drop, kneeY - 4, sit), s * 19 + shift + (knee - s * 19 - shift) * (.12 + .63 * sit),19,19],
      [kneeY, knee, 15 + 4 * sit,15,4],
      [footY, ankle,13,12]
    ]);
    ctx.save();
    ctx.translate(ankle, footY);
    ctx.rotate(.24 * lift * walkDirection);
    ctx.translate(0, -348);
    shoe(step > .46 ? walkDirection : s, 0);
    ctx.restore();
  }

  function draw() {
    const moving = step > 0;
    const action = state === "gesture" || state === "leaning" ? gesture : "";
    const intensity = smooth(age / .67) * smooth((duration - age) / .72);
    const amount = name => action === name ? intensity : 0;
    const greeting = state === "greeting";
    const hello = greeting ? smooth((age - .48) / .55) * smooth((duration - age) / .68) : 0;
    const sit = state === "sitting-down" ? smooth((age - .55) / 1.1) :
      state === "standing-up" ? 1 - smooth(age / 1.05) : Number(state === "seated");
    const seatAlpha = state === "sitting-down" ? smooth(age / .55) :
      state === "standing-up" ? smooth((duration - age) / .5) : sit;
    const seatedLook = state === "seated" ? intensity : 0;
    const lift = hello + amount("wave");
    const lean = amount("lean");
    const stretch = amount("stretch");
    const chin = amount("think") + seatedLook;
    const sway = sin(time * 1.38) + .45 * sin(time * .7);
    const shift = (3 * sway + 12 * amount("shift") + 10 * lean) * (1 - step) * (1 - sit);
    const drop = 78 * sit + step * (1 + cos(2 * PI * stride)) * 3 - 4 * stretch;
    const react = state === "reacting" ? intensity : 0;
    const swing = .58 * cos(PI * stride) * step * walkDirection;
    const pose = { wave: smooth((lift - .7) / .3), lift, chin, hair: amount("hair"),
      pat: amount("pat") * (.65 + .35 * sin(9 * age)), fold: amount("fold"), lean,
      stretch, sit };
    const turn = mix(.24 + .13 * sin(time * 1.12), 0, abs(facing)) - hello * .31 + facing * .78
      - .6 * amount("glance") + .62 * sin(age * 2.4) * (amount("look around") + seatedLook)
      + react * reaction.x;
    const tilt = -.045 + .045 * sway - .2 * amount("tilt") + .12 * chin
      - .14 * amount("look up") + react * reaction.y;
    ctx.setTransform(canvas.width / 320, 0, 0, canvas.height / 460, 0, 0);
    ctx.clearRect(0, 0, 320, 460);
    ctx.translate(160, 56);
    ctx.fillStyle = "#31587b30";
    ctx.beginPath();
    ctx.ellipse(0, 385, 85 - step * 10, 9, 0, 0, PI * 2);
    ctx.fill();
    chair(seatAlpha);
    // Draw the nearer leg last. On the return walk it starts at the screen-right hip.
    const frontLeg = moving && walkDirection < 0 ? 1 : -1;
    leg(-frontLeg, shift, drop, sit);
    leg(frontLeg, shift, drop, sit);
    ctx.translate(shift, 192 + drop);
    ctx.rotate(.019 * sway + .13 * lean - .045 * amount("shift") + .045 * facing);
    ctx.scale(1 - .23 * step, 1 + .009 * sin(2.45 * time) + .024 * amount("straighten") - .043 * sin(sit * PI));
    ctx.translate(0, -192);
    // Keep the screen-right arm in front throughout the return stride.
    const frontLeft = moving ? walkDirection > 0 && swing > 0 : chin > 0 || pose.fold > 0 || sit > 0;
    const frontRight = moving ? !frontLeft : pose.hair > 0 || pose.fold > 0 || sit > 0 || pose.pat > 0;
    if (!frontLeft) arm(-1, pose, -swing);
    if (!frontRight) arm(1, pose, -swing);
    torso();
    ctx.save();
    ctx.translate(0, -4 * amount("look up") - 3 * react);
    head(turn, tilt);
    ctx.restore();
    if (frontLeft) arm(-1, pose, -swing);
    if (frontRight) arm(1, pose, -swing);
  }

  // Read layout only after a resize. Ground and dock are empty CSS anchors,
  // so there is only one moving character even during a direction change.
  function measure() {
    const a = ground.getBoundingClientRect();
    const b = dock.getBoundingClientRect();
    home = { x: a.left + a.width / 2, y: a.bottom + scrollY, size: a.height };
    side = { x: b.left + b.width / 2, y: b.bottom - b.height * .105, size: b.height * .77 };
    distance = side.x - home.x;
    dirty = false;
  }

  function position() {
    const size = mix(home.size, side.size, smooth(travel));
    const scale = size / 400;
    const x = mix(home.x, side.x, travel);
    const groundY = home.y - scrollY;
    const y = mix(max(size + 8, groundY), side.y, smooth(arrival));
    actor.style.transform = `translate3d(${x - 160 * scale}px,${y - 446 * scale}px,0) scale(${scale})`;
    dock.style.opacity = smooth(arrival * 1.5);
  }

  function update(dt) {
    if (dirty) measure();
    if (locked || still()) {
      leaving = scrollY > 32;
      travel = arrival = Number(leaving);
      position();
      draw();
      return;
    }
    time += dt;
    age += dt;
    cooldown -= dt;
    if (travel === 1) untilSeat -= dt;
    if (scrollY > 38) leaving = true;
    if (scrollY < 12) leaving = false;
    const direction = leaving ? 1 : -1;
    const target = Number(leaving);
    if (target !== travel) {
      // Finish a seated pose before getting back on the path.
      if (state === "seated") enter("standing-up", 1.55);
      if (state === "sitting-down") {
        const elapsed = age;
        enter("standing-up", 1.55);
        age = elapsed < .55 ? 1.55 - elapsed * .5 / .55 : (1.65 - elapsed) * 1.05 / 1.1;
      }
      if (state === "standing-up" && age < duration) {
        position();
        draw();
        return;
      }
      if (state === "standing-up") untilSeat = random(26, 48);
      if (state === "greeting" || state === "gesture" || state === "leaning" || state === "reacting") {
        // Ease out of a raised-arm pose before the first stride.
        duration = min(duration, age + .6);
        age += dt * 1.7;
        if (age < duration && scrollY < home.y - home.size - 40) {
          position();
          draw();
          return;
        }
      }
      // Return to the level of the landscape while still in the gutter.
      if (!leaving && arrival > 0) {
        facing = mix(facing, direction, min(1, dt * 10));
        step = max(0, step - dt * 5);
        arrival = max(0, arrival - dt * 4);
        enter("returning");
        position();
        draw();
        return;
      }
      const walk = leaving ? "walking" : "returning";
      if (state !== walk) enter(walk);
      if (step === 0) stride = direction > 0 ? 0 : 1;
      else if (direction !== walkDirection) {
        // Keep the same foot on the ground when a scroll reverses mid-step.
        stride = (3 - stride) % 2;
      }
      walkDirection = direction;
      const before = travel;
      const size = mix(home.size, side.size, smooth(travel));
      const pace = min(size * 1.25, max(distance * .5, size * 1.06));
      // On page-down and touch flings, clear the reading column before it
      // reaches the character. Ordinary scrolling uses the paced walk.
      const clearance = smooth((scrollY - (home.y - home.size - 60)) / max(60, home.size - side.size + 50));
      travel = max(clearance, clamp(travel + direction * dt * pace / distance));
      const travelled = abs(travel - before) * distance;
      stride = (stride + travelled / (stepLength * size / 400)) % 2;
      step = min(1, step + dt * 6);
      facing = mix(facing, direction, min(1, dt * 10));
      if (travel === target) pause();
    } else {
      step = max(0, step - dt * 5);
      facing *= max(0, 1 - dt * 10);
      if (age >= duration) nextAction();
    }
    // Settle into the fixed rail only when the entire figure has cleared the text.
    arrival = travel === 1 ? min(1, arrival + dt * 3) : max(0, arrival - dt * 4);
    // The rail catches up sooner on a large jump down the page.
    if (travel === 1 && scrollY >= home.y - side.size) arrival = min(1, arrival + dt * 3);
    position();
    draw();
  }

  function tick(now) {
    if (document.hidden || locked || still()) return;
    frame = requestAnimationFrame(tick);
    const elapsed = now - previous;
    if (elapsed < 1000 / 30 - 1) return;
    previous = now;
    update(min(.067, elapsed / 1000));
  }

  function start() {
    cancelAnimationFrame(frame);
    dirty = true;
    previous = performance.now();
    time = stride = facing = step = 0;
    reaction = { x: 0, y: 0 };
    cooldown = 0;
    untilSeat = random(10, 17);
    leaving = scrollY > 38;
    travel = arrival = Number(leaving);
    enter(locked || still() ? "resting" : "greeting", 3.65);
    if (leaving && !locked && !still()) pause();
    update(0);
    if (!locked && !still() && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function notice(event) {
    if (state !== "idle" || cooldown > 0 || !event.target.closest("a,button,summary")) return;
    const box = event.target.closest("a,button,summary").getBoundingClientRect();
    const x = box.left + box.width / 2 - (travel ? side.x : home.x);
    const y = box.top + box.height / 2 - (travel ? side.y - side.size : home.y - scrollY - home.size);
    if (Math.hypot(x,y) > min(innerWidth * .7, 710) || Math.random() > .36) return;
    reaction = { x: x < 0 ? -.87 : .44, y: y < 0 ? -.17 : .18 };
    cooldown = 6;
    enter("reacting", 1.65);
  }

  document.addEventListener("pointerover", notice, { passive: true });
  document.addEventListener("focusin", notice);
  document.addEventListener("pointerdown", notice, { passive: true });
  document.addEventListener("site-ready", () => { locked = false; start(); });
  document.addEventListener("site-locked", () => { locked = true; start(); });
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(frame);
    previous = performance.now();
    if (!document.hidden && !locked && !still()) frame = requestAnimationFrame(tick);
  });
  window.addEventListener("pageshow", event => { if (event.persisted) start(); });
  control.addEventListener("click", () => {
    const paused = document.body.classList.toggle("paused");
    control.title = paused ? "Resume animation" : "Pause animation";
    control.setAttribute("aria-label", control.title);
    start();
  });
  reduce.addEventListener("change", start);
  window.addEventListener("scroll", () => {
    if (still() && leaving !== (scrollY > 32)) update(0);
  }, { passive: true });
  const resize = new ResizeObserver(() => {
    dirty = true;
    if (still() || locked) update(0);
  });
  for (const node of [document.documentElement, ground, dock, ground.parentElement]) resize.observe(node);
  window.addEventListener("resize", () => {
    dirty = true;
    if (still() || locked) update(0);
  });
  start();
}
