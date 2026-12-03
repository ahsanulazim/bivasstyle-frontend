"use client";

import {
  getPaginatedCategories,
  toggleCategoryFeatured,
} from "@/api/categoryApi";
import {
  useClampOutOfRangePage,
  useUrlPagination,
  useUrlSearch,
} from "@/lib/useUrlPagination";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import moment from "moment";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LuFolder,
  LuFolderOpen,
  LuSearch,
  LuSparkles,
  LuSquarePen,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "react-toastify";
import Pagination from "../Pagination";
import CategoryDeleteModal from "./CategoryDeleteModal";
import CategoryModal from "./CategoryModal";

const CategoryData = () => {
  const queryClient = useQueryClient();

  // URL-synced pagination & search
  const { page, limit, setPage, setLimit, setParams, getParam } =
    useUrlPagination({ defaultLimit: 10 });
  const urlSearch = getParam("search", "");

  const commitSearch = useCallback(
    (val) => setParams({ search: val }, { resetPage: true, replace: true }),
    [setParams],
  );
  const { value: searchInput, setValue: setSearchInput } = useUrlSearch(
    urlSearch,
    commitSearch,
    300,
  );

  const queryParams = { page, limit, search: urlSearch };

  const { data, isLoading, isError, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["categories", "paginated", queryParams],
    queryFn: () => getPaginatedCategories(queryParams),
    placeholderData: keepPreviousData,
  });

  const categories = data?.categories || [];
  const totalAllCategories = data?.totalAllCategories ?? 0;
  const pagination = data?.pagination || {
    currentPage: page,
    limit,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: page > 1,
  };

  useClampOutOfRangePage({
    page,
    totalPages: data?.pagination?.totalPages,
    isPlaceholderData,
    isLoading,
    setPage,
  });

  useEffect(() => {
    if (!isPlaceholderData && pagination.hasNextPage) {
      const nextParams = { page: page + 1, limit, search: urlSearch };
      queryClient.prefetchQuery({
        queryKey: ["categories", "paginated", nextParams],
        queryFn: () => getPaginatedCategories(nextParams),
      });
    }
  }, [
    isPlaceholderData,
    pagination.hasNextPage,
    page,
    limit,
    urlSearch,
    queryClient,
  ]);

  const [activeEditCategory, setActiveEditCategory] = useState(null);
  const [activeDeleteCategory, setActiveDeleteCategory] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const editModalRef = useRef(null);
  const deleteModalRef = useRef(null);

  const toggleMutation = useMutation({
    mutationFn: toggleCategoryFeatured,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(res?.message || "Category featured status updated");
      setTogglingId(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.message || "Failed to update category status",
      );
      setTogglingId(null);
    },
  });

  const handleToggleFeatured = (id, nextState) => {
    setTogglingId(id);
    toggleMutation.mutate({ id, isFeatured: nextState });
  };

  const handleOpenEdit = (category) => {
    setActiveEditCategory(category);
    editModalRef.current?.showModal();
  };

  const handleOpenDelete = (category) => {
    setActiveDeleteCategory(category);
    deleteModalRef.current?.showModal();
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="input input-sm rounded-xl flex items-center gap-2 max-w-xs w-full bg-base-100 border border-base-300">
          <LuSearch className="size-3.5 opacity-50" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search categories..."
            className="text-xs grow"
          />
        </label>
        <span className="text-xs opacity-60">
          Total: {totalAllCategories} categories
        </span>
      </div>

      {/* Categories Table */}
      <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
        <table className="table table-sm">
          <thead>
            <tr className="bg-base-200/80">
              <th>Thumbnail</th>
              <th>Category</th>
              <th>Slug</th>
              <th>Products</th>
              <th>Featured (Home)</th>
              <th>Created</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            className={
              isPlaceholderData ? "opacity-60 transition-opacity" : ""
            }
          >
            {isLoading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={7}>
                    <div className="skeleton h-8 w-full"></div>
                  </td>
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-error text-xs">
                  Failed to load categories
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10">
                  <LuFolder className="mx-auto size-8 opacity-30" />
                  <p className="mt-2 text-sm opacity-60">
                    {urlSearch
                      ? "No categories match your search"
                      : "No categories created yet"}
                  </p>
                </td>
              </tr>
            ) : (
              categories.map((category) => {
                const count = Number(category.productCount || 0);
                return (
                  <tr key={category._id} className="hover:bg-base-200/50">
                    {/* Thumbnail */}
                    <td>
                      <div className="size-11 rounded-xl bg-base-200 overflow-hidden border border-base-300 flex items-center justify-center shrink-0">
                        {category.coverThumbnail ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={category.coverThumbnail}
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <LuFolderOpen className="size-5 text-main opacity-60" />
                        )}
                      </div>
                    </td>

                    {/* Name */}
                    <td>
                      <div className="font-semibold text-sm">
                        {category.name}
                      </div>
                    </td>

                    {/* Slug */}
                    <td>
                      <span className="badge badge-sm badge-ghost font-mono text-[11px]">
                        {category.slug}
                      </span>
                    </td>

                    {/* Products count */}
                    <td>
                      <span className="badge badge-sm badge-soft badge-info font-semibold">
                        {count} item{count === 1 ? "" : "s"}
                      </span>
                    </td>

                    {/* Featured on Homepage */}
                    <td>
                      <label className="cursor-pointer inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="toggle toggle-primary toggle-sm"
                          checked={Boolean(category.isFeatured)}
                          disabled={
                            toggleMutation.isPending &&
                            togglingId === category._id
                          }
                          onChange={(e) =>
                            handleToggleFeatured(category._id, e.target.checked)
                          }
                        />
                        {category.isFeatured ? (
                          <span className="badge badge-sm badge-warning gap-1 font-semibold">
                            <LuSparkles className="size-3" /> Featured
                          </span>
                        ) : (
                          <span className="badge badge-sm badge-ghost opacity-60">
                            Standard
                          </span>
                        )}
                      </label>
                    </td>

                    {/* Date */}
                    <td className="text-xs opacity-70 whitespace-nowrap">
                      {category.createdAt
                        ? moment(category.createdAt).format("MMM DD, YYYY")
                        : "—"}
                    </td>

                    {/* Actions */}
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(category)}
                          className="btn btn-xs btn-ghost btn-circle text-info hover:bg-info/10"
                          title="Edit Category"
                          aria-label="Edit Category"
                        >
                          <LuSquarePen className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(category)}
                          className="btn btn-xs btn-ghost btn-circle text-error hover:bg-error/10"
                          title="Delete Category"
                          aria-label="Delete Category"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && !isError && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          pageSize={limit}
          hasNextPage={pagination.hasNextPage}
          hasPrevPage={pagination.hasPrevPage}
          isFetching={isFetching}
          isPlaceholderData={isPlaceholderData}
          onPageChange={(nextPage) => setPage(nextPage)}
          onPageSizeChange={(nextLimit) => setLimit(nextLimit)}
          itemLabel="categories"
        />
      )}

      {/* Edit Modal */}
      <CategoryModal
        modalRef={editModalRef}
        category={activeEditCategory}
        isEditing={true}
        onClose={() => setActiveEditCategory(null)}
      />

      {/* Delete Confirmation Modal */}
      <CategoryDeleteModal
        modalRef={deleteModalRef}
        category={activeDeleteCategory}
        onClose={() => setActiveDeleteCategory(null)}
      />
    </div>
  );
};

export default CategoryData;
