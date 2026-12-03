import Action from "@/components/dashboard/attribute/type/Action";
import TypesTable from "@/components/dashboard/attribute/type/TypesTable";
import Breadcrumbs from "@/components/dashboard/Breadcrumbs";
import { Suspense } from "react";

const page = async ({ params }) => {
  const { type } = await params;

  return (
    <>
      <Breadcrumbs
        title="Attributes"
        subtitle={type.slice(0, 1).toUpperCase() + type.slice(1, type.length)}
      />
      <Action type={type} />
      <section>
        <Suspense
          fallback={
            <div className="p-16 text-center">
              <span className="loading loading-spinner loading-md text-main"></span>
            </div>
          }
        >
          <TypesTable type={type} />
        </Suspense>
      </section>
    </>
  );
};

export default page;
