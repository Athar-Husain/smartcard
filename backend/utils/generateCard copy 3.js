// backend/utils/generateCard.js
import fs from "fs";
import path from "path";
import { createCanvas, loadImage, registerFont } from "canvas";

// ================= FONTS =================
const fontPath = path.join(process.cwd(), "fonts/poppins");

registerFont(path.join(fontPath, "Poppins-Regular.ttf"), {
  family: "Poppins",
  weight: "400",
});
registerFont(path.join(fontPath, "Poppins-Medium.ttf"), {
  family: "Poppins",
  weight: "500",
});
registerFont(path.join(fontPath, "Poppins-SemiBold.ttf"), {
  family: "Poppins",
  weight: "600",
});
registerFont(path.join(fontPath, "Poppins-Bold.ttf"), {
  family: "Poppins",
  weight: "700",
});
registerFont(path.join(fontPath, "Poppins-ExtraBold.ttf"), {
  family: "Poppins",
  weight: "800",
});
registerFont(path.join(fontPath, "Poppins-Black.ttf"), {
  family: "Poppins",
  weight: "900",
});

const generateCard = async ({ name, mobile, city, photoPath, savePath }) => {
  const canvasWidth = 638;
  const canvasHeight = 1011;

  const canvas = createCanvas(canvasWidth, canvasHeight);
  const ctx = canvas.getContext("2d");

  // ================= BACKGROUND =================
  const bgPath = path.join(process.cwd(), "assets/frontimage.png");

  try {
    const bgImage = await loadImage(bgPath);
    ctx.drawImage(bgImage, 0, 0, canvasWidth, canvasHeight);
  } catch {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // ================= PHOTO =================
  const photoSize = 300;
  const photoX = (canvasWidth - photoSize) / 2;
  const photoY = 200;
  const radius = 20;

  const img = await loadImage(photoPath);

  // Rounded rectangle helper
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

  // Clip rounded image
  roundRect(photoX, photoY, photoSize, photoSize, radius);
  ctx.clip();

  ctx.drawImage(img, photoX, photoY, photoSize, photoSize);

  ctx.restore();
  ctx.save();

  // Border
  roundRect(photoX, photoY, photoSize, photoSize, radius);
  ctx.strokeStyle = "#EA580C";
  ctx.lineWidth = 5;
  ctx.stroke();

  // ================= TEXT =================
  const startY = photoY + photoSize + 120;
  const gap = 70; // better spacing like frontend

  const drawRow = (label, value, y) => {
    const centerX = canvasWidth / 2;

    const labelX = centerX - 170;
    const colonX = centerX - 10;
    const valueX = centerX + 25;

    // LABEL
    ctx.fillStyle = "#EA580C";
    ctx.font = "800 20px Poppins";
    ctx.fillText(label.toUpperCase(), labelX, y);

    // COLON
    ctx.fillStyle = "#64748B";
    ctx.font = "900 20px Poppins";
    ctx.fillText(":", colonX, y);

    // VALUE
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 26px Poppins";
    ctx.fillText(value, valueX, y);
  };

  drawRow("Name", name || "--------", startY);
  drawRow("Mobile No.", mobile ? `+91 ${mobile}` : "0000000000", startY + gap);
  drawRow("City", city || "--------", startY + gap * 2);

  // ================= SAVE =================
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(savePath, buffer);
};

export default generateCard;
