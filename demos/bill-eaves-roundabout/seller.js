import { dateKey, readLeads, writeLeads } from './leads.js';

const form = document.querySelector('#seller-form');
const result = document.querySelector('#form-result');
const viewDashboard = document.querySelector('#dashboard-link');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

  document.querySelectorAll('.system-grid article').forEach(card => {
    card.addEventListener('pointermove', event => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', `${((event.clientX - box.left) / box.width) * 100}%`);
      card.style.setProperty('--y', `${((event.clientY - box.top) / box.height) * 100}%`);
    });
  });

  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const box = button.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      button.style.translate = `${x * .08}px ${y * .12}px`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.translate = '0 0';
    });
  });

  const tiltCard = document.querySelector('[data-tilt]');
  if (tiltCard && matchMedia('(pointer: fine)').matches) {
    tiltCard.addEventListener('pointermove', event => {
      const box = tiltCard.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      tiltCard.style.transform = `perspective(1000px) rotateX(${y * -3.5}deg) rotateY(${x * 4.5}deg)`;
    });
    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.transform = '';
    });
  }
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries([...new FormData(form)].map(([field, value]) => [field, value.trim()]));
  if (!values.name || !values.address) {
    result.textContent = 'Enter a name and property address to continue.';
    return;
  }

  try {
    const now = new Date();
    const leads = readLeads();
    leads.unshift({
      ...values,
      id: crypto.randomUUID(),
      sample: false,
      createdAt: now.getTime(),
      firstResponseAt: null,
      status: 'New',
      due: dateKey(now),
    });
    writeLeads(leads);
    form.reset();
    result.textContent = 'Preview inquiry saved in this browser. Nothing was sent.';
    viewDashboard.hidden = false;
  } catch {
    result.textContent = 'This browser could not save the preview inquiry. Check that site storage is enabled.';
  }
});

form.querySelector('fieldset').disabled = false;
