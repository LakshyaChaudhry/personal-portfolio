/**
 * The one setting for the Variance role. It controls both the line under the
 * name and the Variance row in Work, so the two can never disagree.
 *
 * To take the role off the live site, change this to `false` and release.
 */
const VARIANCE_STARTED_ON_RELEASE = true

/**
 * VITE_VARIANCE_STARTED ("true" or "false") overrides the release value for one
 * run.
 */
export const varianceStarted: boolean =
  import.meta.env.VITE_VARIANCE_STARTED === 'true' ||
  (import.meta.env.VITE_VARIANCE_STARTED !== 'false' && VARIANCE_STARTED_ON_RELEASE)
