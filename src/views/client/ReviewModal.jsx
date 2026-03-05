import React, { useState, useRef, useEffect } from "react";
import reviewApi from "../../api/reviewApi";
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { X, Star, Send, MessageSquareHeart, Camera, Trash2 } from "lucide-react";

const ReviewModal = ({ bookingId, onClose, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cleanup URL ảnh preview khi tắt modal để tránh ngốn RAM
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const ratingLabels = {
    1: "Tệ",
    2: "Không hài lòng",
    3: "Bình thường",
    4: "Rất tốt",
    5: "Tuyệt vời!"
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        toast.warning("Ảnh quá lớn! Vui lòng chọn ảnh dưới 5MB.");
        return;
      }
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submit = async () => {
    if (isSubmitting) return;

    // 🔥 FIX: Kiểm tra bookingId trước khi gửi
    // Nếu bookingId bị null/undefined -> Báo lỗi ngay tại đây, không gửi lên server
    if (!bookingId) {
        toast.error("Lỗi hệ thống: Không tìm thấy mã đơn hàng (Booking ID)!");
        console.error("❌ Missing bookingId");
        return;
    }
    
    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append("booking_id", bookingId);
      formData.append("rating", rating);
      formData.append("comment", comment || "");
      
      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      console.log("📤 Đang gửi review...");
      await reviewApi.submitReview(formData); 

      toast.success("Cảm ơn bạn đã để lại đánh giá! ✨");
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("❌ Lỗi gửi đánh giá:", error);
      
      // Xử lý thông báo lỗi từ Server
      if (error.response) {
        if (error.response.status === 409) {
            toast.warning("Bạn đã đánh giá dịch vụ này rồi.");
        } else if (error.response.status === 422) {
            // Lấy thông báo lỗi chi tiết từ Laravel (Validation)
            const errors = error.response.data.errors;
            // Lấy lỗi đầu tiên tìm thấy
            const firstMessage = errors ? Object.values(errors)[0][0] : "Dữ liệu không hợp lệ";
            toast.error(`Lỗi: ${firstMessage}`);
        } else {
            toast.error("Gửi đánh giá thất bại, vui lòng thử lại!");
        }
      } else {
        toast.error("Không thể kết nối đến máy chủ!");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[6px] animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      <div className="relative bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all z-10"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        <div className="p-8 md:p-10 text-center overflow-y-auto custom-scrollbar">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
            <MessageSquareHeart size={32} />
          </div>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Đánh giá dịch vụ</h2>
          <p className="text-slate-500 text-sm font-medium mb-8">Trải nghiệm của bạn sẽ giúp PetSpa cải thiện tốt hơn.</p>

          {/* Chọn SAO */}
          <div className="flex flex-col items-center gap-3 mb-8">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="relative group transition-transform active:scale-90"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                >
                  <Star
                    size={40}
                    strokeWidth={1.5}
                    className={`transition-all duration-300 ${
                      star <= (hover || rating) 
                      ? "fill-yellow-400 text-yellow-400 scale-110 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]" 
                      : "text-slate-200 fill-slate-50"
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-[13px] font-black text-indigo-600 uppercase tracking-[0.15em] animate-in slide-in-from-bottom-1">
               {ratingLabels[hover || rating]}
            </span>
          </div>

          {/* Ô nhập Comment */}
          <div className="relative mb-4 group">
            <textarea
              className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-[1.5rem] text-slate-900 text-sm font-medium focus:outline-none focus:border-indigo-600 focus:bg-white transition-all resize-none placeholder:text-slate-400"
              rows="3"
              placeholder="Chia sẻ cảm nhận của bạn về dịch vụ này nhé..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            ></textarea>
          </div>

          {/* Khu vực Upload Ảnh */}
          <div className="mb-8">
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
            />
            
            {!selectedImage ? (
                <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3 border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 font-bold text-sm flex items-center justify-center gap-2 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                    <Camera size={20} /> Thêm ảnh check-in (Tùy chọn)
                </button>
            ) : (
                <div className="relative w-full h-48 rounded-2xl overflow-hidden border-2 border-indigo-100 group">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onClose}
              className="py-4 px-6 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all text-[15px]"
            >
              Để sau
            </button>
            <button
              onClick={submit}
              disabled={isSubmitting}
              className="group flex items-center justify-center gap-2 py-4 px-6 bg-slate-900 text-white font-bold rounded-2xl hover:bg-indigo-600 transition-all shadow-lg hover:shadow-indigo-200 disabled:bg-slate-300 disabled:shadow-none text-[15px]"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Gửi ngay <Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;