# Widget interaction and visual review — November 2026

Copyright 2026 Qore Technologies, s.r.o.

Reviewer: Codex, using native PTY interaction, browser keyboard/paste/mouse input,
composed-frame inspection and rendered-image inspection. This is an agent review,
not a human participant study. Automated state assertions support the observations;
they do not establish subjective usability by themselves.

Scope: all 27 concrete public widgets and their shared Widget, PanelWidget and
ScrollableWidget behavior. The executable catalog covers default, empty, focused,
selected, disabled, invalid, loading, Unicode/long-content and constrained states
where applicable. Its explicit N/A reasons remain the source of truth. All 25
interactive widgets have mouse scenarios; Label and StatusBar are read-only. Every
registered checkpoint runs in color and monochrome; each default additionally runs
at 4×12, 24×80 and 32×120. Constrained stories start at a usable compact 8×40,
shrink to the 4×12 stress size, recover, perform a meaningful interaction and restore
the original geometry while preserving the result. Stress sizes are not a recommended
minimum: a useful visible prefix or editing caret, bounded rendering and recovery
are required; simultaneous display of all content is not possible there.

The checked-in [baseline manifest](../review/baselines/manifest.json) identifies the
exact artifact set, geometry/configuration, browser/font versions, hashes and this
review's acceptance digest. Each PNG has a neighboring `.json.gz` artifact with the
full native cell/attribute/cursor/focus/scroll state. The
[review instructions](../review/README.md) reproduce baseline/current/diff reports.
The current capture contains 1,388 checkpoints from 213 stories. It retains all
1,358 keys from the preceding widget follow-up and adds 30 checkpoints for the
actual qrepl application. Fourteen existing popup checkpoints change to keep the
source/caret visible and show the shared Qore completion metadata; the other 1,344
match exactly. All 2,776 current artifact hashes were verified before acceptance.
The prior Forms/Progress/Table/TextChart follow-up added 14 checkpoints and changed
209 existing checkpoints; the observations below retain that review evidence.
Native state assertions and rendered-image inspection precede explicit acceptance.

## Findings and disposition

