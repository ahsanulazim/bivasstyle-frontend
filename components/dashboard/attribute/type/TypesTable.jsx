"use client";

import { getPaginatedVariationsAsType } from "@/api/typeApi";
import {
  useClampOutOfRangePage,
  useUrlPagination,
} from "@/lib/useUrlPagination";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { LuTrash2 } from "react-icons/lu";
import Pagination from "../../Pagination";
import TypeDeleteModal from "./TypeDeleteModal";

const TypesTable = ({ type }) => {
  const queryClient = useQueryClient();
  const { page, limit, setPage, setLimit } = useUrlPagination({
    defaultLimit: 10,
  });

  const queryParams = { type, page, limit };

  const { data, isLoading, isError, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["variations", type, "paginated", { page, limit }],
    queryFn: () => getPaginatedVariationsAsType(queryParams),
    placeholderData: keepPreviousData,
  });

  const variations = data?.variations || [];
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
      const nextParams = { type, page: page + 1, limit };
      queryClient.prefetchQuery({
        queryKey: ["variations", type, "paginated", { page: page + 1, limit }],
        queryFn: () => getPaginatedVariationsAsType(nextParams),
      });
    }
  }, [
    type,
    isPlaceholderData,
    pagination.hasNextPage,
    page,
    limit,
    queryClient,
  ]);

  const typeDeleteRef = useRef();
  const [deleteId, setDeleteId] = useState(null);

  return (
    <div>
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Preview</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody
            className={
              isPlaceholderData ? "opacity-60 transition-opacity" : ""
            }
          >
            {isLoading ? (
              <tr>
                <td colSpan="4" className="text-center py-8">
                  <span className="loading loading-spinner"></span>
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan="4" className="text-center py-8 text-error">
                  Failed to load variations
                </td>
              </tr>
            ) : variations.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-8 opacity-60">
                  No Data Found
                </td>
              </tr>
            ) : (
              variations.map((variation) => (
                <tr key={variation._id || variation.name}>
                  <td>{variation.name}</td>
                  <td>{variation.slug}</td>
                  <td>
                    {type === "color" ? (
                      <div
                        className="size-8 rounded-full border border-base-content/5"
                        style={{ backgroundColor: variation.value }}
                      />
                    ) : (
                      <button className="btn btn-square">
                        {variation.value}
                      </button>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-error btn-square"
                      onClick={() => {
                        setDeleteId(variation._id);
                        typeDeleteRef.current?.showModal();
                      }}
                    >
                      <LuTrash2 />
                    </button>
                  </td>
                </tr>
              ))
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
          itemLabel="values"
        />
      )}

      <TypeDeleteModal ref={typeDeleteRef} id={deleteId} />
    </div>
  );
};

export default TypesTable;
