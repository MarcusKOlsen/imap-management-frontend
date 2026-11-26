const accessToken = "accessToken";
const refreshToken = "refreshToken";
const EVENT = "auth-changed";

function notify() {
  window.dispatchEvent(new Event(EVENT));
}

export const authStorage = {
  get: (): string | null => localStorage.getItem(accessToken),
  getRefresh: (): string | null => localStorage.getItem(refreshToken),
  isLoggedIn: (): boolean => !!localStorage.getItem(accessToken),

  set: (access: string, refresh?: string): void => {
    localStorage.setItem(accessToken, access);
    if (refresh) localStorage.setItem(refreshToken, refresh);
    notify();
  },

  clear: (): void => {
    localStorage.removeItem(accessToken);
    localStorage.removeItem(refreshToken);
    notify();
  },

  // Listen to login/logout
  subscribe: (cb: () => void): (() => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === accessToken || e.key === refreshToken || e.key === null)
        cb();
    };
    const onLocal = () => cb();

    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT, onLocal);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(EVENT, onLocal);
    };
  },
};
