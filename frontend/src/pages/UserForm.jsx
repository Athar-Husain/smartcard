import React, { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  Camera,
  Download,
  Printer,
  Loader2,
  ShieldCheck,
  Trash2,
  AlertCircle,
  RefreshCcw,
  User,
  Phone,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import jsPDF from "jspdf";
import { motion, AnimatePresence } from "framer-motion";

// Components
import CardFront from "../components/CardFront";
import CardBack from "../components/CardBack";
import CameraModal from "../components/CameraModal";
import FramerCardTilt from "../components/FramerCardTilt";

// Assets & Store
import CardBackImage from "../assets/backimage.png";
import { useCreateUserMutation } from "../store/api";

const UserForm = () => {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: { name: "", mobile: "", city: "" },
  });

  const [createUser] = useCreateUserMutation();

  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [generatedCardUrl, setGeneratedCardUrl] = useState(null);

  const cardBackRef = useRef(null);

  const name = watch("name");
  const mobile = watch("mobile");
  const city = watch("city");

  // Constants matching AdminDashboard
  const CARD_WIDTH = 638;
  const CARD_HEIGHT = 1011;

  const dataURLtoFile = (dataUrl, filename) => {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
  };

  const handleCapture = (imageSrc) => {
    setPhotoUrl(imageSrc);
    setPhotoFile(dataURLtoFile(imageSrc, "photo.jpg"));
    setIsVerified(false);
    setGeneratedCardUrl(null);
    setShowCamera(false);
  };

  // Helper to load images for PDF (Same as AdminDashboard)
  const loadImage = (src) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  };

  // Shared Logic to generate PDF structure
  const generateCardPDF = async () => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [CARD_WIDTH, CARD_HEIGHT],
      hotfixes: ["px_scaling"],
    });

    const [frontImg, backImg] = await Promise.all([
      loadImage(generatedCardUrl),
      loadImage(CardBackImage),
    ]);

    pdf.addImage(frontImg, "PNG", 0, 0, CARD_WIDTH, CARD_HEIGHT);
    pdf.addPage([CARD_WIDTH, CARD_HEIGHT], "portrait");
    pdf.addImage(backImg, "PNG", 0, 0, CARD_WIDTH, CARD_HEIGHT);

    return pdf;
  };

  const handlePrint = async () => {
    if (!generatedCardUrl) return;
    try {
      const pdf = await generateCardPDF();
      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url);
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
      }
    } catch (err) {
      console.error("Print Error:", err);
      alert("Error opening print preview.");
    }
  };

  const handleDownload = async () => {
    if (!generatedCardUrl) return;
    try {
      const pdf = await generateCardPDF();
      pdf.save(`${name.replace(/\s+/g, "_")}_ID_Card.pdf`);
    } catch (err) {
      console.error("Download Error:", err);
      alert("Error generating download.");
    }
  };

  const onFormSubmit = async (data) => {
    if (!photoFile) return;
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("mobile", data.mobile);
      formData.append("city", data.city);
      formData.append("photo", photoFile);

      const result = await createUser(formData).unwrap();
      setGeneratedCardUrl(result.cardImage);
      setIsVerified(true);
    } catch (err) {
      alert(err.data?.message || "Generation failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsVerified(false);
    setGeneratedCardUrl(null);
    setPhotoUrl(null);
    setPhotoFile(null);
    reset();
  };

  const ErrorMsg = ({ name }) => (
    <AnimatePresence>
      {errors[name] && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className="text-red-500 text-[11px] font-bold mt-1.5 ml-4 flex items-center gap-1"
        >
          <AlertCircle size={12} /> {errors[name].message}
        </motion.p>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-start">
        {/* --- FORM SECTION --- */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-5 bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl border border-slate-200/60"
        >
          <div className="mb-10 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                Identity Hub
              </h2>
              <p className="text-slate-500 font-medium mt-1">
                Generate your official digital ID
              </p>
            </div>
            {isVerified && (
              <button
                onClick={handleReset}
                className="p-3 bg-slate-100 hover:bg-orange-100 text-slate-500 hover:text-orange-600 rounded-2xl transition-all"
              >
                <RefreshCcw size={20} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            <div className="space-y-5">
              <div className="relative group">
                <div
                  className={`relative flex items-center bg-slate-50 border-2 rounded-2xl transition-all ${
                    errors.name
                      ? "border-red-200"
                      : "border-slate-100 focus-within:border-blue-500"
                  }`}
                >
                  <User
                    className={`ml-4 ${errors.name ? "text-red-400" : "text-slate-400"}`}
                    size={20}
                  />
                  <input
                    {...register("name", {
                      required: "Full name is required",
                      minLength: { value: 3, message: "Too short" },
                    })}
                    placeholder="Full Name"
                    disabled={isVerified}
                    className="w-full pl-3 pr-4 py-4 bg-transparent font-bold outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />
                </div>
                <ErrorMsg name="name" />
              </div>

              <div className="relative group">
                <div
                  className={`relative flex items-center bg-slate-50 border-2 rounded-2xl transition-all ${
                    errors.mobile
                      ? "border-red-200"
                      : "border-slate-100 focus-within:border-blue-500"
                  }`}
                >
                  <Phone
                    className={`ml-4 ${errors.mobile ? "text-red-400" : "text-slate-400"}`}
                    size={20}
                  />
                  <input
                    {...register("mobile", {
                      required: "Mobile number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Must be exactly 10 digits",
                      },
                    })}
                    placeholder="10-Digit Mobile"
                    maxLength={10}
                    disabled={isVerified}
                    className="w-full pl-3 pr-4 py-4 bg-transparent font-bold outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />
                </div>
                <ErrorMsg name="mobile" />
              </div>

              <div className="relative group">
                <div
                  className={`relative flex items-center bg-slate-50 border-2 rounded-2xl transition-all ${
                    errors.city
                      ? "border-red-200"
                      : "border-slate-100 focus-within:border-blue-500"
                  }`}
                >
                  <MapPin
                    className={`ml-4 ${errors.city ? "text-red-400" : "text-slate-400"}`}
                    size={20}
                  />
                  <input
                    {...register("city", { required: "City name is required" })}
                    placeholder="City"
                    disabled={isVerified}
                    className="w-full pl-3 pr-4 py-4 bg-transparent font-bold outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />
                </div>
                <ErrorMsg name="city" />
              </div>
            </div>

            <div
              className={`relative p-6 border-2 border-dashed rounded-[2rem] transition-all flex flex-col items-center justify-center min-h-[180px] ${
                photoUrl
                  ? "border-emerald-500/30 bg-emerald-50/20"
                  : "border-slate-200 bg-slate-50/50"
              }`}
            >
              {photoUrl ? (
                <div className="text-center">
                  <div className="relative inline-block">
                    <img
                      src={photoUrl}
                      className="w-28 h-28 rounded-3xl object-cover ring-4 ring-white shadow-xl"
                      alt="Preview"
                    />
                    {!isVerified && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl(null);
                          setPhotoFile(null);
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-xl shadow-lg hover:scale-110 transition-transform"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-emerald-600 font-bold text-xs uppercase tracking-widest flex items-center gap-1 justify-center">
                    <CheckCircle2 size={14} /> Photo Captured
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCamera(true)}
                  className="flex flex-col items-center gap-3 group"
                >
                  <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-200 group-hover:border-blue-500 transition-all">
                    <Camera
                      className="text-slate-400 group-hover:text-blue-500 transition-colors"
                      size={32}
                    />
                  </div>
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                    Biometric Capture
                  </span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isVerified || !photoUrl}
              className={`w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-2xl active:scale-[0.98] ${
                isVerified
                  ? "bg-emerald-600 text-white shadow-emerald-200"
                  : "bg-slate-900 text-white hover:bg-black shadow-slate-300 disabled:bg-slate-200 disabled:text-slate-400"
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : isVerified ? (
                <>
                  <ShieldCheck /> CARD SECURED
                </>
              ) : (
                "GENERATE ID"
              )}
            </button>
          </form>
        </motion.div>

        {/* --- PREVIEW SECTION --- */}
        <div className="lg:col-span-7 flex flex-col items-center gap-10">
          <AnimatePresence>
            {isVerified && (
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex gap-4 p-2.5 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white sticky top-4 z-10"
              >
                <button
                  onClick={handleDownload}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors"
                >
                  <Download size={18} /> Save Image
                </button>
                <button
                  onClick={handlePrint}
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-black transition-colors"
                >
                  <Printer size={18} /> Print Card
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="w-full flex flex-col items-center gap-16">
            <FramerCardTilt>
              <div className="card-viewport shadow-2xl">
                {isVerified && generatedCardUrl ? (
                  <img
                    src={generatedCardUrl}
                    className="w-full h-full object-fill rounded-[32px]"
                    alt="Final Front"
                  />
                ) : (
                  <CardFront {...{ name, mobile, city, photoUrl }} />
                )}
              </div>
            </FramerCardTilt>

            <FramerCardTilt>
              <div ref={cardBackRef} className="card-viewport shadow-2xl">
                <CardBack />
              </div>
            </FramerCardTilt>
          </div>
        </div>
      </div>

      <CameraModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handleCapture}
      />

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .card-viewport { width: 638px; height: 1011px; border-radius: 32px; overflow: hidden; zoom: 0.5; background: white; transform-origin: top center;}
        @media (max-width: 1024px) { .card-viewport { zoom: 0.45; } }
        @media (max-width: 640px) { .card-viewport { zoom: 0.38; } }
      `,
        }}
      />
    </div>
  );
};

export default UserForm;
