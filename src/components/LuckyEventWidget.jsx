import React, { useState, useEffect } from 'react';
import { Gift, X, Sparkles, Star, Clock, CalendarDays } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { toast } from 'react-toastify';
import moment from 'moment'; 

const LuckyCard = ({ id, status, result, onClick, delay }) => {
  return (
    <div 
      onClick={() => status === 'idle' && onClick(id)}
      className={`relative w-24 h-32 sm:w-28 sm:h-40 cursor-pointer perspective-1000 transition-all duration-500
        ${status === 'idle' ? 'animate-float hover:-translate-y-2' : ''}
        ${status === 'shaking' ? 'animate-shake-hard' : ''}
        ${status === 'disabled' ? 'opacity-50 cursor-not-allowed scale-95' : ''}
      `}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`w-full h-full relative duration-700 preserve-3d transition-transform ${status === 'flipped' ? 'rotate-y-180' : ''}`}>
        
        {/* MẶT TRƯỚC */}
        <div className="absolute w-full h-full backface-hidden rounded-xl shadow-md border border-yellow-200 bg-gradient-to-b from-red-600 to-red-800 flex flex-col items-center justify-center overflow-hidden">
            <div className="absolute -top-5 -left-5 w-16 h-16 bg-yellow-400 rounded-full opacity-20 blur-xl"></div>
            <div className="absolute bottom-0 right-0 w-full h-1/2 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
            
            <div className="p-2 bg-yellow-400 rounded-full mb-1 shadow-lg border border-yellow-100">
                <Gift className="text-red-600" size={20} />
            </div>
            <h3 className="text-yellow-100 font-black text-sm uppercase tracking-widest">LỘC</h3>
        </div>

        {/* MẶT SAU */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-white rounded-xl shadow-md flex flex-col items-center justify-center p-1 text-center border-2 border-yellow-400">
            {result ? (
                <div className="animate-in zoom-in duration-500 w-full flex flex-col items-center justify-center h-full">
                    {result.image ? (
                        <img src={result.image} alt="Gift" className="w-10 h-10 object-contain mb-1 drop-shadow-sm" />
                    ) : (
                        <Gift className="text-red-500 w-8 h-8 mb-1"/>
                    )}
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Quà tặng</p>
                    <p className="text-red-600 font-bold text-xs leading-tight line-clamp-2 px-1">{result.name}</p>
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    <Sparkles className="text-slate-300 mb-1" size={20}/>
                    <p className="text-[10px] text-slate-400 font-bold">May mắn</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

// --- WIDGET CHÍNH ---
export default function LuckyEventWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [eventConfig, setEventConfig] = useState(null);
  
  // State Lazy Init
  const [gameState, setGameState] = useState(() => {
      const playedData = localStorage.getItem('LUCKY_GAME_PLAYED');
      if (playedData) {
          try {
              const parsed = JSON.parse(playedData);
              if (moment(parsed.date).isSame(moment(), 'day')) {
                  return 'played';
              }
          } catch {
              return 'idle';
          }
      }
      return 'idle';
  });

  // Tăng lên 6 lá bài
  const [cards, setCards] = useState([
    { id: 1, status: 'idle', result: null },
    { id: 2, status: 'idle', result: null },
    { id: 3, status: 'idle', result: null },
    { id: 4, status: 'idle', result: null },
    { id: 5, status: 'idle', result: null },
    { id: 6, status: 'idle', result: null },
  ]);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const fetchEventConfig = async () => {
        try {
            const { data } = await axiosClient.get('/active-event');
            if (data) {
                setEventConfig(data);
                
                const interval = setInterval(() => {
                    const now = moment();
                    const end = moment(data.end_date || moment().add(1, 'day')); 
                    const duration = moment.duration(end.diff(now));
                    
                    if (duration.asSeconds() <= 0) {
                        setTimeLeft("Đã kết thúc");
                        clearInterval(interval);
                    } else {
                        const days = Math.floor(duration.asDays());
                        const hours = duration.hours();
                        const minutes = duration.minutes();
                        setTimeLeft(`${days} ngày ${hours} giờ ${minutes} phút`);
                    }
                }, 60000); 
                
                return () => clearInterval(interval);
            } else {
                setEventConfig(null);
            }
        } catch (error) {
            console.error("Lỗi sự kiện", error);
            setEventConfig(null);
        }
    };
    fetchEventConfig();
  }, []);

  const handleOpenGame = () => {
    setIsOpen(true);
  };

  const handlePickCard = async (selectedCardId) => {
    if (gameState !== 'idle') return;
    setGameState('playing');

    setCards(prev => prev.map(c => ({
        ...c, status: c.id === selectedCardId ? 'shaking' : 'disabled'
    })));

    try {
        await new Promise(r => setTimeout(r, 1500));
        
        const { data } = await axiosClient.post('/game/play', { event_id: eventConfig.id });
        
        if (data && data.status === 'success') {
            const winningReward = data.reward;
            const otherRewards = data.others || [];

            setGameState('result');
            setCards(prev => prev.map((c, index) => {
                if (c.id === selectedCardId) {
                    return { ...c, status: 'flipped', result: winningReward };
                } else {
                    // Lấy random kết quả giả cho các ô còn lại
                    const randomOther = otherRewards.length > 0 
                        ? otherRewards[index % otherRewards.length] 
                        : { name: 'May mắn lần sau', image: null };
                    return { ...c, status: 'flipped', result: randomOther }; 
                }
            }));
            
            localStorage.setItem('LUCKY_GAME_PLAYED', JSON.stringify({
                date: moment().format('YYYY-MM-DD'),
                reward: winningReward
            }));

            if(winningReward.type !== 'lucky') {
                toast.success(`🎉 Chúc mừng! Bạn nhận được ${winningReward.name}`);
            } else {
                toast.info("😅 Suýt trúng rồi! Thử lại lần sau nhé.");
            }
        } else {
             toast.error(data.message || "Bạn đã hết lượt quay hôm nay!");
             setGameState('played');
        }

    } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Có lỗi kết nối!");
        setGameState('idle');
        setCards(prev => prev.map(c => ({ ...c, status: 'idle' })));
    }
  };

  if (!eventConfig || !eventConfig.is_active) return null; 

  return (
    <>
      {!isOpen && (
        <div 
            onClick={handleOpenGame}
            className="fixed bottom-28 right-6 z-[999] cursor-pointer group animate-bounce-slow"
        >
            <div className="relative">
                <span className="absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75 animate-ping"></span>
                <div className="relative p-3.5 bg-gradient-to-br from-red-500 to-red-700 rounded-full shadow-2xl border-4 border-yellow-200 group-hover:scale-110 transition-transform">
                    <Gift size={28} className="text-white" />
                </div>
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-indigo-900 text-[10px] font-bold px-2 py-1 rounded-full shadow-md whitespace-nowrap border border-indigo-100 flex items-center gap-1">
                    <Clock size={10}/> {timeLeft || "Sự kiện HOT"}
                </div>
            </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className={`relative w-full max-w-lg bg-gradient-to-b ${eventConfig.theme_color} rounded-[2.5rem] shadow-2xl overflow-hidden border-4 border-yellow-500/30 ring-4 ring-black/20`}>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-yellow-500/20 rounded-full blur-[80px]"></div>
                
                <div className="relative z-10 text-center pt-6 pb-2 px-6">
                    <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors">
                        <X size={20}/>
                    </button>
                    
                    {/* Tên sự kiện */}
                    <div className="inline-flex items-center gap-2 bg-yellow-400/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-yellow-200/40 mb-2 shadow-lg">
                        <Star size={14} className="text-yellow-300 fill-yellow-300 animate-pulse"/>
                        <span className="text-xs font-bold text-yellow-100 uppercase tracking-widest">{eventConfig.name}</span>
                    </div>
                    
                    {/* TIÊU ĐỀ CHÍNH */}
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight drop-shadow-lg mb-2">
                        {gameState === 'played' ? "Hẹn Gặp Lại!" : "Rút Lì Xì"} <br/> 
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
                            {gameState === 'played' ? "Ngày Mai Nhé" : "Rinh Lộc Về Nhà"}
                        </span>
                    </h2>

                    {/* NGÀY THÁNG & ĐẾM NGƯỢC */}
                    <div className="flex flex-col items-center gap-1 text-yellow-100/90 text-xs font-medium">
                        <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full">
                            <CalendarDays size={12} className="text-yellow-400"/> 
                            <span>
                                {moment(eventConfig.start_date).format('DD/MM')} - {moment(eventConfig.end_date).format('DD/MM')}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock size={12} className="text-yellow-400"/> 
                            <span>Kết thúc sau: <b className="text-white">{timeLeft}</b></span>
                        </div>
                    </div>
                </div>

                {/* GAME AREA - 6 LÁ BÀI */}
                <div className="relative z-10 p-6 flex flex-col items-center min-h-[300px] justify-center">
                    {gameState === 'played' ? (
                        <div className="text-center p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 animate-in zoom-in w-full">
                            <Gift size={48} className="mx-auto text-yellow-400 mb-3"/>
                            <p className="text-white font-bold text-lg">Bạn đã nhận quà hôm nay rồi!</p>
                            <p className="text-white/60 text-sm mt-1">Quay lại vào ngày mai để nhận thêm nhiều ưu đãi nhé.</p>
                        </div>
                    ) : (
                        // GRID 3 CỘT CHO 6 LÁ BÀI
                        <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full justify-items-center">
                            {cards.map((card, index) => (
                                <LuckyCard 
                                    key={card.id} 
                                    {...card}
                                    delay={index * 100} 
                                    onClick={handlePickCard}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="relative z-10 bg-black/20 p-3 text-center text-white/70 text-[10px] sm:text-xs font-medium backdrop-blur-md border-t border-white/10">
                    {gameState === 'idle' && "👉 Chọn một bao lì xì bất kỳ để mở thưởng"}
                    {gameState === 'playing' && "⏳ Đang gửi tín hiệu về vũ trụ..."}
                    {gameState === 'result' && "🎁 Phần thưởng đã được lưu vào Ví Voucher của bạn!"}
                    {gameState === 'played' && "👋 Chúc bạn một ngày tốt lành!"}
                </div>
            </div>
        </div>
      )}
    </>
  );
}