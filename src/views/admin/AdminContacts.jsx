import { useEffect, useState } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Loader2, MessageSquare, Check, Send, Trash2, Image as ImageIcon, Paperclip, X } from "lucide-react";

const BACKEND_STORAGE = `${API_BASE_URL}/storage/`;

export default function AdminContacts() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal & Action states
    const [replyingId, setReplyingId] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [replyImage, setReplyImage] = useState(null); 
    const [replyPreview, setReplyPreview] = useState(null);
    const [sending, setSending] = useState(false);
    
    // State xem ảnh full
    const [viewImage, setViewImage] = useState(null);

    const fetchContacts = () => {
        axiosClient.get("/admin/contacts")
            .then(({ data }) => setContacts(data))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    // Xử lý gửi trả lời
    const handleReply = (id) => {
        if (!replyText.trim()) return alert("Vui lòng nhập nội dung trả lời");
        setSending(true);

        const formData = new FormData();
        formData.append("reply", replyText);
        if (replyImage) formData.append("reply_image", replyImage);

        axiosClient.post(`/admin/contacts/${id}/reply`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then(() => {
            alert("Đã gửi phản hồi thành công!");
            closeReplyModal();
            fetchContacts();
        })
        .catch(() => alert("Lỗi khi gửi"))
        .finally(() => setSending(false));
    };

    // Xử lý xóa
    const handleDelete = (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa tin nhắn này không?")) {
            axiosClient.delete(`/admin/contacts/${id}`)
                .then(() => {
                    alert("Đã xóa thành công!");
                    setContacts(contacts.filter(c => c.id !== id));
                })
                .catch(() => alert("Lỗi khi xóa"));
        }
    };

    const closeReplyModal = () => {
        setReplyingId(null);
        setReplyText("");
        setReplyImage(null);
        setReplyPreview(null);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setReplyImage(file);
            setReplyPreview(URL.createObjectURL(file));
        }
    };

    if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-indigo-600" size={32}/></div>;

    return (
        <div className="p-8">
            <h1 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                <MessageSquare className="text-indigo-600"/> Hỗ trợ & Liên hệ
            </h1>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="p-4 font-bold text-slate-600 text-sm whitespace-nowrap">Khách hàng</th>
                                <th className="p-4 font-bold text-slate-600 text-sm whitespace-nowrap">Chủ đề</th>
                                <th className="p-4 font-bold text-slate-600 text-sm">Nội dung</th>
                                <th className="p-4 font-bold text-slate-600 text-sm whitespace-nowrap text-center">Trạng thái</th>
                                <th className="p-4 font-bold text-slate-600 text-sm whitespace-nowrap text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contacts.map((contact) => (
                                <tr key={contact.id} className="hover:bg-slate-50/50">
                                    <td className="p-4 align-top w-56">
                                        <p className="font-bold text-slate-900 text-sm">{contact.name}</p>
                                        <p className="text-xs text-slate-500">{contact.email}</p>
                                        <p className="text-xs text-slate-500">{contact.phone}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">{new Date(contact.created_at).toLocaleString('vi-VN')}</p>
                                    </td>
                                    <td className="p-4 align-top w-40">
                                        <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100">
                                            {contact.topic || 'Chung'}
                                        </span>
                                    </td>
                                    <td className="p-4 align-top min-w-[300px]">
                                        <div className="bg-slate-50 p-3 rounded-xl text-sm text-slate-700 mb-2 italic border border-slate-100">
                                            "{contact.message}"
                                        </div>
                                        {/* Hiển thị ảnh khách gửi */}
                                        {contact.image && (
                                            <div className="mb-2">
                                                <button onClick={() => setViewImage(`${BACKEND_STORAGE}${contact.image}`)} className="flex items-center gap-1 text-xs text-indigo-600 font-bold hover:underline">
                                                    <ImageIcon size={14}/> Xem ảnh đính kèm
                                                </button>
                                            </div>
                                        )}

                                        {contact.admin_reply && (
                                            <div className="pl-4 border-l-2 border-green-400 mt-3">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded">
                                                        {contact.replied_by || 'Spa'}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400">
                                                        {new Date(contact.updated_at).toLocaleString('vi-VN')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600">{contact.admin_reply}</p>
                                                {contact.reply_image && (
                                                    <a href={`${BACKEND_STORAGE}${contact.reply_image}`} target="_blank" className="text-[11px] text-blue-500 hover:underline block mt-1">
                                                        [Ảnh phản hồi]
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 align-top w-32 text-center">
                                        {contact.status === 'replied' ? (
                                            <span className="px-3 py-1 bg-green-100 text-green-700 text-[11px] font-bold rounded-full inline-flex items-center gap-1">
                                                <Check size={12}/> Đã xong
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 bg-red-100 text-red-700 text-[11px] font-bold rounded-full animate-pulse">
                                                Chờ xử lý
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 align-top w-32 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleDelete(contact.id)}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Xóa"
                                            >
                                                <Trash2 size={16}/>
                                            </button>
                                            {contact.status === 'pending' && (
                                                <button 
                                                    onClick={() => setReplyingId(contact.id)}
                                                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 flex items-center gap-1 shadow-sm shadow-indigo-200"
                                                >
                                                    <Send size={12}/> Trả lời
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {contacts.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-10 text-center text-slate-400">Chưa có yêu cầu hỗ trợ nào.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Trả lời */}
            {replyingId && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg border border-slate-200">
                        <h3 className="font-bold text-lg mb-1 text-slate-800">Gửi phản hồi</h3>
                        <p className="text-xs text-slate-500 mb-4">Câu trả lời sẽ được gửi đến email của khách hàng.</p>
                        
                        <textarea 
                            className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl mb-3 h-32 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium text-slate-700 resize-none"
                            placeholder="Nhập nội dung phản hồi..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                        ></textarea>

                        {/* Upload ảnh trả lời */}
                        <div className="mb-4">
                            {!replyPreview ? (
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 cursor-pointer hover:text-indigo-600 w-fit">
                                    <Paperclip size={14} /> Đính kèm ảnh minh họa
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                </label>
                            ) : (
                                <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200">
                                    <img src={replyPreview} className="w-full h-full object-cover" />
                                    <button onClick={() => {setReplyImage(null); setReplyPreview(null)}} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl">
                                        <X size={10} />
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                            <button 
                                onClick={closeReplyModal} 
                                className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                onClick={() => handleReply(replyingId)} 
                                disabled={sending}
                                className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-70 shadow-lg shadow-indigo-200 transition-all"
                            >
                                {sending ? <Loader2 className="animate-spin" size={16}/> : <Send size={16}/>} Gửi Email
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Xem Ảnh Full */}
            {viewImage && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4" onClick={() => setViewImage(null)}>
                    <img src={viewImage} className="max-w-full max-h-full rounded-lg shadow-2xl" alt="Evidence" />
                    <button className="absolute top-5 right-5 text-white bg-white/20 p-2 rounded-full hover:bg-white/40">
                        <X size={24} />
                    </button>
                </div>
            )}
        </div>
    );
}