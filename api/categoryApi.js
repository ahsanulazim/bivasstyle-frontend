import { api } from "@/axios/axiosInstance";

export const getAllCategories = async () => {
  const res = await api.get("/category/getAllCategories");
  return res.data;
};

export const getPaginatedCategories = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const params = { page, limit };
  if (search && search.trim()) params.search = search.trim();
  const res = await api.get("/category/getAllCategories", { params });
  return res.data;
};

export const createCategory = async (categoryData) => {
  const res = await api.post("/category/createCategory", categoryData);
  return res.data;
};

export const updateCategory = async ({ id, categoryData }) => {
  const res = await api.put(`/category/updateCategory?id=${id}`, categoryData);
  return res.data;
};

export const toggleCategoryFeatured = async ({ id, isFeatured }) => {
  const res = await api.patch(`/category/toggleFeatured?id=${id}`, { isFeatured });
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await api.delete(`/category/deleteCategory?id=${id}`);
  return res.data;
};
