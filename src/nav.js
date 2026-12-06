/** Top bar menus, the install button and the service worker. A file of its own because the CSP allows no inline handlers. */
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

/** Install button: Chrome and Edge hand over their prompt, iOS has none, so it gets a hint instead. */
const install = document.querySelector("[data-install]");
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

if (install && !standalone) {
  const button = install.querySelector("button");
  const hint = install.querySelector(".install-hint");
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let prompt = null;

  const setHint = (open) => {
    button.setAttribute("aria-expanded", String(open));
    hint.hidden = !open;
  };

  if (ios) {
    button.setAttribute("aria-controls", hint.id);
    setHint(false);
    install.hidden = false;
    document.addEventListener("click", (event) => {
      if (!hint.hidden && !install.contains(event.target)) setHint(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !hint.hidden) setHint(false);
    });
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    prompt = event;
    install.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    prompt = null;
    install.hidden = true;
  });

  button.addEventListener("click", async () => {
    if (!prompt) {
      if (ios) setHint(hint.hidden);
      return;
    }
    const event = prompt;
    prompt = null;
    // A prompt can be shown once; Chrome fires a fresh event if it may ask again.
    install.hidden = true;
    await event.prompt();
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
