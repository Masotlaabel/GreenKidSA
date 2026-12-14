const website = 'https://greenkidsa.com'

// Use the existing service to sign each file. The browser sends it directly to
// the same storage location from the GreenKidSA origin allowed by the bucket.
export async function uploadToS3(file: File): Promise<string> {
  const res = await fetch('/api/upload-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName: file.name, fileType: file.type }),
  })
  if (!res.ok) throw new Error('Failed to get upload URL')
  const { uploadUrl, publicUrl } = await res.json()
  if (typeof uploadUrl !== 'string' || typeof publicUrl !== 'string') throw new Error('Invalid upload link')
  const signed = new URL(uploadUrl)
  if (signed.origin !== 'https://kinnor-applications-bucket.s3.us-east-1.amazonaws.com' ||
      signed.origin + signed.pathname !== publicUrl) throw new Error('Unexpected photo destination')

  return new Promise<string>((resolve, reject) => {
    const channel = new MessageChannel()
    const frame = document.createElement('iframe')
    frame.title = 'GreenKidSA photo transfer'
    frame.hidden = true
    frame.referrerPolicy = 'no-referrer'
    const finish = (ok: boolean) => {
      window.clearTimeout(timeout)
      window.removeEventListener('message', ready)
      channel.port1.close()
      frame.remove()
      if (ok) resolve(publicUrl)
      else reject(new Error('Photo upload failed. Please try again.'))
    }
    const ready = (event: MessageEvent) => {
      if (event.origin !== website || !frame.contentWindow ||
          event.source !== frame.contentWindow || event.data?.type !== 'greenkidsa-photo-ready') return
      window.removeEventListener('message', ready)
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => finish(false), 300000)
      channel.port1.onmessage = reply => finish(reply.data?.ok === true)
      channel.port1.onmessageerror = () => finish(false)
      try {
        frame.contentWindow.postMessage({
          type: 'greenkidsa-photo-put', photo: file, url: uploadUrl
        }, website, [channel.port2])
      } catch { finish(false) }
    }
    let timeout = window.setTimeout(() => finish(false), 20000)
    window.addEventListener('message', ready)
    frame.onerror = () => finish(false)
    frame.src = website + '/app-photos.html'
    document.body.append(frame)
  })
}
