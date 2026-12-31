// Copyright 2026 Qore Technologies, s.r.o. SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { captureCases } from '../capture.mjs';

test('a free page takes the next story while output retains matrix and checkpoint order', async () => {
  const first = Promise.withResolvers();
  const started = [], manifest = { entries: [] }, report = [];
  const run = captureCases(['a', 'b', 'c'], [1, 2], async (page, story, result) => {
    started.push([page, story]);
    if (story === 'a') { await first.promise; }
    result.entries.push(story + '.mounted', story + '.step');
    result.changes.push(story);
  }, manifest, report);
  await Promise.resolve();
  first.resolve();
  await run;
  assert.deepEqual(started, [[1, 'a'], [2, 'b'], [2, 'c']]);
  assert.deepEqual(manifest.entries, ['a.mounted', 'a.step', 'b.mounted', 'b.step', 'c.mounted', 'c.step']);
  assert.deepEqual(report, ['a', 'b', 'c']);
});

test('failure stops new captures and drains pending writes before returning partial evidence', async () => {
  const pending = Promise.withResolvers();
  const started = [], manifest = { entries: [] }, report = [];
  const run = captureCases(['a', 'b', 'c'], [1, 2], async (page, story, result) => {
    started.push(story);
    if (story === 'b') { throw new Error('failed capture'); }
    await pending.promise;
    result.entries.push(story);
  }, manifest, report);
  await Promise.resolve();
  pending.resolve();
  await assert.rejects(run, /failed capture/);
  assert.deepEqual(started, ['a', 'b']);
  assert.deepEqual(manifest.entries, ['a']);
});
