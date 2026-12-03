"use client";

import { getPaginatedOrders, sendOrderToCourier } from "@/api/orderApi";
import TakaSymbol from "@/components/ui/TakaSymbol";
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
import moment from "moment/moment";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LuCheck, LuEye, LuSearch, LuTrash2, LuTruck } from "react-icons/lu";
import { toast } from "react-toastify";
import Pagination from "../Pagination";
import OrderDeleteModal from "./OrderDeleteModal";
import { getOrderStatusBadge } from "./orderStatus";

const TABS = [
  { key: "all", label: "All" },
  { key: "unpaid", label: "Unpaid" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
];

const getStatusBadge = getOrderStatusBadge;

const OrderData = () => {
  const orderRef = useRef(null);
  const queryClient = useQueryClient();
  const [orderId, setOrderId] = useState(null);

  // URL-synced pagination, tab & search
  const { page, limit, setPage, setLimit, setParams, getParam } =
    useUrlPagination({ defaultLimit: 10 });

  const tabParam = getParam("tab", "all");
  const activeTab = TABS.some((t) => t.key === tabParam) ? tabParam : "all";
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

  const queryParams = {
    page,
    limit,
    tab: activeTab,
    search: urlSearch,
  };

  const { data, isLoading, isError, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["orders", "paginated", queryParams],
    queryFn: () => getPaginatedOrders(queryParams),
    placeholderData: keepPreviousData,
  });

  const orders = data?.orders || [];
  const counts = data?.counts || null;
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

  // Prefetch next page for instant transitions
  useEffect(() => {
    if (!isPlaceholderData && pagination.hasNextPage) {
      const nextParams = {
        page: page + 1,
        limit,
        tab: activeTab,
        search: urlSearch,
      };
      queryClient.prefetchQuery({
        queryKey: ["orders", "paginated", nextParams],
        queryFn: () => getPaginatedOrders(nextParams),
      });
    }
  }, [
    isPlaceholderData,
    pagination.hasNextPage,
    page,
    limit,
    activeTab,
    urlSearch,
    queryClient,
  ]);

  const courierMutation = useMutation({
    mutationFn: sendOrderToCourier,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(res.message || "Sent to Steadfast Courier!");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.message || "Failed to send order to courier",
      );
    },
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div role="tablist" className="tabs tabs-box">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() =>
                setParams({ tab: tab.key }, { resetPage: true, replace: true })
              }
              className={`tab ${activeTab === tab.key ? "tab-active" : ""}`}
            >
              {tab.label}
              {counts && (
                <span className="badge badge-xs badge-ghost ml-1.5">
                  {counts[tab.key] ?? 0}
                </span>
              )}
            </button>
          ))}
        </div>
        <label className="input rounded-full w-full sm:w-auto">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, phone, ID..."
          />
          <LuSearch className="h-[1em] opacity-50" />
        </label>
      </div>
      <div className="my-5">
        <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
          <table className="table">
            <thead>
              <tr className="bg-base-200">
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Payment Method</th>
                <th>Payment Status</th>
                <th>Total</th>
                <th>Items</th>
                <th>Fulfillment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody
              className={
                isPlaceholderData ? "opacity-60 transition-opacity" : ""
              }
            >
              {isLoading ? (
                <tr>
                  <td className="text-center py-8" colSpan={9}>
                    <span className="loading loading-spinner"></span>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td className="text-center py-8" colSpan={9}>
                    <span className="text-error">Error loading orders</span>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td className="text-center py-8 opacity-60" colSpan={9}>
                    <span>No orders found</span>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const statusBadge = getStatusBadge(order.status);
                  const isPaid = order.paymentStatus === "paid";

                  return (
                    <tr key={order._id}>
                      <td className="font-mono text-xs font-semibold">
                        #{order._id?.toString().slice(-6).toUpperCase()}
                      </td>
                      <td>{moment(order.createdAt).format("MMM DD, YY")}</td>
                      <td>
                        <div className="font-medium">
                          {order.customer?.firstName
                            ? `${order.customer.firstName} ${order.customer.lastName || ""}`
                            : order.customer?.name || "Guest"}
                        </div>
                        <div className="text-xs opacity-60">
                          {order.customer?.phone}
                        </div>
                      </td>
                      <td>
                        {order.paymentMethod === "cod" || !order.paymentMethod
                          ? "COD"
                          : order.paymentMethod.toUpperCase()}
                      </td>
                      <td>
                        <div
                          className={`badge ${
                            isPaid ? "badge-success" : "badge-warning"
                          } badge-soft`}
                        >
                          <div
                            className={`status ${
                              isPaid ? "status-success" : "status-warning"
                            }`}
                          ></div>{" "}
                          {isPaid ? "Paid" : "Unpaid"}
                        </div>
                      </td>
                      <td>
                        <TakaSymbol />
                        {order.totalPrice}
                      </td>
                      <td>
                        {(order.products || []).reduce(
                          (sum, item) => sum + item.quantity,
                          0,
                        )}
                      </td>
                      <td>
                        <div
                          className={`badge ${statusBadge.color} badge-soft`}
                        >
                          <div className={`status ${statusBadge.dot}`}></div>{" "}
                          {statusBadge.label}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/dashboard/orders/${order._id}`}
                            className="btn btn-circle btn-sm btn-ghost btn-info"
                            title="View Details"
                          >
                            <LuEye />
                          </Link>
                          <div
                            className="tooltip tooltip-left"
                            data-tip={
                              order.courier?.consignmentId
                                ? `Sent (Code: ${order.courier.trackingCode})`
                                : "Send to Steadfast Courier"
                            }
                          >
                            <button
                              disabled={
                                Boolean(order.courier?.consignmentId) ||
                                courierMutation.isPending ||
                                order.status === "cancelled"
                              }
                              onClick={() => courierMutation.mutate(order._id)}
                              className="btn btn-ghost btn-sm btn-circle btn-success"
                            >
                              {order.courier?.consignmentId ? (
                                <LuCheck />
                              ) : (
                                <LuTruck />
                              )}
                            </button>
                          </div>
                          <button
                            className="btn btn-circle btn-sm btn-ghost btn-error"
                            onClick={() => {
                              setOrderId(order._id);
                              orderRef.current?.showModal();
                            }}
                            title="Delete Order"
                          >
                            <LuTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          <OrderDeleteModal id={orderId} ref={orderRef} />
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
            itemLabel="orders"
          />
        )}
      </div>
    </div>
  );
};

export default OrderData;
