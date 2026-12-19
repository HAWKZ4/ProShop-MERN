export const THEME_STORAGE_KEY = "proshop-theme";

export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
};

export const normalizeTheme = (value) =>
  value === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;

export const getStoredTheme = () => {
  try {
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return THEMES.LIGHT;
  }
};

export const applyTheme = (theme) => {
  const nextTheme = normalizeTheme(theme);
  const root = document.documentElement;

  root.setAttribute("data-theme", nextTheme);
  root.setAttribute("data-bs-theme", nextTheme);
  root.style.colorScheme = nextTheme;

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute("content", nextTheme === THEMES.DARK ? "#10161e" : "#141A22");
  }

  return nextTheme;
};

export const persistTheme = (theme) => {
  const nextTheme = applyTheme(theme);

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Theme still applies for this session if storage is unavailable.
  }

  return nextTheme;
};

export const initTheme = () => applyTheme(getStoredTheme());
