import { afterEach, describe, expect, it, vi } from 'vitest'

import { isDevOrTest, isProduction } from '@/lib/env'

describe('isProduction / isDevOrTest', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns true in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(isProduction()).toBe(true)
    expect(isDevOrTest()).toBe(false)
  })

  it('returns false in development', () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect(isProduction()).toBe(false)
    expect(isDevOrTest()).toBe(true)
  })

  it('returns false in test', () => {
    vi.stubEnv('NODE_ENV', 'test')
    expect(isProduction()).toBe(false)
    expect(isDevOrTest()).toBe(true)
  })

  it('returns false when NODE_ENV is unset', () => {
    vi.stubEnv('NODE_ENV', '')
    expect(isProduction()).toBe(false)
    expect(isDevOrTest()).toBe(true)
  })
})
