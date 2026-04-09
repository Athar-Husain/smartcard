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
} from "lucide-react";
import html2canvas from "html2canvas";

// Components
import CardFront from "../components/CardFront";
import CardBack from "../components/CardBack";
import CameraModal from "../components/CameraModal";
import FramerCardTilt from "../components/FramerCardTilt";

// ✅ RTK Query Hook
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
    defaultValues: {
      name: "",
      mobile: "",
      city: "",
    },
  });

  const [createUser] = useCreateUserMutation();

  // --- State ---
  const [photoUrl, setPhotoUrl] = useState(null); // Preview blob
  const [photoFile, setPhotoFile] = useState(null); // File for upload
  const [showCamera, setShowCamera] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [generatedCardUrl, setGeneratedCardUrl] = useState(null); // Backend Image URL

  const cardBackRef = useRef(null);

  // Watch fields for live preview
  const name = watch("name");
  const mobile = watch("mobile");
  const city = watch("city");

  // --- Handlers ---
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

  const handleDownload = async (side) => {
    try {
      if (side === "FRONT" && generatedCardUrl) {
        // Fetch and download the high-res backend image
        const response = await fetch(generatedCardUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `E-ID_Front_${name || "User"}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Download back side via canvas
        const element = cardBackRef.current;
        const canvas = await html2canvas(element, { scale: 2, useCORS: true });
        const link = document.createElement("a");
        link.download = `E-ID_Back.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      }
    } catch (err) {
      console.error("Download Error:", err);
      alert("Could not generate file. Please try again.");
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print ID - ${name}</title>
          <style>
            @page { size: 638px 1011px; margin: 0; }
            body { margin: 0; padding: 0; display: flex; flex-direction: column; align-items: center; }
            .print-card { width: 638px; height: 1011px; page-break-after: always; overflow: hidden; }
            img { width: 100%; height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <div class="print-card"><img src="${generatedCardUrl}" /></div>
          <div class="print-card">${cardBackRef.current.innerHTML}</div>
          <script>
            window.onload = () => { 
              setTimeout(() => { window.print(); window.close(); }, 800); 
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const onFormSubmit = async (data) => {
    if (!photoFile) return alert("Please capture a photo first.");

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
      console.error("Submission error:", err);
      alert(err.data?.message || "Failed to generate card.");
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

  return (
    <div className="min-h-screen bg-[#f8fafc] py-12 px-4 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-start">
        {/* --- FORM SECTION --- */}
        <div className="lg:col-span-5 bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100">
          <header className="mb-8 flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-black tracking-tight">
                Create Identity
              </h2>
              <p className="text-slate-500 mt-2 font-medium">
                Enter details to generate your official ID.
              </p>
            </div>
            {isVerified && (
              <button
                onClick={handleReset}
                className="p-2 text-slate-400 hover:text-orange-500 transition-colors"
              >
                <RefreshCcw size={20} />
              </button>
            )}
          </header>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
            <input
              {...register("name", { required: true })}
              className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl font-bold outline-none transition-all"
              placeholder="Full Name"
              disabled={isVerified}
            />
            <input
              {...register("mobile", {
                required: true,
                pattern: /^[0-9]{10}$/,
              })}
              className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl font-bold outline-none transition-all"
              placeholder="10-Digit Mobile"
              maxLength={10}
              disabled={isVerified}
            />
            <input
              {...register("city", { required: true })}
              className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl font-bold outline-none transition-all"
              placeholder="City Name"
              disabled={isVerified}
            />

            <div
              className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center gap-3 ${photoUrl ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-slate-50"}`}
            >
              {photoUrl ? (
                <div className="relative">
                  <img
                    src={photoUrl}
                    className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-md"
                    alt="Preview"
                  />
                  {!isVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl(null);
                        setPhotoFile(null);
                      }}
                      className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCamera(true)}
                  className="flex flex-col items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors py-4"
                >
                  <Camera size={32} />
                  <span className="text-xs font-black uppercase tracking-widest">
                    Capture Photo
                  </span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isVerified || !photoUrl}
              className={`w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl transition-all ${
                isVerified
                  ? "bg-emerald-600 text-white shadow-emerald-200"
                  : "bg-slate-900 text-white hover:bg-black shadow-slate-200"
              } disabled:opacity-70`}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={24} />
              ) : isVerified ? (
                <>
                  <ShieldCheck size={24} /> SECURED
                </>
              ) : (
                "GENERATE E-ID"
              )}
            </button>
          </form>
        </div>

        {/* --- PREVIEW SECTION --- */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-12">
          {/* Action Buttons */}
          <div className="flex gap-4 p-2 bg-white rounded-2xl shadow-sm border border-slate-100">
            <button
              onClick={() => handleDownload("FRONT")}
              disabled={!isVerified}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <Download size={18} /> Front
            </button>
            <button
              onClick={handlePrint}
              disabled={!isVerified}
              className="px-6 py-3 bg-slate-900 hover:bg-black disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <Printer size={18} /> Print All
            </button>
          </div>

          {!isVerified && (
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-full text-sm font-bold animate-pulse">
              <AlertCircle size={16} /> Verified Card will appear here
            </div>
          )}

          <div className="w-full flex flex-col items-center space-y-20 pb-20">
            {/* FRONT VIEW */}
            <div className="flex flex-col items-center gap-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Front View
              </span>
              <FramerCardTilt>
                <div className="card-view-port shadow-2xl bg-white">
                  {isVerified && generatedCardUrl ? (
                    <img
                      src={generatedCardUrl}
                      className="w-full h-full object-fill animate-in fade-in duration-700"
                      alt="Generated ID"
                    />
                  ) : (
                    <CardFront {...{ name, mobile, city, photoUrl }} />
                  )}
                </div>
              </FramerCardTilt>
            </div>

            {/* BACK VIEW */}
            <div className="flex flex-col items-center gap-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Back View
              </span>
              <FramerCardTilt>
                <div
                  ref={cardBackRef}
                  className="card-view-port shadow-2xl bg-white"
                >
                  <CardBack />
                </div>
              </FramerCardTilt>
            </div>
          </div>
        </div>
      </div>

      <CameraModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handleCapture}
      />

      <style>{`
        .card-view-port { width: 638px; height: 1011px; border-radius: 32px; overflow: hidden; zoom: 0.5; }
        @media (max-width: 768px) { .card-view-port { zoom: 0.35; } }
      `}</style>
    </div>
  );
};

export default UserForm;
