import { api } from "@/axios/axiosInstance";

export const getProductReviews = async ({ slug, productId }) => {
  const res = await api.get("/reviews/product", {
    params: { slug, productId },
  });
  return res.data;
};

export const createReview = async (reviewData) => {
  const res = await api.post("/reviews/create", reviewData);
  return res.data;
};

export const deleteReview = async (id) => {
  const res = await api.delete(`/reviews/delete?id=${id}`);
  return res.data;
};

export const deleteReviewAdmin = deleteReview;

export const getAllReviewsAdmin = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      cleanParams[key] = value;
    }
  });
  const res = await api.get("/reviews/all", { params: cleanParams });
  return res.data;
};

export const toggleReviewApproval = async (id) => {
  const res = await api.patch(`/reviews/toggleStatus?id=${id}`);
  return res.data;
};
