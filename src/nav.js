/** Language menu in the top bar. A file of its own because the CSP allows no inline handlers. */
const root = document.querySelector("[data-lang-menu]");

if (root) {
  const button = root.querySelector("button");
  const list = root.querySelector("ul");

  const setOpen = (open) => {
    button.setAttribute("aria-expanded", String(open));
    list.hidden = !open;
  };

  button.addEventListener("click", () => setOpen(list.hidden));

  document.addEventListener("click", (event) => {
    if (!list.hidden && !root.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || list.hidden) return;
    setOpen(false);
    button.focus();
  });

  list.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  /** Back and forward can restore the page from the bfcache with the menu still open. */
  window.addEventListener("pageshow", () => setOpen(false));
}
