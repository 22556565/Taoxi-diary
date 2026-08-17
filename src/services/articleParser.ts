export type ArticlePlatform = 'douyin' | 'xiaohongshu' | 'wechat' | 'weibo' | 'zhihu' | 'web'
export type ArticleParseResult = { platform: ArticlePlatform; title?: string; content?: string; failed?: string; sourceUrl: string }

export function detectPlatform(url: string): ArticlePlatform {
  const host = new URL(url).hostname.toLowerCase()
  if (host.includes('douyin')) return 'douyin'
  if (host.includes('xiaohongshu') || host.includes('xhslink')) return 'xiaohongshu'
  if (host.includes('weixin') || host.includes('wechat')) return 'wechat'
  if (host.includes('weibo')) return 'weibo'
  if (host.includes('zhihu')) return 'zhihu'
  return 'web'
}

export function createParseFailure(sourceUrl: string, reason = '尚未抓取或平台拒绝访问') : ArticleParseResult { return { sourceUrl, platform: detectPlatform(sourceUrl), failed: reason } }

export async function parseArticleLink(sourceUrl: string): Promise<ArticleParseResult> {
  try { return createParseFailure(sourceUrl) } catch { return { sourceUrl, platform: 'web', failed: '链接格式无效' } }
}
