// Ascension HQ additive module: load after the host render wrappers, before boot().
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const slots = {
    top: { label: 'Top', items: {
      polo: ['Ink knit polo', '#3f4d62'], field: ['Olive field jacket', '#68784a'], knit: ['Oat crewneck', '#c9aa7e']
    } },
    bottom: { label: 'Trousers', items: {
      sand: ['Sand chinos', '#a8906b'], coal: ['Charcoal pleats', '#454957'], denim: ['Indigo denim', '#415c7b']
    } },
    shoes: { label: 'Shoes', items: {
      sneaker: ['Bone sneakers', '#d3c9b2'], loafer: ['Walnut loafers', '#774f39'], boot: ['Black boots', '#394148']
    } }
  };
  const presets = {
    studio: { name: 'Studio', look: { top: 'polo', bottom: 'sand', shoes: 'sneaker' } },
    field: { name: 'Fieldwork', look: { top: 'field', bottom: 'coal', shoes: 'boot' } },
    weekend: { name: 'Weekend', look: { top: 'knit', bottom: 'denim', shoes: 'loafer' } }
  };
  const defaults = presets.studio.look;
  const slotKeys = Object.keys(slots);
  const same = (a, b) => !!a && !!b && slotKeys.every(key => a[key] === b[key]);
  const readSaved = () => {
    const look = s.fittingRoom?.look;
    return look && slotKeys.every(key => Object.hasOwn(slots[key].items, look[key]))
      ? Object.fromEntries(slotKeys.map(key => [key, look[key]])) : null;
  };
  let draft, savedSnapshot, sourceState, yaw = 0, observer;

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  function geometry(look) {
    const faces = [];
    const add = (points, color) => faces.push({ points, rgb: rgb(color) });
    // Each profile row is [height, half-width, half-depth, forward offset].
    function shell(x, profile, color, sides = 12) {
      const rings = profile.map(([y, rx, rz, z = 0]) => Array.from({ length: sides }, (_, i) => {
        const a = i * TAU / sides;
        return [x + rx * Math.sin(a), y, z + rz * Math.cos(a)];
      }));
      add(rings[0].slice().reverse(), color);
      for (let j = 1; j < rings.length; j++) for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides;
        add([rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]], color);
      }
      add(rings.at(-1), color);
    }
    const silhouette = (path, color) => add(path, color);
    const top = slots.top.items[look.top][1], bottom = slots.bottom.items[look.bottom][1], shoes = slots.shoes.items[look.shoes][1];
    const jacket = look.top === 'field', short = look.top === 'polo', pleats = look.bottom === 'coal';
    const leather = look.shoes === 'loafer', boots = look.shoes === 'boot';
    const skin = '#b98262', detail = jacket ? '#485736' : short ? '#303c50' : '#a58962';

    for (const side of [-1, 1]) {
      const leg = side * .225;
      const ankle = pleats ? .16 : .135;
      shell(leg, [[.015,.16,.265,.105],[.06,.16,.265,.105],[.085,.148,.25,.105]], leather || boots ? '#24252a' : '#aca795');
      shell(leg, [[.083,.15,.249,.105],[.155,.148,.247,.10],[.205,.123,.213,.069],
        [boots ? .37 : .225,.122,boots ? .14 : .126,boots ? .016 : .023]], shoes);
      if (!leather) for (let i = 0; i < 3; i++) {
        const z = .20 - i * .037, y = .203 + i * (boots ? .026 : .005);
        silhouette([[leg-.069,y,z],[leg+.069,y,z],[leg+.068,y+.010,z-.014],[leg-.068,y+.010,z-.014]], '#a69f8c');
      }
      shell(leg, [[boots ? .32 : .22,ankle,.129],[.47,.154,.146],[.80,.173,.158],[1.12,.202,.183],[1.44,.223,.215]], bottom);
      if (pleats) silhouette([[leg-.012,.29,.134],[leg+.006,.29,.134],[leg+.008,.81,.165],[leg+.013,1.37,.215],[leg-.012,1.37,.218]], '#565c68');
      const hand = side * .552;
      shell(hand, [[1.14,.057,.071,.028],[1.205,.09,.09,.012],[1.37,.094,.099,-.008],[1.48,.083,.088,-.008]], skin, 10);
      if (short) shell(side*.525, [[1.38,.09,.096,-.008],[1.56,.107,.115,-.014],[1.86,.113,.136,-.018]], skin);
      shell(side*(short ? .464 : .495), [[short ? 1.78 : 1.37,short ? .12 : .13,.136,-.016],
        [short ? 1.84 : 1.45,short ? .133 : .143,.147,-.016],[2.10,.157,.18,-.017],[2.25,.16,.183,-.015],
        [2.38,.114,.14,-.015]], top);
      const hemX = side*(short ? .464 : .495), hemY = short ? 1.779 : 1.369;
      shell(hemX, [[hemY,.121,.139,-.016],[hemY+.041,.135,.148,-.016]], detail);
    }
    shell(0, [[1.25,.388,.225],[1.44,.404,.242],[1.6,.388,.226]], bottom);
    shell(0, [[jacket ? 1.34 : 1.51,jacket ? .425 : .392,.243],[1.61,.403,.244],[1.92,.432,.253],
      [2.24,.466,.272],[2.36,.407,.23],[2.44,.186,.167]], top);
    const hem = jacket ? 1.344 : 1.512;
    shell(0, [[hem, jacket ? .426 : .393,.245],[hem+.052,jacket ? .423 : .399,.248]], detail);
    shell(0, [[2.405,.157,.139],[2.56,.122,.116],[2.655,.134,.131]], skin);
    shell(0, [[2.55,.104,.125,.038],[2.602,.169,.161,.024],[2.762,.191,.181,.011],
      [2.903,.185,.172,.0],[3.007,.137,.14,-.016],[3.035,.07,.07,-.022]], skin, 16);
    for (const side of [-1,1]) shell(side*.186, [[2.679,.029,.049],[2.745,.036,.055],[2.789,.022,.041]], skin, 8);
    shell(0, [[2.766,.026,.022,.164],[2.804,.035,.055,.163],[2.855,.019,.022,.168]], '#bc8666', 8);
    shell(0, [[2.868,.182,.172,-.017],[2.923,.199,.184,-.012],[3.023,.155,.15,-.025],
      [3.067,.097,.105,-.035],[3.081,.044,.05,-.036]], '#302723', 16);
    silhouette([[-.11,2.693,.16],[-.043,2.676,.179],[.046,2.677,.179],[.095,2.694,.163],[.04,2.687,.184],[-.042,2.686,.184]], '#785043');
    for (const side of [-1,1]) {
      silhouette([[side*.041,2.856,.183],[side*.128,2.849,.147],[side*.127,2.833,.15],[side*.047,2.839,.186]], '#4b3931');
    }
    const collar = jacket ? '#879267' : short ? '#61718a' : '#b69770';
    if (short || jacket) {
      for (const side of [-1, 1]) silhouette([[side*.033,2.383,.198],[side*.159,2.422,.16],
        [side*.245,2.352,.225],[side*.11,2.218,.275]], collar);
      silhouette([[-.019,jacket ? 1.4 : 2.10,.253],[.018,jacket ? 1.4 : 2.10,.253],
        [.023,2.376,.221],[-.023,2.376,.221]], detail);
    } else shell(0, [[2.394,.206,.173],[2.443,.171,.165],[2.463,.157,.14]], collar);
    if (jacket) for (const side of [-1,1]) {
      const x = side*.218;
      silhouette([[x-.101,1.69,.227],[x+.101,1.69,.227],[x+.101,1.91,.239],[x-.101,1.91,.239]], '#51623f');
      silhouette([[x-.106,1.88,.243],[x+.106,1.88,.243],[x+.106,1.936,.243],[x-.106,1.936,.243]], collar);
    }
    // Rear yoke and stitching distinguish the back from the front at a full turn.
    if (jacket) silhouette([[-.36,2.24,-.198],[-.16,2.198,-.264],[.16,2.198,-.264],[.36,2.24,-.198],
      [.36,2.205,-.198],[.16,2.17,-.269],[-.16,2.17,-.269],[-.36,2.205,-.198]], '#7c8758');
    return faces;
  }

  function draw(canvas, ctx, mesh, angle) {
    const rect = canvas.getBoundingClientRect(), w = rect.width, h = rect.height;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * ratio), ph = Math.round(h * ratio);
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    const light = ctx.createRadialGradient(w*.48,h*.30,0,w*.5,h*.38,Math.max(w,h)*.75);
    light.addColorStop(0,'#344c41'); light.addColorStop(.48,'#192b26'); light.addColorStop(1,'#0b1514');
    ctx.fillStyle = light; ctx.fillRect(0,0,w,h);
    const scale = Math.min(h*.228,w*.27), center = w*.5, floor = h*.824;
    const tilt = .13, ct = Math.cos(tilt), st = Math.sin(tilt);
    const c = Math.cos(angle), sn = Math.sin(angle);
    function project(x, y, z) {
      const depth = (y - 1.5) * st + z * ct, vertical = y * ct - z * st;
      const p = 7.6 / (7.6 - depth);
      return [center + x * scale * p, floor - vertical * scale * p, depth];
    }
    function path(points, closed = true) {
      ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if (closed) ctx.closePath();
    }
    function ring(r, y, start = 0, span = TAU, count = 70) {
      return Array.from({length: count+1}, (_, i) => {
        const a = start+i/count*span;
        return project(Math.sin(a)*r, y, Math.cos(a)*r);
      });
    }
    // Inlaid turntable and perspective room grid stay put as the mannequin turns.
    const backdrop = Math.min(w/scale*.45, 3.4);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(158,188,160,.12)';
    for (let x = -Math.floor(backdrop*2)/2; x <= backdrop; x += .5) {
      path([project(x,-.16,-3.9),project(x,-.16,2.2)],false); ctx.stroke();
    }
    for (let z = -3.5; z < 2.5; z += .55) {
      path([project(-backdrop,-.16,z),project(backdrop,-.16,z)],false); ctx.stroke();
    }
    const apron = [...ring(1.23,-.028,-Math.PI/2,Math.PI,48), ...ring(1.23,-.128,Math.PI/2,-Math.PI,48)];
    path(apron); ctx.fillStyle = '#162825'; ctx.fill(); ctx.strokeStyle = '#617567'; ctx.stroke();
    path(ring(1.23,-.028)); ctx.fillStyle = '#354a43'; ctx.fill(); ctx.strokeStyle = '#81947b'; ctx.stroke();
    path(ring(1.10,-.022)); ctx.strokeStyle = '#687c6a'; ctx.stroke();
    for (let i=0; i<32; i++) {
      const a = i*TAU/32, outer = i%4 ? 1.16 : 1.191;
      path([project(Math.sin(a)*1.115,-.018,Math.cos(a)*1.115),project(Math.sin(a)*outer,-.018,Math.cos(a)*outer)],false);
      ctx.strokeStyle = i%4 ? '#86967c' : '#d9b779'; ctx.stroke();
    }
    for (let i=14;i>0;i--) { path(ring(.64*i/14,-.015)); ctx.fillStyle = 'rgba(5,12,11,.078)'; ctx.fill(); }
    const view = mesh.map(face => {
      const rotated = face.points.map(([x,y,z]) => [x*c + z*sn,y,z*c - x*sn]);
      const pts = rotated.map(p => project(...p));
      const [a,b,d] = rotated;
      const u = b.map((n,i) => n-a[i]), v = d.map((n,i) => n-a[i]);
      const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
      const l = Math.hypot(...n) || 1;
      const lit = .70 + .33*Math.abs((-n[0]*.44+n[1]*.50+n[2]*.69)/l) + .12*(-n[0]+n[2])/l;
      return {pts, depth: pts.reduce((sum,p) => sum+p[2],0)/pts.length,
        color: `rgb(${face.rgb.map((value,i) => Math.min(255,Math.round(value*lit+[13,18,17][i]))).join(',')})`};
    }).sort((a,b) => a.depth-b.depth);
    ctx.lineJoin = 'round'; ctx.lineWidth = .55;
    for (const face of view) {
      path(face.pts); ctx.strokeStyle = ctx.fillStyle = face.color; ctx.fill(); ctx.stroke();
    }
  }

  function markup() {
    return `<section id="fitting-room" class="fitting-room" aria-labelledby="fitting-title">
      <div class="fitting-room__head"><h2 id="fitting-title">3D fitting room</h2>
      <p>Mix pieces on a stylized mannequin. This is a visual preview, not a measurement or size recommendation.</p></div>
      <div class="fitting-room__layout">
        <div class="fitting-room__viewer">
          <div class="fitting-room__stage"><canvas id="fitting-canvas" tabindex="0" aria-label="Rotatable 3D mannequin" aria-describedby="fitting-instructions fitting-look">Interactive mannequin preview. The selected pieces are listed next to the viewer.</canvas>
          <p class="fitting-room__unavailable" hidden>3D preview is unavailable in this browser. You can still assemble and save a look.</p>
          <span class="fitting-room__angle" aria-hidden="true"><output id="fitting-angle">000°</output></span></div>
          <div class="fitting-room__turns" role="group" aria-label="Mannequin angle">
            <button type="button" data-fitting-action="left">Turn left</button>
            <button type="button" data-fitting-action="right">Turn right</button>
            <button type="button" data-fitting-action="reset">Front view</button>
          </div>
          <p id="fitting-instructions">Drag sideways, or focus the viewer and use the arrow keys. Home resets the view.</p>
        </div>
        <div class="fitting-room__edit">
          <fieldset><legend>Start with a look</legend><div class="fitting-room__presets">
            ${Object.entries(presets).map(([key,preset]) => `<button type="button" data-fitting-preset="${key}" aria-pressed="false">${preset.name}</button>`).join('')}
          </div></fieldset>
          <fieldset><legend>Change the pieces</legend>
            ${slotKeys.map(key => `<label class="fitting-room__slot"><span>${slots[key].label}</span><select data-fitting-slot="${key}">
              ${Object.entries(slots[key].items).map(([id,[name]]) => `<option value="${id}">${name}</option>`).join('')}
            </select></label>`).join('')}
          </fieldset>
          <p id="fitting-look" class="fitting-room__look"></p>
          <div class="fitting-room__actions">
            <button type="button" class="fitting-room__save" data-fitting-action="save">Save Look</button>
            <button type="button" data-fitting-action="restore">Restore saved look</button>
          </div>
          <p class="fitting-room__status" role="status"></p>
        </div>
      </div>
    </section>`;
  }

  function mount(room) {
    const canvas = room.querySelector('#fitting-canvas');
    let ctx = null;
    try { ctx = canvas.getContext('2d'); } catch { /* text controls still work */ }
    const angle = room.querySelector('#fitting-angle');
    const action = name => room.querySelector(`[data-fitting-action="${name}"]`);
    const fields = [...room.querySelectorAll('[data-fitting-slot]')];
    const starters = [...room.querySelectorAll('[data-fitting-preset]')];
    const status = room.querySelector('[role="status"]');
    const lookLine = room.querySelector('#fitting-look');
    let mesh, pointer;
    const paint = () => { if (ctx && room.isConnected) draw(canvas, ctx, mesh, yaw); };
    function turn(next) {
      yaw = ((next % TAU) + TAU) % TAU;
      angle.textContent = `${String(Math.round(yaw*360/TAU)%360).padStart(3,'0')}°`;
      paint();
    }
    function refresh(message) {
      const saved = readSaved();
      fields.forEach(el => { el.value = draft[el.dataset.fittingSlot]; });
      starters.forEach(el => el.setAttribute('aria-pressed', String(same(presets[el.dataset.fittingPreset].look,draft))));
      lookLine.textContent = slotKeys.map(key => slots[key].items[draft[key]][0]).join(' · ');
      action('save').disabled = !ready || same(saved,draft);
      action('restore').disabled = same(saved || defaults,draft);
      action('restore').textContent = saved ? 'Restore saved look' : 'Reset pieces';
      status.textContent = message || (!ready ? 'The save is not ready.' : same(saved,draft) ? 'Showing your saved look.' : 'Preview only. Save Look to keep these pieces.');
      if (ctx) { mesh = geometry(draft); paint(); }
    }
    starters.forEach(el => el.addEventListener('click', () => {
      draft = {...presets[el.dataset.fittingPreset].look}; refresh();
    }));
    fields.forEach(el => el.addEventListener('change', () => {
      const key = el.dataset.fittingSlot;
      if (Object.hasOwn(slots[key].items,el.value)) { draft = {...draft,[key]:el.value}; refresh(); }
    }));
    action('restore').addEventListener('click', () => { draft = {...(readSaved() || defaults)}; refresh(); });
    action('save').addEventListener('click', () => {
      if (!ready || same(readSaved(), draft)) return;
      const previous = s.fittingRoom;
      const metadata = previous && typeof previous === 'object' && !Array.isArray(previous) ? previous : {};
      s.fittingRoom = {...metadata, look: {...draft}};
      savedSnapshot = readSaved();
      save(); refresh('Look kept. Check the HQ save indicator for sync status.');
    });
    if (ctx) {
      action('left').addEventListener('click', () => turn(yaw - TAU/12));
      action('right').addEventListener('click', () => turn(yaw + TAU/12));
      action('reset').addEventListener('click', () => turn(0));
      canvas.addEventListener('keydown', event => {
        const keys = {ArrowLeft: yaw-TAU/12, ArrowRight: yaw+TAU/12, Home:0};
        if (!Object.hasOwn(keys,event.key)) return;
        event.preventDefault(); turn(keys[event.key]);
      });
      canvas.addEventListener('pointerdown', event => {
        if (pointer || !event.isPrimary || event.button !== 0) return;
        pointer = {id:event.pointerId, x:event.clientX};
        try { canvas.setPointerCapture(event.pointerId); } catch { /* uncaptured pointer */ }
        canvas.classList.add('is-grabbing');
      });
      canvas.addEventListener('pointermove', event => {
        if (pointer?.id !== event.pointerId) return;
        const dx = event.clientX-pointer.x; pointer.x = event.clientX;
        if (dx) turn(yaw+dx*TAU/Math.max(260,canvas.clientWidth));
      });
      const release = event => {
        if (pointer?.id !== event.pointerId) return;
        pointer = null; canvas.classList.remove('is-grabbing');
      };
      for (const type of ['pointerup','pointercancel','lostpointercapture','pointerleave']) {
        canvas.addEventListener(type, event => {
          if (type !== 'pointerleave' || !canvas.hasPointerCapture(event.pointerId)) release(event);
        });
      }
    } else {
      canvas.hidden = true;
      room.querySelector('.fitting-room__unavailable').hidden = false;
      room.querySelector('.fitting-room__angle').hidden = true;
      room.querySelector('.fitting-room__turns').hidden = true;
      room.querySelector('#fitting-instructions').hidden = true;
    }
    refresh();
    if (ctx) {
      turn(yaw);
      if (typeof ResizeObserver === 'function') { observer = new ResizeObserver(paint); observer.observe(canvas); }
    }
  }

  const hostRender = render;
  render = function (...args) {
    observer?.disconnect(); observer = undefined;
    const result = hostRender.apply(this,args);
    if (tab !== 'Character' && tab !== 'Wardrobe') return result;
    const main = $('main');
    if (!main || main.querySelector('#fitting-room')) return result;
    const saved = readSaved();
    if (sourceState !== s || !draft || ((saved || savedSnapshot) && !same(saved,savedSnapshot))) {
      sourceState = s; savedSnapshot = saved; draft = {...(saved || defaults)}; yaw = 0;
    }
    // Character keeps its profile first; Wardrobe puts the new viewer above existing inspiration and links.
    if (tab === 'Character' && main.firstElementChild) main.firstElementChild.insertAdjacentHTML('afterend', markup());
    else main.insertAdjacentHTML('afterbegin', markup());
    mount(main.querySelector('#fitting-room'));
    return result;
  };
})();
