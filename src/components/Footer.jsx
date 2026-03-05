import React from "react";
import { Link } from "react-router-dom"; // Nhớ import Link
import { 
  MapPin, Phone, Mail, Facebook, Instagram, Youtube, 
  ArrowRight, Send, Heart 
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-[#0B1221] text-slate-300 mt-auto border-t border-slate-800">
      {/* Phần chính của Footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* CỘT 1: THƯƠNG HIỆU & MẠNG XÃ HỘI */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-900/20 group-hover:bg-indigo-500 transition-all">
                <Heart size={20} fill="currentColor" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                PetSpa
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Hệ thống chăm sóc thú cưng chuẩn 5 sao. Chúng tôi cam kết mang lại trải nghiệm thư giãn và an toàn nhất cho "boss" của bạn.
            </p>
            
            {/* Social Icons */}
            <div className="flex gap-3 pt-2">
              {[
                { icon: Facebook, color: "hover:bg-blue-600" },
                { icon: Instagram, color: "hover:bg-pink-600" },
                { icon: Youtube, color: "hover:bg-red-600" }
              ].map((item, index) => (
                <a 
                  key={index} 
                  href="#" 
                  className={`w-9 h-9 flex items-center justify-center rounded-full bg-white/5 text-white transition-all transform hover:-translate-y-1 ${item.color}`}
                >
                  <item.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* CỘT 2: LIÊN KẾT NHANH (NAVIGATION) */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Khám Phá</h3>
            <ul className="space-y-3">
              {[
                { name: "Trang Chủ", path: "/" },
                { name: "Về Chúng Tôi", path: "/about" },
                { name: "Đặt Lịch Ngay", path: "/booking" },
                { name: "Tin Tức & Blog", path: "/blog" },
                { name: "Liên Hệ", path: "/contact" }
              ].map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.path} 
                    className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors group"
                  >
                    <ArrowRight size={14} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CỘT 3: DỊCH VỤ (SERVICES) */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Dịch Vụ Hot</h3>
            <ul className="space-y-3">
              {[
                { name: "Cắt Tỉa Lông", path: "/services/grooming" },
                { name: "Tắm Spa Thư Giãn", path: "/services/spa" },
                { name: "Khách Sạn Thú Cưng", path: "/services/hotel" },
                { name: "Nhuộm Lông Nghệ Thuật", path: "/services/dye" },
                { name: "Combo Sức Khỏe", path: "/services/health" }
              ].map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.path} 
                    className="text-slate-400 hover:text-indigo-400 transition-colors block hover:translate-x-1 duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CỘT 4: THÔNG TIN LIÊN HỆ & NEWSLETTER */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Liên Hệ</h3>
            <ul className="space-y-4 mb-6">
              <li className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-slate-400">123 Đường Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Phone className="w-5 h-5 text-indigo-500 shrink-0" />
                <span className="text-slate-400 hover:text-white cursor-pointer">0909 123 456</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Mail className="w-5 h-5 text-indigo-500 shrink-0" />
                <span className="text-slate-400 hover:text-white cursor-pointer">support@petspa.com</span>
              </li>
            </ul>

            {/* Newsletter Input */}
            <div className="relative">
              <input 
                type="email" 
                placeholder="Email nhận ưu đãi..." 
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
              />
              <button className="absolute right-1.5 top-1.5 p-1.5 bg-indigo-600 rounded-md text-white hover:bg-indigo-500 transition-colors">
                <Send size={14} />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* COPYRIGHT & POLICY */}
      <div className="border-t border-white/5 bg-[#080d1a]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs">
            © 2026 PetSpa. All Rights Reserved.
          </p>
          <div className="flex gap-6 text-xs text-slate-500 font-medium">
            <Link to="/privacy" className="hover:text-indigo-400 transition-colors">Chính sách bảo mật</Link>
            <Link to="/terms" className="hover:text-indigo-400 transition-colors">Điều khoản sử dụng</Link>
            <Link to="/faq" className="hover:text-indigo-400 transition-colors">FAQs</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}