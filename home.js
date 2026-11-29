const themeToggle = document.getElementById("theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const yearNode = document.getElementById("year");

const themeColors = {
  dark: "#211d2b",
  light: "#f8f4fa",
};

function updateThemeControl(theme) {
  if (!themeToggle) return;

  const isDark = theme === "dark";
  const icon = themeToggle.querySelector(".theme-icon");
  const label = themeToggle.querySelector(".theme-label");

  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  if (icon) icon.textContent = isDark ? "☀" : "☾";
  if (label) label.textContent = isDark ? "Light" : "Dark";
  if (themeMeta) themeMeta.setAttribute("content", themeColors[theme]);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  updateThemeControl(theme);

  try {
    window.localStorage.setItem("theme", theme);
  } catch (error) {
    // The theme still applies when storage is unavailable.
  }
}

const initialTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
updateThemeControl(initialTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });
}

if (yearNode) {
  yearNode.textContent = String(new Date().getFullYear());
}
