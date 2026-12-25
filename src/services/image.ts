export function resizeImage(file: File): Promise<string> {
  return new Promise((ok, fail) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8_000_000) return fail();
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'), q = Math.min(1, 900 / Math.max(img.width, img.height));
      c.width = img.width * q; c.height = img.height * q;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); // re-encoding strips photo metadata, including GPS
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = fail;
    img.src = URL.createObjectURL(file);
  });
}
