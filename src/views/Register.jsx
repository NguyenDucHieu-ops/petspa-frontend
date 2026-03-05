import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useStateContext } from "../context/ContextProvider";
import { Dog, User, Phone, Mail, Lock, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

export default function Register() {
  const { setUser, setToken } = useStateContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Xóa lỗi ngay khi người dùng gõ lại
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  // ⭐ HÀM VALIDATE
  const validateForm = () => {
    const newErrors = {};
    // Regex Email chuẩn
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Regex SĐT Việt Nam (bắt đầu bằng 0 hoặc 84, theo sau là 9 số)
    const phoneRegex = /^(0|84)(3|5|7|8|9)[0-9]{8}$/;

    if (!formData.name.trim()) newErrors.name = ["Vui lòng nhập họ tên."];

    // Validate Email
    if (!formData.email.trim()) {
        newErrors.email = ["Vui lòng nhập email."];
    } else if (!emailRegex.test(formData.email)) {
        newErrors.email = ["Email không đúng định dạng (VD: abc@gmail.com)."];
    }

    // Validate Phone
    if (!formData.phone.trim()) {
        newErrors.phone = ["Vui lòng nhập số điện thoại."];
    } else if (!phoneRegex.test(formData.phone)) {
        newErrors.phone = ["Số điện thoại không hợp lệ (10 số)."];
    }

    if (!formData.password) {
        newErrors.password = ["Vui lòng tạo mật khẩu."];
    } else if (formData.password.length < 6) {
        newErrors.password = ["Mật khẩu quá ngắn (tối thiểu 6 ký tự)."];
    }

    if (formData.password !== formData.password_confirmation) {
        newErrors.password_confirmation = ["Mật khẩu xác nhận không khớp."];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();

    // Chạy validate thủ công
    if (!validateForm()) {
      toast.warn("⚠️ Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);

    axiosClient.post("/register", formData)
      .then(({ data }) => {
        toast.success("🚀 Đăng ký thành công! Đang chuyển hướng...", {
          autoClose: 1500,
          onClose: () => {
            setUser(data.user);
            setToken(data.token);
            navigate("/booking");
          }
        });
      })
      .catch((err) => {
        setLoading(false);
        const res = err.response;
        if (res?.status === 422) {
          setErrors(res.data.errors);
          toast.warn("⚠️ Thông tin đăng ký không hợp lệ.");
        } else {
          toast.error("🚨 Lỗi hệ thống. Vui lòng thử lại sau.");
        }
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex w-16 h-16 items-center justify-center rounded-2xl bg-indigo-600 text-white mb-4">
            <Dog size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">Tạo tài khoản</h2>
          <p className="text-sm text-gray-500">Tham gia PetSpa ngay hôm nay</p>
        </div>

        {/* 👇 QUAN TRỌNG: Thêm noValidate để tắt thông báo mặc định của trình duyệt */}
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormInput icon={User} name="name" placeholder="Họ và tên" value={formData.name} onChange={handleChange} error={errors.name} />
          
          <FormInput icon={Mail} name="email" type="email" placeholder="Email (vd: abc@gmail.com)" value={formData.email} onChange={handleChange} error={errors.email} />
          
          <FormInput icon={Phone} name="phone" placeholder="Số điện thoại (VN)" value={formData.phone} onChange={handleChange} error={errors.phone} />
          
          <FormInput icon={Lock} name="password" type="password" placeholder="Mật khẩu (tối thiểu 6 ký tự)" value={formData.password} onChange={handleChange} error={errors.password} />
          
          <FormInput icon={ShieldCheck} name="password_confirmation" type="password" placeholder="Nhập lại mật khẩu" value={formData.password_confirmation} onChange={handleChange} error={errors.password_confirmation} />

          <button
            disabled={loading}
            className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition disabled:opacity-70 shadow-lg shadow-indigo-200 mt-2"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" /> : "ĐĂNG KÝ"}
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            Đã có tài khoản?{" "}
            <Link to="/login" className="font-bold text-indigo-600 hover:underline">
              Đăng nhập
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

/* ===================== */
/* COMPONENT INPUT CHUẨN */
/* ===================== */
function FormInput(props) {
  const { icon, error, ...rest } = props;
  const Icon = icon;

  return (
    <div className="w-full">
      <div className="relative">
        {Icon && (
          <Icon
            // Đổi màu icon khi có lỗi
            className={`absolute left-4 top-1/2 -translate-y-1/2 ${error ? "text-red-500" : "text-gray-400"}`}
            size={18}
          />
        )}

        <input
          {...rest}
          className={`w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none border transition-all duration-200 ${
            error
              // CSS khi có lỗi: Viền đỏ, nền đỏ nhạt
              ? "border-red-500 bg-red-50 text-red-900 placeholder-red-300 focus:ring-2 focus:ring-red-200"
              // CSS bình thường
              : "border-gray-100 bg-gray-50 text-gray-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          }`}
        />
      </div>
      
      {/* Hiển thị dòng lỗi bên dưới input */}
      {error && (
          <p className="text-xs text-red-600 font-bold ml-3 mt-1 flex items-center gap-1 animate-pulse">
              ⚠️ {error[0]}
          </p>
      )}
    </div>
  );
}