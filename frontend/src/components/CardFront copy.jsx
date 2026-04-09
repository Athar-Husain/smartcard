import React from "react";
import MandirBaseImage from "../assets/frontimage.png";

const CardFront = ({ name, mobile, city, photoUrl }) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#fff",
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* BACKGROUND */}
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

      {/* CONTENT CONTAINER */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center", // centers everything horizontally
          padding: "200px 45px 40px 45px",
        }}
      >
        {/* PROFILE PHOTO */}
        <div
          style={{
            width: "300px",
            height: "300px",
            backgroundColor: "#fff",
            border: "5px solid #EA580C",
            borderRadius: "20px",
            overflow: "hidden",
            marginBottom: "50px",
            boxShadow: "0 12px 20px -5px rgba(0,0,0,0.15)",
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
                justifyContent: "center",
                color: "#94A3B8",
                fontSize: "16px",
                fontWeight: "600",
                background: "#F8FAFC",
              }}
            >
              No Photo
            </div>
          )}
        </div>

        {/* DETAILS WRAPPER (THIS IS THE KEY FIX) */}
        <div
          style={{
            marginTop: "50px",
            display: "flex",
            justifyContent: "center", // center the block
            alignItems: "center",
            width: "100%",
          }}
        >
          {/* DETAILS SECTION */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "28px",
              //   maxWidth: "600px", // keeps alignment consistent
            }}
          >
            {/* NAME */}
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <span
                style={{
                  width: "140px",
                  fontSize: "20px",
                  fontWeight: "800",
                  color: "#EA580C",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Name
              </span>
              <span
                style={{
                  margin: "0 12px",
                  fontWeight: "900",
                  color: "#64748B",
                }}
              >
                :
              </span>
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: "900",
                  color: "#0F172A",
                  textTransform: "capitalize",
                }}
              >
                {name || "--------"}
              </div>
            </div>

            {/* MOBILE */}
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <span
                style={{
                  width: "140px",
                  fontSize: "20px",
                  fontWeight: "800",
                  color: "#EA580C",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Mobile No.
              </span>
              <span
                style={{
                  margin: "0 12px",
                  fontWeight: "900",
                  color: "#64748B",
                }}
              >
                :
              </span>
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: "700",
                  color: "#334155",
                }}
              >
                +91 {mobile || "0000000000"}
              </div>
            </div>

            {/* CITY */}
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <span
                style={{
                  width: "140px",
                  fontSize: "20px",
                  fontWeight: "800",
                  color: "#EA580C",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                City
              </span>
              <span
                style={{
                  margin: "0 12px",
                  fontWeight: "900",
                  color: "#64748B",
                }}
              >
                :
              </span>
              <div
                style={{
                  fontSize: "25px",
                  fontWeight: "700",
                  color: "#334155",
                  textTransform: "capitalize",
                }}
              >
                {city || "--------"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardFront;
