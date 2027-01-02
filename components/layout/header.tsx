import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { categoryNodes } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { AnnouncementBar } from "./announcement-bar";
import { AccountLink, CartButton, MenuButton, SearchButton, WishlistLink } from "./header-actions";
import { MainNav, MainNavFallback } from "./main-nav";

export function Header() {
  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/92 backdrop-blur-md">
        <div className="shell grid h-18 grid-cols-[1fr_auto_1fr] items-center lg:h-23">
          <div className="-ml-2.5 flex lg:hidden">
            <MenuButton />
            <SearchButton className="max-[359px]:hidden" />
          </div>
          <div className="hidden min-w-0 pr-6 lg:block">
            <Suspense fallback={<MainNavFallback />}>
              <CategoryNav />
            </Suspense>
          </div>
          <Logo />
          <div className="-mr-2.5 flex items-center justify-end lg:gap-1.5">
            <SearchButton className="max-lg:hidden" />
            {/* <AccountLink className="max-lg:hidden" /> */}
            <WishlistLink />
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}

async function CategoryNav() {
  return <MainNav categories={categoryNodes(await getStoreCategoriesOrNone())} />;
}
