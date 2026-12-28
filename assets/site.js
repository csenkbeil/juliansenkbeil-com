(() => {
  const version = "1";
  const storageKey = "julian:terms";
  const page = document.body.dataset.page;
  const main = document.querySelector("main");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const paths = {
    arrow: "M4 12h16m-7-7 7 7-7 7",
    code: "m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18",
    external: "M6 18 18 6M7 6h11v11",
    back: "M20 12H4m7-7-7 7 7 7"
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const links = { home: ["Home", "./"], about: ["About Me", "about.html"],
    examples: ["Code Examples", "examples.html"], games: ["Game Code Examples", "404.html"], terms: ["Terms and Conditions", "terms.html"] };
  function link(id, prominent = false) {
    const [label, url] = links[id];
    return `<a href="${url}" ${id === page ? 'aria-current="page"' : ""}
      ${prominent ? 'class="button"' : ""}>${prominent ? icon("code") : ""}${label}</a>`;
  }

  main.insertAdjacentHTML("beforebegin", `
    <a class="skip button" href="#main">Skip to content</a>
    <header><div class="wrap bar">
      <a class="brand" href="about.html" aria-label="Julian Senkbeil – About Me">
        <span class="avatar"><canvas width="240" height="240" aria-hidden="true"></canvas></span>
        Julian Senkbeil
      </a>
      <nav aria-label="Main">${link("home")}${link("about")}${link("examples", true)}</nav>
    </div></header>`);

  function accepted() {
    try { return localStorage.getItem(storageKey) === version; }
    catch { return false; }
  }

  function syncGate() {
    if (page === "terms") return;
    const current = document.querySelector(".gate");
    if (accepted()) {
      // Another tab may have accepted while this one was waiting.
      if (current) {
        current.close();
        current.remove();
        main.focus({ preventScroll: true });
        document.dispatchEvent(new Event("site-ready"));
      }
      return;
    }
    if (current) return;
    const dialog = document.createElement("dialog");
    dialog.className = "gate";
    dialog.setAttribute("aria-labelledby", "terms-title");
    dialog.setAttribute("aria-describedby", "terms-intro");
    dialog.innerHTML = `
      <img class="gate-art" src="assets/terms.svg" alt="" width="220" height="134">
      <h2 id="terms-title" tabindex="-1" autofocus>Terms and Conditions</h2>
      <p id="terms-intro">Before you explore, please read and accept the terms for using this website.</p>
      <a href="terms.html?from=dialog" class="inline-link" target="_blank" rel="noopener"
         aria-label="Read the full terms (opens in a new tab)">Read the full terms ${icon("external")}</a>
      <div class="agreement"><label>
        <input type="checkbox" autocomplete="off">
        <span>I agree to the <strong>Terms and Conditions</strong></span>
      </label></div>
      <button class="button" disabled>Continue ${icon("arrow")}</button>`;
    document.body.append(dialog);
    const checkbox = dialog.querySelector("input");
    const proceed = dialog.querySelector("button");
    dialog.addEventListener("cancel", event => event.preventDefault());
    checkbox.addEventListener("change", () => { proceed.disabled = !checkbox.checked; });

    function unlock() {
      dialog.close();
      dialog.remove();
      main.focus({ preventScroll: true });
      document.dispatchEvent(new Event("site-ready"));
    }
    proceed.addEventListener("click", () => {
      if (!checkbox.checked || dialog.classList.contains("leaving")) return;
      // Storage may be blocked. The current page can still be used.
      try { localStorage.setItem(storageKey, version); } catch {}
      if (motion.matches) return unlock();
      dialog.classList.add("leaving");
      setTimeout(unlock, 450);
    });
    dialog.showModal();
    document.dispatchEvent(new Event("site-locked"));
  }

  document.body.inert = false;
  syncGate();
  window.addEventListener("pageshow", event => {
    if (event.persisted) syncGate();
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) syncGate();
  });

  if (page === "terms" && new URLSearchParams(location.search).get("from") === "dialog") {
    for (const back of document.querySelectorAll(".return")) {
      back.innerHTML = icon("back") + "Return to the website";
      back.addEventListener("click", event => {
        // The original tab retains its URL, scroll position and checkbox.
        event.preventDefault();
        window.close();
        setTimeout(() => location.assign(back.href), 200);
      });
    }
  }

  main.insertAdjacentHTML("afterend", `
    <footer><div class="wrap">
      <strong>Julian Senkbeil’s Website</strong>
      <nav aria-label="Footer">${link("home")}${link("examples")}${link("games")}${link("about")}${link("terms")}</nav>
      <small>© ${new Date().getFullYear()} Julian Senkbeil</small>
    </div></footer>`);
  for (const node of document.querySelectorAll("[data-icon]")) {
    node.insertAdjacentHTML("beforeend", icon(node.dataset.icon));
  }

  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          target.classList.remove("pending");
          observer.unobserve(target);
        }
      }
    }, { rootMargin: "0px 0px 40px" });
    for (const item of document.querySelectorAll(".reveal")) {
      if (item.getBoundingClientRect().top > innerHeight) {
        item.classList.add("pending");
        observer.observe(item);
      }
    }
  }
})();
