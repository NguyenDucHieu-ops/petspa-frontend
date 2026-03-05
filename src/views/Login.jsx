import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; 
import axiosClient from "../api/axiosClient";
import { useStateContext } from "../context/ContextProvider";
import { Dog, User, Lock, Eye, EyeOff, Loader2 } from "lucide-react"; 
import { toast } from 'react-toastify';

export default function Login() {
  const { setUser, setToken } = useStateContext();
  
  const [formData, setFormData] = useState({ login: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({}); 
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Xóa lỗi ngay khi người dùng bắt đầu gõ lại
    if (errors[e.target.name]) {
        setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const loginValue = formData.login.trim();
    const passwordValue = formData.password.trim();

    // 1. Kiểm tra để trống
    if (!loginValue) {
        newErrors.login = ["Vui lòng nhập Email hoặc Số điện thoại."];
    } 
    // 2. Kiểm tra định dạng cơ bản (Không bắt buộc nhưng nên có)
    else if (!loginValue.includes('@') && !/^[0-9]+$/.test(loginValue)) {
        // Nếu không có @ (không phải email) và không phải toàn số (không phải sđt)
        newErrors.login = ["Định dạng Email hoặc Số điện thoại không hợp lệ."];
    }

    if (!passwordValue) {
        newErrors.password = ["Vui lòng nhập mật khẩu."];
    } else if (passwordValue.length < 6) {
        newErrors.password = ["Mật khẩu phải có ít nhất 6 ký tự."];
    }

    setErrors(newErrors);
    // Nếu không có lỗi (độ dài keys = 0) thì trả về true
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (ev) => {
    ev.preventDefault();
    
    // ⭐ CHẠY VALIDATE TRƯỚC KHI GỌI API
    if (!validateForm()) {
        toast.warn("⚠️ Vui lòng kiểm tra lại thông tin!");
        return; // Dừng ngay, không gửi request
    }

    setLoading(true);
    
    axiosClient.post("/login", formData)
      .then(({ data }) => {
        setUser(data.user);
        setToken(data.token);
        toast.success(`🎉 Chào mừng trở lại, ${data.user.name}!`);

        setTimeout(() => {
            const role = data.user.role;
            if (role === 'admin') navigate('/dashboard');
            else if (role === 'receptionist') navigate('/reception-tasks');
            else if (role === 'vet' || role === 'staff') navigate('/staff-tasks');
            else navigate('/booking');
        }, 1500); 
      })
      .catch((err) => {
        setLoading(false); 
        const response = err.response;
        if (response && response.status === 422) {
            // Lỗi validate từ Laravel trả về
            setErrors(response.data.errors);
            toast.warn("⚠️ Dữ liệu nhập vào chưa chính xác.");
        } else if (response && response.status === 401) {
            // Lỗi sai mật khẩu hoặc tài khoản
            toast.error("❌ " + response.data.message);
        } else {
            toast.error("🚨 Lỗi kết nối server. Vui lòng thử lại sau.");
        }
      });
  };

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* CỘT TRÁI: DECOR */}
      <div className="hidden lg:flex lg:w-1/2 bg-indigo-600 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10 text-center px-10">
           <div className="mb-6 inline-flex p-4 bg-white/10 rounded-full backdrop-blur-sm animate-bounce">
              <Dog size={64} className="text-white" />
           </div>
           <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">PetSpa Care</h1>
           <p className="text-indigo-100 text-lg max-w-md mx-auto leading-relaxed">
             Đăng nhập để trải nghiệm dịch vụ chăm sóc thú cưng đẳng cấp 5 sao.
           </p>
        </div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      </div>

      {/* CỘT PHẢI: FORM */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-extrabold text-gray-900">Đăng Nhập</h2>
            <p className="mt-2 text-sm text-gray-600">
              Chào mừng bạn quay trở lại!
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={onSubmit} className="space-y-6">
              
              {/* INPUT LOGIN */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Email hoặc Số điện thoại</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" /> 
                  </div>
                  <input
                    name="login" 
                    type="text" 
                    // Bỏ required của HTML để dùng JS validate hiển thị lỗi đẹp hơn
                    value={formData.login} 
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-3.5 border ${errors.login ? 'border-red-500 ring-1 ring-red-500 bg-red-50' : 'border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'} rounded-xl transition-all outline-none focus:bg-white`}
                    placeholder="Nhập email hoặc SĐT"
                  />
                </div>
                {/* Hiển thị lỗi màu đỏ */}
                {errors.login && <p className="mt-1 text-sm text-red-600 font-medium flex items-center gap-1">⚠️ {errors.login[0]}</p>}
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Mật khẩu</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password} 
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-10 py-3.5 border ${errors.password ? 'border-red-500 ring-1 ring-red-500 bg-red-50' : 'border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'} rounded-xl transition-all outline-none focus:bg-white`}
                    placeholder="••••••••"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-400 hover:text-gray-600 focus:outline-none p-1">
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                {/* Hiển thị lỗi màu đỏ */}
                {errors.password && <p className="mt-1 text-sm text-red-600 font-medium flex items-center gap-1">⚠️ {errors.password[0]}</p>}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer" />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 cursor-pointer select-none">Ghi nhớ</label>
                </div>
                <div className="text-sm">
                  <Link to="/forgot-password" className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Quên mật khẩu?
                  </Link>
                </div>
              </div>

              <div>
                <button type="submit" disabled={loading} className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-indigo-200 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
                  {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Đăng Nhập"}
                </button>
              </div>
            </form>

            <div className="mt-8 text-center">
                <p className="text-sm text-gray-600">
                    Chưa có tài khoản?{' '}
                    <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-500 hover:underline">Đăng ký ngay</Link>
                </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}