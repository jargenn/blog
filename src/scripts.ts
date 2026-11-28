/// <reference lib="dom" />

type Theme = "light" | "dark";

type ReadingPreference = {
  default: string;
  values?: string[];
  validate?: (value: string) => boolean;
  property?: string;
  unit?: string;
  attribute?: string;
};

const CODE_THEMES: Record<Theme, string> = {
  light: "gruvbox-light",
  dark: "gruvbox-dark",
};

const html = document.documentElement;
const reducedMotionPreference = matchMedia("(prefers-reduced-motion: reduce)");
type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};
const transitionDocument = document as ViewTransitionDocument;
const arboriumScript = document.querySelector<HTMLScriptElement>(
  'script[src*="@arborium/arborium"]',
);
const arboriumApi = (globalThis as typeof globalThis & {
  arborium?: { highlightAll?: () => void };
}).arborium;

for (
  const placeholder of document.querySelectorAll<HTMLElement>(
    ".email-address[data-address]",
  )
) {
  const email = [...(placeholder.dataset.address ?? "")].reverse().join("");
  const link = document.createElement("a");
  link.href = `mailto:${email}`;
  link.textContent = email;
  placeholder.replaceChildren(link);
}

function setTheme(theme: Theme) {
  html.dataset.theme = theme;
  const themeToggle = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  if (themeToggle) {
    themeToggle.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
  }

  if (arboriumScript && arboriumApi?.highlightAll) {
    arboriumScript.dataset.theme = CODE_THEMES[theme];
    arboriumApi.highlightAll();
    applyCodeLineHighlights();
  }
}

const readingPreferences: Record<string, ReadingPreference> = {
  lineHeight: {
    default: "1.8",
    validate: (value) => {
      const lineHeight = Number(value);
      return Number.isFinite(lineHeight) && lineHeight >= 1 && lineHeight <= 3;
    },
    property: "--text-line-height",
  },
  fontSize: {
    default: "1.1",
    validate: (value) => {
      const fontSize = Number(value);
      return Number.isFinite(fontSize) && fontSize >= 0.8 && fontSize <= 1.6;
    },
    property: "--text-font-size",
    unit: "rem",
  },
  font: {
    default: "et-book",
    values: ["et-book", "cabin", "atkinson", "system"],
    attribute: "data-reading-font",
  },
  contrast: {
    default: "off",
    values: ["off", "on"],
    attribute: "data-heavy-contrast",
  },
  animations: {
    default: reducedMotionPreference.matches ? "off" : "on",
    values: ["on", "off"],
    attribute: "data-animations",
  },
};
const preferenceKey = "reading-preferences";
const preferenceControls = document.querySelectorAll<
  HTMLInputElement | HTMLSelectElement | HTMLButtonElement
>(
  "[data-reading-preference]",
);

function applyReadingPreference(name: string, value: string) {
  const preference = readingPreferences[name];
  if (!preference) return;
  if (preference.values && !preference.values.includes(value)) return;
  if (preference.validate && !preference.validate(value)) return;

  if (preference.property) {
    html.style.setProperty(preference.property, `${value}${preference.unit ?? ""}`);
  }
  if (preference.attribute) {
    html.setAttribute(preference.attribute, value);
  }
  for (const control of preferenceControls) {
    if (control.dataset.readingPreference !== name) continue;
    if (control instanceof HTMLButtonElement) {
      if (control.getAttribute("role") === "switch") {
        control.setAttribute("aria-checked", value === "on" ? "true" : "false");
      } else {
        control.setAttribute("aria-pressed", value === "on" ? "true" : "false");
      }
    } else if (
      control instanceof HTMLInputElement && control.type === "checkbox"
    ) {
      control.checked = value === "on";
    } else {
      control.value = value;
    }
  }
  for (const display of document.querySelectorAll<HTMLOutputElement>(
    `[data-reading-display="${name}"]`,
  )) {
    display.value = name === "fontSize" ? `${value}rem` : value;
    display.textContent = display.value;
  }
}

