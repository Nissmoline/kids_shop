import { Heart, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import { topNavItems } from "../../constants/navigation";
import type { Category } from "../../types";
import type { AppRoute } from "../../utils/routing";

type AppHeaderProps = {
  categories: Category[];
  route: AppRoute;
  cartQuantity: number;
  isCustomerLoggedIn: boolean;
  onNavigate: (route: AppRoute) => void;
  onCategorySelect: (categoryId: string) => void;
  onSearchClick: () => void;
};

export function AppHeader({
  categories,
  route,
  cartQuantity,
  isCustomerLoggedIn,
  onNavigate,
  onCategorySelect,
  onSearchClick,
}: AppHeaderProps) {
  const navItems = topNavItems.map((item) => ({
    ...item,
    categoryId: categories.find((category) => category.slug === item.slug)?.id ?? "all",
  }));

  return (
    <header className="topbar">
      <button className="brand-link" type="button" onClick={() => onNavigate("shop")}>
        Tiny Wonders
      </button>

      <nav className="shop-nav" aria-label="Shop categories">
        {navItems.map((item) => (
          <button type="button" key={item.slug} onClick={() => onCategorySelect(item.categoryId)}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="header-actions">
        <button className="header-icon" type="button" onClick={onSearchClick} aria-label="Search">
          <Search size={24} strokeWidth={2.2} />
        </button>
        <button className="header-icon has-dot" type="button" onClick={onSearchClick} aria-label="Cart">
          <ShoppingCart size={24} strokeWidth={2.2} />
          {cartQuantity > 0 && <span>{cartQuantity}</span>}
        </button>
        <button className="header-icon hide-mobile" type="button" aria-label="Favorites">
          <Heart size={24} strokeWidth={2.2} fill="currentColor" />
        </button>
        <button
          className="header-icon hide-mobile"
          type="button"
          onClick={() => onNavigate(isCustomerLoggedIn ? "account" : "customer-auth")}
          aria-label="Customer account"
        >
          <UserRound
            size={24}
            strokeWidth={2.2}
            fill={route === "account" || route === "customer-auth" ? "currentColor" : "none"}
          />
        </button>
        <button className="header-icon show-mobile" type="button" onClick={() => onNavigate("cms")} aria-label="Admin CMS">
          <Menu size={24} strokeWidth={2.2} />
        </button>
      </div>
    </header>
  );
}
