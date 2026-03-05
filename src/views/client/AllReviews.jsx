import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { Loader2, Star, CornerUpLeft, ArrowRight, X, Image as ImageIcon } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import moment from "moment";

// Ảnh demo dự phòng
const LOCAL_IMAGES = {
    "Tắm": "https://images.unsplash.com/photo-1589924696552-32c510b64d0d?auto=format&fit=crop&q=80&w=800",
    "Cắt Tỉa": "https://images.unsplash.com/photo-1623366302587-b38b1ddaefd9?auto=format&fit=crop&q=80&w=800",
    "Khách Sạn": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&q=80&w=800",
    "DEFAULT": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=800",
};

const RatingStars = ({ rating, size = 18 }) => {
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((starValue) => (
                <Star 
                    key={starValue} 
                    size={size} 
                    className={`${
                        starValue <= rating 
                        ? "text-yellow-400 fill-yellow-400" 
                        : "text-gray-200 fill-gray-200"
                    }`} 
                />
            ))}
        </div>
    );
};

export default function AllReviews() {
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState({ average_rating: 0, total_reviews: 0 });
    const [loading, setLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    
    // 🔥 State để xem ảnh phóng to (Lightbox)
    const [previewImage, setPreviewImage] = useState(null);
    
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchReviews = async (page = 1) => {
        if (page === 1) setLoading(true);
        else setIsFetchingMore(true);

        try {
            const { data } = await axiosClient.get(`/reviews?page=${page}`);
            
            const statsMeta = data.meta;
            const paginationObject = data.reviews_pagination; 
            const reviewsData = paginationObject?.data || []; 
            
            setStats(statsMeta || { average_rating: 0, total_reviews: 0 });

            if (page === 1) {
                setReviews(reviewsData);
            } else {
                setReviews(prev => [...prev, ...reviewsData]);
            }
            
            setTotal(paginationObject?.total || 0);
            setLastPage(paginationObject?.last_page || 1);
            setCurrentPage(paginationObject?.current_page || 1);

        } catch (error) {
            setReviews([]); 
            console.error("Lỗi khi tải đánh giá:", error);
            toast.error("Không thể tải đánh giá.");
        } finally {
            setLoading(false);
            setIsFetchingMore(false);
        }
    };

    useEffect(() => {
        fetchReviews(1);
    }, []);

    const handleLoadMore = () => {
        if (currentPage < lastPage) {
            fetchReviews(currentPage + 1);
        }
    };

    const getFinalImageUrl = (review) => {
        if (review.service_image) return review.service_image;
        const key = Object.keys(LOCAL_IMAGES).find((k) => review.service_name?.includes(k));
        return key ? LOCAL_IMAGES[key] : LOCAL_IMAGES.DEFAULT;
    };

    return (
        <div className="max-w-6xl mx-auto p-6 font-sans">
            <ToastContainer />
            
            <div className="text-center mb-12">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">TẤT CẢ ĐÁNH GIÁ</h1>
                <p className="text-gray-500 mt-2 text-lg">Phản hồi thực tế từ khách hàng sau khi sử dụng dịch vụ.</p>
            </div>

            {/* STATS BAR */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-[2rem] text-white mb-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-col items-center md:items-start">
                    <p className="text-xs font-bold opacity-80 uppercase tracking-widest mb-2">ĐIỂM TRUNG BÌNH</p>
                    <div className="flex items-center gap-4">
                        <h2 className="text-6xl font-black">{stats.average_rating.toFixed(1)}</h2>
                        <div>
                            <RatingStars rating={stats.average_rating} size={24}/>
                            <p className="text-sm mt-1 font-medium opacity-90">Dựa trên {total} lượt đánh giá</p>
                        </div>
                    </div>
                </div>
                <div className="h-16 w-px bg-white/20 hidden md:block"></div>
                <div className="text-center md:text-right">
                    <p className="text-xs font-bold opacity-80 uppercase tracking-widest mb-2">HÀI LÒNG TUYỆT ĐỐI</p>
                    <h2 className="text-5xl font-black">99%</h2>
                </div>
            </div>

            {/* REVIEW LIST */}
            {loading && !isFetchingMore ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 size={48} className="animate-spin text-indigo-500 mb-4"/>
                    <p className="text-slate-400 font-medium">Đang tải dữ liệu đánh giá...</p>
                </div>
            ) : reviews.length === 0 ? (
                <div className="text-center p-20 border-2 border-dashed rounded-[2rem] bg-white text-gray-400 italic">
                    Chưa có đánh giá nào.
                </div>
            ) : (
                <>
                    <div className="grid gap-6">
                        {reviews.map((review) => (
                            <div key={review.id} className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                                <div className="grid grid-cols-12 gap-6">
                                    
                                    {/* Nội dung đánh giá */}
                                    <div className="col-span-12 md:col-span-8">
                                        <div className="flex items-center gap-3 mb-4">
                                            <RatingStars rating={review.rating} />
                                            <span className="text-[13px] font-bold text-slate-400">
                                                {moment(review.created_at).format('DD/MM/YYYY')}
                                            </span>
                                        </div>
                                        
                                        <p className="text-lg font-bold text-slate-800 leading-relaxed mb-4">
                                            "{review.comment || "Không có bình luận."}"
                                        </p>

                                        {/* 🔥 [MỚI] HIỂN THỊ ẢNH KHÁCH UPLOAD */}
                                        {review.image && (
                                            <div className="mb-6">
                                                <div 
                                                    className="relative inline-block overflow-hidden rounded-2xl border-2 border-slate-100 cursor-zoom-in group/image"
                                                    onClick={() => setPreviewImage(review.image)}
                                                >
                                                    <img 
                                                        src={review.image} 
                                                        alt="Khách chụp" 
                                                        className="h-40 w-auto object-cover transition-transform duration-500 group-hover/image:scale-110"
                                                        onError={(e) => e.target.style.display = 'none'}
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover/image:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover/image:opacity-100">
                                                        <span className="bg-black/70 text-white text-xs px-2 py-1 rounded-full font-bold">Xem ảnh</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* Phản hồi Admin */}
                                        {review.admin_reply && (
                                            <div className="mt-4 p-4 bg-slate-50 border-l-4 border-indigo-500 rounded-r-xl">
                                                <div className="flex items-center gap-2 mb-2 text-indigo-600">
                                                    <CornerUpLeft size={14} />
                                                    <span className="text-[11px] font-black uppercase tracking-wider">Phản hồi từ PetSpa</span>
                                                </div>
                                                <p className="text-sm text-slate-600 italic font-medium">{review.admin_reply}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Thông tin khách & Dịch vụ */}
                                    <div className="col-span-12 md:col-span-4 md:border-l border-slate-100 md:pl-6 pt-4 md:pt-0">
                                        <div className="flex items-center gap-3 mb-5">
                                            <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-black shadow-inner">
                                                {review.user_name?.[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{review.user_name}</p>
                                                <p className="text-[11px] font-bold text-green-600 uppercase tracking-tighter flex items-center gap-1">
                                                    <div className="w-1 h-1 rounded-full bg-green-500"></div> Đã trải nghiệm
                                                </p>
                                            </div>
                                        </div>

                                        <div className="group/item flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 transition-colors hover:bg-white hover:border-indigo-200">
                                            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white shadow-sm bg-white flex items-center justify-center">
                                                <img 
                                                    src={getFinalImageUrl(review)}
                                                    alt={review.service_name}
                                                    className="w-full h-full object-cover transition-transform group-hover/item:scale-110"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = LOCAL_IMAGES.DEFAULT;
                                                    }}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dịch vụ</p>
                                                <p className="text-sm font-black text-indigo-600 truncate">{review.service_name}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* PHÂN TRANG / XEM THÊM */}
                    {currentPage < lastPage && (
                        <div className="text-center mt-12">
                            <button
                                onClick={handleLoadMore}
                                disabled={isFetchingMore}
                                className="inline-flex items-center gap-3 bg-white border-2 border-indigo-600 text-indigo-600 px-8 py-3.5 rounded-full font-black text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-lg active:scale-95 disabled:opacity-50"
                            >
                                {isFetchingMore ? (
                                    <> <Loader2 size={18} className="animate-spin"/> ĐANG TẢI... </>
                                ) : (
                                    <> XEM THÊM {total - reviews.length} ĐÁNH GIÁ <ArrowRight size={18}/> </>
                                )}
                            </button>
                        </div>
                    )} 
                </>
            )}

            {/* 🔥 [MỚI] Modal Xem Ảnh To (Lightbox) */}
            {previewImage && (
                <div 
                    className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200"
                    onClick={() => setPreviewImage(null)}
                >
                    <img 
                        src={previewImage} 
                        alt="Full Review" 
                        className="max-w-full max-h-[90vh] rounded-xl shadow-2xl object-contain animate-in zoom-in-95 duration-300" 
                    />
                    <button className="absolute top-6 right-6 text-white/70 hover:text-white p-2 hover:bg-white/10 rounded-full transition-all">
                        <X size={36} strokeWidth={2.5}/>
                    </button>
                </div>
            )}
        </div>
    );
}