let savedPreferences: Record<string, string> = {};
try {
  const stored = JSON.parse(localStorage.getItem(preferenceKey) ?? "{}");
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    savedPreferences = stored as Record<string, string>;
  }
} catch {
  // Ignore unavailable storage or invalid saved data and use site defaults.
}
for (const [name, preference] of Object.entries(readingPreferences)) {
  const saved = savedPreferences[name];
  const isValid = preference.values
    ? saved !== undefined && preference.values.includes(saved)
    : saved !== undefined && (preference.validate?.(saved) ?? true);
  const value = isValid ? saved : preference.default;
  applyReadingPreference(name, value);
}

reducedMotionPreference.addEventListener("change", (event) => {
  const systemDefault = event.matches ? "off" : "on";
  readingPreferences.animations.default = systemDefault;
  const hasSavedChoice = ["on", "off"].includes(
    savedPreferences.animations ?? "",
  );
  if (!hasSavedChoice) {
    applyReadingPreference("animations", systemDefault);
  }
});

for (const control of preferenceControls) {
  const savePreference = (name: string | undefined, value: string) => {
    if (!name) return;
    const preference = readingPreferences[name];
    if (!preference) return;
    if (preference.values && !preference.values.includes(value)) return;
    if (preference.validate && !preference.validate(value)) return;
    const apply = () => applyReadingPreference(name, value);
    const transition = name === "font" && html.dataset.animations !== "off"
      ? transitionDocument.startViewTransition
      : undefined;
    if (transition) {
      try {
        const viewTransition = transition.call(transitionDocument, () => {
          html.dataset.preferenceTransition = "font";
          apply();
        });
        const cleanup = () => {
          delete html.dataset.preferenceTransition;
        };
        void viewTransition.finished.then(cleanup, cleanup);
      } catch {
        delete html.dataset.preferenceTransition;
        apply();
      }
    } else {
      apply();
    }
    try {
      savedPreferences[name] = value;
      localStorage.setItem(preferenceKey, JSON.stringify(savedPreferences));
    } catch {
      // The controls still work for this page when storage is unavailable.
    }
  };

  const name = control.dataset.readingPreference;
  if (control instanceof HTMLButtonElement) {
    control.addEventListener("click", () => {
      const stateAttribute = control.getAttribute("role") === "switch"
        ? "aria-checked"
        : "aria-pressed";
      const value = control.getAttribute(stateAttribute) === "true"
        ? "off"
        : "on";
      savePreference(name, value);
    });
  } else {
    const update = () => {
      savePreference(name, control.value);
    };
    const eventName = control instanceof HTMLInputElement &&
        control.type === "range"
      ? "input"
      : "change";
    control.addEventListener(eventName, update);
  }
}

document.querySelector(".reading-preferences-reset")?.addEventListener(
  "click",
  () => {
    savedPreferences = {};
    for (const [name, preference] of Object.entries(readingPreferences)) {
      applyReadingPreference(name, preference.default);
    }
    try {
      localStorage.removeItem(preferenceKey);
    } catch {
      // The defaults still apply for this page when storage is unavailable.
    }
  },
);

function applyCodeLineHighlights() {
  for (
    const figure of document.querySelectorAll<HTMLElement>(
      ".code-block[data-highlight-lines]",
    )
  ) {
    const code = figure.querySelector<HTMLElement>("pre code");
    if (!code) continue;
    const ranges: [number, number][] = (figure.dataset.highlightLines ?? "")
      .split(",")
      .map((part) => {
        const [start, end = start] = part.split("-").map(Number);
        return [start, end];
      });
    const lineHeight = Number.parseFloat(getComputedStyle(code).lineHeight) ||
      19.2;
    const lineCount = Math.max(
      1,
      code.textContent.replace(/\n$/, "").split("\n").length,
    );
    const stops = [];
    for (let index = 0; index < lineCount; index++) {
      const color = ranges.some(([start, end]) =>
          index + 1 >= start && index + 1 <= end
        )
        ? "color-mix(in srgb, #FFD54F 28%, transparent)"
        : "transparent";
      stops.push(
        `${color} ${index * lineHeight}px`,
        `${color} ${(index + 1) * lineHeight}px`,
      );
    }
    code.style.backgroundImage = `linear-gradient(to bottom, ${
      stops.join(", ")
    })`;
    code.style.backgroundSize = `100% ${lineCount * lineHeight}px`;
    code.style.backgroundRepeat = "no-repeat";
  }
}

const scrambleAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
let scrambleFrame = 0;
let scrambleNodes: { node: Text; original: string }[] = [];

function stopTextScramble() {
  if (scrambleFrame) cancelAnimationFrame(scrambleFrame);
  for (const entry of scrambleNodes) entry.node.data = entry.original;
  scrambleNodes = [];
  scrambleFrame = 0;
}

function scrambleVisibleText() {
  stopTextScramble();
  if (html.dataset.animations === "off") return;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const entries: {
    node: Text;
    original: string;
    characters: string[];
    positions: number[];
  }[] = [];
  let totalLetters = 0;
  let current = walker.nextNode();
  while (current) {
    const node = current as Text;
    const parent = node.parentElement;
    const original = node.data;
    if (
      parent && original.trim() &&
      !parent.closest(
        "script, style, noscript, textarea, input, select, option, [aria-hidden='true']",
      )
    ) {
      const bounds = parent.getBoundingClientRect();
      const visible = bounds.bottom > 0 && bounds.top < innerHeight &&
        bounds.right > 0 && bounds.left < innerWidth;
      if (visible) {
        const characters = Array.from(original);
        const positions: number[] = [];
        for (let i = 0; i < characters.length; i++) {
          if (/[\p{L}\p{N}]/u.test(characters[i])) {
            positions.push(i);
            totalLetters++;
          }
        }
        if (positions.length) {
          entries.push({ node, original, characters, positions });
        }
      }
    }
    current = walker.nextNode();
  }
  if (!totalLetters) return;

  scrambleNodes = entries.map(({ node, original }) => ({ node, original }));
  let ordinal = 0;
  const settlesAt = new Map<Text, number[]>();
  for (const entry of entries) {
    settlesAt.set(
      entry.node,
      entry.positions.map(() => {
        const progress = ordinal++ / Math.max(totalLetters - 1, 1);
        return 140 + progress * 380;
      }),
    );
  }

  const start = performance.now();
  const animate = (now: number) => {
    const elapsed = now - start;
    let unsettled = false;
    for (const entry of entries) {
      let letterIndex = 0;
      const deadlines = settlesAt.get(entry.node)!;
      entry.node.data = entry.characters.map((character, index) => {
        if (!/[\p{L}\p{N}]/u.test(character)) return character;
        const deadline = deadlines[letterIndex++];
        if (elapsed >= deadline) return character;
        unsettled = true;
        return scrambleAlphabet[
          Math.floor(Math.random() * scrambleAlphabet.length)
        ];
      }).join("");
    }
    if (unsettled) {
      scrambleFrame = requestAnimationFrame(animate);
    } else {
      stopTextScramble();
    }
  };
  scrambleFrame = requestAnimationFrame(animate);
}

// Arborium may finish replacing the code contents after highlightAll returns.
// Reapply the marker when its line spans are inserted or replaced.
new MutationObserver(applyCodeLineHighlights).observe(document.body, {
  childList: true,
  subtree: true,
});

const systemTheme = matchMedia("(prefers-color-scheme: dark)");
function updateThemeLabel() {
  const nextMode = systemTheme.matches ? "light" : "dark";
  const toggle = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (!toggle) return;
  toggle.setAttribute("aria-label", `Switch to ${nextMode} mode`);
  const label = toggle.querySelector("[data-theme-toggle-label]");
  if (label) label.textContent = `${nextMode[0].toUpperCase()}${nextMode.slice(1)} mode`;
}

