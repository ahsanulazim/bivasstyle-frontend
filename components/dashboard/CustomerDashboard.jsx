"use client";

import { getUserOrders } from "@/api/orderApi";
import { MyContext } from "@/context/MyProvider";
import {
  useClampOutOfRangePage,
  useUrlPagination,
} from "@/lib/useUrlPagination";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import AccountInfo from "./customer-dashboard/AccountInfo";
import AvailableCouponsCard from "./customer-dashboard/AvailableCouponsCard";
import CustomerSupportCard from "./customer-dashboard/CustomerSupportCard";
import OrderOverview from "./customer-dashboard/OrderOverview";
import OrderTracking from "./customer-dashboard/OrderTracking";
import RecentOrders from "./customer-dashboard/RecentOrders";

const CustomerDashboard = () => {
  const queryClient = useQueryClient();
  const { newUser } = useContext(MyContext);
  const userId = newUser?.user?._id;
  const email = newUser?.user?.email;

  const { page, setPage } = useUrlPagination({ defaultLimit: 5 });
  const limit = 5;

  const queryParams = { userId, email, page, limit };

  const { data, isLoading, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["myOrders", "dashboard", queryParams],
    queryFn: () => getUserOrders(queryParams),
    enabled: Boolean(userId || email),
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

  useEffect(() => {
    if (
      Boolean(userId || email) &&
      !isPlaceholderData &&
      pagination.hasNextPage
    ) {
      const nextParams = { userId, email, page: page + 1, limit };
      queryClient.prefetchQuery({
        queryKey: ["myOrders", "dashboard", nextParams],
        queryFn: () => getUserOrders(nextParams),
      });
    }
  }, [
    userId,
    email,
    isPlaceholderData,
    pagination.hasNextPage,
    page,
    limit,
    queryClient,
  ]);

  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const trackedOrder =
    orders.find((o) => o._id === selectedOrderId) || orders[0] || null;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
      {/* Left Column: Orders & Summary */}
      <div className="col-span-12 flex flex-col gap-5 md:col-span-7 lg:col-span-8">
        <OrderOverview orders={orders} counts={counts} />
        <RecentOrders
          orders={orders}
          isLoading={isLoading}
          isFetching={isFetching}
          isPlaceholderData={isPlaceholderData}
          pagination={pagination}
          onPageChange={(nextPage) => setPage(nextPage)}
          selectedOrderId={trackedOrder?._id}
          onSelectOrder={(id) => setSelectedOrderId(id)}
        />
      </div>

      {/* Right Column: Tracking, Account, Coupons & Support */}
      <div className="col-span-12 flex flex-col gap-5 md:col-span-5 lg:col-span-4">
        <OrderTracking order={trackedOrder} />
        <AccountInfo />
        <AvailableCouponsCard />
        <CustomerSupportCard />
      </div>
    </div>
  );
};

export default CustomerDashboard;
