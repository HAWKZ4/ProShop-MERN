import { useState } from "react";
import { FaMoon, FaSun } from "react-icons/fa";
import { THEMES, getStoredTheme, persistTheme } from "../utils/theme";

const getInitialTheme = () => {
  if (typeof document === "undefined") {
    return THEMES.LIGHT;
  }

  return document.documentElement.getAttribute("data-theme") || getStoredTheme();
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const isDark = theme === THEMES.DARK;
  const nextLabel = isDark ? "Switch to light mode" : "Switch to dark mode";

  const toggleTheme = () => {
    const nextTheme = persistTheme(isDark ? THEMES.LIGHT : THEMES.DARK);
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
    >
      {isDark ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
    </button>
  );
};

export default ThemeToggle;
