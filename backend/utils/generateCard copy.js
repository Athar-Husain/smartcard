import fs from "fs";
import { createCanvas, loadImage } from "canvas";

const generateCard = async ({ name, mobile, city, photoPath, savePath }) => {
  const canvas = createCanvas(600, 350);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Load user photo
  const img = await loadImage(photoPath);
  ctx.drawImage(img, 20, 50, 120, 120);

  // Text
  ctx.fillStyle = "#EA580C";
  ctx.font = "bold 20px Arial";
  ctx.fillText("Name: " + name, 160, 80);
  ctx.fillText("Mobile: " + mobile, 160, 120);
  ctx.fillText("City: " + city, 160, 160);

  const buffer = canvas.toBuffer("image/jpeg");
  fs.writeFileSync(savePath, buffer);
};

export default generateCard;
