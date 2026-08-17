import { describe, expect, it } from 'vitest'
import { MAX_IMAGE_BYTES, validateImage } from './media'
import { createParseFailure, detectPlatform } from './articleParser'

describe('memo media and link boundary', () => {
  it('accepts JPG and PNG while rejecting unsupported or oversized files', () => {
    expect(validateImage({ type: 'image/jpeg', size: 100 })).toBe(true)
    expect(validateImage({ type: 'image/png', size: MAX_IMAGE_BYTES })).toBe(true)
    expect(() => validateImage({ type: 'image/webp', size: 100 })).toThrow('JPG')
    expect(() => validateImage({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 })).toThrow('10MB')
  })

  it('detects requested media platforms without claiming to fetch content', () => {
    expect(detectPlatform('https://www.douyin.com/video/1')).toBe('douyin')
    expect(detectPlatform('https://www.xiaohongshu.com/explore/1')).toBe('xiaohongshu')
    expect(detectPlatform('https://mp.weixin.qq.com/s/1')).toBe('wechat')
    expect(detectPlatform('https://example.com/article')).toBe('web')
    expect(createParseFailure('https://example.com/article').failed).toBeTruthy()
  })
})
