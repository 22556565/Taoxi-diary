import { describe, expect, it, vi } from 'vitest'
import { aiDraftSchema, assertNetworkBoundary, fetchHotspots, horoscopeSchema } from './network'

describe('network boundary and payload validation', () => {
  it('rejects accidental network access from local-only modules', () => {
    expect(() => assertNetworkBoundary('todos')).toThrow('默认不联网')
    expect(() => assertNetworkBoundary('hotspots')).not.toThrow()
  })

  it('only accepts validated real-source hotspot payloads', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify([{ title: '科技消息', summary: '简要说明', source: '公开来源', url: 'https://example.com/a', category: '科技', capturedAt: '2026-08-15T00:00:00Z' }]), { status: 200 })))
    await expect(fetchHotspots('https://api.example.com/hotspots')).resolves.toHaveLength(1)
    expect(() => aiDraftSchema.parse({ module: 'unknown' })).toThrow()
    expect(() => horoscopeSchema.parse({ sign: '白羊座', date: '2026-08-15', text: '内容', source: '来源', disclaimer: '必须娱乐' })).toThrow()
  })
})
