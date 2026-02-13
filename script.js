(function () {
  // Heart wave transition: spawns many hearts from bottom
  function spawnHeartWave() {
    const layer = document.getElementById('heartLayer');
    if (!layer) return;

    const heartCount = 200; // number of hearts in the wave
    const colors = ['#ff6b8a', '#ff92a1', '#ff4b6b', '#ff7a9a', '#ff5577', '#ffaabb'];

    for (let i = 0; i < heartCount; i++) {
      const h = document.createElement('div');
      h.className = 'heart-wave';
      
      const size = Math.round(20 + Math.random() * 50);
      const leftPos = `${0 + Math.random() * 100}%`;
      const dur = Math.round(1500 + Math.random() * 1200);
      const delay = Math.round(Math.random() * 600);
      const drift = Math.round(-100 + Math.random() * 200);
      const endScale = (0.8 + Math.random() * 0.8).toFixed(2);
      const color = colors[Math.floor(Math.random() * colors.length)];

      h.style.setProperty('--size', `${size}px`);
      h.style.setProperty('--x', leftPos);
      h.style.setProperty('--dur', `${dur}ms`);
      h.style.setProperty('--delay', `${delay}ms`);
      h.style.setProperty('--drift', `${drift}px`);
      h.style.setProperty('--end-scale', endScale);
      h.style.setProperty('--color', color);

      layer.appendChild(h);

      setTimeout(() => { h.remove(); }, dur + delay + 100);
    }
  }

  const msg1 = document.getElementById("message1");
  const msg2 = document.getElementById("message2");
  const msg3 = document.getElementById("message3");
  const items = [msg1, msg2, msg3].filter(Boolean);
  const nextBtn = document.getElementById("nextBtn");

  let index = 0;

  // Trigger heart wave on page load
  setTimeout(() => {
    spawnHeartWave();
  }, 500);

  const decisionDiv = document.getElementById('decision');
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  // Scale for Yes button: starts at 100% (1.0), caps at 200% (2.0)
  let yesScale = 1.0;
  const yesBaseFontSize = yesBtn ? (parseFloat(getComputedStyle(yesBtn).fontSize) || 20) : 20;
  function growYes() {
    if (!yesBtn) return;
    if (yesScale >= 2.0) return; // stop at 200%
    yesScale = Math.min(2.0, yesScale + 0.02);
    yesBtn.style.transform = `scale(${yesScale})`;
    yesBtn.style.fontSize = `${(yesBaseFontSize * yesScale).toFixed(2)}px`;
    // mark as growing so the pulsing shadow begins
    yesBtn.classList.add('growing');
    // speed up pulsing as the button grows: map scale 1.0..2.0 -> duration 2s..0.5s
    const maxDuration = 2.0; // seconds at scale 1.0
    const minDuration = 0.5; // seconds at scale 2.0
    const duration = Math.max(minDuration, maxDuration - (yesScale - 1) * (maxDuration - minDuration));
    yesBtn.style.setProperty('--pulse-duration', `${duration}s`);
  }

  function goNext() {
    if (index >= items.length - 1) {
      // Finished: hide the Next button and show Yes/No decision
      nextBtn.style.display = "none";
      if (decisionDiv) decisionDiv.style.display = "flex";
      return;
    }

    const current = items[index];
    const next = items[index + 1];

    // Fade out current
    current.classList.add("fade-out");
    current.addEventListener(
      "transitionend",
      () => {
        // Hide current after fade-out completes
        current.classList.remove("fade-out");
        current.classList.add("hidden");

        // Prepare next to fade in
        next.classList.remove("hidden");
        next.classList.add("fade-out");
        // Force reflow then remove fade-out to animate to opacity:1
        void next.offsetWidth;
        next.classList.remove("fade-out");

        index += 1;
        // If we've just shown the final message, show decision buttons immediately
        if (index === items.length - 1) {
          nextBtn.style.display = "none";
          if (decisionDiv) decisionDiv.style.display = "flex";
        }
      },
      { once: true }
    );
  }

  nextBtn.addEventListener("click", goNext);

  // Decision handlers
  if (yesBtn) {
    yesBtn.addEventListener('click', () => {
      // trigger heart wave transition
      spawnHeartWave();
      
      // show a simple affirmative response after brief delay
      setTimeout(() => {
        items.forEach((it) => it.classList.add('hidden'));
        const yesResp = document.getElementById('yesResp');
        if (yesResp) {
          yesResp.classList.remove('hidden');
        }
        if (decisionDiv) decisionDiv.style.display = 'none';
        // reset Yes button scale and pulsing state
        yesScale = 1.0;
        if (yesBtn) {
          yesBtn.style.transform = '';
          yesBtn.style.fontSize = '';
          yesBtn.classList.remove('growing');
          yesBtn.style.removeProperty('--pulse-duration');
        }
      }, 400);
    });
  }

  if (noBtn) {
    noBtn.addEventListener('click', () => {
      items.forEach((it) => it.classList.add('hidden'));
        const noResp = document.getElementById('noResp');
        if (noResp) {
          noResp.classList.remove('hidden');
        }
        if (decisionDiv) decisionDiv.style.display = 'none';
        // reset Yes button scale and pulsing state (in case it grew)
        yesScale = 1.0;
        if (yesBtn) {
          yesBtn.style.transform = '';
          yesBtn.style.fontSize = '';
          yesBtn.classList.remove('growing');
          yesBtn.style.removeProperty('--pulse-duration');
        }
    });
  }

  // Make the No button dodge the mouse when cursor gets close
  (function addNoButtonDodge() {
    if (!noBtn) return;
    // smooth transform
    noBtn.style.transition = 'transform 160ms ease';

    const maxX = 180; // max horizontal offset in px
    const maxY = 60; // max vertical offset in px
    const stepX = 38; // how much to jump per dodge
    const stepY = 24;
    const threshold = 100; // distance (px) from button center to trigger dodge

    let offsetX = 0;
    let offsetY = 0;
    let lastMove = 0;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function onMove(e) {
      if (!decisionDiv || decisionDiv.style.display === 'none') return;
      const rect = noBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx*dx + dy*dy);

      const now = Date.now();
      // throttle to avoid excessive moves
      if (now - lastMove < 80) return;

      if (dist < threshold) {
        // move away from cursor: compute normalized away vector and push proportionally
        let nx, ny;
        if (dist === 0) {
          const ang = Math.random() * Math.PI * 2;
          nx = Math.cos(ang);
          ny = Math.sin(ang);
        } else {
          nx = dx / dist;
          ny = dy / dist;
        }
        // push strength scales with proximity (closer => stronger) and some randomness
        const proximityFactor = Math.max(0, (threshold - dist) / threshold);
        const pushStrength = (0.9 + Math.random() * 0.8) * (1 + proximityFactor * 2);
        offsetX = clamp(offsetX - nx * stepX * pushStrength, -maxX, maxX);
        offsetY = clamp(offsetY - ny * stepY * pushStrength, -maxY, maxY);

        // if it hit a border or corner, send it to the opposite side
        const hitX = Math.abs(offsetX) >= maxX - 1;
        const hitY = Math.abs(offsetY) >= maxY - 1;
        if (hitX && hitY) {
          offsetX = -Math.sign(offsetX) * maxX;
          offsetY = -Math.sign(offsetY) * maxY;
          growYes();
        } else if (hitX) {
          offsetX = -Math.sign(offsetX) * maxX;
          growYes();
        } else if (hitY) {
          offsetY = -Math.sign(offsetY) * maxY;
          growYes();
        }

        // compute scale based on how far the button has been pushed (1.0 -> 0.5)
        const normX = Math.abs(offsetX) / maxX;
        const normY = Math.abs(offsetY) / maxY;
        const norm = Math.max(normX, normY);
        const scale = Math.max(0.5, 1 - 0.5 * norm);
        noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
        lastMove = now;
      } else {
        // slowly return to center
        if (offsetX !== 0 || offsetY !== 0) {
          offsetX = Math.round(offsetX * 0.6);
          offsetY = Math.round(offsetY * 0.6);
          const normX2 = Math.abs(offsetX) / maxX;
          const normY2 = Math.abs(offsetY) / maxY;
          const norm2 = Math.max(normX2, normY2);
          const scale2 = Math.max(0.5, 1 - 0.5 * norm2);
          noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale2})`;
          lastMove = now;
        }
      }
    }

    // immediate dodge on hover: jump near the far edge opposite to cursor
    noBtn.addEventListener('mouseenter', (e) => {
      if (!decisionDiv || decisionDiv.style.display === 'none') return;
      const rect = noBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dirX = (dx === 0) ? (Math.random() < 0.5 ? -1 : 1) : -Math.sign(dx);
      const dirY = (dy === 0) ? (Math.random() < 0.5 ? -1 : 1) : -Math.sign(dy);
      // set offsets to near-max opposite the cursor so it always moves away
      offsetX = clamp(dirX * maxX * (0.9 + Math.random() * 0.15), -maxX, maxX);
      offsetY = clamp(dirY * maxY * (0.9 + Math.random() * 0.15), -maxY, maxY);
      // if just placed at a border/corner, flip to opposite corner/border
      const hitXh = Math.abs(offsetX) >= maxX - 1;
      const hitYh = Math.abs(offsetY) >= maxY - 1;
      if (hitXh && hitYh) {
        offsetX = -Math.sign(offsetX) * maxX;
        offsetY = -Math.sign(offsetY) * maxY;
        growYes();
      } else if (hitXh) {
        offsetX = -Math.sign(offsetX) * maxX;
        growYes();
      } else if (hitYh) {
        offsetY = -Math.sign(offsetY) * maxY;
        growYes();
      }
      const normXh = Math.abs(offsetX) / maxX;
      const normYh = Math.abs(offsetY) / maxY;
      const normh = Math.max(normXh, normYh);
      const scaleh = Math.max(0.5, 1 - 0.5 * normh);
      noBtn.style.transform = `translate(${Math.round(offsetX)}px, ${Math.round(offsetY)}px) scale(${scaleh})`;
      lastMove = Date.now();
    });

    document.addEventListener('mousemove', onMove);
    // also reset when decision hidden
    const observer = new MutationObserver(() => {
      if (decisionDiv && decisionDiv.style.display === 'none') {
        offsetX = 0; offsetY = 0; noBtn.style.transform = '';
      }
    });
    if (decisionDiv) observer.observe(decisionDiv, { attributes: true, attributeFilter: ['style'] });
  })();

  (function heartParticles() {
    const layer = document.getElementById('heartLayer');
    if (!layer) return;

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function createHeart() {
      const h = document.createElement('div');
      h.className = 'heart';
      const size = Math.round(rand(8, 26));
      const left = `${Math.round(rand(5, 95))}%`;
      const top = `${Math.round(rand(5, 85))}%`;
      const dur = Math.round(rand(1200, 3600));
      const dx = Math.round(rand(-40, 40));
      const dy = Math.round(rand(40, 160));
      const startScale = (rand(0.6, 0.95)).toFixed(2);
      const endScale = (rand(0.9, 1.3)).toFixed(2);
      const colors = ['#ff6b8a', '#ff92a1', '#ff4b6b', '#ff7a9a'];
      const color = colors[Math.floor(rand(0, colors.length))];

      h.style.setProperty('--size', `${size}px`);
      h.style.setProperty('--x', left);
      h.style.setProperty('--y', top);
      h.style.setProperty('--dur', `${dur}ms`);
      h.style.setProperty('--dx', `${dx}px`);
      h.style.setProperty('--dy', `${dy}px`);
      h.style.setProperty('--start-scale', startScale);
      h.style.setProperty('--end-scale', endScale);
      h.style.setProperty('--color', color);

      layer.appendChild(h);

      setTimeout(() => { h.remove(); }, dur + 100);
    }

    let running = true;
    function schedule() {
      if (!running) return;
      createHeart();
      const next = Math.round(rand(300, 1400));
      setTimeout(schedule, next);
    }
    schedule();

    document.addEventListener('visibilitychange', () => {
      running = document.visibilityState === 'visible';
    });
  })();

  // Cursor heart trail
  (function cursorHeartTrail() {
    const layer = document.getElementById('heartLayer');
    if (!layer) return;

    let lastX = null;
    let lastY = null;
    let lastTime = 0;

    function createCursorHeart(x, y) {
      const h = document.createElement('div');
      h.className = 'cursor-heart';
      const size = Math.round(8 + Math.random() * 12);
      const dur = Math.round(600 + Math.random() * 400);
      const dx = Math.round(-20 + Math.random() * 40);
      const dy = Math.round(20 + Math.random() * 40);
      const colors = ['#ff6b8a', '#ff92a1', '#ff4b6b', '#ff7a9a', '#ff5577'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      h.style.setProperty('--size', `${size}px`);
      h.style.setProperty('--dur', `${dur}ms`);
      h.style.setProperty('--dx', `${dx}px`);
      h.style.setProperty('--dy', `${dy}px`);
      h.style.setProperty('--color', color);
      h.style.left = `${x}px`;
      h.style.top = `${y}px`;

      layer.appendChild(h);

      setTimeout(() => { h.remove(); }, dur + 100);
    }

    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      
      // Initialize position on first move
      if (lastX === null || lastY === null) {
        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Only create hearts if mouse has moved enough and enough time has passed
      if (dist > 30 && now - lastTime > 50) {
        createCursorHeart(e.clientX, e.clientY);
        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
      }
    });
  })();

})();
