import axiosClient from "./axiosClient";

const bookingApi = {
  getMyHistory: () => axiosClient.get("/my-bookings"),

  getDetail: (id) => axiosClient.get(`/bookings/${id}`),
};

export default bookingApi;
