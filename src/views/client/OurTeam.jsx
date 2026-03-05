import { useEffect, useState } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Loader2, Award, Star, MessageCircle, Quote, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom"; 

const RenderStars = ({ rating }) => {
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
                <Star
                    key={s}
                    size={12}
                    className={`${
                        s <= Math.round(rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-slate-200 fill-slate-200"
                    }`}
                />
            ))}
        </div>
    );
};

export default function OurTeam() {
    const [staffs, setStaffs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient
            .get("/team-details")
            .then(({ data }) => {
                let results = data.data || data;
                
                // 👇 LOGIC SẮP XẾP MỚI: Ưu tiên ID 4, 7, 8 lên đầu
                const priorityIds = [4, 7, 8]; // Tuấn Anh, Thùy Linh, Hoàng Nam
                
                results.sort((a, b) => {
                    const indexA = priorityIds.indexOf(a.id);
                    const indexB = priorityIds.indexOf(b.id);

                    // Nếu cả 2 đều nằm trong list ưu tiên -> Sắp xếp theo thứ tự trong priorityIds
                    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
                    
                    // Nếu chỉ a nằm trong list -> a lên trước
                    if (indexA !== -1) return -1;
                    
                    // Nếu chỉ b nằm trong list -> b lên trước
                    if (indexB !== -1) return 1;
                    
                    // Còn lại giữ nguyên thứ tự cũ
                    return 0;
                });

                setStaffs(results);
            })
            .catch((error) => console.error("Lỗi:", error))
            .finally(() => setLoading(false));
    }, []);

    const getAvatar = (staff) => {
        return `${API_BASE_URL}/storage/staff/${staff.id}.jpg`;
    };

    const handleImgError = (e, name) => {
        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=256&font-size=0.4`;
    };

    if (loading)
        return (
            <div className="flex justify-center py-40">
                <Loader2 className="animate-spin text-indigo-600" size={48} />
            </div>
        );

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 animate-in fade-in duration-700 font-sans">
            <div className="text-center max-w-2xl mx-auto mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-black uppercase tracking-widest mb-4">
                    <ShieldCheck size={12} /> Đội ngũ chuyên nghiệp
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                    Những người bạn <br /> đồng hành tận tâm
                </h1>
                <p className="text-slate-500 mt-6 font-medium leading-relaxed">
                    Hội tụ những chuyên gia tạo kiểu hàng đầu và đội ngũ bác sĩ thú y dày dặn kinh nghiệm.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {staffs.map((staff, index) => (
                    <Link
                        to={`/our-team/${staff.id}`} 
                        key={`${staff.id ?? "staff"}-${index}`}
                        className="group bg-white rounded-[2rem] border border-slate-100 p-4 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 hover:-translate-y-1 flex flex-col cursor-pointer"
                    >
                        {/* Avatar Container */}
                        <div 
                            className="relative mb-5 overflow-hidden rounded-[1.5rem] shadow-sm bg-slate-200 w-full"
                            style={{ aspectRatio: '4/5' }} 
                        >
                            <img
                                src={getAvatar(staff)} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                alt={staff.name}
                                onError={(e) => handleImgError(e, staff.name)}
                                loading="lazy"
                            />
                            
                            <div className="absolute top-3 right-3">
                                <span
                                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md border shadow-sm ${
                                        staff.role === "vet"
                                            ? "bg-purple-600/90 text-white border-purple-400"
                                            : "bg-white/90 text-indigo-600 border-white"
                                    }`}
                                >
                                    {staff.role === "vet" ? "Bác sĩ" : "Stylist"}
                                </span>
                            </div>
                        </div>

                        {/* Phần thông tin bên dưới */}
                        <div className="flex-1 px-1">
                            <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                                {staff.name}
                            </h3>
                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-1">
                                <Award size={12} className="text-yellow-500" /> Chuyên gia cao cấp
                            </p>

                            <div className="bg-slate-50 rounded-xl p-3 mb-4 relative min-h-[80px] flex items-center shadow-inner border border-slate-100">
                                <Quote
                                    size={14}
                                    className="absolute top-2 left-2 text-indigo-200 fill-indigo-100"
                                />
                                <p className="text-[12px] text-slate-600 font-medium italic line-clamp-3 leading-relaxed pl-1 pt-1 z-10">
                                    "{staff.latest_comment || "Chăm sóc thú cưng bằng cả trái tim."}"
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 px-1">
                            <div className="flex flex-col gap-0.5">
                                <RenderStars rating={staff.average_rating || 5} />
                                <span className="text-xs font-bold text-slate-500">
                                    {staff.average_rating ? Number(staff.average_rating).toFixed(1) : "5.0"} / 5.0
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg">
                                <MessageCircle size={12} className="text-slate-400"/>
                                <span className="text-[11px] font-black text-slate-700">
                                    {staff.total_reviews || 0}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}