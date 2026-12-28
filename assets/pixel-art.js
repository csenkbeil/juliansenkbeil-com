// Pixel art is drawn at its native resolution, then scaled by the browser.
const PixelArt = (() => {
  const W = 320, H = 144;
  const palettes = [
    // Sky, horizon, distant peaks, rock, shade, far pines, near pines, water.
    ["#89c9f2","#f1faff","#b0d9f1","#83b5dc","#649ac6","#659db3","#347990","#62b1d4"],
    ["#92d5e4","#fffadf","#b0dadc","#8abfc7","#6ca3b6","#6ea99e","#397c7b","#58aec2"],
    ["#9fbff6","#fff3de","#cacfeb","#a0b1de","#748ebd","#7599ae","#416b91","#7fbfdf"],
    ["#ffc993","#fff1ce","#f3c8b2","#c2898a","#986d83","#977c83","#51577a","#ce8c81"],
    ["#87c9eb","#e2fcf7","#a3d9e0","#79b8c8","#5694b6","#5d99a7","#34687c","#54a3ce"],
    ["#9ebaf2","#f9f7ff","#b9cbe9","#8daecf","#6385b6","#567eab","#36577c","#5397cc"],
    ["#ffc89f","#fff4d7","#f6c7c3","#c992a5","#927c99","#7d82a1","#455e82","#e2a79d"],
    ["#75c3ea","#fffde8","#badbe2","#88bdcc","#629cb7","#629aa3","#417482","#3a90b5"],
    ["#857ebf","#ffcfb0","#c2a6d1","#947eaf","#67598d","#525b92","#343f70","#746fab"],
    ["#67b4f1","#fff7d5","#afdafa","#79a9d7","#517db6","#507f9e","#285a79","#549ccc"]
  ];

  function rect(ctx, colour, x, y, w, h) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Seeded decorations stay in place when a card is replayed.
  function random(seed) {
    return limit => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * limit);
    };
  }

  function sprite(ctx, rows, colours, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (colours[row[i]]) rect(ctx, colours[row[i]], x + i, y + j, 1, 1);
      }
    });
  }

  const outfit = {
    h:"#472a27", b:"#7e402b", c:"#a75c36", l:"#ce824d", s:"#ffbf89", t:"#db865e",
    n:"#132f51", v:"#245181", z:"#3874a6", j:"#86bfea", u:"#c7e6f8",
    p:"#ffe5af", d:"#cda577", w:"#fff9df"
  };
  const head = [
    "....hhhhhhh....",
    "...hccbbbcchh..",
    "..hclccbbbcbh..",
    "..hccbbbccbbbh.",
    ".hcbbbcbbbbbbh.",
    "hbbbhbtsssshbh.",
    ".hhhhtsssssshh.",
    "...htssssssssh.",
    "...httssssssh..",
    "....hhstttsh...",
    "......htth....."
  ];
  const vest = [
    "...hnnhsshvn...",
    "..hjnvjuujvnh..",
    "..ujnvvujvvnj..",
    "..jjnznwjnvnj..",
    "..jjnvvujvvnj..",
    "....nnnwjnnn...",
    "....nvvujvvn...",
    "....nzzwjvzn...",
    "....nnnnnnnn..."
  ];

  function julian(ctx, x, feet, { facing = 1, pose = "idle", frame = 0 } = {}) {
    const jump = pose === "jump", glide = pose === "glide", dash = pose === "dash";
    const swing = pose === "walk" ? [0, 2, 0, -2][Math.floor(frame) % 4] : 0;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(feet));
    ctx.scale(facing, 1);
    const pixel = (id, a, b, w, h) => rect(ctx, outfit[id], a, b, w, h);
    for (const side of [-1, 1]) {
      const stride = jump || dash ? 3 : swing;
      const dx = side * (2 + stride);
      const lift = jump ? (side > 0 ? 3 : 1) : dash || glide ? 1 : swing * side < 0 ? 1 : 0;
      pixel("n", side * 2 - 2, -10, 5, 5);
      pixel("p", side * 2 - 1, -10, 3, 5);
      pixel("n", dx - 2, -7 - lift, 5, 6);
      pixel("d", dx - 1, -7 - lift, 3, 5);
      pixel("p", dx, -7 - lift, 2, 4);
      pixel("n", dx - 2, -3 - lift, 6, 3);
      pixel("z", dx - 1, -3 - lift, 3, 2);
      pixel("w", dx - 1, -1 - lift, 5, 1);
    }
    if (dash) ctx.translate(2, 1);
    sprite(ctx, head, outfit, -8, -28);
    sprite(ctx, vest, outfit, -8, -18);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      if (glide || jump || dash) {
        const high = jump && side === 1;
        pixel("n", 4, -16, 5, 4);
        pixel("j", 4, -16, 5, 3);
        pixel("n", 8, high ? -20 : -15, 4, 4);
        pixel("s", 8, high ? -20 : -15, 3, 3);
        if (high) pixel("j", 6, -18, 3, 3);
      } else {
        const offset = -swing * side;
        pixel("n", 4, -16, 3, 5);
        pixel("j", 4, -16, 2, 4);
        pixel("n", 4 + offset, -13, 3, 4);
        pixel("s", 4 + offset, -13, 2, 3);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function star(ctx, x, y) {
    sprite(ctx, [
      ".....aa.....","....abba....","....abba....","aaaabbbbaaaa",
      "abwwbbbbbbba",".abbbbcbbba.","..abbbbcba..","..abbbbcba..",
      "..abbbbcba..",".aabbcccbca.",".abcaa.aaca.",".aaa.....aa."
    ], {a:"#9b5421", b:"#ffcf42", c:"#f39a25", w:"#fff9bd"}, x - 6, y - 6);
    rect(ctx,"#fff2a5",x-1,y-4,2,4);
  }

  function glint(ctx, x, y, colour = "#ffffff") {
    rect(ctx,colour,x-2,y,5,1);
    rect(ctx,colour,x,y-2,1,5);
  }

  function cloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    for (const [a, b, w, h] of [[0,7,41,3],[3,5,34,3],[8,3,18,5],[12,1,11,4],[15,0,6,1],[28,4,5,2]]) {
      rect(ctx,"#fffef8",a,b,w,h);
    }
    rect(ctx,"#deeff9",3,10,35,1);
    rect(ctx,"#deeff9",24,8,17,2);
    rect(ctx,"#deeff9",21,9,6,1);
    ctx.restore();
  }

  function pine(ctx, x, y, h, light, dark) {
    rect(ctx,dark,x - 1,y - h,2,h);
    for (let i = 0; i < 4; i++) {
      const start = y - h + Math.floor(i * h * .18);
      const rows = Math.ceil(h * .31);
      for (let j = 0; j < rows; j++) {
        const width = Math.floor(j * (.42 + i * .1));
        rect(ctx, dark, x - width, start + j, 2 * width + 1, 1);
        rect(ctx, light, x - width, start + j, width + (j % 3), 1);
      }
    }
  }

  function peak(ctx, x, y, width, light, shadow, snow) {
    for (let j = 0; j <= 110 - y; j += 2) {
      const radius = Math.round((j * width + Math.sin(j * .4) * 3) / 2) * 2;
      const edge = Math.round(j * .22 + Math.sin(j * .25) * 2);
      rect(ctx,light,x-radius,y+j,2*radius+2,2);
      rect(ctx,shadow,x+edge,y+j,radius-edge+2,2);
      if (snow && j < 24) {
        for (let k = -radius; k <= radius; k += 2) {
          if (j < 14 + 4 * Math.sin(k * .35) + 3 * Math.cos(k * .65)) {
            rect(ctx,k < edge ? "#f8fcff" : "#d7ecfb",x+k,y+j,2,2);
          }
        }
      }
    }
  }

  function landscape(ctx, index) {
    const rng = random(20 + index * 380);
    const [sky, horizon, mist, rock, shade, far, near, water] = palettes[index];
    const gradient = ctx.createLinearGradient(0,0,0,100);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(1, horizon);
    rect(ctx,gradient,0,0,W,H);
    for (let n = 0; n < 4; n++) cloud(ctx, n*87 - 8 + rng(30), 6 + rng(29), n%2 ? 1 : 1.5);
    if (index === 8) for (let i=0; i<19; i++) glint(ctx,rng(W),rng(50));
    for(let i=-1; i<6; i++) peak(ctx, i*74 + rng(45), 46+rng(30), 1.5, mist, mist, false);
    peak(ctx, 34+rng(55), 30+rng(14), 1.04,rock,shade,true);
    peak(ctx, 235+rng(48), 36+rng(10), 1.32,rock,shade,true);
    for (let x=0; x<W; x+=2) {
      const y = 88 + Math.floor(6 * Math.sin(x/34 + index) - 3 * Math.cos(x/13));
      rect(ctx,far,x,y,2,25);
      if (!rng(3)) pine(ctx,x,y+1,6+rng(12),far,far);
    }
    rect(ctx,water,0,102,W,42);
    for (let i=0; i<52; i++) rect(ctx, i%2 ? "#ffffff60" : "#19365426",rng(W),103+rng(40),rng(18)+1,1);
    for (const s of [-1,1]) {
      for (let i=0; i<12; i++) {
        const x = s < 0 ? i*8 : W-i*8;
        pine(ctx,x,112,Math.round(43 - i*3 + rng(10)),near,near);
        rect(ctx,near,x-6,103+Math.floor(i*.65),12,11-Math.floor(i*.65));
        rect(ctx,"#275e7359",x-6,114,12,1);
      }
    }
  }

  function turf(ctx, x, y, w, h, seed) {
    const rng = random(seed + 325);
    const stone = ["#b98159","#ac7155","#c18b60","#91614f"];
    rect(ctx,"#654859",x,y,w,h);
    for (let row=0; row*8+5<h; row++) {
      for (let i= -((row%2)*6); i<w; i+=12) {
        const start = Math.max(1,i+1), end = Math.min(w-1,i+12);
        const top = y + 5 + row*8;
        const height = Math.min(7,y+h-top-1);
        rect(ctx,stone[rng(4)],x+start,top,end-start,height);
        rect(ctx,"#dfad79",x+start,top,Math.min(5,end-start),1);
        if (height >= 4) rect(ctx,"#794f49",x+end-3,top+3,2,1);
      }
    }
    rect(ctx,"#255c56",x,y,w,6);
    rect(ctx,"#77b654",x+1,y+1,w-2,4);
    rect(ctx,"#c6e682",x+1,y+1,w-2,1);
    for(let i=1; i<w-4; i+=4){
      const depth = rng(4);
      rect(ctx,"#3f7947",x+i,y+4,4,depth+1);
      rect(ctx,"#a3d760",x+i,y+2,2,1+depth);
      if (!rng(4)) rect(ctx,"#76a948",x+i,y-2,1,2);
    }
  }

  function flowers(ctx,x,y,colour="#fff7df") {
    for (const offset of [0,5,10]) {
      const top = y - (offset===5 ? 7 : 4);
      rect(ctx,"#477f44",x+offset,top,1,y-top);
      rect(ctx,colour,x+offset-1,top-1,3,2);
      rect(ctx,"#ffb52f",x+offset,top-1,1,1);
      rect(ctx,"#8aba48",x+offset-1,y-3,1,2);
    }
  }

  function flag(ctx,x,y,active) {
    rect(ctx,"#254867",x-1,y-27,2,27);
    rect(ctx,"#f6c258",x-2,y-30,4,3);
    for(let j=0;j<10;j++){
      rect(ctx,active?"#198762":"#285994",x+1,y-26+j,16-Math.abs(5-j),1);
    }
    rect(ctx,"#ffffff",x+3,y-22,4,2);
    rect(ctx,"#ffffff",x+6,y-24,2,2);
    rect(ctx,"#526178",x-4,y-3,8,3);
  }

  function banner(ctx) {
    cloud(ctx,5,13,1);
    cloud(ctx,172,7,1);
    pine(ctx,22,81,35,"#539bac","#306a86");
    pine(ctx,36,82,25,"#317887","#214e70");
    turf(ctx,8,80,62,15,10);
    turf(ctx,93,65,34,14,11);
    turf(ctx,160,48,56,16,12);
    flag(ctx,196,48,false);
    flowers(ctx,48,80);
    flowers(ctx,166,48);
    for (const [x,y] of [[112,22],[133,15],[154,19]]) star(ctx,x,y);
    for (const [x,y] of [[20,33],[64,16],[137,50],[183,80]]) glint(ctx,x,y,"#76afd3");
    const hero = document.createElement("canvas");
    hero.width = 26;
    hero.height = 28;
    julian(hero.getContext("2d"),13,28,{pose:"jump"});
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(hero,63,10,39,42);
    for (const [x,y] of [[56,67],[63,59],[71,54]]) rect(ctx,"#7299bb",x,y,3,2);
  }

  function cabin(ctx, x, y, open) {
    rect(ctx,"#633f39",x-18,y-27,36,27);
    for(let i=0;i<6;i++) rect(ctx,"#c78752",x-17,y-25+i*4,34,3);
    rect(ctx,"#745654",x+8,y-43,6,15);
    for (let j=0;j<10;j++) {
      rect(ctx,"#233d59",x-j*2-3,y-45+j*2,6+j*4,3);
      rect(ctx,"#446799",x-j*2-2,y-45+j*2,4+j*4,2);
    }
    rect(ctx,"#213651",x-7,y-19,14,19);
    rect(ctx,open ? "#ffeca5" : "#4d6884",x-5,y-17,10,17);
    if (!open) {
      rect(ctx,"#ffcf55",x-2,y-11,5,4);
      rect(ctx,"#ffcf55",x,y-7,1,2);
    }
    for(const dx of [-14,9]) rect(ctx,"#ffeb99",x+dx,y-17,5,7);
  }

  function drawKey(ctx,x,y) {
    rect(ctx,"#814821",x-8,y-1,17,4);
    rect(ctx,"#814821",x-8,y-5,9,10);
    rect(ctx,"#ffdb59",x-7,y-4,7,8);
    rect(ctx,"#9b6227",x-5,y-2,3,4);
    rect(ctx,"#ffdc54",x,y,8,2);
    for (const dx of [3,6]) rect(ctx,"#ffdc54",x+dx,y+1,2,4);
    glint(ctx,x-5,y-4);
  }

  // Cache only scenery. Collision surfaces and collectible positions come
  // from the same world objects as the physics, even in the scrolling level.
  function scene(canvas, index, level) {
    const ctx = canvas.getContext("2d");
    const sky = document.createElement("canvas");
    sky.width = W;
    sky.height = H;
    landscape(sky.getContext("2d"),index);
    const terrain = document.createElement("canvas");
    terrain.width = level.width;
    terrain.height = H;
    const base = terrain.getContext("2d");
    level.blocks.forEach(({x,y,w,thin},i) => {
      turf(base,x,y,w,thin ? 11 : H-y,index*33+i);
      if (w>48 && !thin) {
        flowers(base,x+6,y);
        flowers(base,x+w-21,y,"#ffb4a6");
      }
    });
    if (index < 2) {
      pine(base,23,120,47,"#418d77","#205869");
      pine(base,290,120,34,"#4d9778","#28645f");
      flowers(base,58,120,"#fff0b2");
      flowers(base,216,120);
    }
    return function render(game) {
      const {player, camera, stars, key, checkpoint, ferry, burst, won} = game;
      ctx.drawImage(sky,0,0);
      ctx.save();
      ctx.translate(-Math.round(camera),0);
      ctx.drawImage(terrain,0,0);
      if (level.flag) flag(ctx,level.flag.x,level.flag.y,checkpoint);
      if (level.door) cabin(ctx,level.door.x,level.door.y,won);
      if (ferry) {
        rect(ctx,"#173554",ferry.x,ferry.y,ferry.w,9);
        rect(ctx,"#779bbe",ferry.x+1,ferry.y+1,ferry.w-2,6);
        for (let i=2;i<ferry.w-2;i+=6) rect(ctx,"#d9ebf4",ferry.x+i,ferry.y+1,5,3);
      }
      for(const item of stars) {
        if (item.taken) continue;
        star(ctx,item.x,item.y);
        glint(ctx,item.x-9,item.y-5);
        glint(ctx,item.x+7,item.y+6);
      }
      if (key && !key.taken) drawKey(ctx,key.x,key.y);
      if (burst) {
        for(let i=0; i<8; i++){
          const radius = 4 + (20-burst.life)*.85;
          glint(ctx,burst.x+Math.cos(i*.7854)*radius,burst.y+Math.sin(i*.7854)*radius,i%2?"#ffda51":"#ffffff");
        }
      }
      if (player.dash) {
        for(const offset of [0,5,9]) rect(ctx,"#fffde7",player.x-player.facing*11,player.y-18+offset,-player.facing*(13+offset),1);
      }
      julian(ctx,player.x,player.y,player);
      ctx.restore();
    };
  }

  return { banner, scene };
})();
