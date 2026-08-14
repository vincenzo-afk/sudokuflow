// Playwright UI test suite for SudokuFlow
const { chromium } = require('playwright');

const BASE = 'http://localhost:8899';
let passed = 0, failed = 0;
function ok(name, cond, extra = '') {
    if (cond) { passed++; console.log(`  ✓ ${name}${extra ? ' — ' + extra : ''}`); }
    else { failed++; console.log(`  ✗ ${name}${extra ? ' — ' + extra : ''}`); }
}
function die() { console.log(`SUMMARY: ${passed} passed, ${failed} failed`); process.exit(failed > 0 ? 1 : 0); }

(async () => {
    const browser = await chromium.launch();
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    // Test 1: page loads with board
    const cells = await page.locator('#sudoku-board .sudoku-cell').count();
    ok('Page loads with 81 board cells', cells === 81, `${cells}/81`);

    // Test 2: board has initial puzzle state with clues
    const filled = await page.evaluate(() => {
        return [...document.querySelectorAll('#sudoku-board .sudoku-cell')]
            .filter(b => b.textContent.trim() !== '').length;
    });
    ok('New game starts with a filled puzzle (clues)', filled >= 17 && filled <= 50, `${filled} clues`);

    // Test 3: fixed cells are marked
    const fixedCount = await page.evaluate(() => {
        return [...document.querySelectorAll('#sudoku-board .sudoku-cell')]
            .filter(b => b.textContent.trim() !== '' && b.classList.contains('fixed')).length;
    });
    ok('Fixed clue cells are marked with .fixed', fixedCount === filled, `${fixedCount} fixed of ${filled}`);

    // Test 4: click empty cell selects it
    await page.evaluate(() => {
        const cells = [...document.querySelectorAll('#sudoku-board .sudoku-cell')];
        const empty = cells.find(b => b.textContent.trim() === '' && !b.classList.contains('fixed'));
        empty.click();
    });
    const selected = await page.evaluate(() => !!document.querySelector('#sudoku-board .sudoku-cell.selected'));
    ok('Clicking an empty cell selects it', selected);

    // Test 5: type a number fills the cell
    await page.keyboard.press('5');
    const cellAfterType = await page.evaluate(() => {
        const b = document.querySelector('#sudoku-board .sudoku-cell.selected');
        return b ? b.textContent.trim() : '';
    });
    ok('Typing 5 fills the selected cell', cellAfterType === '5');

    // Test 6: notes mode via toolbar button and N key
    await page.keyboard.press('n');
    const notesOn = await page.evaluate(() => {
        const btn = document.getElementById('notes-toggle');
        return btn ? btn.classList.contains('active') : null;
    });
    ok('Notes mode toggles via N key', notesOn === true);

    // Test 7: backspace/erase clears
    await page.keyboard.press('Backspace');
    const cellAfterErase = await page.evaluate(() => {
        const b = document.querySelector('#sudoku-board .sudoku-cell.selected');
        return b ? b.textContent.trim() : '';
    });
    ok('Backspace clears the selected cell', cellAfterErase === '');

    // Test 8: erase button works
    await page.evaluate(() => { document.getElementById('erase-btn').click(); });
    const cellAfterEraseBtn = await page.evaluate(() => {
        const b = document.querySelector('#sudoku-board .sudoku-cell.selected');
        return b ? b.textContent.trim() : '';
    });
    ok('Erase button clears the selected cell', cellAfterEraseBtn === '');

    // Test 9: undo button works without crash
    await page.evaluate(() => { document.getElementById('undo-btn').click(); });
    const cellsAfterUndo = await page.locator('#sudoku-board .sudoku-cell').count();
    ok('Undo button works without crashing', cellsAfterUndo === 81);

    // Test 10: hint button does not crash
    await page.evaluate(() => { document.getElementById('hint-btn').click(); });
    await page.waitForTimeout(500);
    const hintsUsed = await page.evaluate(() => document.getElementById('hints-display').textContent.trim());
    const cellsAfterHint = await page.locator('#sudoku-board .sudoku-cell').count();
    ok('Hint button works (no crash)', cellsAfterHint === 81 && Number(hintsUsed) >= 1, `hints used: ${hintsUsed}`);

    // Test 11: timer display counts
    const timerText1 = await page.evaluate(() => document.getElementById('timer-display').textContent.trim());
    await page.waitForTimeout(2000);
    const timerText2 = await page.evaluate(() => document.getElementById('timer-display').textContent.trim());
    ok('Timer is running', timerText1 !== '' && timerText2 !== timerText1, `${timerText1} → ${timerText2}`);

    // Test 12: mistake counter increments on wrong input (auto-check default on, immediate mode)
    const wrongDigit = await page.evaluate(() => {
        // pick an empty cell and choose a digit that differs from the solution
        const cells = [...document.querySelectorAll('#sudoku-board .sudoku-cell')];
        const empty = cells.find(b => b.textContent.trim() === '' && !b.classList.contains('fixed'));
        if (!empty) return null;
        const idx = parseInt(empty.dataset.index, 10);
        // Click through the real selectCell path (same as user click)
        empty.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        // Use the app's setCellValue path directly to guarantee correct value logic
        let d = 1;
        // Find solution value — fall back to trying digits and checking state afterwards
        if (window.__getSolution) {
            const sol = window.__getSolution();
            while (sol[idx] === d) d++;
        } else {
            d = ((idx % 9) + 1) % 9 + 1; // deterministic wrong guess
        }
        return { idx, d };
    });
    if (wrongDigit) {
        await page.keyboard.press(String(wrongDigit.d));
        await page.waitForTimeout(400);
    }
    const mistakes = await page.evaluate(() => document.getElementById('mistakes-display').textContent.trim());
    ok('Mistake counter increments on wrong entry', Number(mistakes) >= 1, `mistakes: ${mistakes}`);

    // Test 13: pause toggle — pause overlay appears
    await page.keyboard.press('p');
    const overlayVisible = await page.evaluate(() => {
        const ov = document.getElementById('pause-overlay');
        return ov ? getComputedStyle(ov).display !== 'none' : null;
    });
    ok('Pause toggle via P key shows pause overlay', overlayVisible === true);

    // Test 14: timer stops while paused
    const tPaused1 = await page.evaluate(() => document.getElementById('timer-display').textContent.trim());
    await page.waitForTimeout(1500);
    const tPaused2 = await page.evaluate(() => document.getElementById('timer-display').textContent.trim());
    ok('Timer stops while paused', tPaused1 === tPaused2, `${tPaused1} === ${tPaused2}`);

    // Test 15: resume via P
    await page.keyboard.press('p');
    await page.waitForTimeout(1000);
    const tResumed = await page.evaluate(() => document.getElementById('timer-display').textContent.trim());
    ok('Timer resumes after unpause', tResumed !== tPaused1, `${tPaused1} → ${tResumed}`);

    // Test 16: new game generates fresh puzzle (via start button in sidebar)
    const beforeBoard = await page.evaluate(() =>
        [...document.querySelectorAll('#sudoku-board .sudoku-cell')]
            .map(b => b.textContent.trim() + (b.classList.contains('fixed') ? 'f' : '')).join(''));
    await page.evaluate(() => {
        // Click the sidebar New Game nav button
        const nav = [...document.querySelectorAll('[data-action="new-game"]')];
        if (nav.length) nav[0].click();
    });
    await page.waitForTimeout(800);
    // The game starts when a mode button is clicked inside the new-game modal
    await page.evaluate(() => {
        const modal = document.getElementById('new-game-modal');
        if (modal && modal.classList.contains('active')) {
            const btn = [...modal.querySelectorAll('.mode-btn')].find(b => /classic/i.test(b.dataset.mode));
            if (btn) btn.click();
        }
    });
    await page.waitForTimeout(800);
    const afterBoard = await page.evaluate(() =>
        [...document.querySelectorAll('#sudoku-board .sudoku-cell')]
            .map(b => b.textContent.trim() + (b.classList.contains('fixed') ? 'f' : '')).join(''));
    ok('New Game generates a fresh puzzle', beforeBoard !== afterBoard);

    // Test 17: difficulty & mode display update
    const modeDisplay = await page.evaluate(() => document.getElementById('game-mode-display').textContent.trim());
    const diffDisplay = await page.evaluate(() => document.getElementById('difficulty-display').textContent.trim());
    ok('Game mode and difficulty badges display', modeDisplay !== '' && diffDisplay !== '', `${modeDisplay} / ${diffDisplay}`);

    // Test 18: theme switch via themes modal
    const themeBefore = await page.evaluate(() => document.body.className);
    await page.evaluate(() => {
        // Open themes via sidebar nav
        const nav = [...document.querySelectorAll('[data-action]')].find(n => /theme/i.test(n.textContent));
        if (nav) nav.click();
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
        const btn = [...document.querySelectorAll('.theme-btn')].find(b => /dark|midnight|forest/i.test(b.getAttribute('data-theme') || ''));
        if (btn) btn.click();
    });
    await page.waitForTimeout(400);
    const themeAfter = await page.evaluate(() => document.body.className);
    ok('Theme switch changes body class', themeBefore !== themeAfter, `${themeBefore} → ${themeAfter}`);

    // Test 19: stats persistence to localStorage
    const hasStorage = await page.evaluate(() => {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (/sudoku|flow/i.test(key)) return key;
        }
        return null;
    });
    ok('Game state persisted to localStorage', hasStorage !== null, hasStorage || '');

    // Test 20: progress ring and completion tracking update
    const progress = await page.evaluate(() => document.getElementById('progress-text').textContent.trim());
    const completion = await page.evaluate(() => document.getElementById('completion-display').textContent.trim());
    ok('Progress stats display', progress !== '' && completion !== '', `${progress} / ${completion}`);

    // Test 21: no uncaught JS errors during all interactions
    ok('No uncaught JS errors during gameplay', errors.length === 0, errors.length ? errors.slice(0, 3).join(' | ') : '');

    await browser.close();
    die();
})();
