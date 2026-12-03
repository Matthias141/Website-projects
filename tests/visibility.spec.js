import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the portfolio identifies Ifedayo and his services without JavaScript', async ({ page }) => {
  await page.goto('/');

  const profile = page.getByRole('main');
  await expect(profile.getByRole('heading', { level: 1, name: 'Ifedayo Idowu' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow-y', 'auto');
  await expect(profile).toContainText('DevOps engineer, web developer, and founder of DAYO');
  await expect(profile).toContainText('follow up with missed leads and inquiries');
  await expect(profile.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', 'mailto:meridanconsult@gmail.com');
  await expect(profile.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/Matthias141');
  await expect(profile.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ifedayo-idowu-a18056149');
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
  ['DAYO missed-lead follow-up', '/dayo/', 'Get found. Follow up. See what closes.'],
]) {
  test(`${label} opens from the portfolio without JavaScript`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Case studies and services' }).getByRole('link', { name: label }).click();
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://ifedayo-idowu.pages.dev${path}`);
    const contact = page.getByRole('navigation', { name: 'Contact Ifedayo' });
    const isDayo = path === '/dayo/';
    const subject = isDayo ? '?subject=DAYO%20missed-lead%20follow-up' : '';
    await expect(contact.getByRole('link', { name: isDayo ? 'Book a call' : 'Email', exact: true })).toHaveAttribute('href', `mailto:meridanconsult@gmail.com${subject}`);
    await expect(contact.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ifedayo-idowu-a18056149');
    await expect(contact.getByRole('link', { name: 'X', exact: true })).toHaveAttribute('href', 'https://x.com/Raw_Chrome');
  });
}

test('DAYO shows illustrative math and has matching, keyboard-accessible FAQ answers', async ({ page }) => {
  await page.goto('/dayo/');
  await expect(page.getByText('Illustrative examples only:')).toBeVisible();
  await expect(page.getByText(/Local median sale price × 2.5%/)).toBeVisible();
  await expect(page.getByText(/illustrative average ticket of \$450–\$612/)).toBeVisible();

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
