const key = 'beachwood-preview-inquiries-v1';
const day = 86_400_000;

export function dateKey(date = new Date()) {
  const part = value => String(value).padStart(2, '0');
  return [date.getFullYear(), part(date.getMonth() + 1), part(date.getDate())].join('-');
}

function sampleLeads(now) {
  return [
    ['Morgan Ellis', 'ChatGPT or Gemini', 'New', 1, null, -1],
    ['Taylor Bennett', 'Referral', 'Listing signed', 7, 65, null],
    ['Jordan Hayes', 'Web search', 'Consultation booked', 13, 145, 2],
    ['Casey Morgan', 'ChatGPT or Gemini', 'Replied', 18, 105, 0],
    ['Avery Collins', 'Social media', 'Closed', 24, 45, null],
  ].map(([name, source, status, age, minutes, next], index) => {
    const createdAt = now - age * day;
    return {
      id: `sample-${index}`,
      sample: true,
      name,
      email: `${name.split(' ')[0].toLowerCase()}@example.com`,
      address: ['14 Lakeview Terrace', '42 Split Rock Road', '7 Boulder Court', '23 Lakeside Drive', '9 Laurel Woods Lane'][index],
      timeline: '3–6 months',
      propertyType: index % 2 ? 'Second or vacation home' : 'Short-term rental or investment property',
      goal: index % 2 ? 'Understand timing and what to prepare before listing.' : 'Understand rental potential and buyer positioning.',
      source,
      status,
      createdAt,
      firstResponseAt: minutes === null ? null : createdAt + minutes * 60_000,
      due: next === null ? '' : dateKey(new Date(now + next * day)),
    };
  });
}

export function readLeads() {
  const saved = localStorage.getItem(key);
  if (saved !== null) return JSON.parse(saved);
  const leads = sampleLeads(Date.now());
  writeLeads(leads);
  return leads;
}

export function writeLeads(leads) {
  localStorage.setItem(key, JSON.stringify(leads));
}
