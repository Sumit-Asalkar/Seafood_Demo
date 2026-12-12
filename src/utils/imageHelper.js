/**
 * Documented local image helper & client-side image compression for admin uploads.
 */
export const IMAGE_PATHS = {
  hero: '/images/hero-seafood.jpg',
  categories: {
    'fresh-fish': '/images/prod-bangda.jpg',
    'premium-fish': '/images/prod-pomfret.jpg',
    prawns: '/images/prod-prawns.jpg',
    crabs: '/images/prod-crab.jpg',
    shellfish: '/images/prod-shellfish.jpg',
    combos: '/images/prod-combo.jpg',
  },
  products: {
    pomfret: '/images/prod-pomfret.jpg',
    surmai: '/images/prod-surmai.jpg',
    bangda: '/images/prod-bangda.jpg',
    rawas: '/images/prod-rawas.jpg',
    prawns: '/images/prod-prawns.jpg',
    crab: '/images/prod-crab.jpg',
    squid: '/images/prod-squid.jpg',
    lobster: '/images/prod-crab.jpg',
    shellfish: '/images/prod-shellfish.jpg',
    combo: '/images/prod-combo.jpg',
    rohu: '/images/prod-rohu.jpg',
    tuna: '/images/prod-tuna.jpg',
  },
};

const APPROX_LS_QUOTA_BYTES = 4.5 * 1024 * 1024; // Conservative ~4.5 MB threshold

export function getLocalStorageUsage() {
  try {
    let totalChars = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      const val = localStorage.getItem(key) || '';
      totalChars += key.length + val.length;
    }
    const usedBytes = totalChars * 2;
    const percentUsed = Math.min(100, Math.round((usedBytes / APPROX_LS_QUOTA_BYTES) * 100));
    return {
      usedBytes,
      quotaBytes: APPROX_LS_QUOTA_BYTES,
      percentUsed,
      isNearFull: percentUsed >= 75,
    };
  } catch {
    return {
      usedBytes: 0,
      quotaBytes: APPROX_LS_QUOTA_BYTES,
      percentUsed: 0,
      isNearFull: false,
    };
  }
}

/**
 * Resizes and compresses an uploaded image file to maxDim (~800px) and returns a JPEG Data URL.
 */
export function compressImageToDataUrl(file, { maxDim = 800, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
