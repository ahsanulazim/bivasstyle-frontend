"use client";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import CustomerDashboard from "@/components/dashboard/CustomerDashboard";
import { MyContext } from "@/context/MyProvider";
import { Suspense, useContext } from "react";

const DashboardPage = () => {
  const { newUser, loading } = useContext(MyContext);

  // Wait for auth to resolve so admins don't see a flash of the customer view
  if (loading || !newUser) return null;

  return newUser?.user?.role === "admin" ? (
    <AdminDashboard />
  ) : (
    <Suspense
      fallback={
        <div className="p-16 text-center">
          <span className="loading loading-spinner loading-md text-main"></span>
        </div>
      }
    >
      <CustomerDashboard />
    </Suspense>
  );
};

export default DashboardPage;
