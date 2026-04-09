import React from "react";
import MandirBaseImage from "../assets/frontimage.png";

const CardFront = ({
  name,
  mobile,
  city,
  photoUrl,
  idNumber = "REG-2024-001",
}) => {
  // Common Styles for Label and Value
  const labelStyle = {
    width: "140px",
    fontSize: "18px",
    fontWeight: "800",
    color: "#EA580C", // Saffron/Orange tone
    textTransform: "uppercase",
    letterSpacing: "1px",
  };

  const valueStyle = {
    fontSize: "24px",
    fontWeight: "900",
    color: "#1E293B",
    textTransform: "capitalize",
    flex: 1,
  };

  const separatorStyle = {
    margin: "0 15px",
    fontWeight: "900",
    color: "#94A3B8",
    fontSize: "20px",
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#fff",
        overflow: "hidden",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      {/* BACKGROUND LAYER */}
      <img
        src={MandirBaseImage}
        alt="Background"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
        }}
      />

      {/* CONTENT LAYER */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "180px 45px 40px 45px", // Adjusted top padding
        }}
      >
        {/* PROFILE PHOTO WITH PREMIUM FRAME */}
        <div
          style={{
            width: "280px",
            height: "280px",
            padding: "8px",
            backgroundColor: "#fff",
            border: "2px solid #E2E8F0",
            borderRadius: "30px", // More rounded for modern look
            boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "22px",
              overflow: "hidden",
              border: "4px solid #EA580C",
            }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifySurface: "center",
                  background:
                    "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)",
                  color: "#94A3B8",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                PHOTO REQUIRED
              </div>
            )}
          </div>
        </div>

        {/* ID BADGE CHIP (Small Detail for professionalism) */}
        <div
          style={{
            backgroundColor: "#EA580C",
            color: "#fff",
            padding: "4px 16px",
            borderRadius: "100px",
            fontSize: "12px",
            fontWeight: "800",
            letterSpacing: "2px",
            marginBottom: "20px",
            boxShadow: "0 4px 6px -1px rgba(234, 88, 12, 0.3)",
          }}
        >
          Tag
        </div>

        {/* DETAILS BLOCK */}
        <div
          style={{
            width: "90%",
            backgroundColor: "rgba(255, 255, 255, 0)", // Glassmorphism effect
            backdropFilter: "blur(10px)",
            padding: "40px",
            borderRadius: "24px",
            border: "1px solid rgba(255, 255, 255, 0.5)",
            boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)",
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          >
            {/* NAME ROW */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <span style={labelStyle}>Name</span>
              <span style={separatorStyle}>:</span>
              <div style={valueStyle}>{name || "Guest User"}</div>
            </div>

            {/* MOBILE ROW */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <span style={labelStyle}>Mobile</span>
              <span style={separatorStyle}>:</span>
              <div
                style={{
                  ...valueStyle,
                  letterSpacing: "1px",
                  color: "#475569",
                }}
              >
                +91 {mobile || "00000 00000"}
              </div>
            </div>

            {/* CITY ROW */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <span style={labelStyle}>City</span>
              <span style={separatorStyle}>:</span>
              <div style={{ ...valueStyle, color: "#475569" }}>
                {city || "Not Specified"}
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER WATERMARK */}
        <div
          style={{
            marginTop: "auto",
            fontSize: "14px",
            fontWeight: "700",
            color: "rgba(0,0,0,0.3)",
            letterSpacing: "1px",
          }}
        >
          Valid for 2024-2025
        </div>
      </div>
    </div>
  );
};

export default CardFront;
