import { useEffect, useState } from "react";
import axiosClient, { API_BASE_URL } from "../api/axiosClient";
import { Sparkles, CalendarPlus, X, PawPrint, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function ServiceReminder() {
  const [reminders, setReminders] = useState([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    axiosClient
      .get("/service-reminders")
      .then(({ data }) => {
        setReminders(data || []);
      })
      .catch((err) => console.error("Lỗi fetch reminders:", err));
  }, []);

  if (!visible || reminders.length === 0) return null;

  // 🔥 HÀM XỬ LÝ ẢNH THÔNG MINH
  const getImageUrl = (path) => {
    if (!path) return "https://placedog.net/120/120?random";
    if (path.startsWith("http")) return path;
    
    // Xử lý loại bỏ gạch chéo dư thừa và thêm /storage/
    const cleanPath = path.startsWith("/") ? path.substring(1) : path;
    const finalPath = cleanPath.startsWith("storage/") ? cleanPath : `storage/${cleanPath}`;
    
    return `${API_BASE_URL}/${finalPath}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
      {reminders.map((item, idx) => (
        <div
          key={idx}
          className={`relative overflow-hidden rounded-3xl shadow-xl transition-all duration-300 hover:shadow-2xl mb-4 ${
            item.is_urgent
              ? "bg-gradient-to-r from-rose-50 via-pink-50 to-purple-50 border-2 border-rose-200"
              : "bg-gradient-to-r from-indigo-50 via-purple-50 to-blue-50 border border-indigo-100"
          }`}
        >
          {/* Background decorative */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/40 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/40 rounded-full blur-3xl"></div>
          </div>

          <div className="relative px-6 py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-5">
            {/* Pet info */}
            <div className="flex items-center gap-5 w-full sm:w-auto">
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg ring-1 ring-indigo-100/50 bg-slate-100">
                  <img
                    src={getImageUrl(item.pet_photo)}
                    alt={item.pet_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.src = "https://placedog.net/120/120?random";
                    }}
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-500 p-2 rounded-full shadow-md">
                  <PawPrint size={18} className="text-white" />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <Sparkles size={18} className="text-amber-500 animate-pulse" fill="currentColor" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    Nhắc nhở từ PetSpa
                  </span>
                  {item.is_urgent && (
                    <span className="ml-2 px-2.5 py-1 bg-rose-500 text-white text-xs font-bold rounded-full animate-bounce">
                      QUAN TRỌNG
                    </span>
                  )}
                </div>

                <h4 className="text-lg sm:text-xl font-black text-slate-900 leading-tight mb-1">
                  Bé {item.pet_name} đang chờ Spa nè! 🐾
                </h4>

                <p className="text-slate-600 font-medium text-sm sm:text-base leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 w-full sm:w-auto z-10">
              <Link
                to="/booking"
                className={`group flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3.5 font-bold rounded-2xl shadow-lg transition-all duration-300 active:scale-95 ${
                  item.is_urgent
                    ? "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
                    : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                }`}
              >
                <CalendarPlus size={18} />
                Đặt lịch ngay
              </Link>

              <button
                onClick={() => setVisible(false)}
                className="p-3 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white hover:text-slate-700 transition-colors shadow-sm border border-slate-100"
                aria-label="Đóng nhắc nhở"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>
          </div>

          {/* Small heart decoration */}
          <Heart
            className="absolute bottom-3 right-6 text-rose-300/20 w-16 h-16 pointer-events-none"
            fill="currentColor"
          />
        </div>
      ))}
    </div>
  );
}