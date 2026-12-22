const navToggle = document.getElementById('nav-toggle');
const siteNav = document.getElementById('site-nav');

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');
let lastSubmitTime = 0;

function sanitizeText(str) {
  return str.replace(/[<>]/g, '').trim();
}

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot bot check
    if (contactForm._honey && contactForm._honey.value) {
      return;
    }

    // Rate limit (10 seconds between submissions)
    const now = Date.now();
    if (now - lastSubmitTime < 10000) {
      formStatus.textContent = 'Please wait a few seconds before sending another message.';
      formStatus.style.color = '#f59e0b';
      return;
    }

    const name = sanitizeText(contactForm.name.value);
    const email = sanitizeText(contactForm.email.value);
    const message = sanitizeText(contactForm.message.value);

    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formStatus.textContent = 'Please enter a valid name, email, and message.';
      formStatus.style.color = '#f59e0b';
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    formStatus.textContent = 'Sending...';
    formStatus.style.color = '#38bdf8';

    try {
      // Base64-encoded destination so email is never exposed in plaintext UI
      const dest = atob('dHdpbmt2aWJlQGdtYWlsLmNvbQ==');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(`https://formsubmit.co/ajax/${dest}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        signal: controller.signal,
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `New Portfolio Message from ${name}`,
          _captcha: 'false'
        })
      });
      clearTimeout(timer);

      if (!res.ok) throw new Error('Network error');
      lastSubmitTime = Date.now();
      formStatus.textContent = `Message sent, ${name}! Thank you for reaching out.`;
      formStatus.style.color = '#38bdf8';
      contactForm.reset();
    } catch (err) {
      const dest = atob('dHdpbmt2aWJlQGdtYWlsLmNvbQ==');
      const subject = encodeURIComponent(`Portfolio Message from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      formStatus.innerHTML = `Network blocked the instant send. <a href="mailto:${dest}?subject=${subject}&body=${body}" style="color:#38bdf8;text-decoration:underline;">Click here to send via your Email App →</a>`;
      formStatus.style.color = '#f59e0b';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Venom-Liquid Spider-Man Suit Reveal on Portrait
const spideyCanvas = document.getElementById('spidey-canvas');
if (spideyCanvas) {
  const ctx = spideyCanvas.getContext('2d');
  const spideyImg = new Image();
  spideyImg.src = 'assets/kavin.jpg';
  const blobs = [];
  let isHovering = false;
  let pointer = { x: 0, y: 0 };

  function resizeSpidey() {
    const rect = spideyCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    spideyCanvas.width = rect.width;
    spideyCanvas.height = rect.height;
  }

  window.addEventListener('resize', resizeSpidey);
  resizeSpidey();

  spideyCanvas.addEventListener('pointermove', (e) => {
    const rect = spideyCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    isHovering = true;

    // 3D tilt on portrait card
    const rx = ((pointer.y / rect.height) - 0.5) * -14;
    const ry = ((pointer.x / rect.width) - 0.5) * 14;
    spideyCanvas.parentElement.parentElement.style.transform =
      `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;

    for (let i = 0; i < 4; i++) {
      blobs.push({
        x: pointer.x + (Math.random() - 0.5) * 22,
        y: pointer.y + (Math.random() - 0.5) * 22,
        r: 26 + Math.random() * 30,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        life: 1.0
      });
    }
  });

  spideyCanvas.addEventListener('pointerleave', () => {
    isHovering = false;
    spideyCanvas.parentElement.parentElement.style.transform = '';
  });

  function drawCover(image, w, h) {
    const imgRatio = image.naturalWidth / image.naturalHeight;
    const boxRatio = w / h;
    let dw = w, dh = h, dx = 0, dy = 0;
    if (imgRatio > boxRatio) {
      dw = h * imgRatio;
      dx = (w - dw) / 2;
    } else {
      dh = w / imgRatio;
      dy = (h - dh) / 2;
    }
    ctx.drawImage(image, dx, dy, dw, dh);
  }

  function drawMaskOverlay(w, h) {
    // Head/face region on portrait
    const cx = w * 0.48;
    const cy = h * 0.30;
    const rx = w * 0.145;
    const ry = h * 0.185;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -0.08, 0, Math.PI * 2);
    ctx.clip();

    // Crimson 4K-style suit base
    const grad = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, rx * 0.1, cx, cy, ry * 1.2);
    grad.addColorStop(0, '#dc2626');
    grad.addColorStop(0.65, '#991b1b');
    grad.addColorStop(1, '#450a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

    // Webbing lines
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 1.6;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + ry * 0.05);
      ctx.lineTo(cx + Math.cos(a) * rx * 1.4, cy + Math.sin(a) * ry * 1.4);
      ctx.stroke();
    }
    for (let r = 14; r < ry * 1.2; r += 16) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.05, r * 0.8, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Sharp white Spider-Man eye lenses
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(cx + side * rx * 0.36, cy - ry * 0.06);
      ctx.rotate(side * -0.22);
      ctx.beginPath();
      ctx.moveTo(-rx * 0.22, 0);
      ctx.quadraticCurveTo(0, -ry * 0.22, rx * 0.24, -ry * 0.04);
      ctx.quadraticCurveTo(0, ry * 0.16, -rx * 0.22, 0);
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#090b12';
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function renderSpidey() {
    requestAnimationFrame(renderSpidey);
    const w = spideyCanvas.width;
    const h = spideyCanvas.height;
    if (!w || !h || !spideyImg.complete) return;

    ctx.clearRect(0, 0, w, h);
    if (blobs.length === 0) return;

    // Venom-liquid reveal of original face & outfit
    ctx.save();
    ctx.beginPath();
    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i];
      b.x += b.vx;
      b.y += b.vy;
      b.life -= isHovering ? 0.012 : 0.025;
      if (b.life <= 0) {
        blobs.splice(i, 1);
        continue;
      }
      const radius = b.r * b.life;
      ctx.moveTo(b.x + radius, b.y);
      ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
    }
    ctx.clip();
    drawCover(spideyImg, w, h);
    ctx.restore();
  }

  requestAnimationFrame(renderSpidey);
}
