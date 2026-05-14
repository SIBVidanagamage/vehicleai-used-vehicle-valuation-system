const OVERLAY_SELECTORS = [
  '[data-slot="dialog-overlay"]',
  '[data-slot="alert-dialog-overlay"]',
  '[data-slot="sheet-overlay"]',
  '[data-slot="drawer-overlay"]',
  '[data-slot="dialog-portal"]',
  '[data-slot="alert-dialog-portal"]',
  '[data-slot="sheet-portal"]',
  '[data-slot="drawer-portal"]',
  "[data-radix-portal]",
];

const BLOCKING_ROOT_CLASSES = [
  "modal-open",
  "overflow-hidden",
  "pointer-events-none",
  "dim",
  "dimmed",
];

function getClassName(element: Element) {
  const className = element.getAttribute("class");
  return className || "";
}

function isFullScreenBlockingOverlay(element: Element) {
  if (!(element instanceof HTMLElement)) return false;
  if (element.id === "root") return false;

  const className = getClassName(element);
  const hasFullScreenClass = className.includes("fixed") && className.includes("inset-0");
  const hasOverlayClass =
    className.includes("bg-black") ||
    className.includes("backdrop-blur") ||
    className.includes("opacity-") ||
    className.includes("z-50") ||
    className.includes("z-[");

  if (hasFullScreenClass && hasOverlayClass) return true;

  const style = window.getComputedStyle(element);
  const isFixedFullScreen =
    style.position === "fixed" &&
    style.top === "0px" &&
    style.right === "0px" &&
    style.bottom === "0px" &&
    style.left === "0px";
  const zIndex = Number.parseInt(style.zIndex || "0", 10);
  const hasBlockingStyle =
    style.backgroundColor.startsWith("rgba(0, 0, 0") ||
    style.backdropFilter !== "none" ||
    style.opacity !== "1" ||
    zIndex >= 40;

  return isFixedFullScreen && hasBlockingStyle;
}

export function cleanupBlockingOverlays() {
  if (typeof document === "undefined") return;

  const root = document.getElementById("root");
  const restoredElements = [document.documentElement, document.body, root].filter(Boolean) as HTMLElement[];

  restoredElements.forEach((element) => {
    BLOCKING_ROOT_CLASSES.forEach((className) => element.classList.remove(className));
    element.style.removeProperty("opacity");
    element.style.removeProperty("filter");
    element.style.removeProperty("backdrop-filter");
    element.style.removeProperty("pointer-events");
    element.style.removeProperty("overflow");
    element.removeAttribute("aria-hidden");
    element.removeAttribute("inert");
    element.removeAttribute("data-scroll-locked");
  });

  document.body.style.overflow = "auto";

  document.querySelectorAll(OVERLAY_SELECTORS.join(",")).forEach((element) => {
    element.remove();
  });

  document.querySelectorAll("div, span").forEach((element) => {
    if (isFullScreenBlockingOverlay(element)) {
      element.remove();
    }
  });

  const centerElement = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  if (isFullScreenBlockingOverlay(centerElement as Element)) {
    centerElement?.remove();
  }
}

export function cleanupBlockingOverlaysSoon() {
  cleanupBlockingOverlays();
  if (typeof window === "undefined") return;

  window.requestAnimationFrame(cleanupBlockingOverlays);
  window.setTimeout(cleanupBlockingOverlays, 50);
  window.setTimeout(cleanupBlockingOverlays, 250);
}

export function addOverlayEscapeCleanup() {
  if (typeof document === "undefined") return () => {};

  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      cleanupBlockingOverlaysSoon();
    }
  };

  document.addEventListener("keydown", handleEscape);
  return () => document.removeEventListener("keydown", handleEscape);
}
