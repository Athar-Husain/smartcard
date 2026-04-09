import fs from "fs";
import path from "path";
import { createCanvas, loadImage, registerFont } from "canvas";

// ✅ Register Poppins fonts (put these files in backend/fonts/)
const fontPath = path.join(process.cwd(), "fonts/poppins");
// Register multiple weights (important)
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

  // ✅ Background Image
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

  const img = await loadImage(photoPath);

  // white background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(photoX, photoY, photoSize, photoSize);

  // border
  ctx.strokeStyle = "#EA580C";
  ctx.lineWidth = 5;
  ctx.strokeRect(photoX, photoY, photoSize, photoSize);

  // image
  ctx.drawImage(img, photoX, photoY, photoSize, photoSize);

  // ================= TEXT =================
  const startY = photoY + photoSize + 100;

  const drawRow = (label, value, y) => {
    const centerX = canvasWidth / 2;

    const labelX = centerX - 160;
    const colonX = centerX - 10;
    const valueX = centerX + 20;

    // LABEL
    ctx.fillStyle = "#EA580C";
    ctx.font = "800 20px Poppins";
    ctx.textAlign = "left";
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
  drawRow("Mobile No.", mobile ? `+91 ${mobile}` : "0000000000", startY + 60);
  drawRow("City", city || "--------", startY + 120);

  // ================= SAVE =================
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(savePath, buffer);
};

export default generateCard;
