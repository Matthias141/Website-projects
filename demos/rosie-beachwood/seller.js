import { dateKey, readLeads, writeLeads } from './leads.js';

const form = document.querySelector('#seller-form');
const result = document.querySelector('#form-result');
const viewDashboard = document.querySelector('#dashboard-link');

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
    result.textContent = 'Demo inquiry saved in this browser. Nothing was sent.';
    viewDashboard.hidden = false;
  } catch {
    result.textContent = 'This browser could not save the demo inquiry. Check that site storage is enabled.';
  }
});

form.querySelector('fieldset').disabled = false;
