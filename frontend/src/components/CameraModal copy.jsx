import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Camera, X, RotateCcw, ShieldCheck, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";

const CameraModal = ({ isOpen, onClose, onCapture }) => {
  const webcamRef = useRef(null);

  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [facingMode, setFacingMode] = useState("user"); // front/back

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    const img = new Image();
    img.src = imageSrc;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = img.width;
      canvas.height = img.height;

      // Fix mirror
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);

      setCapturedImage(canvas.toDataURL("image/jpeg", 0.9));
    };
  }, []);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-2xl"
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-white rounded-[28px] sm:rounded-[40px] shadow-[0_32px_128px_rgba(0,0,0,0.3)] max-w-xl w-full overflow-hidden border border-white/20"
      >
        {/* Close Button */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
          <button
            onClick={onClose}
            className="p-2 sm:p-3 bg-black/5 hover:bg-black/10 rounded-full transition-all"
          >
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-8">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Biometric Capture
            </h2>
            <p className="text-slate-500 font-medium text-sm sm:text-base">
              Align your face within the frame for verification.
            </p>
          </div>

          {/* Camera Box */}
          <div className="relative aspect-[3/4] rounded-[24px] sm:rounded-[32px] overflow-hidden bg-slate-100 shadow-inner group">
            {cameraError ? (
              <div className="flex items-center justify-center h-full text-center p-4">
                <p className="text-red-500 font-semibold text-sm">
                  Camera not supported or permission denied.
                </p>
              </div>
            ) : !capturedImage ? (
              <>
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  onUserMediaError={() => setCameraError(true)}
                  className="w-full h-full object-cover scale-x-[-1]"
                  videoConstraints={{
                    facingMode: { ideal: facingMode },
                    width: { ideal: 720 },
                    height: { ideal: 1280 },
                  }}
                />

                {/* Frame Overlay */}
                <div className="absolute inset-0 border-[2px] sm:border-[3px] border-white/30 rounded-[24px] sm:rounded-[32px] m-4 sm:m-6 pointer-events-none" />

                {/* Capture Button */}
                <button
                  onClick={capture}
                  className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 group-hover:scale-110 active:scale-95 transition-all w-16 h-16 sm:w-20 sm:h-20 bg-orange-600 rounded-full border-[5px] sm:border-[6px] border-white shadow-2xl flex items-center justify-center text-white"
                >
                  <Camera size={28} className="sm:w-8 sm:h-8" />
                </button>

                {/* Toggle Camera Button */}
                <button
                  onClick={toggleCamera}
                  className="absolute top-6 sm:top-8 right-6 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  <RefreshCcw size={20} className="text-slate-700" />
                </button>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full"
              >
                <img
                  src={capturedImage}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/20" />

                {/* Action Buttons */}
                <div className="absolute bottom-4 sm:bottom-8 inset-x-4 sm:inset-x-8 flex gap-3 sm:gap-4">
                  <button
                    onClick={() => setCapturedImage(null)}
                    className="flex-1 py-3 sm:py-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl sm:rounded-2xl font-bold text-white flex items-center justify-center gap-2 hover:bg-white/30 transition-all text-sm sm:text-base"
                  >
                    <RotateCcw size={16} /> Retake
                  </button>

                  <button
                    onClick={() => {
                      onCapture(capturedImage);
                      onClose();
                    }}
                    className="flex-1 py-3 sm:py-4 bg-emerald-500 rounded-xl sm:rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-all text-sm sm:text-base"
                  >
                    <ShieldCheck size={16} /> Confirm
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-4 sm:px-8 py-3 sm:py-4 flex items-center gap-3 text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            Secure Camera Capture
          </span>
        </div>
      </motion.div>
    </div>
  );
};

export default CameraModal;
