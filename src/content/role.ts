/**
 * The one setting for the Variance role. It controls both the line under the
 * name and the Variance row in Work, so the two can never disagree.
 *
 * To announce the role on the live site, change this to `true` and release.
 */
const VARIANCE_STARTED_ON_RELEASE = false

/**
 * VITE_VARIANCE_STARTED ("true" or "false") overrides the release value for one
 * run. `.env.development` sets it to "true", so `npm run dev` shows the
 * post-start version while production builds use the value above.
 */
export const varianceStarted: boolean =
  import.meta.env.VITE_VARIANCE_STARTED === 'true' ||
  (import.meta.env.VITE_VARIANCE_STARTED !== 'false' && VARIANCE_STARTED_ON_RELEASE)
