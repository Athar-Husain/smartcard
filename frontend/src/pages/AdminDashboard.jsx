import React, { useState, useRef } from "react";
import {
  useGetUsersQuery,
  useDeleteUserMutation,
  useGetAllUsersQuery,
} from "../store/api";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Trash2,
  Search,
  Calendar,
  Users,
  MapPin,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import CardBackImage from "../assets/backimage.png";

const AdminDashboard = () => {
  const [page, setPage] = useState(1);
  const limit = 10;
  const navigate = useNavigate();

  const {
    data: paginatedData = { users: [], totalPages: 1 },
    refetch,
    isLoading,
  } = useGetUsersQuery({ page, limit });

  const { data: allUsers = [] } = useGetAllUsersQuery();
  const [deleteUser] = useDeleteUserMutation();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Constants for ID Card
  const CARD_WIDTH = 638;
  const CARD_HEIGHT = 1011;

  // Filter users based on local search
  const filteredUsers = paginatedData.users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.mobile.includes(searchTerm);
    const matchesCity = selectedCity === "" || u.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  const cities = [...new Set(allUsers.map((u) => u.city))];

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to permanently delete this user?")
    ) {
      await deleteUser(id);
      refetch();
    }
  };

  const viewCard = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  // Helper to load images for PDF
  const loadImage = (src) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  };

  // Shared logic for creating the 2-sided PDF
  const generateCardPDF = async () => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [CARD_WIDTH, CARD_HEIGHT],
      hotfixes: ["px_scaling"],
    });

    const [frontImg, backImg] = await Promise.all([
      loadImage(selectedUser.cardImage),
      loadImage(CardBackImage),
    ]);

    pdf.addImage(frontImg, "PNG", 0, 0, CARD_WIDTH, CARD_HEIGHT);
    pdf.addPage([CARD_WIDTH, CARD_HEIGHT], "portrait");
    pdf.addImage(backImg, "PNG", 0, 0, CARD_WIDTH, CARD_HEIGHT);

    return pdf;
  };

  const downloadCard = async () => {
    if (!selectedUser) return;
    try {
      const pdf = await generateCardPDF();
      pdf.save(`${selectedUser.name.replace(/\s+/g, "_")}_ID_Card.pdf`);
    } catch (err) {
      alert("Error generating download. Check console.");
    }
  };

  const printCard = async () => {
    if (!selectedUser) return;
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
      alert("Error opening print preview.");
    }
  };

  const exportToExcel = (exportAll = false) => {
    const targetData = exportAll ? allUsers : filteredUsers;
    const data = targetData.map((u) => ({
      "Full Name": u.name,
      "Mobile Number": u.mobile,
      City: u.city,
      "ID Card URL": u.cardImage,
      "Registration Date": new Date(u.createdAt).toLocaleDateString(),
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(
      workbook,
      `User_Report_${exportAll ? "All" : "Filtered"}.xlsx`,
    );
  };

  const exportToPDF = (exportAll = false) => {
    const targetData = exportAll ? allUsers : filteredUsers;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("User Registration Report", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    let y = 40;
    doc.setTextColor(0);
    targetData.forEach((user, idx) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${idx + 1}. ${user.name}`, 14, y);
      doc.setFont("helvetica", "normal");
      doc.text(`City: ${user.city} | Mobile: ${user.mobile}`, 14, y + 5);
      doc.setTextColor(0, 0, 255);
      doc.text(`Card URL: ${user.cardImage}`, 14, y + 10);
      doc.setTextColor(0);
      y += 20;
    });
    doc.save("User_List_Report.pdf");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-slate-500 font-medium">
            Loading Dashboard Data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Admin Console
            </h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
              Management Portal
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="group flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-all duration-200"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total Registrations",
              val: allUsers.length,
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Active Cities",
              val: cities.length,
              icon: MapPin,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
            {
              label: "Today's Signups",
              val: allUsers.filter(
                (u) =>
                  new Date(u.createdAt).toDateString() ===
                  new Date().toDateString(),
              ).length,
              icon: Calendar,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "System Status",
              val: "Online",
              icon: Eye,
              color: "text-indigo-600",
              bg: "bg-indigo-50",
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
              </div>
              <div className={`${stat.bg} p-3 rounded-lg`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 justify-between items-center">
          <div className="flex flex-1 w-full gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium"
            >
              <option value="">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => exportToExcel(false)}
              className="btn-export bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel (Filtered)
            </button>
            <button
              onClick={() => exportToExcel(true)}
              className="btn-export bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel (All)
            </button>
            <button
              onClick={() => exportToPDF(false)}
              className="btn-export bg-slate-700 hover:bg-slate-800 text-white"
            >
              <FileText className="w-4 h-4" /> PDF (Filtered)
            </button>
            <button
              onClick={() => exportToPDF(true)}
              className="btn-export bg-slate-900 hover:bg-black text-white"
            >
              <FileText className="w-4 h-4" /> PDF (All)
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-scroll">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Identity",
                  "Personal Details",
                  "Location",
                  "Registration",
                  "View - Print",
                ].map((head) => (
                  <th
                    key={head}
                    className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-widest"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img
                      src={user.uploadedImage || user.cardImage}
                      alt={user.name}
                      className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-900">
                      {user.name}
                    </div>
                    <div className="text-sm text-slate-500 font-medium">
                      {user.mobile}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-600">
                    {user.city}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap flex gap-3">
                    <button
                      onClick={() => viewCard(user)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    {/* <button
                      onClick={() => handleDelete(user._id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button> */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="bg-slate-100 p-4 rounded-full mb-4">
                <Search className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">
                No records found matching your criteria
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6 px-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="pagination-btn"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-sm font-bold text-slate-600">
            Page {page} of {paginatedData.totalPages}
          </span>
          <button
            disabled={page === paginatedData.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="pagination-btn"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      {/* Modal Overlay */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-white/20">
            <div className="p-6 text-center border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">
                Digital ID Verification
              </h2>
              <p className="text-sm text-slate-500">
                Review and Print Card for {selectedUser.name}
              </p>
            </div>

            <div className="p-8 flex flex-col items-center bg-slate-50">
              <div className="relative group">
                <img
                  src={selectedUser.cardImage}
                  alt={selectedUser.name}
                  className="w-full max-w-[280px] rounded-xl shadow-2xl border-4 border-white transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none"></div>
              </div>
            </div>

            <div className="p-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={downloadCard}
                className="modal-action-btn bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200"
              >
                <Download className="w-4 h-4" /> Download PDF
              </button>
              <button
                onClick={printCard}
                className="modal-action-btn bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200"
              >
                <Printer className="w-4 h-4" /> Print Card
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="modal-action-btn bg-slate-200 text-slate-800 hover:bg-slate-300"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded CSS for custom Tailwind-like classes */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .btn-export { @apply flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm active:scale-95; display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border-radius: 0.5rem; font-size: 0.75rem; font-weight: 700; transition: all 0.2s; }
        .pagination-btn { @apply flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-all; display: flex; align-items: center; gap: 0.25rem; padding: 0.5rem 1rem; background-color: white; border: 1px solid #e2e8f0; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 600; color: #475569; }
        .modal-action-btn { @apply flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-95; display: flex; align-items: center; gap: 0.5rem; padding: 0.625rem 1.5rem; border-radius: 0.75rem; font-size: 0.875rem; font-weight: 700; transition: all 0.2s; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
      `,
        }}
      />
    </div>
  );
};

export default AdminDashboard;
