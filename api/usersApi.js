import { api } from "@/axios/axiosInstance";

export const getAllUsers = async ({ queryKey }) => {
  const [, page = 1, limit = 10, search = ""] = queryKey;
  const params = { page, limit };
  if (search && search.trim()) params.search = search.trim();
  const { data } = await api.get("/users/getAllUsers", { params });
  return data;
};

export const deleteUser = async (email) => {
  const res = await api.delete("/users/deleteUser", { params: { email } });
  return res.data;
};
