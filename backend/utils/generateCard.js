import fs from "fs";
import path from "path";
import { createCanvas, loadImage, registerFont } from "canvas";

// ... (Font registration stays the same) ...

const generateCard = async ({ name, mobile, city, photoPath, savePath }) => {
  const canvasWidth = 638;
  const canvasHeight = 1011;

  const canvas = createCanvas(canvasWidth, canvasHeight);
  const ctx = canvas.getContext("2d");

  // 1. BACKGROUND
  const bgPath = path.join(process.cwd(), "assets/frontimage.png");
  try {
    const bgImage = await loadImage(bgPath);
    ctx.drawImage(bgImage, 0, 0, canvasWidth, canvasHeight);
  } catch {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // 2. PHOTO SETTINGS (Aligned with Frontend logic)
  const photoSize = 320; // Increased to 320 to match enhanced frontend
  const photoX = (canvasWidth - photoSize) / 2;
  const photoY = 180; // Adjusted to make room for center layout
  const radius = 24;

  // Save state before clipping
  ctx.save();

  // Helper for Rounded Rect
  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Clip and Draw Image
  roundRect(photoX, photoY, photoSize, photoSize, radius);
  ctx.clip();
  const img = await loadImage(photoPath);
  ctx.drawImage(img, photoX, photoY, photoSize, photoSize);

  // Restore to remove clipping
  ctx.restore();

  // Draw Border (Stroke after restore so it sits on top)
  ctx.strokeStyle = "#EA580C";
  ctx.lineWidth = 8; // Match enhanced frontend
  roundRect(photoX, photoY, photoSize, photoSize, radius);
  ctx.stroke();

  // 3. TEXT SECTION (The Alignment Fix)
  // We want the whole text block to be centered vertically in the remaining space
  const startY = photoY + photoSize + 100;
  const rowGap = 75;
  const labelWidth = 160; // Same as frontend width: "160px"

  // Aligning logic: We find a "Start X" that makes the whole row look centered
  // Total Row roughly = 160 (label) + 30 (colon) + 250 (value area)
  const contentStartX = 85;

  const drawRow = (label, value, y) => {
    ctx.textBaseline = "middle"; // CRITICAL for perfect alignment

    // LABEL (Orange, 800 weight)
    ctx.fillStyle = "#EA580C";
    ctx.font = '800 22px "Poppins"';
    ctx.fillText(label.toUpperCase(), contentStartX, y);

    // COLON (Gray, 900 weight)
    ctx.fillStyle = "#64748B";
    ctx.font = '900 22px "Poppins"';
    ctx.fillText(":", contentStartX + labelWidth, y);

    // VALUE (Dark, 900 weight)
    ctx.fillStyle = "#0F172A";
    ctx.font = '900 28px "Poppins"';
    // Uppercase formatting for values
    const textValue = value ? value.toString() : "-----------";
    ctx.fillText(textValue, contentStartX + labelWidth + 30, y);
  };

  drawRow("Name", name, startY);
  drawRow("Mobile", mobile ? `+91 ${mobile}` : null, startY + rowGap);
  drawRow("City", city, startY + rowGap * 2);

  // 4. SAVE
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(savePath, buffer);
};

export default generateCard;
