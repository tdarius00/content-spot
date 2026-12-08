import exifr from 'exifr';

export interface PhotoInfo {
  dataUrl: string;
  /** GPS position stored in the original file by the phone, if any */
  gps?: { lat: number; lng: number };
  /** compass bearing the phone was pointing at, if stored */
  facing?: number;
}

/** Reads location from the photo itself, then shrinks it so it can be stored. */
export async function readPhoto(file: File): Promise<PhotoInfo> {
  let gps: PhotoInfo['gps'];
  let facing: number | undefined;
  try {
    const meta = await exifr.parse(file, { gps: true, pick: ['GPSImgDirection', 'latitude', 'longitude'] });
    if (meta && Number.isFinite(meta.latitude) && Number.isFinite(meta.longitude)) {
      gps = { lat: meta.latitude, lng: meta.longitude };
    }
    if (meta && Number.isFinite(meta.GPSImgDirection)) facing = Math.round(meta.GPSImgDirection) % 360;
  } catch {
    // no readable metadata: the pin has to be placed by hand
  }

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.8), gps, facing };
}
