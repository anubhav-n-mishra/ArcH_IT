import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { parseCases, choices, buildingBlocks } from '../src/matrixModel.ts'
import { experiments } from '../src/comparisons.ts'

// Run against a built app in a disposable profile. No external services are required.
const narrow = process.argv.includes('--narrow')
const port = narrow ? 4197 : 4196
const server = await preview({
  preview: { port, host: '127.0.0.1', strictPort: true },
})
const base = 'http://127.0.0.1:' + port + '/'
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
  headless: true,
})
const errors = []
const dir = 'test-results/'
mkdirSync(dir, { recursive: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
})
const page = await context.newPage()
page.setDefaultTimeout(5000)
page.on('pageerror', (e) => errors.push(e.message))
const shot = async (name) => {
  await page.evaluate(() => document.fonts.ready)
  // Preserve the timeline playhead. Disabling animations advances even paused CSS.
  await page.screenshot({ path: dir + name + '.png' })
}
const go = async (path, waitFor = 'main') => {
  await page.goto(base + '#/' + path)
  await page.waitForFunction((path) => location.hash === '#/' + path, path)
  await page.waitForTimeout(90)
  await page.locator(waitFor).first().waitFor()
}
const button = (name) => page.getByRole('button', { name, exact: true }).first()
const pane = page.locator('article.practice')
const list = page.locator('.listItems')
const scroll = (locator) => locator.evaluate((el) => el.scrollTop)
const checkSize = async (label) => {
  const report = await page.evaluate(() => {
    const bad = [
      '.top > .wrap',
      'main',
      'nav',
      '.practice',
      '.listItems',
      '.library',
      '.walk',
      '.choice',
      '.filtersPanel',
      '.toolbar',
      '.shelfHead',
    ].flatMap((s) =>
      [...document.querySelectorAll(s)]
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        .map((el) => s + ' ' + el.scrollWidth + '/' + el.clientWidth),
    )
    if (document.documentElement.scrollWidth > innerWidth + 1)
      bad.push('document ' + document.documentElement.scrollWidth)
    const bar = document.querySelector('nav').getBoundingClientRect()
    if (innerWidth <= 900 && Math.abs(bar.bottom - innerHeight) > 1)
      bad.push('dock position')
    const support = document.querySelector('nav .coffee')
    if (
      !support.getClientRects().length ||
      support.href !== 'https://buymeacoffee.com/anubhav_mishra'
    )
      bad.push('support link')
    return bad
  })
  if (report.length) errors.push(label + ' ' + report.join(', '))
}
try {
  await go('progress')
  await page.getByText('Available offline', { exact: true }).waitFor()
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  console.log(
    'Precached',
    await page.evaluate(
      async () =>
        (await (await caches.open((await caches.keys())[0])).keys()).length,
    ),
    'assets',
  )
  // First visit to a domain after disconnecting must load its code and all lesson content.
  await context.setOffline(true)
  await page.reload()
  await go('matrix/m17-10', '.queueLab')
  const playPosition = () =>
    page
      .locator('.track .advance')
      .evaluate((el) => el.getAnimations()[0].currentTime)
  const controlsTop = async () =>
    (await page.locator('.transport').boundingBox()).y
  await button('Play').click()
  const top = await controlsTop()
  await page.waitForTimeout(730)
  await button('Pause').click()
  await page.waitForTimeout(120)
  const paused = await playPosition()
  assert(paused > 0)
  await page.waitForTimeout(300)
  assert.equal(await playPosition(), paused)
  await button('Play').click()
  await page.waitForTimeout(150)
  assert((await playPosition()) > paused)
  await page
    .getByText('Step 2 of 3', { exact: true })
    .waitFor({ timeout: 15000 })
  assert.equal(await controlsTop(), top)
  await button('Step').click()
  assert.equal(await controlsTop(), top)
  await button('Replay').click()
  await button('Pause').click()
  const tick = async (times) => {
    for (let i = 0; i < times; i++) await button('+1 second').click()
  }
  await tick(5)
  assert.match(
    await page.locator('.queueLab output').innerText(),
    /20 \/ 20 queued/,
  )
  await page.locator('.queueLab select').first().selectOption('8')
  await tick(1)
  await page.locator('.queueLab select').first().selectOption('6')
  await tick(10)
  assert.match(
    await page.locator('.queueLab output').innerText(),
    /0 \/ 20 queued/,
  )
  await page.locator('.response textarea').fill('Slow admission to six.')
  await button('Mark practiced').click()
  await page.reload()
  await page.locator('.walk').waitFor()
  assert.equal(
    await page.locator('.response textarea').inputValue(),
    'Slow admission to six.',
  )
  await button('Practiced · undo').click()
  console.log('Offline queue, animation, practice and draft reload passed')
  await context.setOffline(false)
  await page.goto(base + '#/matrix/m01-1')
  await page.reload()
  await page.locator('.walk').waitFor()
  await page.waitForTimeout(310)
  await shot('matrix')
  const listStart = await scroll(list)
  await pane.evaluate((el) => (el.scrollTop = el.scrollHeight))
  assert((await scroll(pane)) > 0)
  assert.equal(await scroll(list), listStart)
  const pos = await scroll(pane)
  await list.evaluate((el) => (el.scrollTop = 1200))
  assert.equal(await scroll(pane), pos)
  assert.equal(await page.evaluate(() => window.scrollY), 0)
  const visibleRow = await list.evaluate(
    (el) =>
      [...el.querySelectorAll('a')].find(
        (a) =>
          a.getBoundingClientRect().top > el.getBoundingClientRect().top + 20,
      ).hash,
  )
  await page.locator('.listItems a[href="' + visibleRow + '"]').click()
  await page.waitForURL('**/' + visibleRow)
  await page.locator('.walk').waitFor()
  assert.equal(await scroll(list), 1200)
  assert.equal(await scroll(pane), 0)
  await page.goBack()
  await page.locator('[data-topic="m01-1"] .walk').waitFor()
  await page.goForward()
  await page
    .locator('[data-topic="' + visibleRow.split('/').at(-1) + '"] .walk')
    .waitFor()
  const search = page.getByRole('searchbox', { name: 'Search practice' })
  await search.fill('abcnoresult123')
  await page.locator('.listItems p').waitFor()
  assert(await button('Random').isDisabled())
  await button('Clear filters').click()
  await search.fill('Backpressure')
  assert.equal(await page.locator('.listItems a').count(), 2)
  await button('Random').click()
  await page.locator('.listItems [aria-current]').waitFor()
  assert.equal(await search.inputValue(), 'Backpressure')
  await button('Clear filters').click()
  await go('matrix/m46-14', '.transfer')
  assert.equal(
    await page.getByRole('link', { name: 'Next topic →' }).count(),
    0,
  )
  await page.locator('.choice').first().click()
  await page.locator('.solution summary').click()
  await page.locator('.decision').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await shot('feedback')
  await go('interviews/q5', '.response')
  await button('Start 35 min mock').click()
  await page.locator('.response textarea').fill('My design')
  await page.locator('.practice details').first().locator('summary').click()
  await go('progress')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button('Export JSON').click(),
  ])
  const data = JSON.parse(readFileSync(await download.path(), 'utf8'))
  assert.equal(data.practice['m17-10'], 'Slow admission to six.')
  assert.equal(data.practice.q5, 'My design')
  assert(data.cards['m17-10'])
  page.once('dialog', (d) => d.accept())
  await page.locator('#restore').setInputFiles(await download.path())
  await page.getByText('Backup imported.').waitFor()
  await go('interviews/q5', '.response')
  assert.equal(
    await page.locator('.response textarea').inputValue(),
    'My design',
  )
  console.log(
    'Independent scrolling, filters, history, interviews and backup round trip passed',
  )
  await page.keyboard.press('Control+k')
  await page.locator('dialog[open] input').fill('Backpressure')
  await page.keyboard.press('Enter')
  await page.locator('.queueLab').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await go('matrix/m01-1', '.walk')
  await page.waitForTimeout(330)
  await shot('mobile')
  await button('More').focus()
  await page.keyboard.press('Enter')
  await page.locator('.moreDialog[open]').waitFor()
  await page.keyboard.press('Escape')
  assert(await button('More').evaluate((el) => document.activeElement === el))
  await button('Topics').click()
  await search.fill('architecture styles')
  await page.locator('.listItems a').first().click()
  await page.locator('[data-topic=m03-1] .walk').waitFor()
  await button('Topics').click()
  assert.equal(await search.inputValue(), 'architecture styles')
  await button('Clear filters').click()
  await page.keyboard.press('Escape')
  await page.locator('.walk').waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.transcript[open]').waitFor()
  assert.equal(await page.locator('.playCase').count(), 0)
  await button('Step').click()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await go('progress')
  await page.getByLabel('Enable animations').uncheck()
  await go('matrix/m01-1', '.transcript[open]')
  assert.equal(await page.locator('.playCase').count(), 0)
  await go('progress')
  await page.getByLabel('Enable animations').check()
  await go('matrix/m01-1', '.walk')
  await page.locator('.top .tools button.icon').click()
  await page.waitForTimeout(320)
  await shot('mobile-dark')
  await page.locator('.top .tools button.icon').click()
  console.log(
    'Keyboard search, mobile picker, menu dismissal and both motion preferences passed',
  )
  await go('matrix/m17-2', '.latencyPlot')
  await page.locator('.queueLab input').first().focus()
  await page.keyboard.press('End')
  assert.match(
    await page.locator('.queueLab output').innerText(),
    /Rank 100 takes 2000 ms/,
  )
  await go('matrix/m46-10', '.costBar')
  await page.locator('.queueLab input').first().focus()
  await page.keyboard.press('Home')
  assert.match(
    await page.locator('.queueLab output').innerText(),
    /Manual work saves 52 hours/,
  )
  for (const [id, e] of Object.entries(experiments)) {
    await go('matrix/' + id, '[data-topic="' + id + '"] .comparison')
    const slider = page.locator('.comparison input')
    const [min, start, max] = e.range
    for (const [key, n] of [
      ['Home', min],
      ['End', max],
      ['Reset', start],
    ]) {
      if (key === 'Reset') await button('Reset example').click()
      else await slider.press(key)
      assert.equal(await slider.inputValue(), String(n), id)
      assert.equal(
        await page.locator('.comparison output').textContent(),
        e.explain(n, ...e.measure(n)),
        id,
      )
      await checkSize(id + ' ' + key)
    }
    if (id === 'm17-6') {
      await page.locator('.comparison').scrollIntoViewIfNeeded()
      await page.waitForTimeout(420)
      await shot('comparison')
    }
  }
  console.log('Interactive comparisons passed', Object.keys(experiments).length)
  await go('playground/hld', '.canvas')
  await button('Fit diagram').click()
  assert(
    await page
      .locator('.canvas')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  )
  const block = page.locator('.canvas g[role=button]').first()
  await block.focus()
  const before = await block.getAttribute('transform')
  await page.keyboard.press('ArrowRight')
  assert.notEqual(await block.getAttribute('transform'), before)
  await button('Undo').click()
  assert.equal(await block.getAttribute('transform'), before)
  await button('Run simulation →').click()
  await button('Play trace').click()
  await button('Pause trace').click()
  await page.getByLabel('Simulation second').focus()
  await page.keyboard.press('End')
  assert.match(await page.locator('.playhead').innerText(), /59–60 s/)
  await go('labs/seat', '.sim')
  await checkSize('Lab controls')
  const touch = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  })
  try {
    const phone = await touch.newPage()
    phone.setDefaultTimeout(5000)
    await phone.goto(base + '#/matrix/m01-1')
    await phone.locator('.lessonLead .term').first().tap()
    await phone.locator('.bubble a').tap()
    await phone.waitForURL('**/#/glossary/*')
    await phone.getByRole('link', { name: 'Matrix', exact: true }).tap()
    await phone.locator('.catalogToggle').tap()
    await phone.locator('.listItems a').nth(2).tap()
    await phone.locator('[data-topic=m01-3] .walk').waitFor()
    await phone.locator('.response textarea').fill('Touch draft')
    await phone.setViewportSize({ width: 390, height: 430 })
    await phone.locator('.response textarea').scrollIntoViewIfNeeded()
    const [field, dock] = await Promise.all([
      phone.locator('.response textarea').boundingBox(),
      phone.locator('nav').boundingBox(),
    ])
    assert(field.y + field.height <= dock.y, 'bottom dock covers draft')
    await phone.setViewportSize({ width: 844, height: 390 })
    await phone.locator('.top .more').tap()
    await phone.locator('.moreDialog a[href="#/notebook"]').tap()
    await phone.getByRole('button', { name: 'Practice', exact: true }).tap()
    await phone.getByText('Touch draft').waitFor()
  } finally {
    await touch.close()
  }
  console.log(
    'Quantitative labs, keyboard drawing, trace playback, touch, keyboard-sized viewport and landscape passed',
  )
  const routes = [
    '',
    'start/0',
    'start/4',
    'lesson/1-1',
    'lesson/16-1',
    'lesson/18-7',
    'matrix/m01-1',
    'matrix/m17-10',
    'interviews/q5',
    'playground/hld',
    'labs',
    'labs/seat',
    'flashcards',
    'notebook',
    'glossary',
    'challenge',
    'progress',
  ]
  for (const dark of [false, true]) {
    if (dark) await page.locator('.top .tools button.icon').click()
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [768, 1024],
      [844, 390],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      for (const route of routes) {
        await go(route, route.startsWith('matrix/') ? '.walk' : 'main')
        await checkSize([dark ? 'dark' : 'light', width, route].join(' '))
        if (!dark && route === '' && width === 1440) {
          await page.waitForTimeout(300)
          await shot('home')
        }
      }
    }
  }
  console.log('Responsive route checks', routes.length * 12, errors)
  for (const width of [
    360, 640, 840, 900, 901, 940, 975, 976, 1090, 1110, 1111, 1210, 1270, 1271,
  ]) {
    await page.setViewportSize({ width, height: 800 })
    await checkSize('Breakpoint ' + width)
  }
  await page.setViewportSize({ width: 720, height: 450 })
  await go('matrix/m01-1', '.walk')
  await checkSize('200% equivalent viewport')
  await page.setViewportSize(
    narrow ? { width: 320, height: 640 } : { width: 1440, height: 900 },
  )
  // Exercise the actual rendered controls for every ID, including never-visited packs.
  await context.setOffline(true)
  await page.reload()
  if (process.argv.includes('--layout-only')) {
    assert.deepEqual(errors, [])
    console.log('Browser layout checks passed.')
  } else {
    const files = readdirSync('src/cases')
      .filter((f) => f.endsWith('.txt'))
      .sort()
    let count = 0
    for (const file of files) {
      const cases = parseCases(readFileSync('src/cases/' + file, 'utf8'))
      for (const c of cases) {
        const options = choices(c)
        await page.evaluate(
          async ({ c, options, prior }) => {
            const check = (ok, label) => {
              if (!ok) throw Error(c.id + ' ' + label)
            }
            location.hash = '#/matrix/' + c.id
            const selector = '[data-topic="' + c.id + '"] '
            const wait = async (fn) => {
              const end = performance.now() + 4000
              while (!fn()) {
                if (performance.now() > end)
                  throw Error(c.id + ' waiting for ' + fn.toString())
                await new Promise((r) => setTimeout(r, 8))
              }
            }
            const get = (s) => document.querySelector(selector + s)
            await wait(() => get('.transfer'))
            check(get('.lessonLead').textContent === c.intro, 'introduction')
            check(get('.problem').textContent === c.problem, 'example')
            for (const id of prior) {
              check(
                get('.basics a[href="#/matrix/' + id + '"]'),
                'prerequisite ' + id,
              )
            }
            for (let i = 0; i < 3; i++) {
              get('.stations button:nth-of-type(' + (i + 1) + ')').click()
              await wait(
                () =>
                  get('.frame [aria-hidden=false] p').textContent ===
                  c.steps[i].detail,
              )
            }
            get('.sequence summary').click()
            const order = [
              ...document.querySelectorAll(selector + '.orderChoices button'),
            ].filter((b) => b.closest('.sequence'))
            for (const step of c.steps) {
              order.find((b) => b.textContent === step.label).click()
              await Promise.resolve()
            }
            check(
              get('.sequence [role=status]').textContent.includes(
                'Sequence complete',
              ),
              'ordering',
            )
            get('.exerciseActions button').click()
            await wait(() => get('.hint'))
            for (const correct of [false, true]) {
              const i = options.findIndex((o) => o.correct === correct)
              get('.choice:nth-child(' + (i + 1) + ')').click()
              await wait(
                () => get('.feedback p')?.textContent === options[i].feedback,
              )
              get('.solution summary').click()
              check(
                get('.solution').textContent.includes(correct ? c.risk : c.why),
                'worked solution',
              )
              get('.exerciseActions button:last-child').click()
              await wait(() => !get('.feedback'))
            }
            get('.transfer summary').click()
            check(
              get('.transfer details p').textContent === c.answer,
              'transfer answer',
            )
            check(get('.transfer textarea').maxLength === 12000, 'draft')
            check(
              get('.walk').scrollWidth <= get('.walk').clientWidth + 1,
              'overflow',
            )
            check(
              document.documentElement.scrollWidth <= innerWidth + 1,
              'document overflow',
            )
            for (const button of document.querySelectorAll(
              selector + '.choice, ' + selector + '.stations button',
            )) {
              check(
                button.scrollWidth <= button.clientWidth + 1,
                'clipped choice or step ' + button.textContent,
              )
            }
          },
          { c, options, prior: buildingBlocks(c.id) },
        )
        count++
      }
      console.log('Offline domain', file.slice(0, 2), count)
    }
    assert.equal(count, 545)
    assert.deepEqual(errors, [])
    console.log(
      'All 545 topics passed in the offline browser at',
      page.viewportSize().width,
      'px.',
    )
  }
} finally {
  await browser.close()
  await server.close()
}
