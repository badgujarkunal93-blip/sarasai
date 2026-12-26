import { test, expect } from '@playwright/test';
import { getVertexGdnaVideo } from '../lib/data/vertexGdnaCourse';

test('isolates the library and rejects forged sign-in and user headers', async ({
  request,
  playwright,
  baseURL,
}) => {
  const other = await playwright.request.newContext({ baseURL });
  expect(
    (await request.post('/api/session', { headers: { authorization: 'Bearer invalid' } })).ok(),
  ).toBe(false);
  const { space } = await (
    await request.post('/api/study-spaces', { data: { title: 'Private', user_id: 'shared' } })
  ).json();
  expect(space.user_id).toMatch(/^guest:/);
  const headers = {
    'x-saras-learner': space.user_id,
    'x-user-id': space.user_id,
    'x-user-role': 'admin',
  };
  expect((await other.get('/api/study-spaces/' + space.id, { headers })).status()).toBe(404);
  expect(
    (
      await other.post('/api/study-spaces/' + space.id + '/notes', {
        headers,
        data: { title: 'Private' },
      })
    ).status(),
  ).toBe(404);
  expect((await other.get('/api/admin/stats', { headers })).status()).toBe(401);
  expect((await request.get('/api/study-spaces/' + space.id)).ok()).toBeTruthy();
  await other.dispose();
});
test('ingestion, server grading, reload, and spaced review', async ({ request }) => {
  const video = getVertexGdnaVideo('aircAruvnKk')!;
  const seg = video.segments[0];
  expect((await request.post('/api/videos/ingest', { data: { youtubeUrl: 'bad link' } })).status()).toBe(
    400,
  );
  const response = await request.post('/api/videos/ingest', {
    data: { youtubeUrl: 'https://youtu.be/' + video.id },
  });
  expect(response.ok()).toBeTruthy();
  const data = { videoId: video.id, completedSegmentId: seg.id, currentSegmentIndex: 10 };
  expect((await request.post('/api/progress', { data })).status()).toBe(400);
  const answers = Object.fromEntries(
    seg.quiz_questions.map((q) => [q.id, q.options.find((o) => o !== q.correct_answer)]),
  );
  const submit = async () =>
    (await request.post('/api/progress', { data: { ...data, answers } })).json();
  expect((await submit()).passed).toBe(false);
  const mistakes = await (await request.get('/api/mistakes')).json();
  expect(mistakes.length).toBe(seg.quiz_questions.length);
  for (const q of seg.quiz_questions) answers[q.id] = q.correct_answer;
  expect((await submit()).passed).toBe(true);
  const stored = await (await request.get('/api/videos/' + video.id)).json();
  expect(stored.video.userProgress.current_segment_index).toBe(1);
  const review = await (
    await request.patch('/api/mistakes', { data: { id: mistakes[0].id, remembered: true } })
  ).json();
  expect(Date.parse(review.due)).toBeGreaterThan(Date.now());
});
test('mobile demo, keyboard search and persistent theme', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await expect(page.locator('#demo video[src="/saras-launch-film.mp4"]')).toBeVisible();
  await expect(page.locator('#demo .s-bar')).toHaveCount(0);
  await expect(page.locator('#demo .s-film-bar')).toHaveCount(0);
  await expect(page.locator('#demo .s-film-credit')).toHaveCount(0);
  await page.getByTitle(/^Theme/).click();
  await page.getByTitle(/^Theme/).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
});
test('notebook sources and autosaved notes survive reload', async ({ page }) => {
  await page.goto('/notebook');
  await page.getByLabel('Notebook title').fill('Astronomy');
  await page.getByRole('button', { name: /New notebook/ }).click();
  await page.getByLabel('Source title').fill('Orbits');
  await page.getByLabel('Source content').fill('Gravity keeps the Moon in orbit.');
  await page.getByRole('button', { name: 'Add source' }).click();
  await expect(page.getByText('Orbits', { exact: true })).toBeVisible();
  await page.getByRole('link',{name:'My notes'}).click();
  await page.getByLabel('New note title').fill('Notes');
  await page.getByRole('button', { name: /Create note/ }).click();
  await page.getByLabel('Personal notes').fill('Revisit orbital mechanics.');
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Personal notes')).toHaveValue('Revisit orbital mechanics.');
});
test('shared deck has separate progress and private edits', async ({ request, playwright, baseURL }) => {
  const other = await playwright.request.newContext({ baseURL });
  const update = await request.patch('/api/flashcards', {
    data: { id: 'orbit', mastered: true, back: 'Personal explanation' },
  });
  expect(update.ok()).toBeTruthy();
  const url = '/api/flashcards?videoId=test-video';
  expect((await (await request.get(url)).json()).flashcards[0].mastered).toBe(true);
  expect((await (await other.get(url)).json()).flashcards[0]).toMatchObject({
    mastered: false,
    back: 'Gravity',
  });
  await other.dispose();
});
test('revision entries are owned and cannot be counted twice', async ({
  request,
  playwright,
  baseURL,
}) => {
  const other = await playwright.request.newContext({ baseURL });
  const { session } = await (await request.post('/api/revision/start', { data: {} })).json();
  const data = {
    sessionId: session.id,
    itemId: session.items[0].id,
    userAnswer: 'Gravity',
    isCorrect: true,
  };
  const url = '/api/revision/submit-item';
  expect((await other.post(url, { data })).status()).toBe(404);
  expect((await request.post(url, { data })).ok()).toBe(true);
  expect((await request.post(url, { data })).status()).toBe(404);
  await other.dispose();
});
test('isolated lab runs JavaScript and checks results', async ({ page }) => {
  await page.goto('/lab');
  await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.getByRole('status')).toHaveText('Tests finished', { timeout: 15000 });
  await expect(page.getByText('Passed', { exact: true })).toHaveCount(1);
});
test('roadmap includes prerequisite study estimates', async ({ page }) => {
  await page.goto('/roadmap');
  await page.getByLabel('Finish by').fill(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  await page.getByRole('button', { name: 'Plan my path' }).click();
  await expect(page.getByText(/Day 1 · 45 min/)).toBeVisible();
});
test('PDF text is extracted in the browser and searchable', async ({ page }) => {
  await page.setContent('<h1>Kepler and orbital motion</h1>');
  const buffer = await page.pdf();
  await page.goto('/notebook');
  await page.getByLabel('Notebook title').fill('PDF reader');
  await page.getByRole('button', { name: /New notebook/ }).click();
  await page
    .getByLabel('Upload source')
    .setInputFiles({ name: 'chapter.pdf', mimeType: 'application/pdf', buffer });
  await page.getByText('chapter.pdf', { exact: true }).click({ timeout: 15000 });
  await expect(page.getByText(/Kepler and orbital motion/)).toBeVisible();
});