- [#5631](https://github.com/qoretechnologies/qore/issues/5631): qrepl now consumes
  reusable `EditorAssistance`, `BackgroundTask`, `Dialogs`, centered-panel sizing,
  adaptive status segments and the optional `NcursesQore::CodeSupport` adapter.
  General editor/workflow APIs do not depend on the Qore evaluator.
  - The real application is embedded in five executable stories: evaluation,
    completion, error recovery, a constrained viewport and file workflows. These
    run the same `bin/qrepl` implementation through a PTY with its continuous event
    loop, including output arriving between browser commands.
  - Tab opens live-session completion with signatures and exact replacement ranges;
    Escape removes the popup and restores the draft/caret. Source coloring remains
    readable in monochrome. F1 explains keys, F6 switches editor/output, and Alt+F
    opens the File menu without conflicting with word movement.
  - Evaluation runs off the UI thread with one outstanding request. A FIFO-gated
    native-browser test observes streamed output, edits the draft, resizes and
    cancels a quit confirmation while evaluation is still blocked. Releasing the
    gate and joining explicitly proves completion preserves the newer draft.
    Status says Evaluating, Ready, Error or Paused with an unread count; narrow
    layouts prioritize state over secondary hints. There is no cancellation claim:
    “Finish and quit” waits for the running evaluator before exit.
  - Save uses a labeled, validated filename form and overwrite confirmation. Load
    uses the shared file browser. Mouse/keyboard field behavior, cancel/focus
    restoration, ordinary-file activation, Unicode paths and actual save/load
    are covered by the controller and application tests. The upstream backend's
    missing-terminator export defect was separately authorized for correction in
    Qore; module tests also exercise complete source on the existing backend.
  - All 30 new captures (24 distinct images) and all 14 changed existing captures
    (eight distinct images) were inspected in color and monochrome. The 4×12
    stress story keeps the editing line or Paused state visible; it does not claim
    simultaneous access to every menu/status label at that size. The filename
    prompt keeps its label/help/value/actions grouped and restores the draft on
    cancel. A browser keyboard review of the actual completion story confirmed
    opening, legible selection/documentation and a visible source line.

- [#5629](https://github.com/qoretechnologies/qore/issues/5629): user review found
  weak progress emphasis, table headers resembling selection, and an unexplained
  ASCII chart ramp. The compact chart also needed an explicitly larger view.
  - Progress now uses semantic state colors, bold filled bar segments and exact
    counts, dim remaining segments/timestamps, and a distinct focused action.
    Explicit state words and bar characters preserve meaning in monochrome.
    Native tests cover all lifecycle states, focus/availability invalidation and
    ANSI-free `getStatusLines()`; browser input starts, cancels and retries work.
  - Tables use bold underlined cyan headers, separate from reverse-video selection.
    Focus adds emphasis to selection and disabled rows are dim. Keyboard End,
    mouse selection, shrink and recovery preserve the selected row.
  - Charts default to Unicode bars with explicit min/max and missing-sample legends;
    the ASCII story explains its complete intensity ramp. The Expanded story uses
    `setChartHeight(6)` and wider bars. Height supports 1–64 rows, with eight vertical
    sublevels per Unicode row and whole-row ASCII bars. Heights normalize the
    snapshot minimum to maximum, with constant samples at mid-height; this is not
    a zero-baseline chart. Missing values keep gaps, narrow views retain endpoints
    when possible, and wider bars never interpolate additional samples.
  - All 166 Progress/Table/TextChart captures (69 distinct images) were inspected,
    including color/monochrome, disabled, empty, Unicode, mouse and constrained
    states. Expanded bars and the gap marker are legible; narrow views scroll the
    summary/legend and recover on resize. The complete capture changes 151 existing
    checkpoints and adds eight chart checkpoints relative to the accepted form
    set; all 64 form captures and the other 1,135 checkpoints still match exactly.
    Native boundary tests cover zero/tiny widths, 64-row scrolling, invalid heights,
    finite extremes, constant data and gaps. Browser input reviews compact, ASCII
    and expanded charts in both color modes, including scroll and resize recovery.
  - PR review found that chart restyling replaced stable line identities and reset
    a scrolled viewport. Same-size updates now preserve those identities. A failing
    regression was reproduced, then passed for compact/64-row charts, direct and
    inherited availability changes, expanded glyph-mode switches and both color
    modes. Explicit snapshot replacement still returns to the summary.
- [#5628](https://github.com/qoretechnologies/qore/issues/5628): user review found
  that the form's label/value/help sequence looked like unrelated plain lines, and
  clicking a label or description did not focus its value. The earlier Form
  acceptance checked adjacency and reachability without establishing clear grouping.
  - Fields now show bold cyan headings, short help, any explicit red `Error:` text,
    then the value, with a blank row between fields. Text values have brackets even
    when empty; multiline values have side rails. A leading `>` identifies the
    focused field, and read-only fields have an explicit label. Color is supported
    by order, spacing, weight, boundaries and text cues in monochrome.
  - Clicking a label, description or error focuses the associated control through
    the existing scoped dispatcher without modifying the value, moving its retained
    caret or toggling a checkbox. Tests cover wrapped/scrolled targets, invalid
    drafts, unavailable controls, pending schema replacement and synchronization
    failure. The mouse story includes heading/help focus and checkbox focus before
    the actual toggle, replayed through browser mouse input.
  - PR review found three synchronization boundaries missed by the initial tests.
    Metadata refresh now lays out and invalidates the owning form even when focus
    is unchanged or a schema replacement detaches the clicked label. Application
    disabling is tracked independently of the form's read-only/submission gate,
    including changes while submission is running. Regressions cover pending errors,
    replacement without focus and all four control adapter classes across cancellation.
    Disabling or re-enabling an unfocused control also invalidates its heading and
    value boundaries; availability-cache regressions verify both transitions in
    color and monochrome without moving focus.
  - Compact scrolling reveals the whole field group. Oversized groups prioritize a
    control row and label, then error/help; clipped metadata shows an ellipsis and
    returns after resizing. A one-row stress viewport prioritizes editing and cannot
    show a separate heading. The compact form still reaches Submit through Tab and
    preserves the typed values. Native geometry tests include zero area, 1/2/4/8/16
    rows, narrow columns, password masking, Unicode, multiline and choice controls.
  - All 64 form captures were inspected across default/empty/focused/disabled/invalid/
    loading/Unicode/constrained/mouse states, including color and monochrome. Browser
    review confirmed metadata clicks, retained drafts, checkbox focus versus toggle,
    validation correction, compact submission and resize recovery. The normal-size
    heading/help/value groups remain distinguishable without color; stress views
    retain a bounded input and identify truncated metadata.
  - References: [Charm Huh](https://github.com/charmbracelet/huh) and its
    [title/description/input rendering](https://github.com/charmbracelet/huh/blob/main/field_input.go),
    [GOV.UK label/hint/input guidance](https://design-system.service.gov.uk/components/text-input/),
    and [proximity](https://lawsofux.com/law-of-proximity/). These inform the concrete
    grouping and mouse-focus criteria; they do not establish usability by themselves.
- [#5625](https://github.com/qoretechnologies/qore/issues/5625): user review exposed
  gaps in the earlier acceptance. The disconnected DOM borders, button's invisible
  activation result, submit-locked choice demo and enabled-only compact checks were
  insufficient. All 27 families were reviewed again in color and monochrome at
  default and compact sizes. Actual browser input now exercises every default,
  mouse and constrained story, including restored state after resize.
  - Choice titles are bold cyan, descriptions indented on separate lines, and
    recommendations bold green. Spacing, selection marks and title-only reverse
    emphasis retain this hierarchy without color. The default permits repeated
    selection; the separate Submit story explains its one-shot operation and reset.
  - Buttons show their held press and cancel on outside release, loss of capture or
    availability. Keyboard activation is immediate. The preview fixture displays a
    persistent completion count. Ordinary defaults use readable labels; Unicode
    stress data is confined to explicitly named stress scenarios and variants.
  - Continuous terminal box glyphs are rendered with the pinned xterm WebGL addon.
    Full-width docked examples omit outer side edges; floating overlays retain full
    frames. Explicit edge masks separate border insets from caller padding. The
    browser regression checks adjacent vertical border pixels as well as native cells.
  - Compact file browsing shows one active pane below 48 content columns; F7 switches
    files/preview and widening restores the split without losing selection. Dialogs
    remove decorative message padding when needed, preserving wrapped text and
    actions. Form Tab navigation reveals Submit and completes the compact workflow.
    File previews explain the unselected and empty-file states; the compact story
    switches back to Files, chooses the sample and then displays its actual preview.
  - CodeView and the code-editor story use real AstParser syntax spans. F8 offers
    QoreRepl symbol completion, documentation and call hints; acceptance and undo
    preserve the draft. This is provider-based language assistance, not a project-wide
    language server. Read-only code remains navigable without color.
  - Story controls expose live selection, activation and operation results, focus,
    usable size presets and recovery from stress sizes. Manual input invalidates the
    scripted next checkpoint as soon as input is accepted, before its rendered
    frame arrives. Direct replay requests are rejected until reset too; held-render
    regressions cover both input/reset orderings to prevent a misleading mixed replay.
  - Fast native mouse input could lose a release when ncurses queued several mouse
    reports behind one KEY_MOUSE notification. Reading the remaining native queue
    before the next key fixes the root cause. Raw PTY tests cover following ASCII,
    Unicode, function and Escape keys, outside release, flush and session isolation.
    Capture/provider/popup failure paths also have exception-cleanup regressions.
  - PR review tightened the compact assertion to the reviewed control's clipped
    content rectangle and its own editing caret. Borders/titles and a background
    editor's caret cannot satisfy it. Mid-token completion replaces the complete
    identifier and preserves an existing call parenthesis. Outside primary clicks
    cancel assistance, destroy its panel and continue to the underlying control.
    File previews identify emptiness from a bounded read, including readable
    zero-size-metadata virtual files, and reject unsupported special files.
    Losing an assistance caret anchor during resize now invokes full dismissal,
    removing the panel and modal scope. Native and browser tests open assistance
    before shrinking to 1×1, verify continued editing, and reopen/dismiss after
    recovery; unit tests cover clipped/hidden anchors, cancellation and owner errors.
    The nested variant opens gallery Help over assistance before shrinking. Owned
    modal removal preserves Help and its focus, reconnects the restoration chain,
    and restores editing after Help closes. Both code and standalone assistance
    fixtures cover this path; scope tests also cover active capture, unavailable
    prior focus, ownership cleanup, cursor restoration and callback failures.
    Top-scope removal also completes before a capture-loss callback runs, and
    attempts focus restoration if that callback throws. A held-button regression
    covers both removal APIs and simultaneous restoration failure, preserving the
    original error while keeping the modal stack and subsequent editing usable.
  - Ubuntu's first follow-up capture matched every native state but exposed LCD
    color fringes in the opaque WebGL glyph atlas. Local grayscale/RGB fontconfig
    profiles reproduced the mismatch. An alpha glyph atlas selects grayscale
    coverage while the terminal background remains opaque; a regression compares
    both profiles exactly. Pixel thresholds and semantic assertions are unchanged.
  - The subsequent capture exposed stale outline cursors on empty read-only frames.
    Preserving the WebGL framebuffer retained cursor pixels when blank cells required
    no background-model update. The normal discard-after-presentation mode clears
    them; browser screenshots capture the compositor and require no preserved buffer.
    A cursor-only show/hide regression reproduces the 50-pixel failure and checks
    completely blank hidden-cursor output in color and monochrome.
    The complete recapture changes only 28 empty-state images across eight families
    to remove those outlines; all 1,344 native states and the other 1,316 images
    are unchanged. Every corrected image is entirely the expected background.
- [#5622](https://github.com/qoretechnologies/qore/issues/5622): visible mouse action
  targets were inconsistent. Button/checkbox hit tests now exclude unrelated blank
  rows, padding and clipped areas; disabled/ancestor-disabled actions render dim.
  Checkbox activation accepts Enter key, newline and carriage-return reports.
  Attachment labels dispatch through normalized source spans after wrap/scroll.
  Completion popups now select by click, navigate by wheel, accept by double-click,
  and recognize Enter as either a key or carriage return. Timeline/file-selection
  controls accept real press/release reports, with no repeat on release. Dedicated
  native regressions and all-widget PTY replay cover these fixes.
- [#5623](https://github.com/qoretechnologies/qore/issues/5623): the file preview was
  mouse-reachable but lacked a keyboard focus transition. F7 now switches panes and
  is displayed in the status/help text. Existing Tab/Shift+Tab directory navigation
  is preserved. Managed focus and unavailable-pane regressions pass.
- Browser font review found oversized box-drawing fallback glyphs. Complete pinned
  Noto Sans Mono fonts replace incomplete web subsets; a glyph-advance regression
  checks border/selection symbols against one terminal cell. Panel bounds now agree
  with the composed frame. The follow-up WebGL renderer fixes the small vertical
  joins previously accepted as a DOM renderer characteristic.
- Disabled/loading image review found the gallery applied nonmodal cursor policy
  before state transitions reconciled focus. The runner now sets cursor visibility
  after final focus state and event-loop transitions; disabled controls, non-editing
  focus targets and a submitting form no longer display a stale editing caret.
  Shared checkpoints and a native event-loop regression cover this policy.
- Development integration found missing WebSocket upgrades in Storybook's Vite
  middleware mode. Supplying the owning HTTP server fixes the proxy. Generated
  artifact directories are excluded from HMR so review output cannot reload an
  active story. Adapter-code edits require a document reload because browsers cannot
  replace a registered custom-element constructor. The development regression now
  exercises that reload and input in the new story without
  duplicate-registration errors. The documented development command is tested end to end.
- Cross-platform CI found fractional terminal placement from surrounding system-font
  line boxes. Integer line heights and block placement now keep captures on device
  pixels; varying surrounding fonts and wrapping leaves terminal images identical.
  The manifest records browser and native locales separately and fingerprints styles.
  That earlier correction preserved all 1,098 semantic artifacts; 644 PNGs lost
  one fractional-placement row, with unchanged widths. Representative corrected
  images from all 16 affected widget groups were inspected before acceptance.
- Protocol review added browser serialization through actual render completion,
  fatal input-error teardown, and bounded incoming/outgoing WebSocket queues.
  Held-render, queued-disposal, throwing-callback and resource-bound regressions
  cover these failure and overlap paths.
- Foundation issue [#5621](https://github.com/qoretechnologies/qore/issues/5621) was
  fixed and merged before this review: base-only scenes are staged when no visible
  native panel exists, preserving libpanel overlap propagation otherwise.

No widget finding is deferred. The separately tracked upstream unknown-terminal
ncurses leak [#5612](https://github.com/qoretechnologies/qore/issues/5612) remains
outside this roadmap; no suppression or workaround is included.

## Per-widget observations

The evidence links show a representative monochrome frame or interaction result.
The manifest and generated catalog identify the other states and size variants.
“Accepted” means the reviewed fixture meets the criteria below after the linked
fixes; it is not a claim about every possible application composition.

| Widget | Observed interaction and presentation | Disposition / representative evidence |
| --- | --- | --- |
| Label | Wrapped explanatory text stays inside the viewport. It takes no focus; tiny views show a bounded prefix and resizing reveals the rest. | Accepted; [monochrome](../review/baselines/label.default.mono.standard.mounted.png). |
| TextInput | The prompt remains adjacent to the value; Unicode paste and mouse caret placement preserve text. Narrow views keep the editing caret visible. | Accepted; [mouse caret](../review/baselines/text-input.mouse.mono.registered.mouse.png). |
| TextEditor | Exact-width/bottom-right editing keeps an insertion row; wide/combining paste is one undo unit. Shrink retains focus/caret. The code story adds syntax spans, F8 completion, call hints and undo without executing the draft. | Accepted after #5625; [code story](../review/baselines/text-editor.code.color.registered.mounted.png). |
| Transcript | Home pauses following; two delivered background lines preserve the reading anchor and increment unread state. End resumes and clears unread feedback. Wheel navigation works through the PTY. | Accepted; [background checkpoint](../review/baselines/transcript.background-reading.mono.registered.background.png). |
| CodeView | Source stays read-only with real syntax highlighting. Keyboard and wheel scrolling expose long content; token weight and readable source retain meaning without color. | Accepted after #5625; [highlighted source](../review/baselines/code-view.default.color.registered.mounted.png). |
| Button | A held mouse press changes emphasis; outside release cancels. Activation updates the visible completion count once, including rapid native press/release. Blank layout space and disabled controls are inert. | Accepted after #5622 and #5625; [mouse action](../review/baselines/button.mouse.mono.registered.mouse.png). |
| Checkbox | The box mark communicates state without color, and the label is clickable. Padding/outside clicks are inert; disabled state is visibly dim. | Accepted after #5622; [disabled](../review/baselines/checkbox.disabled.mono.registered.mounted.png). |
| RadioGroup | Arrow highlight and committed selection remain distinct. Clicking a row selects it; the `(o)` marker and bold emphasis work in monochrome. Long labels clip to the available row. | Accepted; [mouse selection](../review/baselines/radio-group.mouse.mono.registered.mouse.png). |
| ComboBox | Typing filters options; the caret and dropdown marker remain visible. Mouse placement edits the intended position without corrupting Unicode or selection. | Accepted; [mouse caret](../review/baselines/combo-box.mouse.mono.registered.mouse.png). |
| DescribedChoice | Bold titles, indented descriptions and separated groups distinguish choices. Recommendation, focus and committed selection have separate color and non-color cues. The default allows reselection; Submit is explicitly separate. | Accepted after #5625; [choice hierarchy](../review/baselines/described-choice.default.mono.registered.mounted.png). |
| Form | Bold headings, help and explicit errors precede bounded values, with a blank row between fields and a focused-field marker. Clicking labels/help/errors focuses without editing. Compact layouts retain field identity and restore truncated metadata on resize; Tab reaches Submit. Password, readonly, multiline and choice adapters preserve their behavior. | Accepted after #5628; [grouping](../review/baselines/form.default.color.registered.mounted.png), [help focus](../review/baselines/form.mouse.mono.registered.help.png), [field error](../review/baselines/form.invalid.mono.registered.mounted.png). |
| List | Arrows and mouse select the same row. Reverse selection remains clear in monochrome; long rows clip and scrolling preserves selection. | Accepted; [mouse selection](../review/baselines/list.mouse.mono.registered.mouse.png). |
| Table | Bold underlined cyan headers differ from reverse-video selection in color and monochrome. Focus adds selection emphasis; disabled rows are dim. End reveals the last row, shrinking keeps it visible, and Home returns to the start. | Accepted after #5629; [last row after shrink](../review/baselines/table.scrolling.mono.registered.shrink.png). |
| Tree | Directional expansion and row selection expose nested values; disclosure marks communicate hierarchy without color. A mouse row click updates the selected path. | Accepted; [mouse selection](../review/baselines/tree.mouse.mono.registered.mouse.png). |
| KeyValue | Labels and scalar values align under a visible root; keyboard/tree behavior and row selection remain consistent with Tree. | Accepted; [mouse selection](../review/baselines/key-value.mouse.mono.registered.mouse.png). |
| TextChart | Unicode bars and an explicit min/max/gap legend explain the compact view. Expanded bars offer greater height and width without inventing samples; the ASCII fallback documents its ramp. Numeric summaries and scrolling remain available in narrow views. | Accepted after #5629; [expanded bars](../review/baselines/text-chart.expanded.color.registered.expanded.png), [monochrome](../review/baselines/text-chart.expanded.mono.registered.expanded.png). |
| MenuBar | The underlined mnemonic and File label remain discoverable without color. Alt+F and clicking the title open the same menu; Escape restores the underlying focus. | Accepted; [mouse opening](../review/baselines/menu-bar.mouse.mono.registered.mouse.png). |
| DropdownMenu | Disabled entries are dim and skipped by arrows. Clicking a visible enabled command invokes it and dismisses the overlay. Borders and background restoration match native composition. | Accepted; [command result](../review/baselines/dropdown-menu.mouse.mono.registered.mouse.png). |
| Dialog | The question and distinct Apply/Cancel labels explain the decision. Compact layout prioritizes wrapped message and actions over padding. Scrolling reveals longer messages; Tab/Enter/Escape retain deliberate action semantics. | Accepted after #5625; [compact message](../review/baselines/dialog.constrained.mono.registered.mounted.png). |
| CompletionPopup | Single click changes highlight; double-click/Enter accept. Wheel and keyboard navigation agree. Escape/outside dismissal restore the draft's focus/cursor and remove overlay pixels. | Accepted after #5622; [dismissal](../review/baselines/completion-popup.overlap.mono.registered.dismiss.png). |
| AssistancePopup | Ranked results and nearby documentation explain the offered completion. Empty/error/loading text is explicit. Dismissing a pending request restores editing and rejects a late result. | Accepted; [stale result rejected](../review/baselines/assistance-popup.cancel-stale.mono.registered.stale.png). |
| StatusBar | Short key help, state and encoding remain readable as text without color. It does not steal focus or imply an activation target. Tiny views clip the trailing segments. | Accepted; [monochrome](../review/baselines/status-bar.default.mono.standard.mounted.png). |
| Progress | Semantic state colors, bold filled bars/counts, dim remaining segments/timestamps and focused actions establish emphasis. Explicit state words retain meaning in monochrome. The 25% display corresponds to one of four units; cancellation/retry rejects stale completion. | Accepted after #5629; [stale completion](../review/baselines/progress.cancel-stale.mono.registered.stale.png). |
| Timeline | Fixed timestamps and state words distinguish events. Keyboard and actual press/release mouse selection agree; details remain attached to their event. | Accepted after #5622; [mouse selection](../review/baselines/timeline.mouse.mono.registered.mouse.png). |
| FileBrowser | Selecting the fixture file shows its bounded preview. F7 switches files/preview in a single pane below 48 content columns and between panes when wider. Compact help exposes the action; widening preserves selection. | Accepted after #5623 and #5625; [compact files](../review/baselines/file-browser.constrained.mono.registered.mounted.png). |
| FileSelection | Selection marks, count and unavailable-file explanation remain visible. Real mouse press/release toggles once; failed validation keeps selection and shows a specific error. | Accepted after #5622; [validation](../review/baselines/file-selection.invalid.mono.registered.mounted.png). |
| Attachment | Name/path/type/size and text preview explain the item. Displayed Open/Export labels now support mouse dispatch after wrapping and scrolling; cancellation/failure retains metadata. | Accepted after #5622; [mouse action](../review/baselines/attachment.mouse.mono.registered.mouse.png). |

## Criteria and practical limits

The review applies familiar navigation and focus restoration, searchable/manageable
choices, explained defaults, adjacent help/errors, usable visible mouse targets,
non-color emphasis, and truthful progress. These observations implement the
[documented UX criteria](../review/README.md#review-criteria), informed by Laws of
UX. There is no seven-choice cap or intentional typing delay; the 400 ms threshold
is not used as an acceptable typing latency target.

Actual native PTY input was compared with headless/injected events for every default
and mouse story. Actual browser keyboard, paste, mouse and resize events additionally
exercise every default, mouse and constrained story, plus code completion and
one-shot choice submission. All 27 default/compact pairs were inspected as rendered
images in color and monochrome; changed press/result, popup and recovery checkpoints
were inspected alongside their semantic assertions.
Native gallery smoke checks retain the standalone workflow and overlay/resize
behavior. The semantic composition agrees across these paths. Browser rasterization
is specifically pinned Linux Chromium with xterm WebGL and software rendering;
another terminal
may use different glyphs, emoji widths, palette approximations or attribute support.
ACS codes/attributes and wide-cell continuations remain in the semantic artifact,
so those differences are visible rather than normalized away. Browser-reserved
shortcuts must be reviewed in the native gallery.

The source and compiled-mode QUnit gates, tooling tests, catalog drift checks,
documentation checks and platform CI evidence are linked in the delivery PR and
central roadmap issues. Acceptance is performed only after reviewing the complete
capture set and the fixes above; the acceptance command itself cannot establish
usability or authorize a merge.

PR review additionally identified four delivery/teardown paths requiring coverage.
The native gallery now enables capture with a dedicated terminal handle; its
integration test verifies evaluated output enters the transcript through reset and
story switching. A bounded worker recovery slot reports queue-full/wake failures
on the UI thread and permits retry; both paths run through the real Application
loop, including shutdown without callbacks. Intentional browser quit acknowledges
pending input and drains terminal bytes before normal exit; a browser test verifies
its final frame, close code 1000 and Reset starting a fresh session. The streaming
marker has a failure deadline, and a negative test proves a missing marker reaches
FIFO/process cleanup. These fixes preserve the registered visual checkpoints.

Alpine CI exposed a descriptor-ownership case: reopening inherited stdout/stderr
through `/proc/self/fd` fails when a runner drops privileges and the pipe belongs
to its parent. Capture and the browser protocol now duplicate inherited handles
through `File::redirect()`, without reopening the protected inode. Regression
coverage denies reopening stdout, stderr and both together, checks capture of
both streams, and exercises reset/restoration. All three cases failed before the
fix and pass afterward. Saved descriptors are closed after restoration, including
error cleanup.

Further review covered running-work and final-result paths. Application gallery
controls use Alt-1 through Alt-6, retaining Shift-F3 search navigation and the
draft. The compact gallery help keeps every shortcut and its dismissal instruction
visible at the registered 16×72 size. Reset/replay/story selection reject active work before any teardown or
geometry mutation. Ordinary function keys remain within an open Help/Search
modal, protecting unsaved drafts; the regression covers all six keys. FIFO-gated tests then exercise editing, resizing, cancellation
and recovery. A dedicated final frame and terminal/render barrier preserve both
successful and failed results when Finish and quit was accepted before the worker
completed. Browser tests verify the actual terminal content before normal close.
Capture notification failures are retained for the caller while the reader keeps
draining; fatal read failures close the read end so producers fail promptly.

History refresh now uses the shared EditorBuffer API's optional navigation
preservation. An active browsing snapshot keeps its original draft/selection until
the user returns or edits, then adopts the latest history update. Tests cover
duplicates, replaced/empty histories, repeated refreshes, edits, undo, locked
callbacks and completion while the user browses history. The intentional-quit
test also handles its event deadline immediately so an earlier input failure
cannot leave an unhandled rejection.
An unsuccessful initial history search now leaves browsing inactive, including
empty, unmatched and oversized entries. Unit coverage and a gated first-evaluation
regression verify that the next history refresh is immediately available.

The user approved the stories on 2026-11-07 after reviewing the live gallery.
The complete Ubuntu CI capture from pipeline 63556 has identical semantic and PNG
hashes for all 1,388 checkpoints. Its sole difference is the renderer fingerprint
after the reviewed final-frame protocol change; acceptance refreshes that metadata
using the complete CI artifact set, without changing any accepted visual content.

LAN review is explicitly configurable with `STORYBOOK_HOST=0.0.0.0`. Storybook
accepts the machine hostname and proxies native sessions to a loopback-only
bridge with the corresponding allowed origin. The development test connects by
hostname through a non-loopback IPv4 interface and exercises native input and
hot reload. The running review server was verified at `http://supah:6006`.
The user explicitly chose unauthenticated access on their trusted LAN after
reviewing the native session's code-execution and server-account file access.
The proxy is therefore intentionally reachable; neither the loopback bridge nor
Origin validation is represented as client authentication. This access model and
the loopback default are documented in the startup instructions.

## Completion and runtime follow-up (2026-11-08)

The final review found that namespace completion duplicated `::` when whitespace
separated the identifier from an existing qualifier. `CodeSupport` now checks
past spaces, tabs and line breaks for both namespace separators and call
parentheses, while replacing only the identifier. Sixty additional assertions
cover preserved suffixes, mixed whitespace, CR/LF, missing separators and undo.

The Alpine crash in pipeline 63560 was a Qore method-cache lifetime defect.
It was fixed upstream in `ed21c48b19`, which gives class instances non-reused
identities and invalidates related dispatch caches. Local verification uses the
installed Qore `d98bb182a1`, which includes that fix. The owner reports that the
CI base images still need the runtime update; successful local checks do not
replace the outstanding platform CI gate.

## Traditional prompt and direct idle exit (2026-11-08)

The owner chose a traditional prompt immediately after output. The old expanding
transcript placed the live editor at the bottom while submitted input appeared at
the top of the unused output viewport. `BoxLayout::setContentFlow()` now measures
short content at the available width, places its follower immediately afterward,
and moves surplus rows after that follower. The status bar keeps its bottom
position. Overflow retains the original scrollable allocation. This is an opt-in
library API; ordinary layouts retain their allocation rules. Transcript preferred
height includes visible wrapped rows and padding. The editor/transcript example
uses the same API as qrepl.

The idle exit warning was a separate application bug: the quit handler inspected
the input buffer before removing the typed `/exit`, so the command itself became
the purported unexecuted “draft.” It also confirmed empty-input exits. All explicit
idle quit commands now exit immediately. Ctrl-D exits on empty input and otherwise
deletes forward; Escape only dismisses overlays. Running evaluation still offers
to finish and then exit because backend cancellation is unavailable. This follows
the direct exit-command convention documented by [Python](https://docs.python.org/3.12/tutorial/interpreter.html)
and [Node.js](https://nodejs.org/api/repl.html), while retaining the application's
existing truthful running-work behavior.

New unit and actual-application coverage checks content measurement, wrapping,
Unicode, padding, collapsed and empty output, zero geometry, resize, hidden pairs,
minimum sizes, disabling flow and invalid configuration without frame mutation.
The real event-loop test executes six expressions before every quit alias,
including `/exit`, and asserts direct exit without a modal or new evaluation.
Screen assertions verify that submitted input stays on its original prompt row,
the result appears below it, and the next prompt follows. Overflow, paused output,
multiline input, clearing output, shortcuts and File > Quit are covered. All 45
browser/native tests pass, including direct quit, normal WebSocket closure, Reset,
and the existing FIFO-gated finish-and-quit success/error scenarios. A gated
Ctrl-D regression exposed and fixed a focus handoff: opening the busy confirmation
is a navigation action and must not refocus the editor outside its modal scope.
Its cancellation restores editor focus and leaves the evaluation running.

The complete 1,388-checkpoint prompt-layout capture has 26 intentional differences, all in
qrepl: prompt relocation, the completion popup following its new caret, and
underlying prompt cells exposed around file overlays. All differences are frame
cells or cursor position; story state and geometry are unchanged. All 20 distinct
changed images were inspected in color and monochrome; duplicate mounted/cancel
images were verified by hash. The other 1,362 checkpoints, including constrained
recovery, are identical. The new complete set is accepted for this requested
layout. Live browser input also verified `6 * 7` followed by `42` and its next
prompt, then `/exit` producing “The application exited normally” without a dialog.
The LAN server remains bound to `0.0.0.0:6006` at `http://supah:6006`.

The final browser review also found that the gallery treated an empty editor as
an empty application after successful evaluation, despite visible retained output.
The runner now reports an empty REPL only when both input and transcript are
empty. Tests cover evaluated output, genuinely empty state, nonempty input,
restored output and the actual Storybook caption after its result checkpoint.
The final complete 1,388-checkpoint recapture has identical PNG hashes throughout;
its only two changes are `state.empty: true → false` at the color and monochrome
qrepl result checkpoints. Those semantic corrections are reviewed and accepted.
The browser screenshot confirms the result now retains the live-preview caption.

## qrepl follow-up implementation audit

The audit follows the local `audit-changes` checklist. Evidence below applies to
this follow-up; earlier native implementation checks remain recorded above.

| Check | Status | Evidence |
| --- | --- | --- |
| Core module index and language release notes | N/A | External module; no Qore core registration. |
| Module release notes | Pass | `NcursesQore.qm` initial release and module release notes describe the shared APIs. |
| CMake and QMOD registration | Pass | NcursesQore participates in installation, AOT compilation and two-phase docs. |
| Module structure | Pass | Lowercase intro, `%modern`, separated classes, one module entrypoint, no deprecated includes, 2026 copyrights. |
| Tests | Pass | Local module paths, executable modern tests, debugging and warnings-as-errors; source and AOT gates below. |
| Sandboxing | Pass | General controllers perform no filesystem/network I/O; the file-browser adapter delegates existing authorized file operations. Review bridge uses local PTY/control pipes with explicit bounds and cleanup. |
| Cooperative cancellation | N/A | No C++ changes. BackgroundTask explicitly joins rather than claiming worker cancellation; scopes reject stale delivery. |
| DataProvider action registration | N/A | No provider actions. |
| DataProvider types and allowed values | N/A | No provider schemas. |
| DataProvider descriptions and scheme actions | N/A | No provider/app registration. |
| FactoryMap and JNI/JAR registration | N/A | No provider factories or JVM dependencies. |
| Workarounds and stubs | Pass | Shared APIs replace duplicated application/gallery logic; the upstream save defect is fixed in its owner repository. |
| Exception safety | Pass | Content-flow pair validation runs before frame mutation, and invalid setters retain the previous configuration. Worker failures are typed results; delivery failures surface at join; modal cleanup clears callbacks and destroys panels even on errors. Failure-path tests cover callbacks/providers and disposal. |
| Thread safety | Pass | Widget ownership stays on the UI thread; one worker owns the evaluator, with scoped wake-driven completion and synchronized capture queues. |
| Type safety | Pass | Typed callbacks, TaskResult and existing assistance/form schemas; explicit casts pass AOT compilation without warnings. |
| Performance | Pass | Wake-driven idle loop, serialized background work, bounded control messages, sorted status priorities, no input-handler joins. |
| Error handling | Pass | Invalid dimensions/spacing, invalid completion cursor, duplicate/closed task start, field validation, worker failure and stale results are tested. |
| Documentation | Pass | API contracts, runnable embedding example, tool guide, man page, gallery instructions and implemented architecture updated. |
| QPP namespace/flags and native ownership | N/A | No QPP/C++ changes. |
| Security | Pass | No arbitrary bridge command endpoint or credentials; loopback by default; the user explicitly chose unauthenticated LAN native-session access. Hostname/origin checks are not authentication; the bridge remains loopback behind the proxy. Fixture teardown and protocol bounds retained. |
| Correctness | Pass | Exact completion ranges and suffix retention, Unicode, tiny/resize layouts, save/overwrite/cancel/load, draft revision preservation, focus restoration and actual streaming tested. |

Final local gates: 45 QUnit suites, 968 cases / 22,404 assertions; 26 compiled-module
suites, 640 cases / 8,309 assertions. Documentation/API checks, executable examples,
widget-catalog drift checks and CI tree-reuse tests pass. Browser/native tooling
and platform CI results are linked in the delivery PR. No C++ changed, so this
follow-up does not require a new Valgrind run.


## Program threads and serialized parsing — 2026-11-08

Qore develop commit `8c0c17cee7` adds Program-scoped cancellation and condition-driven waits. Parsing stays serialized. QoreRepl rejects blocked requests before mutating history or pending input and provides `/threads`, `/cancel <tid|all>` and `/join <tid|all>`. `/reset` also clears pending multiline input and indentation. Recalled slash commands are expanded before command classification.

The frontend offers Wait, Cancel request and Terminate threads. Natural completion closes the dialog and retries its request; cancelled requests retain input and leave workers running. Join and quit workflows also finish on completion events. A captured Program reference, cancellable monitor worker, scoped UI delivery and revision check protect shutdown, stale events and edits made while waiting. `BackgroundTask::cancel()`, `Dialogs::choose()` and `Dialogs::text()` expose reusable library APIs. `/help` opens at the beginning with correct frontend shortcuts.

Browser review on `http://supah:6006/?path=/story/native-qrepl--default` verified scrollable help, mouse cancellation preserving `/reset`, automatic resumption after natural completion, and keyboard termination followed by successful reset. Storybook remains bound to `0.0.0.0` with the previously approved trusted-LAN access policy. The review server runs against the locally built Qore runtime and matching module; CI base images must receive this core change before module CI can use the APIs.

| Check | Status | Evidence |
|---|---|---|
| Module docs registration | N/A | No new module |
| Release notes | Pass | Native Program coordination in 3.0 new features; structure validator reports zero errors |
| CMakeLists registration | N/A | Existing modules and test directories |
| Module structure | Pass | Main .qm directives, typed QC metadata, 2026 copyrights |
| Test conventions | Pass | Executable qtests, modern mode, repository qlib prepended, debug and warnings-as-errors |
| Sandboxing | Pass | New QPP methods use THREAD_CONTROL and EMBEDDED_LOGIC; no new filesystem/network operations |
| Cooperative cancellation | Pass | Interruptible condition waits, bounded cancellation checks in native loops; worker cleanup defers cancellation only while retiring ownership |
| DP action registration | N/A | No DataProvider changes |
| DP data types | N/A | No DataProvider changes |
| DP allowed values | N/A | No DataProvider changes |
| DP descriptions | N/A | No DataProvider changes |
| DP scheme-based actions | N/A | No DataProvider changes |
| FactoryMap | N/A | No new factory |
| Dependency JARs | N/A | No Java changes |
| Workarounds / stubs | Pass | Fixes Program lifetime blocking and help-tail presentation at their source; no TODOs or fallback parsing |
| Exception safety | Pass | Lock RAII, cleanup deferral, captured worker exceptions, modal ownership and cancelled-request preservation |
| Thread safety | Pass | Program lock protects activity and cancellation wave; worker ownership mutex prevents cancellation of recycled task IDs; widgets stay on UI thread |
| Type safety | Pass | Typed request metadata and callbacks; native ID bounds and overflow-safe monotonic deadline |
| Performance | Pass | Condition-driven notification, no UI input-handler joins, scoped cancellation loops linear in thread count |
| Error handling | Pass | Invalid/foreign IDs, self-waits, self-cancellation, stale requests, timeout and waiter cancellation covered |
| Documentation | Pass | Program API contracts, QoreRepl examples, implemented coordination design, reusable UI APIs and README |
| QPP flags / namespaces | Pass | Existing Program namespace; functional domains; wait/cancel operations retain side-effect semantics |
| Security | Pass | Program-scoped cancellation; no credentials, external communication or access-policy changes |
| Correctness | Pass | Native tests, source/AOT backend and frontend suites; real terminal/browser review |


Validation: 45 QUnit suites, 974 cases / 22,610 assertions; 26 AOT suites, 646 cases / 8,515 assertions; 45 Node/browser tests; five documentation checks, executable guide examples and eight catalog checks. The complete visual run captured 1,388 artifacts with zero differences. Qore source and AOT backend tests pass (86 cases / 738 assertions per mode). Five affected native suites pass Valgrind (40 cases / 1,202 assertions), with zero errors or definite, indirect or possible leaks. Native tests cover self/foreign IDs, bounded waits, cancellation of a waiter, descendants started during a cancellation wave, and subsequent evaluation after idle. Frontend tests also cover finishing an evaluation that starts new background work before quitting; shutdown rechecks Program activity and resumes through the same event-driven dialog.

## Continuation input mode — 2026-11-08

Qore develop commit `4c62f1466f` limits command routing, history expansion and command completion to the primary prompt. Previously, these ran before multiline accumulation and could execute slash commands while earlier source remained pending. At the continuation prompt, all submitted lines now remain literal Qore source, including slash-prefixed lines inside strings and leading division operators. The owner explicitly selected this input policy.

The ncurses frontend follows that policy for typed exit commands and history shortcuts. Ctrl-C cancels pending source without resetting the Program when the editor has no selection; with a selection it retains copy behavior. Menu commands explain that pending input must first be finished or cancelled. The continuation status and keyboard help expose cancellation. Completion preserves a leading division slash. Request classification happens before the evaluation worker starts, and an explicit quit awaiting thread completion resumes quitting directly instead of inserting `/exit` into pending source.

Local validation: 45 QUnit suites, 976 cases / 22,641 assertions; 26 compiled suites, 648 cases / 8,546 assertions; all 46 Node/browser tests. Backend source and AOT gates each passed 105 cases / 891 assertions, including action sessions, WebSocket behavior, save/load and thread coordination. The browser keyboard regression verifies real Ctrl-C input, slash continuation, cancellation and restored command mode. All 30 qrepl visual captures are unchanged. Documentation checks, executable guide examples and eight catalog tests pass. No C++ changed, so no additional Valgrind run is required.

The implementation audit covers the same checklist above: source classification, exception-safe pending-input handling, serialized backend access, typed request metadata, literal whitespace preservation, command recovery, menu behavior and exit with external Program activity pass; module registration, native/QPP changes, DataProvider registration and JNI dependencies are not applicable. API documentation, release notes, the tool guide and man page describe the implemented policy.

## Submitted qrepl syntax — 2026-11-10

Issue [#5740](https://github.com/qoretechnologies/qore/issues/5740) reported that
`background sub () { sleep(10); }()` appeared uncolored in the transcript. Live
editor highlighting was already active. The submission path appended raw source,
so the transcript lost the language adapter's styles.

qrepl now formats submitted Qore source with `NcursesQore::CodeSupport` and uses
`TerminalText::styledLines()` to retain multiline token styles. Formatting finishes
before submission changes UI state; evaluation receives the original source. Slash
commands retain their ordinary presentation. Copy and literal search use plain
source, including Unicode combining characters and hard newlines.

The exact reported expression was reviewed in the real native PTY/browser before
and after Enter: keywords are magenta, the function name is blue, and the number is
yellow in both places. The native test also types it character by character and
checks number color while the expression is still incomplete. Submission tests
cover background code without a timed fixture, multiline Unicode strings,
malformed source, commands, selection/copy, search and monochrome rendering.

The complete 1,388-checkpoint capture changes only these three reviewed images:

- [Default result, color](../review/baselines/qrepl.default.color.registered.result.png):
  the submitted `6` and `7` retain their yellow styling.
- [Error result, color](../review/baselines/qrepl.error.color.registered.result.png):
  the submitted function name retains the same blue/bold styling as the draft.
- [Error result, monochrome](../review/baselines/qrepl.error.mono.registered.result.png):
  the submitted function name retains its bold cue.

Every semantic difference is a token foreground, color-pair or attribute change.
Text, cursor, geometry, focus and scrolling are unchanged; the other 1,385 captures
are byte-identical. These three image changes were inspected and deliberately
accepted by the agent; this is not a participant study.

Validation: 45 source suites (981 cases / 22,785 assertions), 26 compiled suites
(653 cases / 8,690 assertions), all 46 browser/tooling tests, eight catalog checks,
five documentation checks and the runnable guide examples pass. The development
server test initially collided with the existing Storybook process on its documented
ports; after that process was stopped, the isolated rerun passed. Storybook was
restored on `0.0.0.0:6006` for review at `http://supah:6006/`. No C++ changed.

## Whole numbers in the chart and progress texts — 2026-12-24

Qore 3.0 no longer appends a decimal point and a zero to a whole number that is
formatted with `%g` ([#9482](https://github.com/qoretechnologies/qore/issues/9482)).
The summary of a text chart and the counter of a progress widget use this format:
`min 1.0 ms; max 8.0 ms` is now `min 1 ms; max 8 ms`, and `25% (1.0 / 4.0)` is now
`25% (1 / 4)`.

The complete 1,388-checkpoint capture of the CI job changes 62 images, all of them of
the `text-chart` and `progress` stories. The cell contents of all 62 were compared with
the accepted ones: only these numbers differ, and the line breaks that follow from the
shorter text. Cursor, colors, geometry, focus and scrolling are unchanged; the other
1,326 captures are identical. Four images (chart with Unicode title and progress after a
mouse action, old and new) were inspected by eye. The images were deliberately accepted
by the agent from the captured artifacts; the widgets were not operated by hand for this
change, and this is not a participant study.
