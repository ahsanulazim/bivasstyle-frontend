"use client";

import { getAllUsers } from "@/api/usersApi";
import {
  useClampOutOfRangePage,
  useUrlPagination,
} from "@/lib/useUrlPagination";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { GoPasskeyFill } from "react-icons/go";
import { LuSquarePen, LuTrash2 } from "react-icons/lu";
import Pagination from "../Pagination";
import DeleteModal from "./DeleteModal";

const UsersData = () => {
  const queryClient = useQueryClient();
  const userDeleteRef = useRef();
  const [userEmail, setUserEmail] = useState();

  const { page, limit, setPage, setLimit } = useUrlPagination({
    defaultLimit: 10,
  });

  const { data, isLoading, isError, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["users", page, limit],
    queryFn: getAllUsers,
    placeholderData: keepPreviousData,
  });

  const users = data?.users || [];
  const totalPages = data?.pagination?.totalPages ?? data?.totalPages ?? 0;
  const totalItems = data?.pagination?.totalItems ?? data?.totalUsers;
  const hasNextPage = data?.pagination?.hasNextPage ?? data?.hasNextPage;
  const hasPrevPage = data?.pagination?.hasPrevPage ?? data?.hasPrevPage;

  useClampOutOfRangePage({
    page,
    totalPages: data ? totalPages : undefined,
    isPlaceholderData,
    isLoading,
    setPage,
  });

  // Prefetch next page for instant navigation
  useEffect(() => {
    if (!isPlaceholderData && hasNextPage) {
      queryClient.prefetchQuery({
        queryKey: ["users", page + 1, limit],
        queryFn: getAllUsers,
      });
    }
  }, [isPlaceholderData, hasNextPage, page, limit, queryClient]);

  return (
    <>
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table">
          <thead className="bg-base-200">
            <tr>
              <th></th>
              <th>Name</th>
              <th>Email</th>
              <th>Method</th>
              <th>Joined</th>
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
                <td colSpan={6} className="text-center py-8">
                  <span className="loading loading-spinner"></span>
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-error">
                  Something went wrong!
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 opacity-60">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user, i) => (
                <tr key={user.email}>
                  <th>{(page - 1) * Number(data?.limit || limit) + (i + 1)}</th>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    {user.isGoogle ? (
                      <FcGoogle size={20} />
                    ) : (
                      <GoPasskeyFill size={20} />
                    )}
                  </td>
                  <td>{moment(user.createdAt).format("MMMM Do, YY")}</td>
                  <td className="flex items-center gap-2">
                    <button className="btn btn-soft btn-circle btn-info">
                      <LuSquarePen />
                    </button>
                    <button
                      className="btn btn-soft btn-circle btn-error"
                      onClick={() => {
                        userDeleteRef.current.showModal();
                        setUserEmail(user.email);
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
        <DeleteModal ref={userDeleteRef} email={userEmail} />
      </div>
      {!isLoading && !isError && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={Number(data?.limit || limit)}
          hasNextPage={hasNextPage}
          hasPrevPage={hasPrevPage}
          isFetching={isFetching}
          isPlaceholderData={isPlaceholderData}
          onPageChange={(nextPage) => setPage(nextPage)}
          onPageSizeChange={(nextLimit) => setLimit(nextLimit)}
          itemLabel="users"
        />
      )}
    </>
  );
};

export default UsersData;
