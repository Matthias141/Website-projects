const key = 'roundabout-preview-inquiries-v1';
const day = 86_400_000;

export function dateKey(date = new Date()) {
  const part = value => String(value).padStart(2, '0');
  return [date.getFullYear(), part(date.getMonth() + 1), part(date.getDate())].join('-');
}

function sampleLeads(now) {
  return [
    ['Morgan Ellis', 'ChatGPT or Gemini', 'New', 1, null, -1],
    ['Taylor Bennett', 'Attorney or advisor referral', 'Listing signed', 7, 65, null],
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
      address: ['18 Oakford Road', '42 Mill Creek Drive', '7 Appletree Lane', '23 Twin Oaks Drive', '9 Crabtree Lane'][index],
      timeline: '3–6 months',
      propertyType: index % 2 ? 'Inherited / estate property' : 'Primary home',
      goal: index % 2 ? 'Understand the probate sale process and timeline.' : 'Understand pricing and what to fix before listing.',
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
