// ============================================
// KOVA — interactions
// ============================================

// Mobile menu toggle
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger?.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// Live local time + open/closed status for Colombes (Europe/Paris)
function updateTelemetry(){
  const timeEl = document.getElementById('tTime');
  const statusEl = document.getElementById('tStatus');
  if(!timeEl) return;

  const now = new Date();
  const parisTime = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(now);
  timeEl.textContent = parisTime + ' CET';

  // Determine open/closed based on schedule
  const parisParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
  }).formatToParts(now);
  const weekday = parisParts.find(p => p.type === 'weekday').value;
  const hour = parseInt(parisParts.find(p => p.type === 'hour').value, 10);
  const minute = parseInt(parisParts.find(p => p.type === 'minute').value, 10);
  const minutesNow = hour * 60 + minute;

  let isOpen = false;
  if (['Tue','Wed','Thu','Fri'].includes(weekday)) {
    isOpen = (minutesNow >= 12*60 && minutesNow <= 14*60+30) || (minutesNow >= 19*60 && minutesNow <= 22*60+30);
  } else if (weekday === 'Sat') {
    isOpen = (minutesNow >= 19*60 && minutesNow <= 23*60);
  }

  if (statusEl){
    statusEl.textContent = isOpen ? 'OUVERT' : 'FERMÉ';
    statusEl.style.color = isOpen ? 'var(--ember-hot)' : 'var(--text-dim)';
  }
}
updateTelemetry();
setInterval(updateTelemetry, 1000);

// Sticky nav background on scroll
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    nav.style.background = 'rgba(11,11,13,0.92)';
  } else {
    nav.style.background = 'linear-gradient(to bottom, rgba(11,11,13,0.85), transparent)';
  }
});

// Scroll-reveal for sections
const revealTargets = document.querySelectorAll('.about, .forge, .menu, .location, .reserve, .dish, .stage');
revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity .7s ease, transform .7s ease';
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => observer.observe(el));

// Reservation form (front-end only — wire to a backend / email service to go live)
const form = document.getElementById('reserveForm');
const status = document.getElementById('reserveStatus');

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));

  // Placeholder confirmation. Replace with a real request to your
  // reservation backend (e.g. fetch('/api/reserve', { method:'POST', body: JSON.stringify(data) }))
  status.textContent = `Demande envoyée pour ${data.name} — ${data.date} à ${data.time}, ${data.guests} convive(s). Nous confirmons par e-mail sous 24h.`;
  form.reset();
});
