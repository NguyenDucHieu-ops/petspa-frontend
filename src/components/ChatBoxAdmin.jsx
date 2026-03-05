import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, ChevronLeft } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useStateContext } from "../context/ContextProvider";
import echo from "../echo"; 

export default function ChatBoxAdmin() {
  const { user } = useStateContext();
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState([]); 
  const [selectedCustomer, setSelectedCustomer] = useState(null); 
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  
  const messagesEndRef = useRef(null);
  const selectedCustomerRef = useRef(null);

  // Giữ tham chiếu tới customer đang chọn để listener nhận diện được
  useEffect(() => {
    selectedCustomerRef.current = selectedCustomer;
  }, [selectedCustomer]);

  const formatTime = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  };

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const fetchConversations = useCallback(() => {
    axiosClient.get('/admin/conversations').then(({ data }) => setConversations(data));
  }, []);

  useEffect(() => { if (isOpen) fetchConversations(); }, [isOpen, fetchConversations]);

  useEffect(() => {
    if (selectedCustomer) {
        axiosClient.get(`/messages?customer_id=${selectedCustomer.id}`)
            .then(({ data }) => { setMessages(data); setTimeout(scrollToBottom, 100); });
    }
  }, [selectedCustomer, scrollToBottom]);

  // ⭐ LẮNG NGHE REALTIME TRÊN CẢ 2 KÊNH
  useEffect(() => {
    if (user?.id) {
        // Nghe kênh cá nhân và kênh Admin tổng
        const privateChannel = echo.private(`chat.${user.id}`);
        const adminChannel = echo.private(`chat.admin`);

        const handleIncoming = (e) => {
            const msg = e.message;
            const currentCustomer = selectedCustomerRef.current;

            // Nếu tin nhắn thuộc về khách đang mở (AI gửi cho khách hoặc khách gửi cho AI)
            const isRelated = currentCustomer && (msg.user_id == currentCustomer.id || msg.receiver_id == currentCustomer.id);
            
            if (isRelated) {
                setMessages(prev => {
                    if (prev.find(m => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
                setTimeout(scrollToBottom, 100);
            }
            fetchConversations(); // Cập nhật danh sách chat bên trái
        };

        privateChannel.listen('.message.sent', handleIncoming);
        adminChannel.listen('.message.sent', handleIncoming);

        return () => {
            privateChannel.stopListening('.message.sent');
            adminChannel.stopListening('.message.sent');
        };
    }
  }, [user, fetchConversations, scrollToBottom]); 

  const handleSend = async () => {
    if (!inputText.trim() || !selectedCustomer) return;
    const val = inputText;
    setInputText("");
    try {
        const { data } = await axiosClient.post('/messages', { message: val, receiver_id: selectedCustomer.id });
        setMessages(prev => [...prev, data]);
        setTimeout(scrollToBottom, 50);
    } catch (e) { console.error(e); }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="bg-white w-[380px] h-[550px] rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden mb-4 animate-in slide-in-from-bottom-5">
          <div className="bg-purple-700 p-5 flex justify-between items-center text-white shadow-lg">
            <div className="flex items-center gap-3">
                {selectedCustomer && <button onClick={() => setSelectedCustomer(null)}><ChevronLeft size={20}/></button>}
                <h3 className="font-black text-xs uppercase tracking-widest">
                    {selectedCustomer ? selectedCustomer.name : "Hộp thư hệ thống"}
                </h3>
            </div>
            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
          </div>

          <div className="flex-1 flex overflow-hidden bg-slate-50">
            {!selectedCustomer ? (
                <div className="w-full overflow-y-auto p-3 space-y-2">
                    {conversations.map(c => (
                        <div key={c.id} onClick={() => setSelectedCustomer(c)} className="p-4 bg-white rounded-2xl hover:bg-indigo-50 cursor-pointer flex items-center gap-4 transition-all shadow-sm border border-transparent hover:border-indigo-100 group">
                            <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">{c.name?.[0].toUpperCase()}</div>
                            <div className="flex-1">
                                <p className="font-black text-slate-800 text-sm">{c.name}</p>
                                <p className="text-[10px] text-slate-400 uppercase font-bold">Nhấp để xem hội thoại</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="w-full flex flex-col bg-white">
                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex flex-col ${msg.user_id === user.id ? "items-end" : "items-start"}`}>
                                <div className={`max-w-[85%] p-3 px-4 text-sm rounded-2xl shadow-sm ${msg.user_id === user.id ? "bg-purple-600 text-white rounded-br-none" : "bg-slate-100 text-slate-700 rounded-bl-none"}`}>
                                    {msg.message}
                                </div>
                                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">{formatTime(msg.created_at)}</span>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 bg-slate-50 border-t flex gap-2">
                        <input className="flex-1 bg-white rounded-xl px-4 py-2 text-sm outline-none border border-slate-200" placeholder="Phản hồi khách..." value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}/>
                        <button onClick={handleSend} className="bg-purple-600 text-white p-2.5 rounded-xl"><Send size={18} /></button>
                    </div>
                </div>
            )}
          </div>
        </div>
      )}
      <button onClick={() => setIsOpen(!isOpen)} className="w-16 h-16 bg-purple-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all">
        {isOpen ? <X size={32} /> : <MessageCircle size={32} />}
      </button>
    </div>
  );
}