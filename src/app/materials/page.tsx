import { getMaterial } from "@/actions/material.action";
import { getMenu } from "@/actions/menu.action";
import MatTable from "@/components/MatTable";
import { stackServerApp } from "@/stack/server";
import { SignUp } from "@stackframe/stack";
import { get } from "http";

async function page() {
  const user = await stackServerApp.getUser();
  const materials = await getMaterial();

  return (
    <>
      {user ? (
        <div className="mt-7 max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-10 gap-6">
          <div className="lg:col-span-full">
            <MatTable materials={materials}/>
          </div>
        </div>
      ) : (
        <div className="flex justify-center mt-20 items-center">
          <SignUp />
        </div>
      )}
    </>
  );
}

export default page;