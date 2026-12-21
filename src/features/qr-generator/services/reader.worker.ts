import jsQR from 'jsqr'

self.onmessage = ({ data }: { data: { images: ImageData[]; payload: Uint8Array } }) => {
  const { images, payload } = data
  const passed = images.every(({ data, width, height }) => {
    const qr = jsQR(data, width, height, { inversionAttempts: 'dontInvert' })
    return (
      qr?.binaryData.length === payload.length && qr.binaryData.every((byte, i) => byte === payload[i])
    )
  })
  self.postMessage(passed)
}
