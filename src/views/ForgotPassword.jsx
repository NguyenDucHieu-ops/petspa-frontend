import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { Dog, Mail, KeyRound, Lock, ArrowRight, CheckCircle2, Loader2, X } from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const handleError = (err) => {
    if (err.response && err.response.status === 422) {
        const errors = err.response.data.errors;
       
        const firstError = errors ? Object.values(errors)[0]?.[0] : null;
        
        if (firstError) {
            toast.error("⚠️ " + firstError);
        } else {
            toast.error("⚠️ " + (err.response.data.message || "Dữ liệu không hợp lệ"));
        }
    } else if (err.response && err.response.data) {
        // Lỗi 400, 401, 500 có message cụ thể
        toast.error("⚠️ " + (err.response.data.message || "Có lỗi xảy ra"));
    } else {
        toast.error("❌ Lỗi kết nối server.");
    }
  };

  // --- BƯỚC 1: GỬI OTP ---
  const handleSendOtp = (e) => {
    e.preventDefault();
    setLoading(true);
    axiosClient.post('/forgot-password', { email })
      .then(() => {
        toast.success(`📨 Đã gửi mã OTP đến ${email}`);
        setStep(2); 
      })
      .catch(handleError)
      .finally(() => setLoading(false));
  };

  // --- BƯỚC 2: XÁC THỰC OTP ---
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setLoading(true);
    axiosClient.post('/verify-otp', { email, otp })
      .then(() => {
        toast.success("✅ OTP chính xác! Mời đặt mật khẩu mới.");
        setStep(3);
      })
      .catch(handleError)
      .finally(() => setLoading(false));
  };

  // --- BƯỚC 3: ĐẶT LẠI MẬT KHẨU ---
  const handleResetPassword = (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
        return toast.warn("Mật khẩu xác nhận không khớp!");
    }

    setLoading(true);
    axiosClient.post('/reset-password', { 
        email, 
        otp, 
        password,
        password_confirmation: passwordConfirm
    })
      .then(() => {
        toast.success("🎉 Đổi mật khẩu thành công! Hãy đăng nhập lại.");
        setTimeout(() => navigate('/login'), 2000);
      })
      .catch(handleError)
      .finally(() => setLoading(false));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans px-4">
      <ToastContainer />
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 transition-all duration-300">
        
        {/* HEADER */}
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 mb-4 animate-bounce">
                <Dog size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
                {step === 1 && "Quên mật khẩu?"}
                {step === 2 && "Xác thực OTP"}
                {step === 3 && "Đặt mật khẩu mới"}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                {step === 1 && "Nhập email để nhận mã xác minh."}
                {step === 2 && `Mã 6 số đã được gửi tới ${email}`}
                {step === 3 && "Nhập mật khẩu mới an toàn hơn."}
            </p>
        </div>

        {/* --- FORM BƯỚC 1: NHẬP EMAIL --- */}
        {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-6" noValidate>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email đăng ký</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="email" value={email} onChange={e => setEmail(e.target.value)}
                            placeholder="vidu@gmail.com"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                </div>
                <button disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70">
                    {loading ? <Loader2 className="animate-spin"/> : <>Gửi mã OTP <ArrowRight size={18}/></>}
                </button>
            </form>
        )}

        {/* --- FORM BƯỚC 2: NHẬP OTP --- */}
        {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-in fade-in slide-in-from-right-4" noValidate>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã OTP (6 số)</label>
                    <div className="relative">
                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text" maxLength={6}
                            value={otp} onChange={e => setOtp(e.target.value)}
                            placeholder="123456"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none tracking-widest font-bold text-center text-lg"
                        />
                    </div>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl">
                        Quay lại
                    </button>
                    <button disabled={loading} className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70">
                        {loading ? <Loader2 className="animate-spin"/> : "Xác nhận OTP"}
                    </button>
                </div>
            </form>
        )}

        {/* --- FORM BƯỚC 3: NHẬP PASS MỚI --- */}
        {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4 animate-in fade-in slide-in-from-right-4" noValidate>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="password" value={password} onChange={e => setPassword(e.target.value)}
                            placeholder="••••••"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu</label>
                    <div className="relative">
                        <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="password" value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)}
                            placeholder="••••••"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                </div>

                <div className="flex gap-2 mt-4">
                    <button type="button" onClick={() => navigate('/login')} className="flex-1 py-3 bg-red-50 text-red-600 hover:bg-red-100 font-bold rounded-xl flex items-center justify-center gap-1 transition-all">
                        <X size={18}/> Không đổi nữa
                    </button>
                    <button disabled={loading} className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70">
                        {loading ? <Loader2 className="animate-spin"/> : "Lưu mật khẩu"}
                    </button>
                </div>
            </form>
        )}

        {step === 1 && (
            <div className="mt-8 text-center border-t border-gray-100 pt-6">
                <Link to="/login" className="text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors">
                    ← Quay về đăng nhập
                </Link>
            </div>
        )}

      </div>
    </div>
  );
}