import { Buffer } from "node:buffer";
import type { Browser } from "puppeteer-core";

const SLIDE_SELECTOR_CANDIDATES = [
  ".slide",
  ".page",
  ".deck-slide",
  "[data-slide]",
  "[data-page]",
  "[data-slide-index]",
  "[data-slide-number]",
  ".slides > *",
  ".reveal .slides > *",
  "section[data-slide]",
  "section",
  "main > *",
  "body > section",
  "body > article",
  "body > div",
];
const FALLBACK_SELECTOR = "__body_children__";
const DEFAULT_TIMEOUT_MS = 5000;
const PAGINATION_SCRIPT_SOURCE = String.raw`
  "use strict";

  function toElements(nodes) {
    return Array.prototype.filter.call(nodes, function (node) {
      return node instanceof HTMLElement;
    });
  }

  function uniqueTopLevel(elements) {
    return elements.filter(function (element, index, array) {
      return !array.some(function (other, otherIndex) {
        return otherIndex !== index && other.contains(element);
      });
    });
  }

  function hasSlideClass(element) {
    var className = element.className;
    if (typeof className === "string" && /(slide|page|deck|screen|panel)/i.test(className)) {
      return true;
    }
    if (className && typeof className === "object" && "baseVal" in className) {
      var base = className.baseVal;
      if (typeof base === "string" && /(slide|page|deck|screen|panel)/i.test(base)) {
        return true;
      }
    }
    return false;
  }

  function hasSlideDataset(element) {
    return (
      element.hasAttribute("data-slide") ||
      element.hasAttribute("data-page") ||
      element.hasAttribute("data-slide-index") ||
      element.hasAttribute("data-slide-number")
    );
  }

  function isSlideLike(element) {
    if (!(element instanceof HTMLElement)) {
      return false;
    }
    var tag = element.tagName.toLowerCase();
    if (tag === "section" || tag === "article" || tag === "slide") {
      return true;
    }
    if (hasSlideClass(element) || hasSlideDataset(element)) {
      return true;
    }
    var role = element.getAttribute("role");
    if (role === "slide" || role === "presentation") {
      return true;
    }
    return false;
  }

  var viewportHeight = (typeof window !== "undefined" && window.innerHeight) || 720;
  var viewportWidth = (typeof window !== "undefined" && window.innerWidth) || 1280;

  function pruneInteractive(root) {
    var interactive = root.querySelectorAll(".navigation, button, [data-control], [data-action]");
    interactive.forEach(function (node) {
      node.remove();
    });
  }

  function applyCloneStyling(clone, computed, index, total) {
    if (clone.classList.contains("slide") && !clone.classList.contains("active")) {
      clone.classList.add("active");
    }

    var display = computed.display === "none" ? (clone.classList.contains("slide") ? "flex" : "block") : computed.display;
    clone.style.display = display || "block";

    if (clone.style.display === "flex") {
      if (computed.flexDirection && computed.flexDirection !== "row") {
        clone.style.flexDirection = computed.flexDirection;
      } else {
        clone.style.flexDirection = "column";
      }
      if (computed.justifyContent && computed.justifyContent !== "normal") {
        clone.style.justifyContent = computed.justifyContent;
      }
      if (computed.alignItems && computed.alignItems !== "normal") {
        clone.style.alignItems = computed.alignItems;
      }
    }

    clone.style.position = "relative";
    clone.style.opacity = "1";
    clone.style.visibility = "visible";
    clone.style.animation = "none";
    clone.style.transition = "none";
    clone.style.breakInside = "avoid";
    clone.style.pageBreakInside = "avoid";
    if (computed.marginLeft || computed.marginRight || computed.marginTop || computed.marginBottom) {
      clone.style.marginLeft = computed.marginLeft;
      clone.style.marginRight = computed.marginRight;
      clone.style.marginTop = computed.marginTop;
      clone.style.marginBottom = "0";
    }

    var background = computed.background && computed.background !== "none" ? computed.background : computed.backgroundColor;
    if (background && background !== "rgba(0, 0, 0, 0)" && background !== "transparent") {
      clone.style.background = background;
    }
    if (computed.color && computed.color !== "rgba(0, 0, 0, 0)") {
      clone.style.color = computed.color;
    }
  }

  function chooseSlides(selectors, fallbackSelector) {
    for (var i = 0; i < selectors.length; i += 1) {
      var selector = selectors[i];
      if (typeof selector !== "string" || selector.trim().length === 0) {
        continue;
      }
      var matches = uniqueTopLevel(toElements(document.querySelectorAll(selector)));
      if (matches.length > 1) {
        return { elements: matches, selector: selector };
      }
      if (matches.length === 1) {
        var element = matches[0];
        var children = uniqueTopLevel(toElements(element.children));
        if (children.length > 1) {
          var slideChildren = uniqueTopLevel(
            children.filter(function (child) {
              return isSlideLike(child);
            })
          );
          if (slideChildren.length > 1) {
            return { elements: slideChildren, selector: selector + " > *" };
          }

          var firstTag = children[0].tagName;
          var uniformTag = children.every(function (child) {
            return child.tagName === firstTag;
          });
          if (
            uniformTag &&
            (firstTag === "DIV" || firstTag === "SECTION" || firstTag === "ARTICLE")
          ) {
            return { elements: children, selector: selector + " > *" };
          }
        }
        var sectionChildren = uniqueTopLevel(toElements(element.querySelectorAll(":scope > section")));
        if (sectionChildren.length > 1) {
          return { elements: sectionChildren, selector: selector + " > section" };
        }
        var nestedSlides = uniqueTopLevel(toElements(element.querySelectorAll(":scope [data-slide], :scope [data-page], :scope .slide")));
        if (nestedSlides.length > 1) {
          return { elements: nestedSlides, selector: selector + " [data-slide]" };
        }
        if (isSlideLike(element)) {
          return { elements: [element], selector: selector };
        }
      }
    }
    return {
      elements: uniqueTopLevel(toElements(document.body.children)),
      selector: fallbackSelector,
    };
  }

  var paramsSelectors = Array.isArray(params && params.selectors) ? params.selectors : [];
  var fallback = typeof (params && params.fallbackSelector) === "string" ? params.fallbackSelector : "__body_children__";
  var selection = chooseSlides(paramsSelectors, fallback);
  var elements = selection.elements;
  var resolvedSelector = selection.selector;

  if (!elements.length) {
    return { usedSelector: resolvedSelector, slideCount: 0 };
  }

  var bodyComputed = window.getComputedStyle(document.body);
  var backgroundCandidate = bodyComputed.background && bodyComputed.background !== "none" ? bodyComputed.background : bodyComputed.backgroundColor;
  var bodyBackground = backgroundCandidate && backgroundCandidate !== "rgba(0, 0, 0, 0)" && backgroundCandidate !== "transparent"
    ? backgroundCandidate
    : "#ffffff";

  var clones = elements.map(function (element, index) {
    var clone = element.cloneNode(true);
    clone.removeAttribute("id");
    pruneInteractive(clone);
    var computed = window.getComputedStyle(element);
    applyCloneStyling(clone, computed, index, elements.length);

    var sourceCanvases = element.querySelectorAll("canvas");
    if (sourceCanvases.length) {
      var clonedCanvases = clone.querySelectorAll("canvas");
      sourceCanvases.forEach(function (sourceCanvas, canvasIndex) {
        var targetCanvas = clonedCanvases[canvasIndex];
        if (!targetCanvas) {
          return;
        }
        try {
          if (typeof sourceCanvas.toDataURL !== "function") {
            return;
          }
          var dataUrl = sourceCanvas.toDataURL("image/png");
          if (!dataUrl || dataUrl.length < 32) {
            return;
          }

          var replacement = document.createElement("img");
          replacement.src = dataUrl;
          replacement.alt = sourceCanvas.getAttribute("aria-label") || targetCanvas.getAttribute("aria-label") || "chart";

          var sourceStyle = window.getComputedStyle(sourceCanvas);
          replacement.style.display = sourceStyle.display === "inline" ? "inline-block" : sourceStyle.display || "block";
          if (sourceStyle.width && sourceStyle.width !== "auto") {
            replacement.style.width = sourceStyle.width;
          } else if (sourceCanvas.width) {
            replacement.width = sourceCanvas.width;
          }
          if (sourceStyle.height && sourceStyle.height !== "auto") {
            replacement.style.height = sourceStyle.height;
          } else if (sourceCanvas.height) {
            replacement.height = sourceCanvas.height;
          }

          replacement.style.maxWidth = sourceStyle.maxWidth;
          replacement.style.maxHeight = sourceStyle.maxHeight;

          targetCanvas.replaceWith(replacement);
        } catch (error) {
          console.error("[pdf] failed to serialize canvas", error);
        }
      });
    }
    return clone;
  });

  var commonParent = null;
  if (elements.length && elements[0] && elements[0].parentElement instanceof HTMLElement) {
    commonParent = elements[0].parentElement;
  }

  var prefaceClones = [];
  if (commonParent && elements.length) {
    var walker = elements[0].previousElementSibling;
    while (walker) {
      if (!(walker instanceof HTMLElement)) {
        walker = walker.previousElementSibling;
        continue;
      }
      var tagName = walker.tagName ? walker.tagName.toUpperCase() : "";
      if (tagName === "SCRIPT" || tagName === "STYLE" || tagName === "LINK") {
        walker = walker.previousElementSibling;
        continue;
      }
      var textContent = walker.textContent ? walker.textContent.trim() : "";
      var hasContent = textContent.length > 0;
      if (!hasContent) {
        var media = walker.querySelector("img, svg, canvas, video, picture, iframe");
        hasContent = Boolean(media);
      }
      if (hasContent) {
        var headerClone = walker.cloneNode(true);
        if (headerClone && typeof headerClone.removeAttribute === "function") {
          headerClone.removeAttribute("id");
        }
        pruneInteractive(headerClone);
        prefaceClones.unshift(headerClone);
      }
      walker = walker.previousElementSibling;
    }
  }

  function createContainerClone() {
    if (commonParent) {
      var containerClone = commonParent.cloneNode(false);
      if (containerClone && typeof containerClone.removeAttribute === "function") {
        containerClone.removeAttribute("id");
      }
      return containerClone;
    }
    var fallbackContainer = document.createElement("div");
    fallbackContainer.style.width = viewportWidth + "px";
    fallbackContainer.style.margin = "0 auto";
    fallbackContainer.style.boxSizing = "border-box";
    fallbackContainer.style.paddingTop = bodyComputed.paddingTop;
    fallbackContainer.style.paddingRight = bodyComputed.paddingRight;
    fallbackContainer.style.paddingBottom = bodyComputed.paddingBottom;
    fallbackContainer.style.paddingLeft = bodyComputed.paddingLeft;
    return fallbackContainer;
  }

  function applyFrameStyling(frame, index, total) {
    frame.style.display = "block";
    frame.style.width = viewportWidth + "px";
    frame.style.minHeight = viewportHeight + "px";
    frame.style.background = bodyBackground;
    frame.style.margin = "0";
    frame.style.padding = "0";
    frame.style.boxSizing = "border-box";
    frame.style.breakInside = "avoid";
    frame.style.pageBreakInside = "avoid";
    frame.style.breakBefore = "auto";
    frame.style.pageBreakBefore = "auto";
    var last = index === total - 1;
    frame.style.breakAfter = last ? "auto" : "page";
    frame.style.pageBreakAfter = last ? "auto" : "always";
  }

  var totalClones = clones.length;
  clones = clones.map(function (clone, index) {
    var frame = document.createElement("div");
    applyFrameStyling(frame, index, totalClones);
    var containerInstance = createContainerClone();
    frame.appendChild(containerInstance);
    if (index === 0 && prefaceClones.length) {
      prefaceClones.forEach(function (preface) {
        containerInstance.appendChild(preface);
      });
    }
    containerInstance.appendChild(clone);
    return frame;
  });

  var style = document.createElement("style");
  style.textContent = [
    "@page { size: " + viewportWidth + "px " + viewportHeight + "px; margin: 0; }",
    ":root { color-scheme: light; }",
    "*, *::before, *::after { animation: none !important; transition: none !important; }",
  ].join("\\n");
  document.head.appendChild(style);

  document.body.innerHTML = "";
  var printRoot = document.createElement("div");
  printRoot.id = "__deck_print_root";
  printRoot.style.display = "block";
  printRoot.style.width = viewportWidth + "px";
  printRoot.style.minHeight = viewportHeight + "px";
  printRoot.style.background = bodyBackground;
  document.body.appendChild(printRoot);

  clones.forEach(function (clone) {
    printRoot.appendChild(clone);
  });

  document.documentElement.style.margin = "0";
  document.documentElement.style.padding = "0";
  document.body.style.margin = "0";
  document.body.style.padding = "0";
  document.body.style.overflow = "visible";
  document.body.style.width = viewportWidth + "px";
  document.body.style.minHeight = viewportHeight + "px";
  document.body.style.background = bodyBackground;
  document.body.style.color = bodyComputed.color || "#0f172a";
  document.documentElement.style.width = viewportWidth + "px";
  document.documentElement.style.minHeight = viewportHeight + "px";
  document.documentElement.style.background = bodyBackground;

  return { usedSelector: resolvedSelector, slideCount: clones.length };
`;

