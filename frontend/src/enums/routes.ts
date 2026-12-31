export const AppRoutes = {
  Login: "/login",
  Registration: "/registration",
  Dashboard: "/dashboard",
} as const;

export const ApiStatus = {
  Checking: "checking",
  Online: "online",
  Offline: "offline",
} as const;

export type ApiStatusType = (typeof ApiStatus)[keyof typeof ApiStatus];