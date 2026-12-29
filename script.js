// --- Ротация фото ---
const photos = document.querySelectorAll('.photo');
let current = 0;

if (photos.length > 1) {
  setInterval(() => {
    photos[current].classList.remove('active');
    current = (current + 1) % photos.length;
    photos[current].classList.add('active');
  }, 3200);
}

// --- Плавное появление прайса при скролле ---
const items = document.querySelectorAll('.price-list li');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

items.forEach((li, i) => {
  li.style.transitionDelay = `${i * 0.04}s`;
  observer.observe(li);
});

// --- Лёгкий 3D-параллакс фото ---
const photoWrap = document.getElementById('photoWrap');

if (photoWrap) {
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 8;
    const y = (e.clientY / window.innerHeight - 0.5) * 8;
    photoWrap.style.transform =
      `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg)`;
  });

  document.addEventListener('mouseleave', () => {
    photoWrap.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
  });
}

// --- Пасхалка: клик по цене -> маленький "пшик" ---
document.querySelectorAll('.price-list .price').forEach((el) => {
  el.addEventListener('click', () => {
    el.style.transform = 'scale(1.2)';
    el.style.transition = 'transform 0.15s ease';
    setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 180);
  });
});
