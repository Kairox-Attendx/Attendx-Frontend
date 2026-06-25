import { api } from './api';

const IMAGEKIT_URL_ENDPOINT = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT;
const IMAGEKIT_PUBLIC_KEY   = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY;

/**
 * Uploads a file blob/File object directly to ImageKit CDN
 * using a signed token from our backend.
 * @param {File|Blob} file - The file to upload
 * @param {string} fileName - The desired file name
 * @param {string} folder - Folder path on ImageKit (e.g. '/attendance', '/profiles')
 * @returns {Promise<string>} - The CDN URL of the uploaded file
 */
export async function uploadToImageKit(file, fileName, folder = '/uploads') {
  // Get signed auth credentials from our backend
  const auth = await api.getImageKitAuth();

  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', fileName);
  formData.append('folder', folder);
  formData.append('publicKey', IMAGEKIT_PUBLIC_KEY);
  formData.append('token', auth.token);
  formData.append('expire', auth.expire);
  formData.append('signature', auth.signature);

  const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'ImageKit upload failed');
  }

  const result = await response.json();
  return result.url;
}

/**
 * Captures a photo from a video element and returns a Blob.
 * @param {HTMLVideoElement} videoEl
 * @returns {Promise<Blob>}
 */
export function capturePhotoFromVideo(videoEl) {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width  = videoEl.videoWidth  || 640;
      canvas.height = videoEl.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to capture photo from camera'));
      }, 'image/jpeg', 0.85);
    } catch (e) {
      reject(e);
    }
  });
}
