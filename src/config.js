import { defectsFromEnv } from './defects.js';
import { createClock } from './clock.js';

/**
 * Password of every seeded account (staff and seed patients) when TRAINING_PASSWORD is not set.
 * A local training value only: ClinicBook is a QA lab app and must never be exposed on a public network.
 */
export const DEFAULT_TRAINING_PASSWORD = '123';

/** Reads the environment once. TRAINING_PASSWORD is optional and overrides the default. */
export function loadConfig(env) {
  const trainingPassword = env.TRAINING_PASSWORD || DEFAULT_TRAINING_PASSWORD;
  const real = String(env.FIXED_NOW ?? '').toLowerCase() === 'off';
  return {
    port: Number(env.PORT) || 3202,
    trainingPassword,
    defects: defectsFromEnv(env),
    clock: createClock({ fixedNow: real || !env.FIXED_NOW ? undefined : env.FIXED_NOW, real }),
  };
}
