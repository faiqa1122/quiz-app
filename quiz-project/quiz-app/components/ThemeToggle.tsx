"use client";

import Icon from "./ui/Icon";

export default function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Theme still changes if storage is unavailable; it will not be remembered.
    }
  }

  return (
    <button
      onClick={toggle}
      className="btn btn-sm"
      aria-label="Light ya dark theme badlein"
      title="Theme badlein"
    >
      <Icon name="sun" className="hidden h-5 w-5 dark:block" />
      <Icon name="moon" className="h-5 w-5 dark:hidden" />
    </button>
  );
}