let savedTheme: Theme | null = null;
try {
  const storedTheme = localStorage.getItem("reading-theme");
  if (storedTheme === "light" || storedTheme === "dark") {
    savedTheme = storedTheme;
  }
} catch {
  // Use the system theme when storage is unavailable.
}
systemTheme.addEventListener(
  "change",
  (e) => {
    updateThemeLabel();
    if (!savedTheme) {
      setTheme(e.matches ? "dark" : "light");
      scrambleVisibleText();
    }
  },
);
updateThemeLabel();
setTheme(savedTheme ?? (systemTheme.matches ? "dark" : "light"));
document.querySelector<HTMLButtonElement>("[data-theme-toggle]")
  ?.addEventListener("click", () => {
    stopTextScramble();
    const theme: Theme = html.dataset.theme === "dark" ? "light" : "dark";
    savedTheme = theme;
    const transition = html.dataset.animations === "off"
      ? undefined
      : transitionDocument.startViewTransition;
    if (transition) {
      html.dataset.themeTransition = "on";
      const themeWave = document.querySelector<HTMLElement>(
        ".theme-wave-overlay",
      );
      const viewTransition = transition.call(transitionDocument, () => {
        setTheme(theme);
        themeWave?.classList.add("is-active");
      });
      const cleanup = () => {
        themeWave?.classList.remove("is-active");
        delete html.dataset.themeTransition;
        scrambleVisibleText();
      };
      void viewTransition.finished.then(cleanup, cleanup);
    } else {
      setTheme(theme);
      scrambleVisibleText();
    }
    try {
      localStorage.setItem("reading-theme", theme);
    } catch {
      // The selected theme still applies for this page.
    }
  });

// :active is not guaranteed to repaint before a link navigates. Load the
// cursor up front and own the pressed state for the whole pointer gesture.
const currentScript = document.currentScript;
const assetBase = new URL(
  ".",
  currentScript instanceof HTMLScriptElement
    ? currentScript.src
    : location.href,
);
for (const name of ["Cursor.cur", "Hand.cur", "Hand-pressed.cur"]) {
  const cursor = new Image();
  cursor.src = new URL(name, assetBase).href;
}

function clearPressedCursor() {
  html.classList.remove("is-pressing");
}

document.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  const target = event.target;
  if (target instanceof Element && target.closest("a[href]")) {
    html.classList.add("is-pressing");
  }
});

// Lightbox for content images: click to view at full size, with caption.
const lightbox = document.createElement("div");
lightbox.className = "lightbox";
lightbox.hidden = true;
lightbox.innerHTML =
  '<img alt=""><figcaption class="lightbox-caption"></figcaption>';
const lightboxImg = lightbox.querySelector<HTMLImageElement>("img")!;
const lightboxCaption = lightbox.querySelector<HTMLElement>(
  ".lightbox-caption",
)!;
document.body.appendChild(lightbox);

function openLightbox(img: HTMLImageElement) {
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  const caption = img.closest("figure")?.querySelector("figcaption");
  lightboxCaption.textContent = caption?.textContent?.trim() ?? "";
  lightboxCaption.hidden = !caption;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = "";
  document.body.style.overflow = "";
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const copyButton = target.closest(".code-copy");
  if (copyButton) {
    const code = copyButton.closest(".code-block")?.querySelector("pre code");
    if (code) {
      navigator.clipboard.writeText(code.textContent ?? "").then(() => {
        copyButton.textContent = "Copied!";
        copyButton.setAttribute("aria-label", "Code copied");
        setTimeout(() => {
          copyButton.textContent = "Copy";
          copyButton.setAttribute("aria-label", "Copy code");
        }, 1500);
      });
    }
    return;
  }

  if (!lightbox.hidden) {
    closeLightbox();
    return;
  }
  const img = target.closest<HTMLImageElement>("img[data-kind='media']");
  if (img) {
    event.preventDefault();
    openLightbox(img);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
});

document.addEventListener("pointerup", clearPressedCursor);
document.addEventListener("pointercancel", clearPressedCursor);
globalThis.addEventListener("blur", clearPressedCursor);
document.addEventListener("visibilitychange", clearPressedCursor);
