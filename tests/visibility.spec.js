import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the portfolio identifies Ifedayo and his services without JavaScript', async ({ page }) => {
  await page.goto('/');

  const profile = page.getByRole('main');
  await expect(profile.getByRole('heading', { level: 2, name: 'Ifedayo Idowu' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow-y', 'auto');
  await expect(profile).toContainText('DevOps engineer, web developer, and founder of DAYO Revenue Recovery');
  await expect(profile).toContainText('follow up with missed leads and inquiries');
  await expect(profile.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', 'mailto:ifedayo@dayorecovery.tech');
  await expect(profile.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/Matthias141');
  await expect(profile.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://www.linkedin.com/in/ifedayo-idowu-a18056149');
  await expect(profile.getByRole('link', { name: 'X', exact: true })).toHaveAttribute('href', 'https://x.com/Raw_Chrome');
  await expect(profile.getByRole('heading', { name: 'What I can help with' })).toBeVisible();
  await expect(profile.getByRole('heading', { name: 'The code, not just the description' })).toBeVisible();
  await expect(profile.getByRole('heading', { name: 'Before we talk' })).toBeVisible();
  const question = profile.getByText('Can I read your work without the 3D experience?', { exact: true });
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(profile.getByText('Yes. The services, project links, and answers on this page are plain HTML.', { exact: false })).toBeVisible();
});

for (const [label, path, heading] of [
  ['Cloud CI/CD case study', '/case-studies/devops-cicd/', 'Building a cloud CI/CD pipeline'],
  ['Interactive 3D portfolio case study', '/case-studies/web-3d-portfolio/', 'Designing an interactive 3D portfolio'],
  ['AbiaEats case study', '/case-studies/abiaeats/', 'Building a food ordering marketplace'],
  ['DevOps and CI/CD services', '/services/devops-cicd/', 'DevOps and CI/CD services'],
  ['Web design and development services', '/services/web-design/', 'Web design and development services'],
  ['DAYO Revenue Recovery — missed-lead follow-up', '/dayo/', 'Get found. Follow up. See what closes.'],
]) {
  test(`${label} opens from the portfolio without JavaScript`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Case studies and services' }).getByRole('link', { name: label }).click();
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://dayorecovery.tech${path}`);
    const contact = page.getByRole('navigation', { name: 'Contact Ifedayo' });
    const isDayo = path === '/dayo/';
    const subject = isDayo ? '?subject=DAYO%20Revenue%20Recovery%20missed-lead%20follow-up' : '';
    await expect(contact.getByRole('link', { name: isDayo ? 'Book a call' : 'Email', exact: true })).toHaveAttribute('href', `mailto:meridanconsult@gmail.com${subject}`);
    await expect(contact.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://www.linkedin.com/in/ifedayo-idowu-a18056149');
    await expect(contact.getByRole('link', { name: 'X', exact: true })).toHaveAttribute('href', 'https://x.com/Raw_Chrome');
  });
}

for (const [service, caseStudies] of [
  ['/services/devops-cicd/', ['/case-studies/devops-cicd/']],
  ['/services/web-design/', ['/case-studies/web-3d-portfolio/', '/case-studies/abiaeats/']],
]) {
  test(`${service} has matching FAQ content and reciprocal case study links`, async ({ page }) => {
    await page.goto(service);
    const { '@graph': graph } = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const questions = graph.find((entry) => entry['@type'] === 'FAQPage').mainEntity;
    expect(questions).toHaveLength(5);
    const faq = page.locator('#faq');
    const summaries = faq.locator('summary');
    const answers = faq.locator('details p');
    expect(await summaries.allTextContents()).toEqual(questions.map((question) => question.name));
    expect(await answers.allTextContents()).toEqual(questions.map((question) => question.acceptedAnswer.text));
    await expect(answers.first()).toBeHidden();
    await summaries.first().focus();
    await page.keyboard.press('Enter');
    await expect(answers.first()).toBeVisible();

    for (const [index, caseStudy] of caseStudies.entries()) {
      const related = page.locator('footer').getByRole('navigation', { name: 'Related case studies' });
      await expect(related.getByRole('link').nth(index)).toHaveAttribute('href', caseStudy);
      await related.getByRole('link').nth(index).click();
      expect(new URL(page.url()).pathname).toBe(caseStudy);
      await page.getByRole('complementary').locator(`a[href="${service}"]`).click();
      expect(new URL(page.url()).pathname).toBe(service);
    }
  });
}

test('DAYO shows the missed-lead example and has matching, keyboard-accessible FAQ answers', async ({ page }) => {
  await page.goto('/dayo/');
  const calculator = page.getByRole('region', { name: 'Missed-lead calculator' });
  await expect(calculator.getByText('Estimated monthly gross revenue')).toBeVisible();
  await expect(calculator.getByText('$4,500', { exact: true })).toBeVisible();
  await expect(calculator.getByText('40 inquiries × 25% missed × 30% close × $1,500 per paid job')).toBeVisible();
  await expect(calculator.getByText('Gross revenue is not profit.')).toBeVisible();
  await expect(calculator.getByText(/DAYO does not guarantee/)).toBeVisible();
  await expect(calculator.getByLabel('Monthly inquiries')).toBeHidden();

  const { '@graph': graph } = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const faq = page.locator('#faq');
  const questions = graph.find((entry) => entry['@type'] === 'FAQPage').mainEntity;
  await expect(faq.locator('summary')).toHaveText(questions.map((question) => question.name));
  await expect(faq.locator('details p')).toHaveText(questions.map((question) => question.acceptedAnswer.text));

  const optOut = faq.locator('summary').filter({ hasText: 'How do consent and opt-outs work?' });
  const answer = faq.getByText(/If permission is unclear/);
  await expect(answer).toBeHidden();
  await optOut.focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
});

test.describe('DAYO calculator with JavaScript', () => {
  test.use({ javaScriptEnabled: true });

  test('recalculates from all four buyer assumptions and clears invalid estimates', async ({ page }) => {
    await page.goto('/dayo/');
    const calculator = page.getByRole('region', { name: 'Missed-lead calculator' });
    const result = calculator.locator('[aria-live="polite"]');
    const inquiries = calculator.getByLabel('Monthly inquiries');
    const missed = calculator.getByLabel('Share of inquiries missed (%)');
    const close = calculator.getByLabel('Close rate on missed leads (%)');
    const jobValue = calculator.getByLabel('Average value per paid job (USD)');
    await expect(result).toContainText('$4,500');
    await inquiries.fill('80');
    await missed.fill('12.5');
    await close.fill('20');
    await jobValue.fill('800.50');
    await expect(result).toContainText('$1,601');
    await expect(calculator.getByText('80 inquiries × 12.5% missed × 20% close × $800.50 per paid job')).toBeVisible();

    await missed.fill('101');
    await expect(missed).toHaveAttribute('aria-invalid', 'true');
    await expect(result).toContainText('rates from 0 to 100%');
    await expect(result).not.toContainText('$1,601');
    await expect(calculator.locator('#lead-estimate-formula')).toBeHidden();
    await missed.fill('0');
    await expect(result.getByText('$0', { exact: true })).toBeVisible();
    await jobValue.clear();
    await expect(jobValue).toHaveAttribute('aria-invalid', 'true');
    await expect(result.getByText('$0', { exact: true })).toBeHidden();
    await jobValue.fill('800.50');
    await expect(result.getByText('$0', { exact: true })).toBeVisible();
  });
});

test('DAYO explains discovery, follow-up, and confirmed outcomes', async ({ page }) => {
  await page.goto('/dayo/');
  await expect(page.locator('.intro .lead')).toContainText('one lead recovery service');
  const steps = page.locator('#how-it-works > .steps > li');
  await expect(steps).toContainText([
    /Get found and capture inquiries.*local search and AI assistants.*same workflow/,
    /Answer and follow up.*owner and a next step/,
    /See what booked or closed.*only if your team can confirm it/,
  ]);
  const walkthrough = page.locator('#inquiry-workflow');
  await expect(walkthrough.getByRole('heading', { name: 'What happens to an inquiry?' })).toBeVisible();
  await expect(walkthrough.getByRole('listitem')).toHaveText([
    /Capture and assign.*source.*contact details.*Notify the owner/,
    /Acknowledge and follow up.*permission.*no reply/,
    /Stop and hand off.*reply, booking, closure, or opt-out.*contact history/,
    /Report the confirmed outcome.*weekly report.*team can verify/,
  ]);
  const visibility = page.locator('#faq details').filter({ hasText: 'Can DAYO get me named by ChatGPT or Gemini?' });
  await visibility.locator('summary').click();
  await expect(visibility.locator('p')).toContainText('not a promise of rankings or mentions');
});

test('DAYO shows a fictional buyer journey and a way to book a call without JavaScript', async ({ page }) => {
  await page.goto('/dayo/');
  const demo = page.getByRole('region', { name: 'DAYO workflow demo' });
  await expect(demo.getByText('Sample scenario — fictional names, not a client result')).toBeVisible();
  await expect(demo.getByRole('heading', { level: 3 })).toHaveText([
    'Found', 'Asks', 'Routed', 'Followed up', 'Handed off', 'Tracked',
  ]);
  await expect(demo.getByRole('listitem')).toHaveCount(6);
  await expect(demo.getByText(/If Mira texts STOP/)).toBeVisible();
  await expect(demo.getByText('Showing booked', { exact: true })).toBeVisible();
  await expect(demo.getByText('Commission received', { exact: true })).toBeVisible();
  const contactLink = page.getByRole('navigation', { name: 'Contact Ifedayo' }).getByRole('link', { name: 'Book a call' });
  await expect(demo.getByRole('link', { name: 'Book a call' })).toHaveAttribute('href', await contactLink.getAttribute('href'));
});
