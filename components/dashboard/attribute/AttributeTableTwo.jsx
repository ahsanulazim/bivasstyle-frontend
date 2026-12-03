"use client";

import { getPaginatedAttributes } from "@/api/attributeApi";
import {
  useClampOutOfRangePage,
  useUrlPagination,
} from "@/lib/useUrlPagination";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { LuSlidersHorizontal } from "react-icons/lu";
import Pagination from "../Pagination";
import AttributeCard from "./AttributeCard";

export default function AttributeTableTwo() {
  const queryClient = useQueryClient();
  const { page, limit, setPage, setLimit } = useUrlPagination({
    defaultLimit: 12,
  });

  const queryParams = { page, limit };

  const { data, isLoading, isError, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["attributes", "paginated", queryParams],
    queryFn: () => getPaginatedAttributes(queryParams),
    placeholderData: keepPreviousData,
  });

  const attributes = data?.attributes || [];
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
      const nextParams = { page: page + 1, limit };
      queryClient.prefetchQuery({
        queryKey: ["attributes", "paginated", nextParams],
        queryFn: () => getPaginatedAttributes(nextParams),
      });
    }
  }, [isPlaceholderData, pagination.hasNextPage, page, limit, queryClient]);

  return (
    <div className="space-y-6" id="admin-attributes-tab">
      {isLoading ? (
        <div className="flex justify-center p-12">
          <span className="loading loading-spinner text-indigo-600"></span>
        </div>
      ) : isError ? (
        <div className="p-8 text-center border bg-base-100 rounded-2xl text-error text-xs">
          Failed to load product attributes.
        </div>
      ) : attributes.length === 0 ? (
        <div className="p-8 text-center border bg-white rounded-2xl shadow-2xs">
          <LuSlidersHorizontal className="w-10 h-10 text-slate-350 mx-auto" />
          <p className="text-xs text-slate-500 mt-2">
            No product variation attributes found.
          </p>
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${
              isPlaceholderData ? "opacity-60 transition-opacity" : ""
            }`}
          >
            {attributes.map((attr) => (
              <AttributeCard key={attr._id || attr.slug} attribute={attr} />
            ))}
          </div>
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
            pageSizeOptions={[12, 24, 48]}
            itemLabel="attributes"
          />
        </>
      )}
    </div>
  );
}
