import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Loader2, Star, ShieldCheck, Award, MapPin, CalendarCheck, Image as ImageIcon, Stethoscope, Scissors, Crown, Sparkles } from "lucide-react";

export default function StaffDetail() {
    const { id } = useParams();
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        window.scrollTo(0, 0); 
        axiosClient.get(`/stylists/${id}`)
            .then(({ data }) => setStaff(data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="flex justify-center py-40"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
    if (!staff) return <div className="text-center py-20 font-bold text-slate-500">Không tìm thấy thông tin nhân viên.</div>;

    // Destructure thêm field 'quote'
    const { data: info, average_rating, certificates, portfolio, quote } = staff;
    
    const isVet = info.role === 'vet';

    const THEME = isVet ? {
        wrapper: "bg-gradient-to-br from-amber-50 via-orange-50 to-white border-amber-200 shadow-amber-100",
        textTitle: "text-amber-900",
        textSub: "text-amber-600",
        badge: "bg-amber-100 text-amber-700 border-amber-200",
        button: "bg-gradient-to-r from-amber-600 to-orange-600 hover:to-amber-700 shadow-orange-200",
        iconMain: <Stethoscope size={18} />,
        roleName: "BÁC SĨ CHUYÊN KHOA",
        vipIcon: <Crown size={24} className="text-amber-500 fill-amber-500 animate-pulse"/> // Icon vương miện cho bác sĩ
    } : {
        wrapper: "bg-white border-slate-100 shadow-slate-100",
        textTitle: "text-slate-900",
        textSub: "text-indigo-600",
        badge: "bg-indigo-50 text-indigo-700 border-indigo-100",
        button: "bg-slate-900 hover:bg-indigo-600 shadow-indigo-200",
        iconMain: <Scissors size={18} />,
        roleName: "CHUYÊN GIA STYLIST",
        vipIcon: null
    };

    // 👇 Sử dụng biến API_BASE_URL chung
    const avatarUrl = `${API_BASE_URL}/storage/staff/${info.id}.jpg`;

    const handleImgError = (e) => {
        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(info.name)}&background=random&color=fff&size=512&font-size=0.33`;
    };

    return (
        <div className="bg-[#FCFDFF] min-h-screen py-10 font-sans animate-in fade-in duration-500">
            <div className="max-w-6xl mx-auto px-6">
                
                {/* 1. Profile Header */}
                <div className={`rounded-[2.5rem] p-8 shadow-lg border flex flex-col md:flex-row gap-10 items-start mb-10 relative overflow-hidden ${THEME.wrapper}`}>
                    
                    {/* Background Decor (Hiệu ứng nền) */}
                    <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-[100px] -z-0 opacity-40 pointer-events-none ${isVet ? 'bg-amber-300' : 'bg-indigo-100'}`}></div>

                    {/* Avatar */}
                    <div className="w-full md:w-1/3 aspect-[3/4] rounded-[2rem] overflow-hidden shadow-2xl relative bg-slate-200 z-10 group">
                        <img 
                            src={avatarUrl} 
                            onError={handleImgError} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                            alt={info.name}
                        />
                        {/* Role Badge trên ảnh */}
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-xs font-black shadow-md border border-white flex items-center gap-1.5">
                            {THEME.iconMain}
                            <span className={isVet ? 'text-amber-700' : 'text-indigo-700'}>{THEME.roleName}</span>
                        </div>
                    </div>

                    {/* Info Text */}
                    <div className="flex-1 space-y-7 z-10">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className={`text-4xl lg:text-5xl font-black ${THEME.textTitle}`}>{info.name}</h1>
                                {THEME.vipIcon} {/* Vương miện nếu là Bác sĩ */}
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm font-medium text-slate-500">
                                <div className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                                    <Star className="fill-yellow-500" size={16}/> 
                                    <span className="text-slate-900 font-bold text-lg">{average_rating}</span> 
                                    <span className="text-slate-400 text-xs ml-1">({info.reviews_count} đánh giá)</span>
                                </div>
                                <span className="text-slate-300">•</span>
                                <div className="flex items-center gap-1"><MapPin size={16}/> PetSpa Center</div>
                            </div>
                        </div>

                        {/* Bằng cấp & Kinh nghiệm */}
                        <div className={`p-6 rounded-2xl border ${THEME.badge}`}>
                            <h3 className={`font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider ${isVet ? 'text-amber-800' : 'text-indigo-900'}`}>
                                <Award size={18}/> Chứng chỉ & Kinh nghiệm
                            </h3>
                            <ul className="space-y-3">
                                {certificates.map((cert, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm font-semibold">
                                        <div className={`mt-0.5 p-0.5 rounded-full ${isVet ? 'bg-amber-200 text-amber-700' : 'bg-indigo-200 text-indigo-700'}`}>
                                            <ShieldCheck size={12} />
                                        </div>
                                        {cert}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Quote (Câu nói) */}
                        <div className="relative pl-6 italic text-slate-600 leading-relaxed text-[15px]">
                            <span className={`absolute top-0 left-0 text-4xl opacity-30 font-serif ${isVet ? 'text-amber-500' : 'text-indigo-500'}`}>“</span>
                            {quote}
                        </div>

                        <div className="pt-2">
                            <Link to="/booking" className={`inline-flex items-center gap-2 text-white px-10 py-4 rounded-2xl font-bold transition-all hover:-translate-y-1 ${THEME.button}`}>
                                <CalendarCheck size={18}/> Đặt lịch với {isVet ? 'Bác sĩ' : ''} {info.name.split(' ').pop()}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 2. Portfolio & Reviews */}
                <div className="grid lg:grid-cols-3 gap-10">
                    
                    {/* Cột Trái: Ảnh tác phẩm / Khám bệnh */}
                    <div className="lg:col-span-1 space-y-6">
                        <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            <ImageIcon size={20} className={isVet ? "text-amber-600" : "text-indigo-600"}/> 
                            {isVet ? "Hình ảnh thăm khám" : "Tác phẩm gần đây"}
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {portfolio.map((img, idx) => (
                                <div key={idx} className="aspect-square rounded-2xl overflow-hidden shadow-sm hover:scale-105 transition-transform cursor-zoom-in bg-slate-100 border border-slate-200">
                                    <img src={img} className="w-full h-full object-cover" alt="Portfolio"/>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Cột Phải: Review */}
                    <div className="lg:col-span-2 space-y-6">
                        <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            <Star size={20} className="text-yellow-500"/> Nhận xét từ khách hàng
                        </h3>
                        
                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                            {info.reviews && info.reviews.length > 0 ? (
                                info.reviews.map((rev) => (
                                    <div key={rev.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500 shadow-inner">
                                                    {rev.user?.name?.[0] || 'A'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">{rev.user?.name || 'Khách hàng ẩn danh'}</p>
                                                    <p className="text-xs text-slate-400 font-medium">Bé cưng: {rev.booking?.pet?.name || '...'}</p>
                                                </div>
                                            </div>
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={14} className={i < rev.rating ? "fill-yellow-400" : "text-slate-200 fill-slate-200"}/>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-slate-600 text-sm leading-relaxed pl-[52px]">
                                            "{rev.comment}"
                                        </p>
                                        <p className="text-[10px] text-slate-400 text-right mt-2">
                                            {new Date(rev.created_at).toLocaleDateString('vi-VN')}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 bg-slate-50 rounded-3xl border border-dashed border-slate-200 text-slate-400">
                                    Chưa có đánh giá nào.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}