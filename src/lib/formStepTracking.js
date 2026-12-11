// Cookieless step counting for the review form.
//
// The form is one page with three steps, so the visit counter only sees /write-review. Each later step is
// reported as a virtual page (/write-review/step-2, /step-3, /login-gate, /sent) through Vercel Web Analytics:
// no cookies, no personal data, no consent gate (same as the existing visit counter). Step 1 is the real page
// view and is not reported again. Outside production the script is absent and every call is a no-op.
//
// The counter script remembers any path given to pageview() and reuses it for every later page view, so a path
// given there would also be reported for the next pages the visitor opens. A step is therefore sent as a plain
// page view, and its address is put in by addressForCounter (the beforeSend hook of <Analytics>).
import { pageview } from '@vercel/analytics';

const FORM_PATH = '/write-review';
const COUNTED_STEPS = new Set([2, 3]);

// Step addresses waiting for their page view, in the order they were asked for. While the counter script is still
// loading it plays the page views back in the same order, so each step meets its own address.
let pendingStepPaths = [];

/**
 * @param {number | string} step 2 or 3 for a form step, or a named moment such as 'login-gate' or 'sent'.
 */
export function trackFormStep(step) {
  const name = typeof step === 'number' ? (COUNTED_STEPS.has(step) ? `step-${step}` : null) : step;
  if (!name) return;
  // Without the counter's queue (window.va) no page view is made, so no address may be left waiting.
  if (typeof window.va !== 'function') return;
  pendingStepPaths = [...pendingStepPaths, `${FORM_PATH}/${name}`];
  pageview({});
}

/**
 * beforeSend hook for <Analytics>: a form step gets its virtual address, every other page view keeps its own.
 */
export function addressForCounter(event) {
  if (event.type !== 'pageview' || pendingStepPaths.length === 0) return event;
  const [stepPath, ...rest] = pendingStepPaths;
  pendingStepPaths = rest;
  return { ...event, url: `${window.location.origin}${stepPath}` };
}
