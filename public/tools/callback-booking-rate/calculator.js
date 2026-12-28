const requests = document.querySelector('#requests');
const booked = document.querySelector('#booked');
const rate = document.querySelector('#rate');
const summary = document.querySelector('#summary');
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

function readCount(input) {
  const value = input.value.trim();
  if (value === '') return null;
  const count = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(count) ? count : NaN;
}

function updateRate() {
  const total = readCount(requests);
  const confirmed = readCount(booked);
  rate.textContent = '';

  if (Number.isNaN(total) || Number.isNaN(confirmed)) {
    summary.textContent = 'Use whole numbers of zero or more, with digits only.';
  } else if (total === 0) {
    summary.textContent = 'Enter at least one unique request to calculate a rate.';
  } else if (total === null || confirmed === null) {
    summary.textContent = 'Enter both counts to see your booking rate.';
  } else if (confirmed > total) {
    summary.textContent = 'Bookings cannot exceed the number of unique requests.';
  } else {
    const fraction = confirmed / total;
    let label = percent.format(fraction);
    if (confirmed > 0 && label === '0%') label = '<0.1%';
    if (confirmed < total && label === '100%') label = '>99.9%';
    rate.textContent = label;
    summary.textContent = `${confirmed} of ${total} booked · ${total - confirmed} without a confirmed booking`;
  }
}

const calculator = document.querySelector('#calculator');
calculator.addEventListener('input', updateRate);
calculator.hidden = false;
updateRate();
