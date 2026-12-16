import { appMode } from '@utils/env';
import isLevelEnabled from '@utils/isLevelEnabled';
import { FLAGS, type FeatureFlag } from './featureFlagLevels';

export { FLAGS, type FeatureFlag, type FeatureLevel } from './featureFlagLevels';

/**
 * Whether a feature is on where the code is running. Levels are set in `featureFlagLevels.ts`.
 *
 * To leave a page out of production builds while its flag is at `staging`, call this in the
 * route's `getStaticPaths()` and return `[]` when it's off.
 */
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return isLevelEnabled(FLAGS[flag], appMode);
}
