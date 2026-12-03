import Breadcrumbs from "@/components/dashboard/Breadcrumbs";
import UsersData from "@/components/dashboard/users/UsersData";
import { Suspense } from "react";

const page = () => {
  return (
    <>
      <Breadcrumbs title="Users" />
      <section className="mb-5">
        <h2 className="font-bold text-2xl">Users</h2>
        <p className="text-sm opacity-50">All registered users of Bivas Style</p>
      </section>
      <section>
        <Suspense
          fallback={
            <div className="p-16 text-center">
              <span className="loading loading-spinner loading-md text-main"></span>
            </div>
          }
        >
          <UsersData />
        </Suspense>
      </section>
    </>
  );
};

export default page;
