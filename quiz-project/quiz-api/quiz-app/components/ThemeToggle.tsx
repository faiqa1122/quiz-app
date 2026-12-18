"use client";

import Icon from "./ui/Icon";

export default function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // storage band ho to bhi theme badal jati hai, bas yaad nahi rehti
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
