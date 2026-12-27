// The portfolio loads React and Three.js only after the visitor opts in.
export async function openScene(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Experience the interactive sculpture instead' }).press('Enter');
}
