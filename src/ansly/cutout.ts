export interface CutoutAsset {
  url: string;
  width: number;
  height: number;
}

export interface CroppedRgbaBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

/**
 * Removes uniform white/near-white exterior background connected to the borders
 * of an RGBA pixel buffer via breadth-first flood fill, then gently feathers
 * 1px boundary fringes and returns the tight opaque bounding box.
 */
export function removeWhiteBackgroundFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): CroppedRgbaBounds {
  const total = width * height;
  const visited = new Uint8Array(total);
  const removed = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isExteriorBg = (idx: number): boolean => {
    const off = idx * 4;
    if (data[off + 3] < 20) return true;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return minC >= 245 && maxC - minC <= 12;
  };

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isExteriorBg(idx)) {
      removed[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(idx - 1);
    if (x + 1 < width) enqueue(idx + 1);
    if (y > 0) enqueue(idx - width);
    if (y + 1 < height) enqueue(idx + width);
  }

  // Targeted cleanup of faint floor cast-shadows in bottom 14% connected to removed pixels
  const floorStartY = Math.floor(height * 0.86);
  const floorQueue = new Int32Array(total);
  let fHead = 0;
  let fTail = 0;
  const floorVisited = new Uint8Array(total);

  const isFloorShadow = (idx: number): boolean => {
    const off = idx * 4;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return minC >= 204 && maxC - minC <= 14;
  };

  for (let y = floorStartY; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (removed[idx] || floorVisited[idx]) continue;
      const touchesRemoved =
        (x > 0 && removed[idx - 1]) ||
        (x + 1 < width && removed[idx + 1]) ||
        (y > 0 && removed[idx - width]) ||
        (y + 1 < height && removed[idx + width]);
      if (touchesRemoved && isFloorShadow(idx)) {
        floorVisited[idx] = 1;
        removed[idx] = 1;
        floorQueue[fTail++] = idx;
      }
    }
  }

  while (fHead < fTail) {
    const idx = floorQueue[fHead++];
    const x = idx % width;
    const y = (idx - x) / width;
    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x + 1 < width ? idx + 1 : -1,
      y > floorStartY ? idx - width : -1,
      y + 1 < height ? idx + width : -1,
    ];
    for (const n of neighbors) {
      if (n >= 0 && !removed[n] && !floorVisited[n]) {
        floorVisited[n] = 1;
        if (isFloorShadow(n)) {
          removed[n] = 1;
          floorQueue[fTail++] = n;
        }
      }
    }
  }

  // Softly fade 1px anti-aliased bright fringes touching removed pixels
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const off = idx * 4;
      if (removed[idx]) {
        data[off + 3] = 0;
        continue;
      }

      const touchesRemoved =
        (x > 0 && removed[idx - 1]) ||
        (x + 1 < width && removed[idx + 1]) ||
        (y > 0 && removed[idx - width]) ||
        (y + 1 < height && removed[idx + width]);

      if (touchesRemoved) {
        const r = data[off];
        const g = data[off + 1];
        const b = data[off + 2];
        const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
        const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
        if (minC >= 224 && maxC - minC <= 18) {
          const factor = Math.max(0, Math.min(1, (246 - minC) / 22));
          data[off + 3] = Math.round(data[off + 3] * factor);
        }
      }
    }
  }

  // Compute tight opaque bounding box (alpha > 16)
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { minX: 0, minY: 0, maxX: width - 1, maxY: height - 1, width, height };
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

const cutoutCache = new Map<string, Promise<CutoutAsset>>();

export function loadTransparentCutout(src: string): Promise<CutoutAsset> {
  const existing = cutoutCache.get(src);
  if (existing) return existing;

  const task = new Promise<CutoutAsset>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ url: src, width: w, height: h });
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const bounds = removeWhiteBackgroundFromImageData(imageData.data, w, h);
        ctx.putImageData(imageData, 0, 0);

        const cropped = document.createElement('canvas');
        cropped.width = bounds.width;
        cropped.height = bounds.height;
        const cctx = cropped.getContext('2d');
        if (!cctx) {
          resolve({ url: src, width: w, height: h });
          return;
        }
        cctx.drawImage(
          canvas,
          bounds.minX,
          bounds.minY,
          bounds.width,
          bounds.height,
          0,
          0,
          bounds.width,
          bounds.height,
        );

        cropped.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ url: src, width: w, height: h });
              return;
            }
            resolve({
              url: URL.createObjectURL(blob),
              width: bounds.width,
              height: bounds.height,
            });
          },
          'image/png',
        );
      } catch {
        resolve({ url: src, width: img.naturalWidth || 768, height: img.naturalHeight || 1024 });
      }
    };
    img.onerror = () => {
      resolve({ url: src, width: 768, height: 1024 });
    };
    img.src = src;
  });

  cutoutCache.set(src, task);
  return task;
}
