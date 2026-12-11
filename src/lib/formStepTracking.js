// Cookieless step counting for the review form.
//
// The form is one page with three steps, so the visit counter only sees /write-review. Each later step is
// reported as a virtual page (/write-review/step-2, /step-3, /login-gate, /sent) through Vercel Web Analytics:
// no cookies, no personal data, no consent gate (same as the existing visit counter). Step 1 is the real page
// view and is not reported again. Outside production the script is absent and every call is a no-op.
import { pageview } from '@vercel/analytics';

const FORM_PATH = '/write-review';
const COUNTED_STEPS = new Set([2, 3]);

/**
 * @param {number | string} step 2 or 3 for a form step, or a named moment such as 'login-gate' or 'sent'.
 */
export function trackFormStep(step) {
  const name = typeof step === 'number' ? (COUNTED_STEPS.has(step) ? `step-${step}` : null) : step;
  if (!name) return;
  pageview({ path: `${FORM_PATH}/${name}` });
}
