import React from "react";
import MandirBaseImage from "../assets/backimage.png"; // Standard background image

const CardBack = () => {
  return (
    <div
      style={{
        position: "relative",
        width: "638px",
        height: "1011px",
        overflow: "hidden",
        background: "#fff",
      }}
    >
      {/* 1. BASE IMAGE */}
      <img
        src={MandirBaseImage}
        alt="Background"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          position: "relative",
          zIndex: 0,
        }}
      />

      {/* 2. PLAIN LAYER */}
      <div style={{ position: "absolute", inset: 0, background: "#fff" }} />

      {/* 3. CLEAN IMAGE ONLY (Back side as plain background) */}
      <img
        src={MandirBaseImage}
        className="w-full h-full object-cover"
        alt="Background Back"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          position: "absolute",
          inset: 0,
          zIndex: 5,
        }}
      />

      {/* 4. WATERMARK WATERMARKWatermarkWatermark Watermark Watermark Layer */}
      {/* <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "40px",
          zIndex: 10,
          opacity: 0.1,
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          alignItems: "center",
          pointerEvents: "none",
          transform: "rotate(-25deg)",
          fontSize: "10px",
        }}
      >
        {[...Array(20)].map((_, i) => (
          <span
            key={i}
            style={{ textTransform: "uppercase", fontWeight: "bold" }}
          >
            Ayodhya Digital ID Simulation
          </span>
        ))}
      </div> */}

      {/* Subtle security gloss */}
      <div className="absolute inset-0 bg-gradient-to-tr from-black/5 via-transparent to-white/5 pointer-events-none z-15" />
    </div>
  );
};

export default CardBack;