const evaluatePagination = new Function(
  "params",
  PAGINATION_SCRIPT_SOURCE
) as (params: { selectors: string[]; fallbackSelector: string }) => {
  usedSelector: string;
  slideCount: number;
};

interface GenerateDeckPdfOptions {
  html: string;
  timeoutMs?: number;
}

export interface GenerateDeckPdfResult {
  buffer: Buffer;
  usedSelector: string;
  slideCount: number;
  renderDurationMs: number;
}

async function launchBrowser(): Promise<Browser> {
  if (process.env.VERCEL) {
    const [{ default: chromium }, { default: puppeteer }] = await Promise.all([
      import("@sparticuz/chromium"),
      import("puppeteer-core"),
    ]);

    const executablePath =
      process.env.CHROMIUM_EXECUTABLE_PATH && process.env.CHROMIUM_EXECUTABLE_PATH.length > 0
        ? process.env.CHROMIUM_EXECUTABLE_PATH
        : await chromium.executablePath();

    const chromiumAny = chromium as unknown as {
      args?: string[];
      headless?: boolean;
      defaultViewport?: { width?: number; height?: number } | null;
    };

    const args = process.env.CHROMIUM_ARGS && process.env.CHROMIUM_ARGS.length > 0
      ? process.env.CHROMIUM_ARGS.split(/\s+/).filter(Boolean)
      : chromiumAny.args ?? [];

    return puppeteer.launch({
      args,
      executablePath,
      headless: typeof chromiumAny.headless === "boolean" ? chromiumAny.headless : true,
    });
  }

  const { default: puppeteer } = await import("puppeteer");
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH && process.env.CHROMIUM_EXECUTABLE_PATH.length > 0
    ? process.env.CHROMIUM_EXECUTABLE_PATH
    : undefined;
  const args = process.env.CHROMIUM_ARGS && process.env.CHROMIUM_ARGS.length > 0
    ? process.env.CHROMIUM_ARGS.split(/\s+/).filter(Boolean)
    : ["--no-sandbox", "--disable-dev-shm-usage", "--disable-setuid-sandbox"];

  return puppeteer.launch({
    headless: true,
    executablePath,
    args,
  });
}

