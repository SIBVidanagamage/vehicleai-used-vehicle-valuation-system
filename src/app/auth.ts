export type AuthRole = "client" | "admin";

export type AuthUser = {
  id?: string | number | null;
  name: string;
  email: string;
  role: AuthRole;
  phone?: string;
};

const LEGACY_AUTH_KEY = "authUser";
const CLIENT_LOCAL_KEY = "clientAuthUser";
const CLIENT_SESSION_KEY = "vehicleaiClientSession";
const ADMIN_LOCAL_KEY = "adminAuthUser";
const ADMIN_SESSION_KEY = "vehicleaiAdminSession";

function readUser(localKey: string, sessionKey: string, role: AuthRole): AuthUser | null {
  const stored = localStorage.getItem(localKey) || sessionStorage.getItem(sessionKey);
  if (!stored) return null;

  try {
    const user = JSON.parse(stored) as AuthUser;
    return user?.role === role ? user : null;
  } catch {
    localStorage.removeItem(localKey);
    sessionStorage.removeItem(sessionKey);
    return null;
  }
}

function writeUser(user: AuthUser, remember: boolean, localKey: string, sessionKey: string) {
  localStorage.removeItem(localKey);
  sessionStorage.removeItem(sessionKey);
  const targetStorage = remember ? localStorage : sessionStorage;
  const targetKey = remember ? localKey : sessionKey;
  targetStorage.setItem(targetKey, JSON.stringify(user));
  localStorage.removeItem(LEGACY_AUTH_KEY);
  sessionStorage.removeItem(LEGACY_AUTH_KEY);
}

export function getClientAuthUser(): AuthUser | null {
  return readUser(CLIENT_LOCAL_KEY, CLIENT_SESSION_KEY, "client");
}

export function setClientAuthUser(user: AuthUser, remember = false) {
  writeUser({ ...user, role: "client" }, remember, CLIENT_LOCAL_KEY, CLIENT_SESSION_KEY);
}

export function clearClientAuthUser() {
  localStorage.removeItem(CLIENT_LOCAL_KEY);
  sessionStorage.removeItem(CLIENT_SESSION_KEY);
}

export function getAdminAuthUser(): AuthUser | null {
  return readUser(ADMIN_LOCAL_KEY, ADMIN_SESSION_KEY, "admin");
}

export function setAdminAuthUser(user: AuthUser, remember = false) {
  writeUser({ ...user, role: "admin" }, remember, ADMIN_LOCAL_KEY, ADMIN_SESSION_KEY);
}

export function clearAdminAuthUser() {
  localStorage.removeItem(ADMIN_LOCAL_KEY);
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export function getAuthUser(role?: AuthRole): AuthUser | null {
  if (role === "admin") return getAdminAuthUser();
  if (role === "client") return getClientAuthUser();
  return getClientAuthUser() || getAdminAuthUser();
}

export function setAuthUser(user: AuthUser, remember = false) {
  if (user.role === "admin") {
    setAdminAuthUser(user, remember);
    return;
  }
  setClientAuthUser(user, remember);
}

export function clearAuthUser(role?: AuthRole) {
  if (role === "admin") {
    clearAdminAuthUser();
    return;
  }
  if (role === "client") {
    clearClientAuthUser();
    return;
  }
  clearClientAuthUser();
  clearAdminAuthUser();
  localStorage.removeItem(LEGACY_AUTH_KEY);
  sessionStorage.removeItem(LEGACY_AUTH_KEY);
}

export function getClientDisplayName(fallback = "User Account") {
  return getClientAuthUser()?.name || fallback;
}

export function getDisplayName(fallback = "User Account") {
  return getClientDisplayName(fallback);
}
