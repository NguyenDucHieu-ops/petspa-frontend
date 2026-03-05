import axiosClient from "./axiosClient";

const reviewApi = {
  submitReview: (data) => {
    return axiosClient.post("/reviews", data, {
      headers: {
        // 🔥 FIX LỖI 422: Set Content-Type là undefined
        // Để trình duyệt tự động nhận diện FormData và thêm boundary chuẩn.
        "Content-Type": undefined, 
      },
    });
  },

  getReviews: () => axiosClient.get("/reviews"),
};

export default reviewApi;