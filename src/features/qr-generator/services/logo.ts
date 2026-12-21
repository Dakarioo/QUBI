const files = {
  'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
  'image/jpeg': [255, 216, 255],
  'image/webp': [82, 73, 70, 70],
}
export async function readLogo(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024)
    throw Error('Choisis une image non vide de 5 Mo maximum.')
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const signature = files[file.type as keyof typeof files]
  if (
    !signature?.every((b, i) => header[i] === b) ||
    (file.type === 'image/webp' && String.fromCharCode(...header.slice(8)) !== 'WEBP')
  )
    throw Error('Format invalide. Choisis un PNG, JPEG ou WebP.')
  const image = await createImageBitmap(file).catch(() => {
    throw Error('Image illisible. Essaie un autre fichier.')
  })
  try {
    const max = Math.max(image.width, image.height)
    if (max > 4096 || image.width * image.height > 12000000)
      throw Error('Limite de 4 096 px par côté et 12 mégapixels.')
    const canvas = document.createElement('canvas')
    const n = (canvas.width = canvas.height = Math.min(768, max))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Import indisponible.')
    const w = (image.width * n) / max,
      h = (image.height * n) / max
    ctx.drawImage(image, (n - w) / 2, (n - h) / 2, w, h)
    if (!ctx.getImageData(0, 0, n, n).data.some((v, i) => i % 4 === 3 && v > 0))
      throw Error('Cette image est entièrement transparente.')
    return canvas.toDataURL('image/png')
  } finally {
    image.close()
  }
}
