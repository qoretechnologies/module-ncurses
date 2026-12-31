// Copyright 2026 Qore Technologies, s.r.o. SPDX-License-Identifier: MIT

// Each page owns one story through disposal. Stop assigning stories on failure,
// but let outstanding writes settle before the caller publishes a partial run.
export async function captureCases(cases, pages, capture, manifest, report) {
  const results = cases.map(() => ({ entries: [], changes: [] }));
  const pending = cases.entries();
  let failure;
  async function work(page) {
    try {
      for (const [index, item] of pending) {
        if (failure) { return; }
        await capture(page, item, results[index]);
      }
    } catch (error) {
      failure ??= { error };
    }
  }
  await Promise.all(pages.map(work));
  for (const result of results) {
    manifest.entries.push(...result.entries);
    report.push(...result.changes);
  }
  if (failure) { throw failure.error; }
}
