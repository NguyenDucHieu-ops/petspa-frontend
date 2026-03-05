import { useEffect, useState, useMemo } from "react";
import axiosClient from "../../api/axiosClient";
import { Link } from "react-router-dom";
import {
  Search,
  ImageOff,
  Sparkles,
  ArrowRight,
  Info,
  CheckCircle2,
  Gem
} from "lucide-react";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [imageErrors, setImageErrors] = useState({});

  const LOCAL_IMAGES = {
    "Tắm": "/images/tam.jpg",
    "Cắt Tỉa": "/images/cattia.jpg",
    "Khách Sạn": "/images/hotel.jpg",
    "Nhuộm": "/images/nhuom.jpg",
    "Khám": "/images/kham.jpg",
    "DEFAULT": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=800"
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    axiosClient.get("/services")
      .then(({ data }) => { setServices(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filteredServices = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return services.filter((sv) => 
      sv.name?.toLowerCase().includes(term) || (sv.description || "").toLowerCase().includes(term)
    );
  }, [searchTerm, services]);

  const handleImageError = (id) => setImageErrors((prev) => ({ ...prev, [id]: true }));

  const getImageUrl = (service) => {
    if (imageErrors[service.id]) return LOCAL_IMAGES.DEFAULT;
    if (service.image?.startsWith("http") && !service.image.includes("via.placeholder.com")) return service.image;
    const key = Object.keys(LOCAL_IMAGES).find((k) => service.name?.includes(k));
    return key ? LOCAL_IMAGES[key] : LOCAL_IMAGES.DEFAULT;
  };

  return (
    // ⭐ QUAN TRỌNG: overflow-x-hidden ở đây để cắt bỏ phần thừa nếu w-screen bị quá khổ
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden relative w-full">
      
      {/* ================= HERO SECTION (FIX FULL WIDTH BACKGROUND) ================= */}
      <section className="relative py-24 lg:py-32 px-6">
        
        {/* ⭐ ĐÂY LÀ PHẦN FIX: Lớp nền tuyệt đối nằm tách biệt */}
        {/* left-1/2 -translate-x-1/2 w-screen: Ép nó căn giữa và rộng bằng màn hình bất chấp thẻ cha */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-full bg-[#111827] -z-10 overflow-hidden">
            {/* Hiệu ứng nền nằm trong này */}
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none"></div>
        </div>

        {/* Nội dung chính vẫn nằm trong container để thẳng hàng với menu */}
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 backdrop-blur-md mb-8 animate-fade-in-up">
            <Gem size={14} className="text-indigo-300" />
            <span className="text-indigo-100 font-bold text-[11px] uppercase tracking-[0.2em]">
               Dịch vụ chuẩn 5 sao
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-[1.1] tracking-tight">
            Menu <br className="md:hidden"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">
              Dịch Vụ Đặc Quyền
            </span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
            Sử dụng mỹ phẩm cao cấp và quy trình chuyên biệt, mang lại trải
            nghiệm chăm sóc toàn diện nhất cho thú cưng của bạn.
          </p>

          {/* SEARCH BAR */}
          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 blur-xl opacity-25 group-focus-within:opacity-60 transition-opacity duration-500 rounded-full" />
            <div className="relative flex items-center bg-white rounded-full p-2 shadow-2xl border border-white/10">
              <div className="pl-6 pr-3 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <Search size={24} strokeWidth={2.5} />
              </div>
              <input
                type="text"
                placeholder="Bạn muốn tìm dịch vụ gì cho Boss?"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-3 bg-transparent text-slate-900 font-bold text-lg focus:outline-none placeholder:text-slate-400/80"
              />
              <button className="hidden sm:flex items-center gap-2 px-8 py-3 bg-[#0F172A] text-white font-bold rounded-full hover:bg-indigo-600 transition-all duration-300 shadow-lg">
                Tìm kiếm
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= GRID CONTENT ================= */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center gap-4 mb-10">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">Danh sách dịch vụ</span>
            <div className="h-px bg-slate-200 flex-1"></div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[550px] bg-white rounded-[2rem] border border-slate-100 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredServices.map((sv) => {
              const imageUrl = getImageUrl(sv);
              const startPrice = sv.prices?.length > 0 ? sv.prices[0].price : null;

              return (
                <div key={sv.id} className="group flex flex-col h-full bg-white rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                  <div className="relative h-[280px] overflow-hidden m-2 rounded-[1.5rem]">
                    <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors z-10" />
                    <img src={imageUrl} alt={sv.name} onError={() => handleImageError(sv.id)} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    {startPrice && (
                      <div className="absolute bottom-3 left-3 z-20">
                        <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg flex flex-col border border-white/50">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Chỉ từ</span>
                          <span className="text-lg font-black text-indigo-600">{Number(startPrice).toLocaleString()}đ</span>
                        </div>
                      </div>
                    )}
                    {imageErrors[sv.id] && (<div className="absolute inset-0 bg-slate-50 flex items-center justify-center text-slate-300 z-0"><ImageOff size={40} /></div>)}
                  </div>
                  <div className="flex flex-col flex-grow px-6 pb-6 pt-2">
                    <div className="mb-3"><h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">{sv.name}</h3></div>
                    <p className="text-slate-500 text-[15px] font-medium leading-relaxed mb-6 line-clamp-3">{sv.description || "Quy trình chăm sóc chuyên biệt..."}</p>
                    <div className="bg-slate-50 rounded-xl p-4 mb-6 mt-auto border border-slate-100">
                      <div className="flex items-center gap-2 mb-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest"><Info size={12}/> Bảng giá tham khảo</div>
                      <div className="space-y-2">
                        {sv.prices?.slice(0, 3).map((p) => (
                          <div key={p.id} className="flex justify-between items-end border-b border-dashed border-slate-200 pb-1 last:border-0 last:pb-0">
                            <span className="text-sm font-semibold text-slate-600">{p.min_weight}-{p.max_weight}kg</span>
                            <span className="text-sm font-black text-slate-900">{Number(p.price).toLocaleString()}đ</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Link to="/booking" state={{ serviceId: sv.id }} className="group/btn relative w-full py-3.5 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center gap-2 overflow-hidden hover:bg-indigo-600 transition-all shadow-md hover:shadow-indigo-500/30">
                      <span className="relative z-10">Đặt lịch ngay</span>
                      <ArrowRight size={16} className="relative z-10 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm text-center px-6">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300"><Search size={28}/></div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Không tìm thấy dịch vụ</h3>
            <p className="text-slate-500 mb-6 max-w-md text-sm">Rất tiếc, chúng tôi không tìm thấy dịch vụ nào khớp với từ khóa "{searchTerm}".</p>
            <button onClick={() => setSearchTerm("")} className="px-6 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-full hover:bg-indigo-100 transition-colors text-sm">Xem tất cả dịch vụ</button>
          </div>
        )}
      </section>

      <style>{`
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
}