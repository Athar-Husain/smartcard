import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true, unique: true },
    city: { type: String },
    uploadedImage: { type: String }, // Path in /uploads
    cardImage: { type: String }, // Path in /cards
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
