import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, Sparkles, Image as ImageIcon } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useStateContext } from "../context/ContextProvider";
import echo from "../echo"; 

export default function ChatBox() {
  const { user } = useStateContext();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  
  const messagesEndRef = useRef(null);
  const messagesRef = useRef([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const formatTime = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleTimeString("vi-VN", {
      hour: "2-digit", minute: "2-digit"
    });
  };

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const fetchMessages = useCallback(() => {
    if (user) {
      axiosClient.get('/messages')
        .then(({ data }) => {
          setMessages(data);
          setTimeout(scrollToBottom, 100);
        })
        .catch(err => console.error("Lỗi tải chat", err));
    }
  }, [user, scrollToBottom]);

  useEffect(() => {
    if (isOpen) fetchMessages();
  }, [isOpen, fetchMessages]);

  useEffect(() => {
    if (user?.id) {
      const channel = echo.private(`chat.${user.id}`);
      channel.listen('.message.sent', (e) => {
        if (e.message.user_id !== user.id) setIsTyping(false);

        // Chống trùng tin nhắn
        const isDuplicate = messagesRef.current.some(m => m.id === e.message.id);
        if (!isDuplicate) {
          setMessages(prev => [...prev, e.message]);
          setTimeout(scrollToBottom, 100);
        }
      });
      return () => { channel.stopListening('.message.sent'); };
    }
  }, [user?.id, scrollToBottom]);

  // --- HÀM XỬ LÝ ẢNH ---
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- HÀM GỬI TIN NHẮN ---
  const handleSend = async () => {
    // Không gửi nếu rỗng cả chữ lẫn ảnh
    if (!inputText.trim() && !selectedImage) return;

    const val = inputText;
    // Reset giao diện nhập liệu ngay lập tức
    setInputText("");
    const tempImage = previewUrl; 
    clearImage(); 

    const tempMsg = {
      id: Date.now(), // ID giả
      message: val || "[Đã gửi một hình ảnh]",
      user_id: user.id, 
      created_at: new Date().toISOString(),
      is_temp_image: !!tempImage 
    };
    setMessages(prev => [...prev, tempMsg]);
    
    setIsTyping(true); 
    setTimeout(scrollToBottom, 50);

    try {
      // 2. Tạo FormData (Bắt buộc để gửi file)
      const formData = new FormData();
      if (val) formData.append('message', val);
      if (selectedImage) formData.append('image', selectedImage);

      // Gửi lên Server
      await axiosClient.post('/messages', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // Thành công -> Tắt typing và reload lại tin thật từ server
      setIsTyping(false);
      fetchMessages(); 

    } catch (err) {
      console.error("Lỗi gửi tin", err);
      setIsTyping(false);
    }
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {isOpen && (
        <div className="bg-white w-[360px] h-[520px] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden mb-4 animate-in slide-in-from-bottom-5">
          {/* --- HEADER --- */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center text-white shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <Sparkles size={18} className="text-yellow-300 fill-yellow-300" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide">Trợ lý Luna</h3>
                <p className="text-[10px] text-indigo-100 opacity-90">Hỗ trợ đặt lịch & Tra cứu</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition"><X size={20} /></button>
          </div>

          {/* --- CHAT BODY --- */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-4 scrollbar-thin scrollbar-thumb-gray-200">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 text-xs mt-10 flex flex-col items-center gap-2">
                <Sparkles size={24} className="text-indigo-200"/>
                👋 Chào bạn! Bạn có thể gửi ảnh thú cưng để Luna xem nhé.
              </div>
            )}

            {messages.map((msg, index) => {
                const isUser = msg.user_id === user.id;
                return (
                  <div key={msg.id || index} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[85%] p-3 text-sm leading-relaxed shadow-sm ${
                      isUser 
                      ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm" 
                      : "bg-white text-gray-800 border border-gray-200 rounded-2xl rounded-tl-sm"
                    }`}>
                      {/* Hiển thị ảnh tạm khi vừa gửi */}
                      {msg.is_temp_image && (
                         <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                             <img src={URL.createObjectURL(selectedImage || new Blob())} alt="sending..." className="w-full h-auto object-cover" />
                             <span className="text-[10px] opacity-70 italic block p-1">Đang gửi ảnh...</span>
                         </div>
                      )}
                      
                      <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 mx-1 select-none">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                );
            })}
            
            {/* Typing Indicator */}
            {isTyping && (
                <div className="flex items-start">
                    <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-sm flex items-center gap-1 shadow-sm">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce delay-75"></span>
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
                    </div>
                    <span className="text-[10px] text-gray-400 ml-2 mt-2 italic animate-pulse">Luna đang xem...</span>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* --- PREVIEW ẢNH --- */}
          {previewUrl && (
            <div className="px-4 py-2 bg-gray-100 border-t border-gray-200 flex items-center gap-3 animate-in slide-in-from-bottom-2">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-indigo-200 shadow-sm">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                        onClick={clearImage}
                        className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5 hover:bg-red-500 transition"
                    >
                        <X size={10} />
                    </button>
                </div>
                <div className="flex flex-col">
                    <span className="text-xs text-indigo-600 font-medium">Đã chọn 1 ảnh</span>
                    <span className="text-[10px] text-gray-400">Sẵn sàng gửi</span>
                </div>
            </div>
          )}

          {/* --- INPUT AREA --- */}
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
            {/* Input File Ẩn */}
            <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileSelect}
            />
            
            {/* Nút Chọn Ảnh */}
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all active:scale-95"
                title="Gửi hình ảnh"
            >
                <ImageIcon size={18} />
            </button>

            <input 
              className="flex-1 bg-gray-100 text-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-400"
              placeholder="Nhập tin nhắn..." 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            
            <button 
                onClick={handleSend} 
                disabled={!inputText.trim() && !selectedImage} 
                className={`p-3 rounded-xl transition-all shadow-md active:scale-95 ${
                    (!inputText.trim() && !selectedImage)
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed" 
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
            >
                <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {/* --- NÚT BẬT/TẮT BOX CHAT --- */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="group relative w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-300 z-50"
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
        {/* Badge thông báo nếu cần */}
        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
      </button>
    </div>
  );
}