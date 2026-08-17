import { z } from 'zod'
import { isNetworkedModule } from '../domain/validation'

export const hotspotSchema = z.object({ title: z.string().min(1), summary: z.string(), source: z.string().min(1), url: z.string().url(), category: z.enum(['公共事件', '科技', '社会民生', '其他']), capturedAt: z.string() })
export type Hotspot = z.infer<typeof hotspotSchema>
export const aiDraftSchema = z.object({ module: z.enum(['todos', 'notes', 'fitness', 'mood', 'sleep', 'trips']), title: z.string().default(''), content: z.string().default(''), fields: z.record(z.unknown()).default({}), confidence: z.number().min(0).max(1).default(0) })
export type AiDraft = z.infer<typeof aiDraftSchema>
export const horoscopeSchema = z.object({ sign: z.string(), date: z.string(), text: z.string(), source: z.string(), disclaimer: z.literal('仅供娱乐参考') })
export type Horoscope = z.infer<typeof horoscopeSchema>

export function assertNetworkBoundary(moduleId: string) { if (!isNetworkedModule(moduleId)) throw new Error('该模块默认不联网') }

export async function fetchJson<T>(url: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`联网请求失败：HTTP ${response.status}`)
  return schema.parse(await response.json())
}

export async function fetchHotspots(endpoint: string) { assertNetworkBoundary('hotspots'); return fetchJson(endpoint, z.array(hotspotSchema)) }
export async function fetchHoroscope(endpoint: string) { assertNetworkBoundary('horoscope'); return fetchJson(endpoint, z.array(horoscopeSchema)) }

export async function createDeepSeekDraft(endpoint: string, apiKey: string, model: string, input: string) {
  assertNetworkBoundary('deepseek')
  if (!apiKey.trim()) throw new Error('请先在设置中填写 DeepSeek API Key')
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model, messages: [{ role: 'system', content: '只返回符合 JSON schema 的结构化录入草稿，不要编造事实。' }, { role: 'user', content: input }], response_format: { type: 'json_object' } }) })
  if (!response.ok) throw new Error(`DeepSeek 请求失败：HTTP ${response.status}`)
  const payload = await response.json() as { choices?: { message?: { content?: string } }[] }
  const content = payload.choices?.[0]?.message?.content
  if (!content) throw new Error('DeepSeek 没有返回结构化草稿')
  return aiDraftSchema.parse(JSON.parse(content))
}
