import { dateKey, readLeads, writeLeads } from './leads.js';

const $ = (selector, scope = document) => scope.querySelector(selector);
const status = $('#dashboard-status');
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });
const replyStates = new Set(['Replied', 'Consultation booked', 'Listing signed']);
const terminalStates = new Set(['Listing signed', 'Closed']);

function isFollowUpDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function reminder(lead, today) {
  if (terminalStates.has(lead.status) || !isFollowUpDate(lead.due)) return '';
  if (lead.due < today) return 'Overdue';
  if (lead.due === today) return 'Due today';
  return `Due ${shortDate.format(new Date(`${lead.due}T00:00:00`))}`;
}

function responseTime(leads) {
  const replied = leads.filter(lead => lead.firstResponseAt !== null);
  if (!replied.length) return '—';
  const average = replied.reduce((sum, lead) => sum + lead.firstResponseAt - lead.createdAt, 0) / replied.length;
  const minutes = Math.round(average / 60_000);
  if (minutes === 0) return '<1 min';
  if (minutes < 60) return `${minutes} min`;
  const remainder = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${remainder ? ` ${remainder} min` : ''}`;
}

function updateSummary(leads) {
  const now = new Date();
  const today = dateKey(now);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
  const recent = leads.filter(lead => lead.createdAt >= start.getTime() && lead.createdAt <= now.getTime());
  const signed = recent.filter(lead => lead.status === 'Listing signed').length;
  const due = leads.filter(lead => !terminalStates.has(lead.status) && isFollowUpDate(lead.due) && lead.due <= today).length;
  $('#report-dates').textContent = `${shortDate.format(start)} – ${shortDate.format(now)}`;
  $('#inquiry-count').textContent = recent.length;
  $('#response-time').textContent = responseTime(recent);
  $('#signed-count').textContent = signed;
  $('#conversion-rate').textContent = recent.length ? `${Math.round(100 * signed / recent.length)}%` : '—';
  $('#due-count').textContent = `${due} due or overdue`;

  const sources = new Map();
  for (const { source } of recent) sources.set(source, (sources.get(source) ?? 0) + 1);
  $('#source-list').replaceChildren(...[...sources].sort((a, b) => b[1] - a[1]).map(([source, count], index) => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    const meter = document.createElement('meter');
    const total = document.createElement('span');
    name.id = `source-${index}`;
    name.textContent = source;
    meter.max = recent.length;
    meter.value = count;
    meter.setAttribute('aria-labelledby', name.id);
    total.textContent = count;
    row.append(name, meter, total);
    return row;
  }));
  if (sources.size === 0) {
    const empty = document.createElement('li');
    empty.textContent = 'No inquiries in this reporting window.';
    $('#source-list').append(empty);
  }
}

function updateLeadSummary(lead, item) {
  $('.lead-status', item).textContent = lead.status;
  $('.lead-due', item).textContent = reminder(lead, dateKey());
}

function renderLead(lead) {
  const item = $('#inquiry-template').content.firstElementChild.cloneNode(true);
  $('.lead-name', item).textContent = lead.name;
  $('.lead-source', item).textContent = `${lead.sample ? 'Example inquiry' : 'Preview inquiry'} · ${lead.source}`;
  $('.lead-email', item).textContent = lead.email;
  $('.lead-address', item).textContent = lead.address;
  $('.lead-timeline', item).textContent = lead.timeline;
  $('.lead-property-type', item).textContent = lead.propertyType || 'Not provided';
  $('.lead-goal', item).textContent = lead.goal || 'Not provided';
  $('.lead-received', item).textContent = dateTime.format(lead.createdAt);
  updateLeadSummary(lead, item);
  const form = $('form', item);
  form.elements.status.value = lead.status;
  form.elements.due.value = isFollowUpDate(lead.due) ? lead.due : '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = $('.lead-result', item);
    const values = new FormData(form);
    const nextStatus = values.get('status');
    const needsFollowUp = !terminalStates.has(nextStatus);
    const due = needsFollowUp ? values.get('due') : '';
    if (due !== '' && !isFollowUpDate(due)) {
      result.textContent = 'Enter a valid follow-up date with a four-digit year.';
      form.elements.due.focus();
      return;
    }
    try {
      const leads = readLeads();
      const current = leads.find(record => record.id === lead.id);
      if (!current) {
        result.textContent = 'This inquiry is no longer in this browser.';
        return;
      }
      current.status = nextStatus;
      current.due = due;
      if (current.firstResponseAt === null && replyStates.has(nextStatus)) current.firstResponseAt = Date.now();
      writeLeads(leads);
      form.elements.due.value = due;
      updateLeadSummary(current, item);
      updateSummary(leads);
      result.textContent = needsFollowUp
        ? 'Follow-up saved. No message was sent.'
        : 'Status saved. No follow-up needed for this inquiry.';
    } catch {
      result.textContent = 'This browser could not save the follow-up.';
    }
  });
  return item;
}

try {
  const leads = readLeads();
  updateSummary(leads);
  $('#inquiry-list').replaceChildren(...leads.sort((a, b) => b.createdAt - a.createdAt).map(renderLead));
} catch {
  status.textContent = 'The preview dashboard could not read inquiry data. Check that site storage is enabled.';
}
