// Which look the site uses: "1" is the modern home screen, "2" is the retro desktop.
// It is stored on <html data-layout>. Nothing is saved between visits, so every visit starts on layout 1.
// Adding ?layout=2 to the address opens the retro desktop.
type LayoutId = "1" | "2";

const LAYOUT_KEY = "vx-layout";
const EVENT = "vx-layout-change";

// runs before the page shows: ?layout=2 in the address opens the retro layout
export const LAYOUT_BOOT_SCRIPT = `try{var q=new URLSearchParams(location.search).get("layout");if(q==="2")document.documentElement.setAttribute("data-layout",q)}catch(e){}try{localStorage.removeItem("${LAYOUT_KEY}")}catch(e){}`;

export const getLayout = (): LayoutId => {
  if (typeof document === "undefined") return "1";
  const v = document.documentElement.dataset.layout;
  return v === "2" ? "2" : "1";
};

export const getServerLayout = (): LayoutId => "1";

export function subscribeLayout(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

function setLayout(next: LayoutId) {
  const root = document.documentElement;
  if (next === "1") root.removeAttribute("data-layout");
  else root.setAttribute("data-layout", next);
  window.dispatchEvent(new Event(EVENT));
}

// go back to layout 1 right away (no fade) and remove ?layout= from the address
export function resetLayout() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("layout")) {
      url.searchParams.delete("layout");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
  } catch {}
  if (getLayout() === "1") return;
  setLayout("1");
}

let busy = false;

// switch layouts with a short black fade. People who asked for reduced motion get an instant switch.
// midpoint runs while the screen is covered.
export function switchLayout(next: LayoutId, midpoint?: () => void) {
  if (busy || getLayout() === next) return;
  const swap = () => {
    setLayout(next);
    midpoint?.();
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const veil = document.createElement("div");
  if (reduce || typeof veil.animate !== "function") {
    swap();
    return;
  }
  busy = true;
  veil.className = "vx-veil";
  veil.setAttribute("aria-hidden", "true");
  veil.style.cssText =
    "position:fixed;inset:0;z-index:2147483000;background:#000;opacity:0;touch-action:none";
  document.body.appendChild(veil);
  const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
  const fadeIn = veil.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 150,
    easing: easeOut,
    fill: "forwards",
  });
  fadeIn.onfinish = () => {
    swap();
    // wait two frames so the new layout is drawn before the fade ends
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const fadeOut = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 250,
          easing: easeOut,
          fill: "forwards",
        });
        fadeOut.onfinish = () => {
          veil.remove();
          busy = false;
        };
      }),
    );
  };
}
