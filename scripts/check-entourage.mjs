import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('.review', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
const errors = [];
try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: width === 1440 ? 'no-preference' : 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'View invitation', exact: true }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    if (width <= 1050) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Entourage', exact: true }).focus();
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('button', { name: 'Open menu' }).evaluate(el => el === document.activeElement), true);
      await page.keyboard.press('Enter');
    }
    const nav = page.getByRole('navigation', { name: width <= 1050 ? 'Mobile navigation' : 'Main navigation', exact: true });
    await nav.getByRole('link', { name: 'Entourage', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#entourage');
    if (width <= 1050) assert.equal(await page.getByRole('button', { name: 'Open menu' }).isVisible(), true);
    await page.waitForTimeout(width === 1440 ? 1200 : 100);
    const section = page.locator('#entourage');
    const nameCount = await section.locator('.entourage-name').count();
    assert.equal(nameCount, 79);
    assert.equal(await section.getByRole('heading', { level: 3 }).count(), 17);
    assert.equal(await section.getByRole('heading', { level: 4 }).count(), 2);
    assert.deepEqual(await section.evaluate(el => [el.previousElementSibling?.id, el.nextElementSibling?.id]), ['the-day', 'dress-code']);
    for (const [role, names] of [
      ['Wedding Officiant', ['Rev. Michael Faustino']],
      ['Candle Sponsors', ['Rosemarie Sabatin', 'Michael Santiago']],
      ['Veil Sponsors', ['Jhigie Magbalot', 'Jan Harry Madrona']],
      ['Cord Sponsors', ['Melody Grace Pacheco', 'Jonathan Lescano']],
      ['Ninong', ['Francisco Gabriel', 'Michael Faustino', 'Emilio Pacheco', 'Cristeto Garbin', 'Allan Mejia', 'Victorino Pader', 'Eric Julian', 'Adriano Catalan', 'Fernando Mangalindan', 'Teodoro Pagaduan', 'Rady Encarnacion', 'Joven Calunsag', 'Gil Ventura', 'Ver Valdez', 'Artemio Capulong', 'Vidal Melecitones', 'Arthur Feliciano']],
      ['Ninang', ['Rosallie Gabriel', 'Maria Rosario Faustino', 'Baby Esmas', 'Josie Tolentino', 'Rosalina Donato', 'Marieta Mallari', 'Pinky Guillero', 'Eunice Catalan', 'Angie Lozano', 'Ofelia Ongan', 'Ofelia Liwanag', 'Rosalie Calunsag', 'Maria Luisa Barawid', 'Marivic Reyes', 'Genoveva Langcay']],
      ['Flower Girl Escorts', ['Ethan Angelo Valdez', 'Joseph Mauricio', 'Jared Romeo Fronda']],
      ['Best Man', ['Alexander Ramos']],
      ['Groomsmen', ['Michael Santiago', 'Jan Harry Madrona', 'Ace Jimuel Martinez', 'Mark Angelo Villo', 'Steven Kenjie Pader', 'Jonathan Lescano', 'Rheyverl Kenth Naparan', 'Rafael Paginag', 'John Cedrick Martinez']],
      ['Bridesmaids', ['Rosemarie Sabatin', 'Jhigie Magbalot', 'Rhea Apostol', 'Alexis Tolentino', 'Ronalyn Paginag', 'Melody Grace Pacheco', 'Sheila Mae Pader', 'Thyrnne Miel Martinez', 'Nerizza Cullado']],
      ['Coin Bearer', ['Achilles Mon Quizon']],
      ['Bible Bearer', ['Zymond Elizan']],
      ['Flower Girls', ['Kheily Jayeanne Gabriel', 'Elisha Faye Mauricio', 'Laiane Crish Semira', 'Shane Channel Naparan', 'Chiara Joyce Fronda', 'Garlene Mye Centro', 'Axcel Ea Tolentino', 'Charmaine Joy Fronda']]
    ]) assert.deepEqual(await section.getByRole('region', { name: role, exact: true }).locator('.entourage-name').allTextContents(), names);
    for (const group of await section.locator('.entourage-row-title, .entourage-group').all()) {
      await group.scrollIntoViewIfNeeded();
      await expect(group).toHaveCSS('opacity', '1');
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Page overflow at ${width}px`);
    const clippedNames = await section.locator('.entourage-name').evaluateAll(names => names.filter(el => el.scrollWidth > el.clientWidth + 1 || parseFloat(getComputedStyle(el).fontSize) < 22).map(el => el.textContent));
    assert.deepEqual(clippedNames, [], `Clipped or undersized names at ${width}px`);
    if (width <= 760) assert.equal(await section.locator('.entourage-two').first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 1);
    await section.screenshot({ path: `.review/entourage-${width}.png` });
    const audit = await new AxeBuilder({ page }).include('#entourage').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    assert.equal(audit.violations.length, 0, JSON.stringify(audit.violations));
    results.push({ width, names: nameCount, roleGroups: 18, accessibilityViolations: 0, keyboardNavigation: 'passed', nameOverflow: false });
    await context.close();
  }
  assert.deepEqual(errors, []);
  await writeFile('.review/entourage-results.json', JSON.stringify({ results, errors }, null, 2));
  console.log(JSON.stringify({ results, errors }, null, 2));
} finally { await browser.close(); }
