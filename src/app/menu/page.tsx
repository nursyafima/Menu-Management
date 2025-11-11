import { getMaterial } from "@/actions/material.action";
import { getMenu } from "@/actions/menu.action";
import MenuTable from "@/components/menu/MenuTable";
import { stackServerApp } from "@/stack/server";
import { SignUp } from "@stackframe/stack";

async function page() {
  const user = await stackServerApp.getUser();
  const menus = await getMenu();

  return (
    <>
      {user ? (
        <div className="mt-7 max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-10 gap-6">
          <div className="lg:col-span-full">
            <MenuTable menus={menus}/>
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