// AgentClinic — environment helpers.
//
// Centralized so dev-only routes can share a single guard. Phase 1
// uses this for the `/debug` page; later phases can reuse it for any
// development surface that must not ship to production builds.

/**
 * True when running in a production build.
 *
 * Reads `process.env.NODE_ENV` at call time so tests can flip the
 * value with `vi.stubEnv` between assertions.
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}

/**
 * True when running in a development or test build. Convenience
 * inverse — equivalent to `!isProduction()` but reads more clearly
 * at call sites that gate dev-only behavior.
 */
export function isDevOrTest(): boolean {
  return !isProduction()
}
