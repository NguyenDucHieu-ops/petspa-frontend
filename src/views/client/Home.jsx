import { useEffect, useState } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import ServiceReminder from "../../components/ServiceReminder"; // 👈 THÊM DÒNG NÀY (Đúng đường dẫn ní lưu file nhé)
import { Link } from "react-router-dom";
import {
  Star,
  ArrowRight,
  ShieldCheck,
  User as UserIcon,
  Loader2,
  CornerUpLeft,
  CheckCircle2,
  Heart,
  Calendar,
  BookOpen,
  Sparkles,
  X,
  CalendarPlus,
} from "lucide-react";

const RatingStars = ({ rating, size = 18 }) => {
  return (
    <div className="flex items-center gap-1">
      {Array(5)
        .fill(0)
        .map((_, index) => (
          <Star
            key={index}
            size={size}
            className={`${
              index < rating
                ? "fill-amber-400 text-amber-400 drop-shadow-sm"
                : "fill-slate-300 text-slate-300"
            }`}
          />
        ))}
    </div>
  );
};

export default function Home() {
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ average_rating: 0, total_reviews: 0 });
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Nhân viên xoay vòng
  const [allStaffs, setAllStaffs] = useState([]);
  const [staffIndex, setStaffIndex] = useState(0);

  // Xử lý ảnh dịch vụ lỗi
  const [imageErrors, setImageErrors] = useState({});

  // Blog posts
  const [posts, setPosts] = useState([]);

  // 🔥 STATE CHO CRM REMINDERS
  const [reminders, setReminders] = useState([]);
  const [showReminder, setShowReminder] = useState(true);

  const LOCAL_IMAGES = {
    "Tắm": "/images/tam.jpg",
    "Cắt Tỉa": "/images/cattia.jpg",
    "Khách Sạn": "/images/hotel.jpg",
    "Nhuộm": "/images/nhuom.jpg",
    "Khám": "/images/kham.jpg",
    DEFAULT: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=1200",
  };

  useEffect(() => {
    // 1. Lấy dịch vụ
    axiosClient.get("/services").then(({ data }) => setServices(data)).finally(() => setLoading(false));

    // 2. Lấy danh sách nhân viên
    axiosClient.get("/stylists").then(({ data }) => setAllStaffs(data || []));

    // 3. Lấy bài viết blog
    axiosClient.get("/posts?is_client=1").then(({ data }) => setPosts(data || [])).catch(() => {});

    // 4. 🔥 LẤY GỢI Ý DỊCH VỤ (CRM)
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) {
        axiosClient.get("/service-reminders")
          .then(({ data }) => {
              if(data && data.length > 0) {
                setReminders(data);
                console.log("Đã tìm thấy nhắc nhở CRM:", data);
              }
          })
          .catch((err) => console.error("Lỗi API Reminder:", err));
    }

    // 5. Lấy đánh giá
    axiosClient
      .get("/reviews")
      .then(({ data }) => {
        setReviews(data.data || []);
        if (data.meta) {
          setStats({
            average_rating: parseFloat(data.meta.average_rating) || 5.0,
            total_reviews: data.meta.total_reviews || 0,
          });
        }
      })
      .finally(() => setReviewsLoading(false));
  }, []); // useEffect chạy khi mount

  // Tự động xoay nhân viên
  useEffect(() => {
    if (allStaffs.length <= 3) return;
    const timer = setInterval(() => {
      setStaffIndex((prev) => (prev + 1) % (allStaffs.length - 2));
    }, 5000);
    return () => clearInterval(timer);
  }, [allStaffs]);

  const handleImageError = (id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const getServiceImageUrl = (service) => {
    if (imageErrors[service.id]) return LOCAL_IMAGES.DEFAULT;
    if (service.image && service.image.startsWith("http") && !service.image.includes("via.placeholder.com")) {
      return service.image;
    }
    const key = Object.keys(LOCAL_IMAGES).find((k) => service.name?.includes(k));
    return key ? LOCAL_IMAGES[key] : LOCAL_IMAGES.DEFAULT;
  };

  const getStaffAvatar = (staff) => `${API_BASE_URL}/storage/staff/${staff.id}.jpg`;

  const getPostImageUrl = (path) => {
    if (!path) return "https://images.unsplash.com/photo-1544568100-847a948585b9?q=80&w=1200";
    if (path.startsWith("http")) return path;
    const cleanPath = path.startsWith("/") ? path.substring(1) : path;
    return `${API_BASE_URL}/${cleanPath}`;
  };

  const getPetPhoto = (path) => {
    if (!path) return "https://placedog.net/100/100";
    return path.startsWith('http') ? path : `${API_BASE_URL}/storage/${path}`;
  };

  return (
    <div className="w-full bg-gradient-to-b from-slate-50 to-white selection:bg-indigo-100 selection:text-indigo-900">
      {/* HERO SECTION */}
      <section className="relative px-6 lg:px-12 pt-20 pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-100/40 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-[10%] left-[-5%] w-[500px] h-[500px] bg-purple-100/30 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/80 backdrop-blur-md border border-white/40 shadow-lg text-slate-700 text-sm font-semibold tracking-wide">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
                SPA THÚ CƯNG ĐẲNG CẤP 5 SAO
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-slate-950 leading-[0.92] tracking-[-0.015em] md:tracking-[-0.025em]">
                Nâng tầm <br />
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent">
                    Thú cưng
                  </span>
                  <svg className="absolute -bottom-2 left-0 w-full h-2 text-indigo-200/50" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 0 100 5" stroke="currentColor" strokeWidth="2" fill="none" />
                  </svg>
                </span> <br />
                Yêu thương.
              </h1>

              <p className="text-xl text-slate-600 max-w-xl leading-relaxed font-medium">
                Trải nghiệm Grooming chuẩn y khoa trong không gian nghỉ dưỡng thượng lưu dành riêng cho Boss của bạn.
              </p>

              <div className="flex flex-wrap gap-6 pt-4">
                <Link
                  to="/booking"
                  className="group inline-flex items-center gap-3 px-10 py-5 bg-slate-900 text-white font-semibold rounded-full shadow-xl hover:bg-indigo-700 hover:shadow-2xl hover:-translate-y-1 transition-all duration-400"
                >
                  Đặt lịch ngay
                  <ArrowRight className="group-hover:translate-x-2 transition-transform" size={20} />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center px-10 py-5 bg-white border border-slate-200 rounded-full font-semibold text-slate-800 hover:border-indigo-400 hover:shadow-md transition-all duration-300"
                >
                  Bảng giá dịch vụ
                </Link>
              </div>

              {!reviewsLoading && (
                <div className="pt-12 flex items-center gap-12 border-t border-slate-200/60">
                  <div className="flex flex-col">
                    <span className="text-4xl lg:text-5xl font-black text-slate-950">15k+</span>
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-wider mt-1">Khách hàng tin dùng</span>
                  </div>
                  <div className="w-px h-16 bg-slate-200"></div>
                  <Link to="/reviews-all" className="group">
                    <div className="flex items-center gap-3 mb-2">
                      <RatingStars rating={5} size={20} />
                      <span className="text-2xl font-black text-slate-950">{stats.average_rating.toFixed(1)}</span>
                    </div>
                    <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest group-hover:text-indigo-700 transition-colors flex items-center gap-2">
                      {stats.total_reviews} Đánh giá <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform opacity-70 group-hover:opacity-100" />
                    </span>
                  </Link>
                </div>
              )}
            </div>

            <div className="relative hidden lg:block">
              <div className="relative z-10 grid grid-cols-12 gap-6">
                <div className="col-span-7 pt-12">
                  <img
                    src="https://images.unsplash.com/photo-1597633425046-08f5110420b5?q=80&w=900&auto=format&fit=crop"
                    className="rounded-3xl shadow-2xl object-cover aspect-[3/4] hover:scale-[1.03] transition-transform duration-700"
                    alt="Dog Spa"
                  />
                </div>
                <div className="col-span-5">
                  <img
                    src="https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?q=80&w=900&auto=format&fit=crop"
                    className="rounded-3xl shadow-xl object-cover aspect-square hover:scale-[1.03] transition-transform duration-700 mb-6"
                    alt="Cat Spa"
                  />
                  <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-7 rounded-3xl text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-20 transition-opacity"></div>
                    <Heart className="mb-4 animate-pulse fill-white/30" size={32} />
                    <p className="text-base font-medium leading-tight relative z-10">
                      "Chăm sóc bằng cả trái tim & sự tử tế."
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🔥 CRM REMINDERS SECTION - Gợi ý dịch vụ theo chu kỳ */}
      {showReminder && reminders.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 lg:px-8 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-indigo-100 border border-indigo-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
              <Sparkles size={120} />
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-[1.5rem] overflow-hidden border-4 border-white shadow-lg ring-1 ring-indigo-100">
                    <img src={getPetPhoto(reminders[0].pet_photo)} alt="Pet" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-amber-400 text-white p-2 rounded-xl shadow-md">
                    <Calendar size={16} strokeWidth={3} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles size={16} className="text-indigo-600 fill-indigo-600/20" />
                    <span className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600">Lời nhắc từ PetSpa</span>
                  </div>
                  <h4 className="text-xl lg:text-2xl font-black text-slate-900 leading-tight">
                    Đã đến lúc {reminders[0].pet_name} cần đi Spa rồi!
                  </h4>
                  <p className="text-slate-500 font-medium mt-1">
                    {reminders[0].message}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto">
                <Link
                  to="/booking"
                  className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  <CalendarPlus size={18} /> Đặt lịch ngay
                </Link>
                <button 
                  onClick={() => setShowReminder(false)}
                  className="p-4 bg-slate-100 text-slate-400 rounded-2xl hover:bg-slate-200 hover:text-slate-600 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SERVICES SECTION */}
      <section id="services" className="py-24 lg:py-32 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-sm lg:text-base font-bold text-indigo-600 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                <Sparkles size={18} /> Dịch vụ Premium
              </h2>
              <h3 className="text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-none">
                Trải nghiệm vượt kỳ vọng
              </h3>
            </div>
            <Link
              to="/services"
              className="group flex items-center gap-3 text-base font-bold text-slate-900 hover:text-indigo-700 transition-all"
            >
              Xem toàn bộ menu
              <div className="w-10 h-10 rounded-full border border-slate-300 bg-white flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all shadow-sm">
                <ArrowRight size={16} />
              </div>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-[520px] bg-slate-100 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {services.slice(0, 3).map((sv) => (
                <div
                  key={sv.id}
                  className="group bg-white rounded-3xl border border-slate-100/80 shadow-md hover:shadow-2xl hover:shadow-indigo-100/30 transition-all duration-500 hover:-translate-y-3 overflow-hidden"
                >
                  <div className="relative h-80 lg:h-96 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-40 transition-opacity z-10"></div>
                    <img
                      src={getServiceImageUrl(sv)}
                      onError={() => handleImageError(sv.id)}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      alt={sv.name}
                    />
                    {/* 🔥 CHỈNH GIÁ TIỀN: Màu Indigo đậm trên nền trắng bo góc */}
                    <div className="absolute top-6 right-6 z-20">
                      <span className="bg-white px-5 py-2.5 rounded-full text-sm font-black text-indigo-700 shadow-xl border border-indigo-50">
                        {sv.prices?.length > 0 ? Number(sv.prices[0].price).toLocaleString() + "đ" : "Liên hệ"}
                      </span>
                    </div>
                  </div>
                  <div className="p-8 lg:p-10">
                    <h4 className="text-2xl lg:text-3xl font-extrabold text-slate-950 mb-4 group-hover:text-indigo-700 transition-colors">
                      {sv.name}
                    </h4>
                    <p className="text-slate-600 text-base leading-relaxed mb-8 line-clamp-3 font-medium">
                      {sv.description}
                    </p>
                    <Link
                      to="/booking"
                      state={{ serviceId: sv.id }}
                      className="flex items-center justify-between w-full px-6 py-4 rounded-2xl bg-gradient-to-r from-slate-50 to-indigo-50/30 hover:from-indigo-600 hover:to-indigo-700 hover:text-white text-slate-900 font-bold transition-all duration-400 group/btn"
                    >
                      <span>Giữ chỗ ngay</span>
                      <div className="w-9 h-9 rounded-full bg-white text-indigo-600 flex items-center justify-center group-hover/btn:bg-white/20 group-hover/btn:text-white transition-all">
                        <ArrowRight size={16} />
                      </div>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* STAFF SECTION */}
      <section className="py-24 lg:py-32 bg-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-50/40 to-transparent -z-10"></div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 lg:mb-20 gap-8">
            <div className="max-w-xl">
              <h2 className="text-sm lg:text-base font-bold text-indigo-600 uppercase tracking-[0.25em] mb-4">
                Đội ngũ chuyên gia
              </h2>
              <h3 className="text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-none">
                Những bàn tay vàng
              </h3>
              <p className="mt-6 text-lg text-slate-600 font-medium">
                Được đào tạo bài bản, am hiểu tâm lý thú cưng và luôn làm việc với sự tỉ mỉ cao nhất.
              </p>
            </div>
            <Link
              to="/our-team"
              className="group flex items-center gap-3 text-base font-bold text-slate-900 hover:text-indigo-700 transition-all"
            >
              Xem tất cả đội ngũ
              <div className="w-10 h-10 rounded-full border border-slate-300 bg-white flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all shadow-sm">
                <ArrowRight size={16} />
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 min-h-[520px]">
            {allStaffs.length > 0 ? (
              allStaffs.slice(staffIndex, staffIndex + 3).map((staff, idx) => (
                <div
                  key={staff.id}
                  className="group relative h-[520px] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-indigo-200/30 transition-all duration-700 cursor-pointer animate-in fade-in slide-in-from-bottom-4"
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <img
                    src={getStaffAvatar(staff)}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 filter grayscale-[15%] group-hover:grayscale-0"
                    alt={staff.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(staff.name)}&background=0f172a&color=fff&size=512`;
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-70 group-hover:opacity-50 transition-opacity duration-500"></div>

                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="bg-white/15 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 skew-x-12 pointer-events-none"></div>

                      <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(34,197,94,0.7)]"></span>
                          <p className="text-xs font-bold text-white/90 uppercase tracking-widest">
                            {staff.role === "vet" ? "Bác sĩ thú y" : "Senior Stylist"}
                          </p>
                        </div>
                        <h4 className="text-2xl lg:text-3xl font-black text-white tracking-tight mb-5">
                          {staff.name}
                        </h4>

                        <div className="h-0 overflow-hidden opacity-0 group-hover:h-auto group-hover:opacity-100 transition-all duration-500">
                          <Link
                            to="/booking"
                            className="inline-flex items-center justify-center w-full py-3.5 bg-white text-slate-950 rounded-2xl font-bold text-sm hover:bg-indigo-50 transition-colors"
                          >
                            Đặt lịch ngay <ArrowRight size={14} className="ml-2" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 grid md:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-[520px] bg-slate-100 rounded-3xl animate-pulse" />
                ))}
              </div>
            )}
          </div>

          {allStaffs.length > 3 && (
            <div className="flex justify-center gap-3 mt-10">
              {Array.from({ length: Math.ceil(allStaffs.length / 3) }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    Math.floor(staffIndex / 3) === i ? "w-10 bg-indigo-600" : "w-3 bg-slate-200"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REVIEWS SECTION */}
      <section id="reviews" className="py-24 lg:py-32 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <span className="text-sm font-bold text-indigo-600 uppercase tracking-[0.25em]">Tiếng lành đồn xa</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mt-5">
              Cảm nhận từ khách hàng
            </h2>
          </div>

          {reviewsLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 size={48} className="animate-spin text-indigo-300" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
              {reviews.slice(0, 3).map((review) => (
                <div
                  key={review.id}
                  className="relative group bg-white p-8 lg:p-10 rounded-3xl border border-slate-100 shadow-md hover:shadow-2xl hover:shadow-indigo-100/30 transition-all duration-500 hover:-translate-y-2"
                >
                  <div className="absolute top-8 right-8 text-indigo-100/70 group-hover:text-indigo-50/50 transition-colors pointer-events-none">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V11C14.017 11.5523 13.5693 12 13.017 12H12.017V5H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM5.0166 21L5.0166 18C5.0166 16.8954 5.91203 16 7.0166 16H10.0166C10.5689 16 11.0166 15.5523 11.0166 15V9C11.0166 8.44772 10.5689 8 10.0166 8H6.0166C5.46432 8 5.0166 8.44772 5.0166 9V11C5.0166 11.5523 4.56889 12 4.0166 12H3.0166V5H13.0166V15C13.0166 18.3137 10.3303 21 7.0166 21H5.0166Z" />
                    </svg>
                  </div>

                  <div className="flex items-center gap-2 mb-6">
                    <RatingStars rating={review.rating} />
                    {review.rating >= 4 && <CheckCircle2 size={18} className="text-sky-500 ml-2" />}
                  </div>

                  <p className="text-slate-700 font-medium italic leading-relaxed text-lg mb-8 relative z-10">
                    "{review.comment}"
                  </p>

                  {review.admin_reply && (
                    <div className="mb-8 ml-4 pl-6 border-l-3 border-indigo-200/70 bg-indigo-50/40 p-4 rounded-r-2xl">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center">
                          <CornerUpLeft size={12} className="text-white" />
                        </div>
                        <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">
                          Phản hồi từ Spa
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 font-medium">{review.admin_reply}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-auto border-t border-slate-100 pt-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-700 font-black text-lg ring-2 ring-white shadow-md">
                      {review.user_name?.[0]?.toUpperCase() || <UserIcon size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-950 text-base">{review.user_name}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        Dịch vụ: {review.service_name}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-16 lg:mt-20 text-center">
            <Link
              to="/reviews-all"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-full bg-white border border-slate-200 text-slate-900 font-bold hover:border-indigo-500 hover:text-indigo-700 transition-all shadow-md"
            >
              Xem tất cả {stats.total_reviews} đánh giá
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* BLOG SECTION */}
      <section className="py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div>
              <span className="text-sm font-bold text-indigo-600 uppercase tracking-[0.25em] flex items-center gap-2.5">
                <BookOpen size={18} /> Cẩm nang thú cưng
              </span>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-950 mt-4 tracking-tight">
                Kiến thức bổ ích cho Sen
              </h2>
            </div>
            <Link
              to="/blog"
              className="group flex items-center gap-3 text-base font-bold text-slate-700 hover:text-indigo-700 transition-all"
            >
              Xem tất cả bài viết
              <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {posts.length > 0 ? (
              posts.slice(0, 3).map((post) => (
                <Link
                  to={`/blog/${post.id}`}
                  key={post.id}
                  className="group flex flex-col h-full bg-white rounded-3xl border border-slate-100 shadow-md hover:shadow-2xl hover:shadow-indigo-100/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                >
                  <div className="relative h-64 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-40 transition-opacity z-10"></div>
                    <img
                      src={getPostImageUrl(post.thumbnail)}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      onError={(e) => (e.target.src = "https://images.unsplash.com/photo-1544568100-847a948585b9?q=80&w=1200")}
                    />
                    <div className="absolute top-5 left-5 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-2 shadow-md z-20">
                      <Calendar size={14} className="text-indigo-600" />
                      {new Date(post.created_at).toLocaleDateString("vi-VN")}
                    </div>
                  </div>
                  <div className="p-8 flex flex-col flex-1">
                    <h3 className="text-xl lg:text-2xl font-bold text-slate-950 mb-4 group-hover:text-indigo-700 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-slate-600 text-base leading-relaxed line-clamp-3 mb-6 flex-1">
                      {post.summary}
                    </p>
                    <span className="inline-flex items-center gap-2 text-indigo-600 font-bold text-base group-hover:underline underline-offset-4 transition-all">
                      Đọc tiếp <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-3 text-center py-24 text-slate-400 italic text-lg bg-slate-50 rounded-3xl">
                Chưa có bài viết nào.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}