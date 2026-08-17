import { useEffect, useState } from 'react'
import { db, nowMeta } from '../data/db'
import { compressImage, validateImage } from './media'

export async function saveLocalImage(file: File) {
  validateImage(file)
  const blob = await compressImage(file)
  const id = `image-${crypto.randomUUID()}`
  await db.images.put({ ...nowMeta(id), id, name: file.name, type: file.type as 'image/jpeg' | 'image/png', size: blob.size, blob })
  return id
}

export async function deleteLocalImage(id?: string) {
  if (id && !id.startsWith('data:')) await db.images.delete(id)
}

export function useLocalImage(imageId?: string) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    let objectUrl: string | undefined
    let cancelled = false
    if (!imageId) { setUrl(undefined); return () => { cancelled = true } }
    if (imageId.startsWith('data:')) { setUrl(imageId); return () => { cancelled = true } }
    void db.images.get(imageId).then((record) => {
      if (cancelled || !record) return
      objectUrl = URL.createObjectURL(record.blob)
      setUrl(objectUrl)
    })
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [imageId])
  return url
}
