import React, { useRef, useState, useCallback, useEffect } from "react";
import Webcam from "react-webcam";
import {
  Camera,
  X,
  RotateCcw,
  ShieldCheck,
  RefreshCcw,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CameraModal = ({ isOpen, onClose, onCapture }) => {
  const webcamRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [facingMode, setFacingMode] = useState("user");

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      setCapturedImage(null);
      setCameraError(false);
    }
  }, [isOpen]);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    const img = new Image();
    img.src = imageSrc;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Set canvas to high-quality dimensions
      canvas.width = img.width;
      canvas.height = img.height;

      // Handle mirroring: if using front camera (user), we usually want to un-mirror for the final save
      if (facingMode === "user") {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(img, 0, 0);
      setCapturedImage(canvas.toDataURL("image/jpeg", 0.95));
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <AnimatePresence>
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative bg-white rounded-[32px] shadow-2xl max-w-md w-full overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-6 pb-2 flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black text-slate-900 leading-tight">
                Selfie Verification
              </h2>
              <div className="flex items-center gap-1.5 mt-1">
                <Info size={14} className="text-orange-500" />
                <p className="text-slate-500 font-medium text-xs">
                  Ensure face is clearly visible in good light.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors group"
            >
              <X
                size={20}
                className="text-slate-500 group-hover:rotate-90 transition-transform"
              />
            </button>
          </div>

          {/* Camera Viewport */}
          <div className="px-6 py-4 flex-1">
            <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden bg-slate-950 shadow-2xl border-2 border-slate-100">
              {cameraError ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <X className="text-red-500" size={32} />
                  </div>
                  <h3 className="text-red-600 font-bold mb-1">Camera Error</h3>
                  <p className="text-slate-400 text-xs">
                    Please check browser permissions and refresh.
                  </p>
                </div>
              ) : !capturedImage ? (
                <>
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    onUserMediaError={() => setCameraError(true)}
                    className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                    videoConstraints={{
                      facingMode: { ideal: facingMode },
                      width: { ideal: 1080 },
                      height: { ideal: 1350 },
                    }}
                  />

                  {/* Modern Scanning Overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Corner Brackets */}
                    <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-white/60 rounded-tl-lg" />
                    <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-white/60 rounded-tr-lg" />
                    <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-white/60 rounded-bl-lg" />
                    <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-white/60 rounded-br-lg" />

                    {/* Scanning Animation Line */}
                    <motion.div
                      animate={{ y: [0, 300, 0] }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-full h-1 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent shadow-[0_0_20px_rgba(234,88,12,0.8)]"
                    />
                  </div>

                  {/* UI Controls on Feed */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <button
                      onClick={toggleCamera}
                      className="w-10 h-10 bg-black/30 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all"
                    >
                      <RefreshCcw size={18} />
                    </button>
                  </div>

                  <div className="absolute bottom-8 inset-x-0 flex justify-center">
                    <button
                      onClick={capture}
                      className="group relative p-1 bg-white/20 rounded-full backdrop-blur-sm border-2 border-white/30 transition-all hover:scale-105 active:scale-90"
                    >
                      <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-orange-600/40 border-4 border-white">
                        <Camera size={28} />
                      </div>
                    </button>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative h-full"
                >
                  <img
                    src={capturedImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />

                  {/* Success Indicator Overlay */}
                  <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-emerald-500 px-4 py-1.5 rounded-full shadow-lg">
                    <ShieldCheck size={16} className="text-white" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">
                      Image Ready
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 pb-8 pt-2">
            {!capturedImage ? (
              <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                Real-time Biometric Stream
              </p>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => setCapturedImage(null)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-all text-sm"
                >
                  <RotateCcw size={16} /> Retake
                </button>
                <button
                  onClick={() => {
                    onCapture(capturedImage);
                    onClose();
                  }}
                  className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all text-sm"
                >
                  <ShieldCheck size={16} /> Use Photo
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CameraModal;
