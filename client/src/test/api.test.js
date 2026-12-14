import { describe, it, expect, vi, // Undo the fake fetch after each test
afterEach } from 'vitest'
import { request } from '../api'

afterEach(() => vi.restoreAllMocks())

describe('api request helper', () => {
  // Happy path: a good response comes back as parsed JSON
  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ hello: 'world' }) }))
    expect(await request('/x')).toEqual({ hello: 'world' })
  })

  // Logged-in requests must carry the token in the Authorization header
  it('sends the bearer token when given', async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) })
    vi.stubGlobal('fetch', f)
    await request('/x', { token: 'abc' })
    expect(f.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  // Bad responses should throw an Error with the message from the server
  it('throws the server error message on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: 'Nope' }) }))
    await expect(request('/x')).rejects.toThrow('Nope')
  })
})
