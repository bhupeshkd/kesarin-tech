export const THEME_STORAGE_KEY = "kesarintech-theme";

/**
 * Inline script injected into <head>. Runs before first paint so the correct
 * theme class is on <html> immediately — no flash of the wrong theme.
 * Order: saved choice in localStorage → OS preference.
 */
export const themeInitScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=localStorage.getItem(k);var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
