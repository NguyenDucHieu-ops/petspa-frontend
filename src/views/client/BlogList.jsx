import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Calendar, Search, ArrowRight, Loader2, BookOpen } from "lucide-react";

export default function BlogList() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const getImageUrl = (path) => {
        if (!path) return "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=800";
        if (path.startsWith('http')) return path;
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return `${API_BASE_URL}/${cleanPath}`;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetch = async () => {
            setLoading(true);
            try {
                // is_client=1 để chỉ lấy bài đã public
                const { data } = await axiosClient.get(`/posts?is_client=1&keyword=${search}`);
                setPosts(data);
            } catch (e) { console.error(e); } 
            finally { setLoading(false); }
        };
        const timer = setTimeout(() => fetch(), 500);
        return () => clearTimeout(timer);
    }, [search]);

    return (
        <div className="bg-[#FCFDFF] min-h-screen pb-20 pt-28">
            <div className="max-w-7xl mx-auto px-6">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <span className="text-[13px] font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3 block animate-fade-in-up">Góc chia sẻ kiến thức</span>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-6 animate-fade-in-up delay-100">Cẩm nang chăm sóc thú cưng</h1>
                    
                    <div className="relative max-w-md mx-auto animate-fade-in-up delay-200">
                        <Search className="absolute left-4 top-4 text-slate-400" size={20}/>
                        <input 
                            className="w-full pl-12 pr-6 py-4 rounded-2xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium"
                            placeholder="Bạn muốn tìm hiểu gì hôm nay?"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Grid Post */}
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-600" size={40}/></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.length > 0 ? posts.map((post, index) => (
                            <Link 
                                to={`/blog/${post.id}`} 
                                key={post.id} 
                                className="group flex flex-col h-full bg-white rounded-[2rem] p-4 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300 hover:-translate-y-2 animate-in fade-in slide-in-from-bottom-4"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <div className="relative h-56 rounded-[1.5rem] overflow-hidden mb-5 bg-slate-100">
                                    <img 
                                        src={getImageUrl(post.thumbnail)} 
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        alt={post.title}
                                        onError={(e) => e.target.src = "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=800"}
                                    />
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-600 flex items-center gap-1.5 shadow-sm">
                                        <Calendar size={12}/> {new Date(post.created_at).toLocaleDateString('vi-VN')}
                                    </div>
                                </div>
                                <div className="flex-1 px-2 pb-2">
                                    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                                        {post.title}
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-4">
                                        {post.summary || "Nội dung bài viết đang được cập nhật..."}
                                    </p>
                                </div>
                                <div className="px-2 pb-2 mt-auto">
                                    <span className="flex items-center gap-2 text-sm font-bold text-indigo-600 group-hover:underline decoration-2 underline-offset-4">
                                        Đọc tiếp <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
                                    </span>
                                </div>
                            </Link>
                        )) : (
                            <div className="col-span-full text-center py-20 text-slate-400 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <BookOpen size={48} className="mx-auto mb-4 opacity-30"/>
                                <p className="font-medium">Chưa tìm thấy bài viết nào phù hợp.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}