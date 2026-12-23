/** Redraws a picture for a screen with fewer colors, passing each pixel's error on to its neighbors. */
export function oldPicture(src: string, width: number, height: number, colors: "mono" | "web") {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const image = new Image();
  image.addEventListener("load", () => {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, image.naturalWidth * scale, image.naturalHeight * scale);
    const pixels = ctx.getImageData(0, 0, width, height), { data } = pixels;
    const mono = colors === "mono";
    const values = new Float32Array(data.length);
    for (let i = 0; i < data.length; i += 4) {
      const light = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
      // These are dark interfaces, and a dark picture in one bit is a black rectangle.
      for (let c = 0; c < 3; c += 1) values[i + c] = mono ? 255 - Math.min(255, light * 2.3) : data[i + c];
    }
    const step = mono ? 255 : 51;
    // Atkinson's version, which drops a quarter of the error and keeps the whites clean.
    const near = [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) for (let c = 0; c < 3; c += 1) {
      const i = (y * width + x) * 4 + c, rounded = Math.max(0, Math.min(255, Math.round(values[i] / step) * step));
      const error = (values[i] - rounded) / 8;
      data[i] = rounded;
      for (const [dx, dy] of near) if (x + dx >= 0 && x + dx < width && y + dy < height) values[i + (dy * width + dx) * 4] += error;
    }
    ctx.putImageData(pixels, 0, 0);
  });
  image.src = src;
  return canvas;
}
