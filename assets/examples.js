(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const width = 320;
  const ground = (x = 0, y = 120, w = width) => ({x, y, w});
  const ledge = (x,y,w) => ({x,y,w,thin:true});
  const item = (x,y) => ({x,y});
  const lessons = [
    {
      title: "First jump",
      goal: "Jump straight up and collect the gold star.",
      explanation: "The screen’s y coordinate increases downwards. Giving vy a negative value sends Julian up. Gravity adds 0.25 each tick until he falls back down. The grounded check stops a second jump in mid-air.",
      start: [160,120], stars: [item(160,54)]
    },
    {
      title: "Walk and jump",
      goal: "Walk to the right, then jump for the star.",
      explanation: "Each arrow changes Julian’s horizontal position, x, by 1.6 pixels per tick. Holding a key repeats the movement. You can keep walking while you jump.",
      start: [56,120], stars: [item(253,58)]
    },
    {
      title: "Choose your jump height",
      goal: "Try a short tap. Then hold Jump to reach the high star.",
      explanation: "Releasing Jump early limits the upward speed to 2 pixels per tick. Hold it longer and gravity has more time to slow the climb, so Julian reaches a higher point.",
      start: [65,120], stars: [item(204,45)]
    },
    {
      title: "Double jump",
      goal: "Jump once, then press Jump again near the top of your climb.",
      explanation: "A counter remembers how many jumps you’ve used. The second press gives Julian another push upwards. Landing resets the counter to zero.",
      start: [50,120], stars: [item(245,19)], blocks: [ground(),ledge(208,64,75)]
    },
    {
      title: "Drop through a platform",
      goal: "Press Drop for the star below you. Jump to the second star on the right.",
      explanation: "A thin ledge only catches Julian as his feet cross its top. Drop moves him one pixel below that line, so he falls through. Solid ground still supports him.",
      start: [73,67], stars: [item(73,100),item(254,47)], blocks: [ground(),ledge(28,67,95),ledge(214,76,80)]
    },
    {
      title: "Air dash",
      goal: "Jump towards the far bank and press Dash in the air to cross the water.",
      explanation: "Dash stores 12 ticks of extra movement in the direction Julian faces. During those ticks he moves 6 pixels sideways and gravity pauses. Land to recharge the dash.",
      start: [43,120], stars: [item(272,98)], blocks: [ground(0,120,89),ground(230,120,90)]
    },
    {
      title: "Glide across the lake",
      goal: "Run right, jump and keep holding Jump as you fall. Dash for extra distance.",
      explanation: "A positive vy means Julian is falling. Holding Jump limits that speed to 1 pixel per tick, giving you more time to steer before you land.",
      start: [36,85], stars: [item(280,96)], blocks: [ground(0,85,75),ground(249,120,71)]
    },
    {
      title: "Drive the ferry",
      goal: "Step onto the blue ferry. Hold Right to sail, then jump ashore for the star.",
      explanation: "While Julian stands on the ferry, the arrows steer it instead of moving his feet. Adding the ferry’s change in x to his position keeps him on board. Jump to get off.",
      start: [34,120], stars: [item(281,85)], blocks: [ground(0,120,70),ground(251,105,69)],
      boat: [70,120,56,195]
    },
    {
      title: "Unlock the cabin",
      goal: "Double jump for the key, walk to the cabin and press Enter.",
      explanation: "The && operator means every condition must be true. Julian needs the key and must be standing at the door. Try the door without the key first.",
      start: [36,120], key: item(127,34), door: item(288,120), blocks: [ground(),ledge(95,66,65)]
    },
    {
      title: "Summit trail",
      goal: "Collect three stars and the key, cross the lake and enter the cabin. The blue flag saves your place.",
      explanation: "The world extends beyond the canvas. The camera follows Julian once he reaches the middle of the screen. Math.max and Math.min stop the view at each end of the trail.",
      start: [36,120], width: 944, stars: [item(112,64),item(482,61),item(805,41)],
      key: item(266,70), flag: item(427,120), door: item(905,110),
      blocks: [ground(0,120,154),ground(206,99,124),ground(399,120,147),ground(735,110,209),ledge(765,71,82)],
      boat: [546,120,56,679]
    }
  ];

  // The code panels display these functions directly. The engine runs the
  // same functions at 60 fixed physics ticks per second on every screen.
  function jump(player) {
    if (!player.grounded) return;
    player.vy = -5.4;
    player.grounded = false;
  }

  function walk(player, keys) {
    if (keys.left) player.x -= 1.6;
    if (keys.right) player.x += 1.6;
  }

  function releaseJump(player) {
    if (player.vy < -2) {
      player.vy = -2;
    }
  }

  function doubleJump(player) {
    if (player.jumps >= 2) return;
    player.vy = -5.4;
    player.jumps += 1;
    player.grounded = false;
  }

  function drop(player, platform) {
    if (!platform?.thin) return;
    player.y += 1;
    player.grounded = false;
  }

  function dash(player) {
    if (player.usedDash) return;
    player.dash = 12;
    player.vy = 0;
    player.usedDash = true;
  }

  function glide(player, keys) {
    if (keys.jump && player.vy > 1) {
      player.vy = 1;
    }
  }

  function sail(player, ferry, keys) {
    const start = ferry.x;
    if (keys.right) ferry.x += 1;
    if (keys.left) ferry.x -= 1;
    ferry.x = Math.max(ferry.min,
      Math.min(ferry.x, ferry.max));
    player.x += ferry.x - start;
  }

  function canEnter(player, door, key) {
    const dx = player.x - door.x;
    return key.taken
      && Math.abs(dx) < 18
      && player.grounded
      && player.y === door.y;
  }

  function follow(player, level) {
    const left = player.x - 160;
    const end = level.width - 320;
    const x = Math.min(left, end);
    return Math.max(0, x);
  }

  const snippets = [jump, walk, releaseJump, doubleJump, drop, dash, glide, sail, canEnter, follow];
  const pad = n => String(n).padStart(2,"0");
  const icons = {
    left:"M20 12H4m7-7-7 7 7 7", right:"M4 12h16m-7-7 7 7-7 7", jump:"M12 20V4m-7 7 7-7 7 7",
    drop:"M12 4v16m-7-7 7 7 7-7", reset:"M3 11a9 9 0 1 1 2 7M3 4v7h7",
    copy:"M9 9h11v12H9zM15 6V3H4v12h2", tick:"m4 12 5 5L20 6", dash:"m4 6 6 6-6 6m9-12 6 6-6 6",
    enter:"M20 5v10H4m6-6-6 6 6 6", next:"M4 12h16m-7-7 7 7-7 7"
  };
  const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;

  function highlight(source, node) {
    const pattern = /\b(function|if|return|const|true|false)\b|\b(\d+(?:\.\d+)?)\b|\b(\w+)(?=\()|\.(\w+)/g;
    let last = 0;
    for (const match of source.matchAll(pattern)) {
      node.append(source.slice(last,match.index));
      const token = document.createElement("span");
      token.className = match[1] ? "keyword" : match[2] ? "number" : match[3] ? "method" : "property";
      token.textContent = match[0];
      node.append(token);
      last = match.index + match[0].length;
    }
    node.append(source.slice(last));
  }

  const controls = {
    left: ["Left","←"], right: ["Right","→"], jump: ["Jump","Space"],
    drop: ["Drop","↓"], dash: ["Dash","X"], enter: ["Enter","E"]
  };

  function cardFor(level, number) {
    const article = document.createElement("article");
    const fn = snippets[number-1];
    const source = fn.toString().replace(/\n  /g,"\n");
    const buttons = ["jump"];
    if (number >= 2) buttons.unshift("left","right");
    if (number >= 5 && level.blocks.some(b => b.thin)) buttons.push("drop");
    if (number >= 6) buttons.push("dash");
    if (number >= 9) buttons.push("enter");
    article.className = "lesson";
    article.id = "example-" + number;
    article.setAttribute("aria-labelledby","title-" + number);
    article.innerHTML = `
      <div class="lesson-head">
        <h2 id="title-${number}"><span>${pad(number)}</span>${level.title}</h2>
        <button class="restart" aria-label="Restart example ${number}" title="Restart example">${icon("reset")}<span>Restart</span></button>
      </div>
      <div class="lesson-body">
        <div class="play-area">
          <p id="goal-${number}" class="goal">${level.goal}</p>
          <canvas class="scene" tabindex="0" role="group" width="320" height="144"
            aria-label="Play ${level.title}" aria-describedby="goal-${number} hints-${number}"></canvas>
          <div class="controls" role="group" aria-label="Controls for ${level.title}">
          ${buttons.map(action => {
            const [caption, shortcut] = controls[action];
            const direction = action === "left" || action === "right";
            return `<button type="button" data-action="${action}" aria-label="${caption}" title="${caption} (${shortcut})">
              ${icon(action)}${direction ? "" : caption + "<kbd>" + shortcut + "</kbd>"}</button>`;
          }).join("")}
          </div>
          <span id="hints-${number}" class="sr-only">${buttons.map(action=>controls[action].join(" with ")).join(", ")}</span>
          <div class="feedback"><span role="status"></span><a hidden></a></div>
        </div>
        <div class="explanation">
          <div class="editor">
            <div class="file"><span><b>JS</b>${fn.name}.js</span>
              <button class="copy" aria-label="Copy JavaScript for ${level.title}">${icon("copy")}<span>Copy</span></button>
            </div>
            <pre tabindex="0" aria-label="JavaScript for ${level.title}"><code></code></pre>
          </div>
          <h3>How it works</h3>
          <p>${level.explanation}</p>
        </div>
      </div>`;
    highlight(source,article.querySelector("code"));
    const copy = article.querySelector(".copy");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(source);
        copy.innerHTML = icon("tick") + "<span>Copied</span>";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(article.querySelector("code"));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        copy.querySelector("span").textContent = "Selected";
      }
      setTimeout(() => {copy.innerHTML=icon("copy")+"<span>Copy</span>";},1800);
    });
    document.getElementById("lessons").append(article);
    return article;
  }

  const completed = new Set();
  const map = document.querySelector(".lesson-map");
  const games = [];
  let active = null;
  const emptyKeys = () => ({left:false,right:false,jump:false});

  function makeLesson(config, index) {
    const number = index+1;
    const level = {width, blocks:[ground()],stars:[],...config};
    const card = cardFor(level,number);
    const canvas = card.querySelector(".scene");
    const status = card.querySelector('[role="status"]');
    const next = card.querySelector(".feedback a");
    const paint = PixelArt.scene(canvas,index,level);
    const mapLink = document.createElement("a");
    mapLink.href = "#" + card.id;
    mapLink.textContent = pad(number);
    mapLink.setAttribute("aria-label", `Example ${number} — ${level.title}`);
    map.append(mapLink);

    let player, stars, key, ferry, floor, checkpoint, won, burst, keys, frameId, last, lag;
    const count = () => stars.filter(s=>s.taken).length;
    const render = () => paint({player,stars,key,checkpoint,ferry,won,burst,camera:follow(player,level)});

    function respawn() {
      const [x,y] = checkpoint ? [level.flag.x,level.flag.y] : level.start;
      player = {x,y,vy:0,grounded:true,facing:1,frame:0,pose:"idle",jumps:0,dash:0,usedDash:false};
      floor = level.blocks.find(b=>x>=b.x && x<=b.x+b.w && y===b.y);
      if (level.boat) {
        const [min,y,w,max] = level.boat;
        ferry = {x:min,min,y,w,max};
      }
      burst = null;
    }

    function reset() {
      stop();
      stars = level.stars.map(star=>({...star,taken:false}));
      key = level.key && {...level.key,taken:false};
      checkpoint = won = false;
      respawn();
      status.textContent = "";
      next.hidden = true;
      render();
    }

    function progress(message) {
      const parts = [];
      if (message) parts.push(message);
      if (stars.length>1) parts.push(`${count()}/${stars.length} stars`);
      if (key?.taken) parts.push("Key collected");
      status.textContent = parts.join(" · ");
    }

    function finish() {
      if (won) return;
      won = true;
      completed.add(number);
      mapLink.classList.add("done");
      mapLink.setAttribute("aria-label", `Example ${number} — ${level.title}, complete`);
      document.querySelector(".ring").style.setProperty("--fraction", completed.size*10+"%");
      document.getElementById("progress-text").textContent = `${completed.size} of 10 complete`;
      status.textContent = number===10 ? "Summit reached!" : "Example complete!";
      if (completed.size===10) status.textContent += " All 10 complete!";
      next.textContent = number===10 ? "Back to top ↑" : "Next example →";
      next.href = number===10 ? "#main" : "#example-"+(number+1);
      next.hidden = false;
    }

    function collect(obj) {
      if (!obj || obj.taken || Math.abs(player.x-obj.x)>12 ||
          obj.y < player.y-33 || obj.y > player.y+5) return false;
      obj.taken = true;
      if (!reduced.matches) burst = {x:obj.x,y:obj.y,life:20};
      return true;
    }

    function tick() {
      if (burst && --burst.life===0) burst=null;
      if (won && level.door) return;
      const oldX = player.x;
      const oldY = player.y;
      const direction = Number(keys.right)-Number(keys.left);
      if (player.dash) {
        player.x += player.facing*6;
        player.dash--;
      } else {
        if (direction) player.facing = direction;
        if (ferry && floor===ferry) {
          sail(player,ferry,keys);
          if (player.x!==oldX) player.sailed=true;
        }
        else walk(player,keys);
        player.vy += .25;
        if (number>=7) {
          if (keys.jump && player.vy>1) player.glided=true;
          glide(player,keys);
        }
      }
      player.x = Math.max(8, Math.min(level.width-8,player.x));
      player.y += player.vy;
      if (player.y<28) { player.y=28; player.vy=0; }

      // Only catch downward crossings. Thin ledges can be jumped through.
      floor = null;
      const surfaces = ferry ? [...level.blocks,ferry] : level.blocks;
      for (const block of surfaces) {
        if (player.x < block.x || player.x >= block.x+block.w) continue;
        if (oldY <= block.y && player.y >= block.y && player.vy>=0) {
          player.y = block.y;
          player.vy = 0;
          floor = block;
        } else if (!block.thin && block!==ferry && oldY>block.y) {
          player.x = oldX;
        }
      }
      player.grounded = !!floor;
      if (floor) {
        player.jumps = 0;
        if (!player.dash) player.usedDash = false;
      }
      if (player.y>156) {
        respawn();
        if (!won) progress(checkpoint ? "Back at the flag" : "Try the crossing again");
        return;
      }

      if (player.x!==oldX) player.frame+=.19;
      player.pose = player.dash ? "dash" : !floor ?
        (number>=7 && keys.jump && player.vy>0 ? "glide" : "jump") :
        player.x!==oldX && floor!==ferry ? "walk" : "idle";
      if (won) return;
      for (const star of stars) {
        if (collect(star)) progress();
      }
      if (collect(key)) progress();
      if (level.flag && !checkpoint && floor && player.x>=level.flag.x) {
        checkpoint = true;
        progress("Checkpoint reached");
      }
      if (!level.door && count()===stars.length) {
        const hint = number===5 && !player.dropped ? "Now drop through a ledge." :
          number===6 && !player.dashed ? "Now try a dash in mid-air." :
          number===7 && !player.glided ? "Hold Jump while falling to glide." :
          number===8 && !player.sailed ? "Step on the ferry and steer it." : "";
        if (!hint) finish();
        else if (status.textContent!==hint) status.textContent=hint;
      }
    }

    // Request frames only for a moving avatar or a short collection effect.
    function animate(now) {
      frameId = 0;
      lag += Math.min(100,now-last);
      last=now;
      while (lag>=1000/60) {
        tick();
        lag-=1000/60;
      }
      if (!player.grounded || player.dash || burst || keys.left || keys.right) {
        frameId = requestAnimationFrame(animate);
      } else player.pose = "idle";
      render();
    }
    function wake() {
      if (frameId) return;
      lag=0;
      last=performance.now();
      frameId=requestAnimationFrame(animate);
    }

    function press(action) {
      if (!buttons.has(action) || (won && level.door)) return;
      if (action in keys) keys[action]=true;
      if (action==="jump" && !player.dash) {
        if (number>=4) doubleJump(player);
        else jump(player);
        floor=null;
      }
      if (action==="drop" && floor?.thin) {
        drop(player,floor);
        player.dropped=true;
        floor=null;
      }
      if (action==="dash") {
        if (!player.usedDash && !player.grounded) player.dashed=true;
        dash(player);
      }
      if (action==="enter") {
        if (!key.taken) status.textContent="Collect the key first.";
        else if (count()!==stars.length) progress("Find the remaining stars");
        else if (!canEnter(player,level.door,key)) progress("Stand at the cabin door");
        else {
          finish();
          keys=emptyKeys();
          player.pose="idle";
        }
      }
      wake();
    }
    function release(action) {
      if (action in keys) keys[action]=false;
      if (action==="jump" && number>=3) releaseJump(player);
      buttons.get(action)?.classList.remove("held");
    }
    function stop() {
      cancelAnimationFrame(frameId);
      frameId=0;
      keys=emptyKeys();
      buttons.forEach(button=>button.classList.remove("held"));
    }

    const buttons = new Map(Array.from(card.querySelectorAll("[data-action]"),button=>[button.dataset.action,button]));
    const game = {canvas,buttons,press,release,stop,choose};
    function choose() {
      if (active!==game) {
        active?.stop();
        active=game;
        wake();
      }
    }
    const focus = () => {
      choose();
      canvas.focus({preventScroll:true});
    };
    canvas.addEventListener("focus",choose);
    canvas.addEventListener("click",()=>{
      focus();
      press("jump");
      setTimeout(()=>release("jump"),270);
    });
    for (const [action,button] of buttons) {
      button.addEventListener("pointerdown",event=>{
        if (event.button!==0) return;
        event.preventDefault();
        focus();
        button.setPointerCapture(event.pointerId);
        button.classList.add("held");
        press(action);
      });
      button.addEventListener("lostpointercapture",()=>release(action));
      button.addEventListener("contextmenu",event=>event.preventDefault());
      button.addEventListener("click",event=>{
        if (event.detail!==0) return;
        focus();
        press(action);
        setTimeout(()=>release(action),260);
      });
    }
    card.querySelector(".restart").addEventListener("click",()=>{ reset(); focus(); });
    mapLink.addEventListener("click",()=>focus());
    next.addEventListener("click",()=>{ if(number<10) games[number].canvas.focus({preventScroll:true}); });
    reset();
    return game;
  }

  PixelArt.banner(document.getElementById("trail-art").getContext("2d"));
  lessons.forEach((level,index)=>games.push(makeLesson(level,index)));
  const bindings = {
    ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",
    Space:"jump",ArrowUp:"jump",KeyW:"jump",ArrowDown:"drop",KeyS:"drop",
    KeyX:"dash",KeyE:"enter",Enter:"enter"
  };
  const held = new Map();
  let current = 0;
  function markCurrent(number) {
    if (number===current) return;
    if (current) map.children[current-1].removeAttribute("aria-current");
    map.children[number-1].setAttribute("aria-current","step");
    current=number;
  }
  markCurrent(1);
  window.addEventListener("scroll",()=>{
    if (scrollY===0) return markCurrent(1);
    const nearest = visibleGame();
    if (nearest) markCurrent(games.indexOf(nearest)+1);
  }, {passive:true});
  function visibleGame() {
    const middle = innerHeight/2;
    let best, distance=Infinity;
    for (const game of games) {
      const box = game.canvas.getBoundingClientRect();
      if (box.bottom<0 || box.top>innerHeight) continue;
      const d=Math.abs((box.top+box.bottom)/2-middle);
      if (d<distance) {distance=d; best=game;}
    }
    return best;
  }
  document.addEventListener("keydown",event=>{
    const action=bindings[event.code];
    if (!action || event.ctrlKey || event.altKey || event.metaKey || document.querySelector("dialog[open]")) return;
    if (!event.target.matches("body,main,.scene")) return;
    const game=event.target.matches(".scene") && active && active.canvas.getBoundingClientRect().bottom>0 &&
      active.canvas.getBoundingClientRect().top<innerHeight ? active : visibleGame();
    if (!game?.buttons.has(action)) return;
    event.preventDefault();
    if (event.repeat) return;
    game.canvas.focus({preventScroll:true});
    game.choose();
    held.set(event.code,game);
    game.buttons.get(action).classList.add("held");
    game.press(action);
  });
  document.addEventListener("keyup",event=>{
    held.get(event.code)?.release(bindings[event.code]);
    held.delete(event.code);
  });
  function suspend() {
    held.clear();
    active?.stop();
    active=null;
  }
  window.addEventListener("blur",suspend);
  document.addEventListener("site-locked",suspend);
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) suspend(); });
})();
