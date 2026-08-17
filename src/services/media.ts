import { allowedImageType } from '../domain/validation'

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024

export function validateImage(file: Pick<File, 'type' | 'size'>) {
  if (!allowedImageType(file.type)) throw new Error('只支持 JPG 和 PNG 图片')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('图片不能超过 10MB')
  return true
}

export async function compressImage(file: File, maxSide = 1600): Promise<Blob> {
  validateImage(file)
  if (typeof createImageBitmap === 'undefined' || typeof OffscreenCanvas === 'undefined') return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (!context) return file
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.convertToBlob({ type: file.type, quality: .88 })
}
