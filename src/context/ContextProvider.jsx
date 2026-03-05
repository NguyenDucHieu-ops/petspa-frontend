import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";

const StateContext = createContext({
  user: null,
  token: null,
  loadingUser: false,
  setUser: () => {},
  setToken: () => {},
});

export const ContextProvider = ({ children }) => {
  // Lấy token từ LocalStorage
  const [token, _setToken] = useState(() => localStorage.getItem("ACCESS_TOKEN"));
  
  // Lấy user từ LocalStorage (để hiển thị nhanh)
  const [user, _setUser] = useState(() => {
      const saved = localStorage.getItem("USER_INFO");
      return saved ? JSON.parse(saved) : null;
  });
  
  const [loadingUser, setLoadingUser] = useState(() => !!token);

  const setToken = (value) => {
    _setToken(value);
    if (value) {
      localStorage.setItem("ACCESS_TOKEN", value);
      setLoadingUser(true); // Khi login mới -> Bắt đầu load user
    } else {
      localStorage.removeItem("ACCESS_TOKEN");
      localStorage.removeItem("USER_INFO");
      setLoadingUser(false); // ✅ Logout thì tắt loading ngay tại đây
    }
  };

  const setUser = (userData) => {
    _setUser(userData);
    if (userData) {
      localStorage.setItem("USER_INFO", JSON.stringify(userData));
    } else {
      localStorage.removeItem("USER_INFO");
    }
  };

  useEffect(() => {
    // ✅ CHỈ CHẠY KHI CÓ TOKEN (Logic lấy data)
    if (token) {
      let cancelled = false;

      axiosClient.get("/me")
        .then(({ data }) => {
          if (!cancelled) setUser(data);
        })
        .catch((err) => {
          console.error("Lỗi xác thực /me:", err);
          if (!cancelled && err.response && err.response.status === 401) {
             setToken(null);
             setUser(null);
          }
        })
        .finally(() => {
          if (!cancelled) setLoadingUser(false); // Kết thúc load khi có kết quả
        });

      return () => {
        cancelled = true;
      };
    }
    // ❌ ĐÃ XÓA KHỐI ELSE GÂY LỖI
    // Vì nếu !token, loadingUser đã được xử lý ở useState khởi tạo hoặc hàm setToken rồi.
  }, [token]);

  return (
    <StateContext.Provider value={{ user, token, setUser, setToken, loadingUser }}>
      {children}
    </StateContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStateContext = () => useContext(StateContext);

export default ContextProvider;