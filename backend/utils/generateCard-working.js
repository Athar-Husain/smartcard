import fs from 'fs';
import path from 'path';
import { createCanvas, loadImage } from 'canvas';

const generateCard = async ({ name, mobile, city, photoPath, savePath }) => {
  const canvasWidth = 638;
  const canvasHeight = 1011;
  const canvas = createCanvas(canvasWidth, canvasHeight);
  const ctx = canvas.getContext('2d');

  // Load background image (same as React)
  const bgPath = path.join(process.cwd(), 'assets/frontimage.png'); // make sure you put it in backend
  let bgImage;
  try {
    bgImage = await loadImage(bgPath);
    ctx.drawImage(bgImage, 0, 0, canvasWidth, canvasHeight);
  } catch (err) {
    // fallback white background
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // Draw profile photo
  const photoSize = 300;
  const photoX = (canvasWidth - photoSize) / 2;
  const photoY = 200;
  const img = await loadImage(photoPath);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 5;

  // Draw border
  ctx.fillRect(photoX, photoY, photoSize, photoSize);
  ctx.strokeRect(photoX, photoY, photoSize, photoSize);

  // Draw user image inside
  ctx.drawImage(img, photoX, photoY, photoSize, photoSize);

  // Text properties
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px Arial';
  ctx.textBaseline = 'top';

  // Vertical offset below photo
  const textStartY = photoY + photoSize + 50;

  // Centering function
  const drawLine = (label, value, y) => {
    const labelWidth = 140;
    const gap = 12;
    ctx.fillStyle = '#EA580C';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(label, canvasWidth / 2 - labelWidth - gap, y);
    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(':', canvasWidth / 2 - gap, y);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 26px Arial';
    ctx.fillText(value, canvasWidth / 2 + gap, y);
  };

  drawLine('Name', name || '--------', textStartY);
  drawLine('Mobile No.', mobile ? `+91 ${mobile}` : '0000000000', textStartY + 50);
  drawLine('City', city || '--------', textStartY + 100);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(savePath, buffer);
};

export default generateCard;