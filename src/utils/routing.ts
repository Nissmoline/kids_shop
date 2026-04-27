export type AppRoute = "shop" | "customer-auth" | "account" | "cms" | "admin-auth";

export function routeFromPath(pathname: string): AppRoute {
  if (pathname.startsWith("/cms/login")) return "admin-auth";
  if (pathname.startsWith("/cms")) return "cms";
  if (pathname.startsWith("/login")) return "customer-auth";
  if (pathname.startsWith("/account")) return "account";
  return "shop";
}

export function pathForRoute(route: AppRoute) {
  switch (route) {
    case "admin-auth":
      return "/cms/login";
    case "cms":
      return "/cms";
    case "customer-auth":
      return "/login";
    case "account":
      return "/account";
    default:
      return "/";
  }
}