export async function generateDeckPdf(options: GenerateDeckPdfOptions): Promise<GenerateDeckPdfResult> {
  const { html, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  if (process.env.NODE_ENV !== "production" && process.env.FORCE_PDF_FAIL_ONCE === "1") {
    process.env.FORCE_PDF_FAIL_ONCE = "0";
    throw new Error("Forced PDF failure (FORCE_PDF_FAIL_ONCE)");
  }
  const browser = await launchBrowser();
  const start = performance.now();

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
    await page.emulateMediaType("screen");
    await page.setContent(html, { waitUntil: "networkidle0", timeout: timeoutMs });

    await page.evaluate(() => {
      (window as typeof window & { __deckCanvasWatchStart?: number }).__deckCanvasWatchStart =
        typeof performance !== "undefined" ? performance.now() : Date.now();
    });

    const readinessTimeout = Math.max(1000, timeoutMs);
    await page.waitForFunction(
      () => {
        const canvases = Array.from(document.querySelectorAll("canvas"));
        if (canvases.length === 0) {
          return true;
        }

        const chartGlobal = (window as typeof window & { Chart?: unknown }).Chart as
          | undefined
          | {
              getChart?: (canvas: HTMLCanvasElement) => unknown;
            };

        if (chartGlobal) {
          const hasGetChart = typeof chartGlobal.getChart === "function";
          const everyReady = canvases.every((canvas) => {
            if (hasGetChart) {
              try {
                return Boolean(chartGlobal.getChart!(canvas));
              } catch {
                return false;
              }
            }
            // Chart.js sets a private marker on the canvas when hydrated
            return typeof (canvas as HTMLCanvasElement & { _chartjs?: unknown })._chartjs !== "undefined";
          });
          if (everyReady) {
            return true;
          }
        }

        const watchStart = (window as typeof window & { __deckCanvasWatchStart?: number })
          .__deckCanvasWatchStart;
        if (typeof watchStart === "number") {
          const now = typeof performance !== "undefined" ? performance.now() : Date.now();
          if (now - watchStart > 2000) {
            return true;
          }
        }

        return false;
      },
      { timeout: readinessTimeout }
    );

    await new Promise((resolve) => setTimeout(resolve, 300));


    const paginationParams = {
      selectors: SLIDE_SELECTOR_CANDIDATES,
      fallbackSelector: FALLBACK_SELECTOR,
    };

    const paginationResult = await page.evaluate(evaluatePagination, paginationParams);
    const pdfBinary = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
      width: "1920px",
      height: "1080px",
      margin: { top: "0in", right: "0in", bottom: "0in", left: "0in" },
    });

    const pdfBuffer = Buffer.from(pdfBinary);
    const end = performance.now();

    return {
      buffer: pdfBuffer,
      usedSelector: paginationResult.usedSelector,
      slideCount: paginationResult.slideCount,
      renderDurationMs: Math.round(end - start),
    };
  } finally {
    await browser.close();
  }
}

export function getDefaultSlideSelector() {
  return SLIDE_SELECTOR_CANDIDATES[0];
}

export function getFallbackSlideSelector() {
  return FALLBACK_SELECTOR;
}
