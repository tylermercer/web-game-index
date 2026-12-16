import type { FeatureLevel } from '../featureFlagLevels';
import type { AppMode } from './getAppMode';

/** Whether a feature at `level` is on in `mode`. `staging` features are on everywhere but production. */
export default function isLevelEnabled(level: FeatureLevel, mode: AppMode): boolean {
  if (level === 'production') return true;
  if (level === 'staging') return mode !== 'production';
  return false;
}
