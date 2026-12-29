// ===== Константы =====
const PHOTO_SLAPS_KEY = 'matvey_slaps';
const MILESTONES = {
  10:  '10 шлёпков! Матвей в шоке 😳',
  25:  '25 шлёпков! Ты его сломаешь 💀',
  50:  '50 шлёпков! Матвей зовёт маму 🆘',
  100: '100! Ты легенда 💀🔥',
};

// ===== Ротация фото =====
const photos = document.querySelectorAll('.photo');
let currentPhoto = 0;

if (photos.length > 1) {
  setInterval(() => {
    photos[currentPhoto].classList.remove('active');
    currentPhoto = (currentPhoto + 1) % photos.length;
    photos[currentPhoto].classList.add('active');
  }, 3200);
}

// ===== Плавное появление прайса =====
const priceItems = document.querySelectorAll('.price-list li');
const priceObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        priceObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
priceItems.forEach((li, i) => {
  li.style.transitionDelay = `${i * 0.04}s`;
  priceObserver.observe(li);
});

// ===== Параллакс фото =====
const photoInner = document.getElementById('photoInner');
if (photoInner) {
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 8;
    const y = (e.clientY / window.innerHeight - 0.5) * 8;
    photoInner.style.transform =
      `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg)`;
  });
  document.addEventListener('mouseleave', () => {
    photoInner.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
  });
}

// ===== Счётчик шлёпков =====
const slapCountEl = document.getElementById('slapCount');
let slapCount = parseInt(localStorage.getItem(PHOTO_SLAPS_KEY) || '0', 10);
if (slapCountEl) slapCountEl.textContent = slapCount;

function bumpSlapCount() {
  slapCount++;
  localStorage.setItem(PHOTO_SLAPS_KEY, slapCount);
  if (slapCountEl) slapCountEl.textContent = slapCount;
  if (MILESTONES[slapCount]) {
    showToast(MILESTONES[slapCount]);
  }
}

// ===== Toast =====
const toastEl = document.getElementById('toast');
let toastTimeout;
function showToast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

// ===== Шлепок по элементу =====
function slapElement(el) {
  el.classList.remove('slapped');
  void el.offsetWidth; // reflow для перезапуска анимации
  el.classList.add('slapped');

  bumpSlapCount();
  spawnSlapText(el);
}

function spawnSlapText(container) {
  const text = document.createElement('div');
  text.className = 'slap-text';
  const words = ['ШЛЁП!', 'ХЛЫСТЬ!', 'БАМ!', 'ОЙ!', 'АЙ!', 'ХЛОП!'];
  text.textContent = words[Math.floor(Math.random() * words.length)];
  text.style.left = (20 + Math.random() * 60) + '%';
  text.style.top = (20 + Math.random() * 60) + '%';
  container.appendChild(text);
  setTimeout(() => text.remove(), 900);
}

// ===== Клик по главному фото =====
const photoWrap = document.getElementById('photoWrap');
if (photoWrap) {
  photoWrap.addEventListener('click', () => slapElement(photoWrap));
}

// ===== Стикеры-фото =====
const stickerSources = ['imgs/1.jpg', 'imgs/2.jpg', 'imgs/3.jpg', 'imgs/4.jpg'];
const stickerPositions = [
  { xOffset: -110, yRatio: 0.05,  rot: 8   },
  { xOffset: 30,   yRatio: 1.05,  rot: -12 },
  { xOffset: -120, yRatio: 1.55,  rot: 6   },
  { xOffset: 30,   yRatio: 1.95,  rot: -8  },
];

function createSticker(src, x, y, rot) {
  const el = document.createElement('img');
  el.src = src;
  el.alt = 'Матвей';
  el.className = 'sticker sticker-in';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.setProperty('--rot', rot + 'deg');
  el.draggable = false;
  document.body.appendChild(el);

  setTimeout(() => el.classList.remove('sticker-in'), 800);
  makeStickerInteractive(el);
  return el;
}

function makeStickerInteractive(el) {
  let startX, startY, origX, origY, isDragging, activePointerId;

  el.addEventListener('pointerdown', (e) => {
    isDragging = false;
    startX = e.clientX;
    startY = e.clientY;
    origX = parseFloat(el.style.left) || 0;
    origY = parseFloat(el.style.top) || 0;
    activePointerId = e.pointerId;
    el.setPointerCapture(activePointerId);
    el.style.zIndex = '1000';
    el.classList.add('dragging');
    e.preventDefault();
  });

  el.addEventListener('pointermove', (e) => {
    if (activePointerId !== e.pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      isDragging = true;
    }
    if (isDragging) {
      el.style.left = (origX + dx) + 'px';
      el.style.top = (origY + dy) + 'px';
    }
  });

  function endPointer(e) {
    if (activePointerId !== e.pointerId) return;
    el.style.zIndex = '';
    el.classList.remove('dragging');
    if (!isDragging) {
      slapElement(el);
    }
    activePointerId = null;
  }

  el.addEventListener('pointerup', endPointer);
  el.addEventListener('pointercancel', endPointer);
}

// расставляем стикеры после загрузки
window.addEventListener('load', () => {
  const vw = window.innerWidth;
  stickerPositions.forEach((p, i) => {
    const x = vw - (p.xOffset < 0 ? -p.xOffset : 90 - p.xOffset) + p.xOffset * 0;
    // x: если xOffset отрицательный — якорим к правому краю
    const finalX = p.xOffset < 0 ? vw + p.xOffset : p.xOffset;
    const finalY = window.innerHeight * p.yRatio;
    createSticker(stickerSources[i % stickerSources.length], finalX, finalY, p.rot);
  });
});
