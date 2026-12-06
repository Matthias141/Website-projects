const calculator = document.querySelector('#missed-lead-calculator');
const inputs = calculator.querySelector('fieldset');
const fields = Array.from(inputs.querySelectorAll('input'));
const amount = calculator.querySelector('#lead-estimate-amount');
const formula = calculator.querySelector('#lead-estimate-formula');
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
});

function updateEstimate() {
  const [inquiries, missed, close, jobValue] = fields.map((field) => {
    const valid = field.validity.valid && Number.isFinite(field.valueAsNumber);
    if (valid) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    return valid ? field.valueAsNumber : NaN;
  });
  const estimate = inquiries * (missed / 100) * (close / 100) * jobValue;
  const hasEstimate = Number.isFinite(estimate);
  const result = hasEstimate
    ? usd.format(estimate)
    : Number.isNaN(estimate)
      ? 'Use a whole inquiry count of 0 or more, rates from 0 to 100%, and a job value of $0 or more. Rates and job value can have up to two decimal places.'
      : 'Estimate is too large. Check your assumptions.';

  amount.toggleAttribute('data-error', !hasEstimate);
  if (amount.textContent !== result) amount.textContent = result;
  formula.hidden = !hasEstimate;
  if (hasEstimate) {
    formula.textContent = `${number.format(inquiries)} inquiries × ${number.format(missed)}% missed × ${number.format(close)}% close × ${usd.format(jobValue)} per paid job`;
  }
}

inputs.addEventListener('input', updateEstimate);
updateEstimate();
inputs.hidden = false;
