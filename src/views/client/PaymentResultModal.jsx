import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle, XCircle, PartyPopper, ArrowRight } from "lucide-react";
import confetti from 'canvas-confetti';

export default function PaymentResultModal() {
    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get("status");
    const orderId = searchParams.get("order_id");

    const isVisible = !!status;

    useEffect(() => {
        // 🎇 Chỉ sử dụng Effect cho các tác động bên ngoài (như Pháo hoa)
        if (status === 'success') {
            const duration = 3 * 1000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#6366f1', '#10b981'] });
                confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#6366f1', '#10b981'] });
                if (Date.now() < end) requestAnimationFrame(frame);
            };
            frame();
        }
    }, [status]); // Chạy lại khi status thay đổi

    // Nếu không có status trên URL, không render gì cả
    if (!isVisible) return null;

    const handleClose = () => {
        setSearchParams({}); // Xóa URL sẽ làm status = null -> isVisible = false
    };

    return (
        <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-sm flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl text-center animate-in zoom-in-95 duration-500 relative overflow-hidden border border-indigo-50">
                
                {status === "success" ? (
                    <>
                        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100/50">
                            <PartyPopper size={50} strokeWidth={2.5} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2 uppercase tracking-tight">Thanh toán xong!</h2>
                        <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
                            Luna đã nhận được tiền đơn <span className="font-bold text-indigo-600">#{orderId}</span>. <br/> Bé yêu đã sẵn sàng để được làm đẹp! 🐾
                        </p>
                    </>
                ) : (
                    <>
                        <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-100/50">
                            <XCircle size={50} strokeWidth={2.5} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2 uppercase tracking-tight">Giao dịch bị hủy</h2>
                        <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed italic text-red-400">
                            Tiền chưa bị trừ đâu Sen ơi! Giao dịch đã dừng lại. Sen có thể thử lại hoặc chọn trả tiền mặt nhé! 😿
                        </p>
                    </>
                )}

                <button 
                    onClick={handleClose}
                    className={`w-full py-4 rounded-2xl text-white font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 ${
                        status === "success" ? "bg-indigo-600 shadow-indigo-200 hover:bg-indigo-700" : "bg-slate-800 shadow-slate-200 hover:bg-slate-900"
                    }`}
                >
                    {status === "success" ? "Tuyệt vời, cảm ơn Luna!" : "Quay lại kiểm tra"} <ArrowRight size={18}/>
                </button>
            </div>
        </div>
    );
}