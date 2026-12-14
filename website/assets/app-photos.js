// Upload directly from the corporate origin already approved by the photo store.
// This frame has no session logic and never stores the file or its signed URL.
(() => {
  'use strict';
  const app = 'https://app.greenkidsa.com';
  const storage = 'https://kinnor-applications-bucket.s3.us-east-1.amazonaws.com';
  if (location.origin !== 'https://greenkidsa.com' || window === parent) return;
  let used = false;
  window.addEventListener('message', async event => {
    if (used || event.origin !== app || event.source !== parent ||
        event.data?.type !== 'greenkidsa-photo-put' || event.ports.length !== 1) return;
    used = true;
    const port = event.ports[0];
    try {
      const { photo, url } = event.data;
      const target = new URL(url);
      if (!(photo instanceof Blob) || !photo.type.startsWith('image/') ||
          target.origin !== storage || target.username || target.password || target.hash ||
          !/^\/waste-reports\/[a-f\d-]{36}\.[a-z0-9_-]+$/i.test(target.pathname) ||
          target.searchParams.get('X-Amz-Algorithm') !== 'AWS4-HMAC-SHA256' ||
          !target.searchParams.get('X-Amz-Signature')) throw new Error();
      const response = await fetch(url, {
        method: 'PUT', body: photo, headers: { 'Content-Type': photo.type },
        credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      });
      port.postMessage({ ok: response.ok });
    } catch {
      port.postMessage({ ok: false });
    } finally {
      port.close();
    }
  });
  parent.postMessage({type:'greenkidsa-photo-ready'},app);
})();
