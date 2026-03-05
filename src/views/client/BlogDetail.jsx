import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Calendar, ArrowLeft, Loader2, User, Clock, Share2 } from "lucide-react";

export default function BlogDetail() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    const getImageUrl = (path) => {
        if (!path) return "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200";
        if (path.startsWith('http')) return path;
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return `${API_BASE_URL}/${cleanPath}`;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        axiosClient.get(`/posts/${id}`)
            .then(({ data }) => setPost(data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="flex justify-center items-center h-screen bg-[#FCFDFF]"><Loader2 className="animate-spin text-indigo-600" size={40}/></div>;
    if (!post) return <div className="flex justify-center items-center h-screen bg-[#FCFDFF] font-bold text-slate-500">Bài viết không tồn tại.</div>;

    return (
        <div className="bg-[#FCFDFF] min-h-screen pt-28 pb-20">
            <div className="max-w-4xl mx-auto px-6">
                
                {/* Back Button */}
                <Link to="/blog" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-indigo-600 mb-8 transition-colors group">
                    <div className="p-2 rounded-full bg-white border border-slate-200 group-hover:border-indigo-200 group-hover:bg-indigo-50 transition-all">
                        <ArrowLeft size={18}/>
                    </div>
                    Quay lại danh sách
                </Link>

                {/* Header Info */}
                <div className="text-center mb-10">
                    <div className="flex flex-wrap justify-center items-center gap-3 mb-6">
                        <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">
                            <Calendar size={14}/> {new Date(post.created_at).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">
                            <Clock size={14}/> 5 phút đọc
                        </span>
                    </div>
                    
                    <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight mb-6">{post.title}</h1>
                    
                    {post.summary && (
                        <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-3xl mx-auto italic font-medium border-l-4 border-indigo-200 pl-6 py-2 text-left bg-slate-50 rounded-r-xl">
                            "{post.summary}"
                        </p>
                    )}
                </div>

                {/* Feature Image */}
                <div className="rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-100 mb-12 border border-slate-100">
                    <img 
                        src={getImageUrl(post.thumbnail)}
                        className="w-full object-cover max-h-[500px]"
                        alt={post.title}
                        onError={(e) => e.target.src = "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200"}
                    />
                </div>

                {/* Content */}
                <div className="prose prose-lg prose-indigo mx-auto text-slate-700 leading-8">
                    {post.content.split('\n').map((paragraph, idx) => (
                        // Render đoạn văn bản, nếu rỗng (xuống dòng kép) thì render thẻ <br/>
                        paragraph.trim() === "" ? <br key={idx}/> : <p key={idx} className="mb-4 text-justify">{paragraph}</p>
                    ))}
                </div>

                {/* Footer / Author */}
                <div className="mt-16 pt-10 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Được viết bởi</p>
                        <div className="flex items-center gap-4 bg-white p-2 pr-6 rounded-full border border-slate-100 shadow-sm">
                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                                <User size={24}/>
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">Ban Biên Tập PetSpa</p>
                                <p className="text-xs text-slate-500">Chuyên gia chăm sóc thú cưng</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex gap-3">
                        <button className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition font-bold" title="Chia sẻ">
                            <Share2 size={20}/>
                        </button>
                        <Link to="/booking" className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg hover:shadow-indigo-200 hover:-translate-y-1">
                            Đặt lịch Spa ngay
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}