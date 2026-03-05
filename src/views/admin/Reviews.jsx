import { useEffect, useState, useMemo } from "react";
import axiosClient from "../../api/axiosClient";
import { Search, Star, MessageSquare, X, Image as ImageIcon, Sparkles } from "lucide-react"; // Đã thêm icon ImageIcon
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [showReplyModal, setShowReplyModal] = useState(false);
  const [currentReview, setCurrentReview] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await axiosClient.get("/reviews");
      console.log("🔥 DATA REVIEWS:", response.data.data); // Debug: Xem có trường image không
      setReviews(response.data.data);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error("Lỗi khi tải danh sách đánh giá.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleOpenReplyModal = (review) => {
    setCurrentReview(review);
    setReplyText(review.admin_reply || "");
    setShowReplyModal(true);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return toast.warn("Vui lòng nhập nội dung phản hồi.");
    setIsReplying(true);
    try {
      await axiosClient.patch(`/admin/reviews/${currentReview.id}/reply`, {
        reply: replyText,
      });
      setReviews((prev) =>
        prev.map((rev) =>
          rev.id === currentReview.id ? { ...rev, admin_reply: replyText } : rev
        )
      );
      toast.success("Đã gửi phản hồi!");
      setShowReplyModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi gửi phản hồi.");
    } finally {
      setIsReplying(false);
    }
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((rev) => {
      const term = searchTerm.toLowerCase();
      return (
        rev.comment?.toLowerCase().includes(term) ||
        rev.user_name?.toLowerCase().includes(term) ||
        rev.staff_name?.toLowerCase().includes(term)
      );
    });
  }, [searchTerm, reviews]);

  const renderRating = (rating) => {
    const numRating = Number(rating);
    return (
      <div className="flex items-center gap-0.5 justify-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={`${
              star <= numRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="animate-fade-in-up min-h-screen bg-gray-50 p-6 font-sans">
      <ToastContainer />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">
            Quản Lý Đánh Giá & Phản Hồi
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Theo dõi chất lượng dịch vụ và phản hồi từ khách hàng.
          </p>
        </div>
        <div className="relative group flex-1 md:w-64">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-500 font-bold text-xs uppercase border-b border-gray-200">
              <tr>
                <th className="p-5 w-48">Khách Hàng</th>
                <th className="p-5 w-64">Dịch Vụ & Thợ</th> 
                <th className="p-5 w-32 text-center">Xếp Hạng</th>
                <th className="p-5">Nội dung & Ảnh</th>
                <th className="p-5 w-32">Ngày</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center"><div className="animate-spin inline-block w-6 h-6 border-2 border-indigo-500 rounded-full border-t-transparent"></div></td>
                </tr>
              ) : filteredReviews.length === 0 ? (
                <tr><td colSpan="5" className="p-10 text-center text-gray-500 italic">Không có đánh giá nào.</td></tr>
              ) : (
                filteredReviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-indigo-50/30 transition-colors">
                    
                    <td className="p-4 align-top">
                      <div className="font-bold text-gray-800">{rev.user_name}</div>
                      <div className="text-xs text-gray-400 mt-1">ID: #{rev.user_id}</div>
                    </td>

                    <td className="p-4 align-top">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0 bg-gray-50 flex items-center justify-center relative">
                            {rev.service_image ? (
                                <img 
                                    src={rev.service_image} 
                                    alt="Service" 
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.parentNode.classList.add('bg-indigo-50', 'text-indigo-600');
                                        e.target.parentNode.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>'; 
                                    }}
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-indigo-50 text-indigo-600">
                                    <Sparkles size={20} strokeWidth={2} />
                                </div>
                            )}
                        </div>
                        <div>
                            <div className="text-sm font-bold text-indigo-700">{rev.service_name}</div>
                            <div className="text-xs text-gray-500 mt-0.5">
                                Stylist: <span className="font-semibold">{rev.staff_name}</span>
                            </div>
                            <div className="text-[10px] text-gray-400 mt-0.5">Booking #{rev.booking_id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-center align-top">
                      {renderRating(rev.rating)}
                      <div className="text-xs font-bold text-gray-500 mt-1">
                        {rev.rating}/5
                      </div>
                    </td>

                    <td className="p-4 text-sm text-gray-700 max-w-md align-top">
                      {rev.comment ? (
                          <p className="mb-2 italic">"{rev.comment}"</p>
                      ) : (
                          <span className="italic text-gray-400 block mb-2">Không có lời bình.</span>
                      )}

                      {/* 🔥 HIỂN THỊ ẢNH REVIEW CỦA KHÁCH */}
                      {rev.image ? (
                        <div 
                            className="mt-2 mb-3 w-24 h-24 rounded-xl overflow-hidden border-2 border-indigo-100 cursor-zoom-in relative group shadow-sm hover:shadow-lg transition-all bg-gray-50"
                            onClick={() => setPreviewImage(rev.image)}
                            title="Bấm để xem ảnh to"
                        >
                            <img 
                                src={rev.image} 
                                alt="Khách chụp" 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.parentNode.innerHTML = '<div class="w-full h-full flex flex-col items-center justify-center text-gray-400 text-xs"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span>Lỗi ảnh</span></div>';
                                }}
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] py-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                                Xem ảnh
                            </div>
                        </div>
                      ) : null}

                      {rev.admin_reply && (
                        <div className="mt-3 p-3 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-lg text-xs">
                          <span className="font-bold text-indigo-700 block mb-1">Phản hồi từ Spa:</span>
                          <span className="text-gray-700">{rev.admin_reply}</span>
                        </div>
                      )}

                      <button
                        onClick={() => handleOpenReplyModal(rev)}
                        className="mt-3 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 transition-colors"
                      >
                        <MessageSquare size={14} />
                        {rev.admin_reply ? "Sửa phản hồi" : "Trả lời khách"}
                      </button>
                    </td>

                    <td className="p-4 text-xs text-gray-500 align-top">
                      {new Date(rev.created_at).toLocaleDateString("vi-VN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Reply */}
      {showReplyModal && currentReview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <form onSubmit={handleSendReply} className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Phản hồi khách {currentReview.user_name}</h3>
              <button type="button" onClick={() => setShowReplyModal(false)}><X size={20} className="text-gray-500 hover:text-red-500 transition-colors"/></button>
            </div>
            <div className="p-5">
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 mb-4 text-sm italic text-gray-700 shadow-sm">
                    "{currentReview.comment || 'Chấm điểm không lời bình'}"
                </div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nội dung phản hồi:</label>
                <textarea
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-shadow"
                    rows="4"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập câu trả lời của Spa... (VD: Cảm ơn bạn đã ủng hộ!)"
                    autoFocus
                ></textarea>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                <button type="button" onClick={() => setShowReplyModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">Hủy</button>
                <button type="submit" disabled={isReplying} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-bold shadow-md hover:shadow-lg disabled:opacity-70 transition-all flex items-center gap-2">
                    {isReplying ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send size={16}/>}
                    {isReplying ? "Đang gửi..." : "Gửi Phản Hồi"}
                </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Xem Ảnh To */}
      {previewImage && (
        <div 
            className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
            onClick={() => setPreviewImage(null)}
        >
            <img src={previewImage} alt="Full Review" className="max-w-full max-h-full rounded-lg shadow-2xl object-contain" />
            <button className="absolute top-4 right-4 text-white p-3 hover:bg-white/20 rounded-full transition-colors">
                <X size={32} />
            </button>
        </div>
      )}
    </div>
  );
}