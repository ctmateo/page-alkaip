import { dynamicChangesExpand } from "./utils/dynamic-expand.js";

const params = new URLSearchParams(window.location.search);
let currentPage = params.get("lang");
let lastClickedId = null;
const LANG_PATHS = {
  ES: "/langs/es_ES.json",
  EN: "/langs/en_EN.json",
};
window.currentLang = currentPage || "EN";
console.log("lang path", currentPage);

let scrollPos = 0;

dynamicChangesExpand();

function eventListener() {
  document.addEventListener("click", (event) => {
    const el = event.target;

    if (!el || (!el.id && !el.dataset)) return;

    if (el.dataset.expandable === "true") {
      /*       lastClickedId = el.id;
      setTimeout(() => {
        goToRoute(
          "expand",
          "products",
          lastClickedId,
          window.currentLang,
          scrollPos
        );
      }, 300); */
      return;
    }

    if (el.dataset.autoScroll === "true" && el.dataset.route) {
      const routeSelector = el.dataset.route;
      const section = document.querySelector(routeSelector);
      const path = window.location.pathname;

      const isHome = path === "/" || path.endsWith("index.html");

      if (isHome) {
        if (section) {
          const url = new URL(window.location.href);
          url.searchParams.set("lang", window.currentLang);
          window.history.replaceState({}, "", url.toString());

          section.scrollIntoView({ behavior: "smooth" });
        } else {
          console.warn("ERROR DE ROUTER:", routeSelector);
        }
        return;
      }

      localStorage.setItem("scrollToSection", routeSelector);

      window.location.href = `/index.html?lang=${window.currentLang}`;
      return;
    }

    if (el.dataset.openDialog === "true") {
      dialogRecycle(
        el.dataset.title || "",
        el.dataset.img || "",
        el.dataset.description || "",
        el.dataset.nameBtn || "Aceptar",
        parseInt(el.dataset.numberBtn) || 2,
      );
      return;
    }

    if (el.id) {
      lastClickedId = el.id;
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const routeSelector = localStorage.getItem("scrollToSection");
  if (routeSelector) {
    const target = document.querySelector(routeSelector);

    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }

    localStorage.removeItem("scrollToSection");
  }
});

eventListener();
let translationsCache = {};
let translations = {};

function dialogRecycle() {
  const siteKey = "6Ld_cwosAAAAAJjqbmThGS63WWFVJ9hkkbCL5aNJ";

  if (document.querySelector(".dialog")) return;

  function loadRecaptchaScript(callback) {
    if (window.grecaptcha) {
      callback();
      return;
    }
    const script = document.createElement("script");
    script.id = "recaptcha-script";
    script.src =
      "https://www.google.com/recaptcha/api.js?onload=onRecaptchaReady&render=explicit";
    script.async = true;
    script.defer = true;
    window.onRecaptchaReady = callback;
    document.body.appendChild(script);
  }

  const dialog = document.createElement("div");
  dialog.classList.add("dialog");

  const overlay = document.createElement("div");
  overlay.classList.add("dialog-overlay");
  overlay.addEventListener("click", () => dialog.remove());

  const content = document.createElement("div");
  content.classList.add("dialog-content");

  const title = document.createElement("h3");
  title.id = "title-dialog";
  title.classList.add("title-dialog");
  title.textContent = "Contáctanos";
  title.setAttribute("translate-text", "");

  const form = document.createElement("form");
  form.innerHTML = `
    <button type="button" id="cancel-btn"><img src="/icons/close.svg" alt="Cerrar" /></button>
    <div id="align-inpt">
      <div class="open-boxes">
        <div onclick="openGmail()" class="op-box"><img src="/images/google.png" alt="gmail"/> <span id="btn-text">Gmail</span></div>
        <div onclick="openOutlook()" class="op-box"><img src="/images/outlook.svg" alt="hotmail"/><span id="btn-text">Outlook</span></div>
      </div>
      <div class="flex-s1">
        <div class="horizontal-line"></div>
          <span id="id-or" translate-text></span>
        <div class="horizontal-line"></div>
      </div>
      <div class="flex">
        <div id="input-wrap">        
          <input value="info@alkaip.com" type="text" id ="email" name="inputname" readonly/>
          <button type="button" onclick="copyEmail()" id="btn-copy" translate-text></button>
        </div>
      </div>
      
    </div>
  `;

  const subt = document.createElement("p");
  subt.id = "subt-dialog";
  subt.classList.add("subt-dialog");
  subt.setAttribute("translate-text", "");
  subt.textContent =
    "Nuestro equipo de relaciones está listo para atenderte. Puedes solicitar información sobre precios, resolver tus dudas o programar una demostración personalizada.";

  const address = document.createElement("p");
  address.classList.add("subt-dialog");
  address.textContent =
    "Address: 2200 N Commerce Pkwy. Suite 200. Weston, FL 33326, USA - Phone: +1 (954) 372-0969";
  address.id = "ctc_bottom";
  address.setAttribute("translate-text", "");
  address.style.display = "flex";
  address.style.justifyContent = "center";

  content.append(title, subt, form, address);
  dialog.append(overlay, content);
  document.body.appendChild(dialog);

  window.translatePage(window.currentLang);

  const status = document.getElementById("status");
  const subBtn = document.getElementById("sub-btn");
  const email = "info@alkaip.com";
  const btnCopied = document.getElementById("btn-copy");

  form
    .querySelector("#cancel-btn")
    .addEventListener("click", () => dialog.remove());

  window.openGmail = function () {
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`;
    window.open(url, "_blank");
  };

  window.openOutlook = function () {
    const url = `https://outlook.live.com/mail/0/deeplink/compose?to=${email}`;
    window.open(url, "_blank");
  };

  window.copyEmail = function (e) {
    if (e) e.preventDefault();
    const btnCopied = document.getElementById("btn-copy");

    navigator.clipboard
      .writeText(email)
      .then(() => {
        const textSection = findTranslationByKey(translations, "id-copied");
        btnCopied.textContent = textSection;
        setTimeout(() => {
          const textSection = findTranslationByKey(translations, "btn-copy");
          btnCopied.textContent = textSection;
        }, 900);
      })
  };

  /*  loadRecaptchaScript(() => {
    const captchaDiv = document.getElementById("captcha-container");
    if (!captchaDiv.hasAttribute("data-rendered")) {
      grecaptcha.render("captcha-container", { sitekey: siteKey });
      captchaDiv.setAttribute("data-rendered", "true");
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const captchaResponse = grecaptcha.getResponse();
    if (!captchaResponse) {
      status.textContent = "Por favor completa el CAPTCHA";
      return;
    }

    const formData = new FormData(form);
    formData.append("g-recaptcha-response", captchaResponse);

    console.log("info", formData);

    fetch("http://localhost:3001/contact-form", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "ok") {
          status.textContent = "Formulario enviado correctamente!";
          form.reset();
          grecaptcha.reset();
        } else {
          status.textContent = "Error al enviar: " + data.message;
        }
      })
      .catch((err) => {
        status.textContent = "Error inesperado al enviar formulario.";
        console.error(err);
      });
  }); */
}

window.translatePage = async function translatePage(lang = window.currentLang) {
  window.currentLang = lang;

  const selectorlang = document.querySelector(".select-lang");
  if (selectorlang) {
    selectorlang.id = lang === "ES" ? "es" : "en";
  }

  try {
    translations = translationsCache[lang];

    if (!translations) {
      const path = LANG_PATHS[lang];
      if (!path) {
        console.error("Idioma no disponible:", lang);
        return;
      }

      const response = await fetch(path);
      const jsonData = await response.json();

      translations = structuredClone(jsonData);
      dynamicChangesExpand();
      translationsCache[lang] = translations;
      setTimeout(() => {
        if (window.initSMSCarousel) window.initSMSCarousel();
      }, 300);
    }

    const voiceSection = translations?.["voice-section"];
    const cardsData = voiceSection?.["scroller-cards-voice"];

    if (window.generarCards && cardsData) {
      const arrayContent = Object.keys(cardsData.titles).map((key, i) => ({
        title: cardsData.titles[key],
        img: cardsData.images[`img${i + 1}`],
        description: cardsData.desc[`desc${i + 1}`],
      }));

      generarCards(arrayContent);
      changeNumberFast();
    }

    const elements = document.querySelectorAll("[translate-text]");

    elements.forEach((el) => {
      const key = el.getAttribute("translate-text") || el.id;

      const textSection = findTranslationByKey(translations, key);
      if (!textSection) {
        console.warn("No existe traducción para:", key);
        return;
      }

      if (key === "change-text-voice" || key === "number-callers") {
        displazeVerticalTextWithData(textSection, el);
        return;
      }

      if (key === "change-text-sms") {
        setTimeout(() => displazeVerticalTextWithData(textSection, el), 800);
        return;
      }

      if ("placeholder" in el) {
        el.placeholder = textSection;
        return;
      }

      if (el.tagName === "IMG" && el.hasAttribute("alt")) {
        el.alt = textSection;
        return;
      }

      if (el.hasAttribute("title")) {
        el.title = textSection;
      }

      el.textContent = textSection;
    });
  } catch (error) {
    console.error("Error cargando JSON/Lang:", error);
  }
};

window.clicktranslatePage = async function (lang) {
  if (lang === window.currentLang) return;

  const overlay = document.querySelector(".overlay-lang");
  if (overlay) {
    overlay.classList.add("active");
    setTimeout(() => overlay.classList.remove("active"), 1300);
  }

  window.currentLang = lang;
  localStorage.setItem("dynamicLang", window.currentLang);
  dynamicChangesExpand();

  if (window.translationsCache) {
    delete translationsCache[lang]?.["events-section"]?.["card-videos"];
  }

  if (window.location.pathname.includes("about-us.html")) {
    await updateAboutLanguage(lang);
  } else {
    await translatePage(lang);
  }

  const url = new URL(window.location.href);
  url.searchParams.set("lang", lang);
  window.history.replaceState({}, "", url);

  window.dispatchEvent(new CustomEvent("langChange", { detail: lang }));
};

function displazeVerticalTextWithData(sectionData, element) {
  if (element._displazeTimeout) {
    clearTimeout(element._displazeTimeout);
    element._displazeTimeout = null;
  }

  element.innerHTML = "";

  const textArray =
    typeof sectionData === "object"
      ? Object.values(sectionData)
      : [sectionData];

  if (textArray.length === 0) return;

  let index = 0;
  const lastIndex = textArray.length - 1;
  const id = element.id;

  const SPEED_MAP = {
    "number-callers": 1400,
    "change-text-voice": 2000,
    "change-text-sms": 2000,
  };

  const intervalTime = SPEED_MAP[id] ?? 2500;
  const removalDelay = Math.min(
    600,
    Math.max(80, Math.floor(intervalTime / 2)),
  );
  const tag = id === "number-callers" ? "h2" : "span";

  const firstEl = document.createElement(tag);
  firstEl.textContent = textArray[index];
  firstEl.classList.add("active");
  element.appendChild(firstEl);

  if (textArray.length <= 1) return;

  const loop = () => {
    const oldEl = element.querySelector(tag);
    if (oldEl)
      oldEl.classList.replace(
        "active",
        id === "number-callers" ? "fade" : "exit",
      );

    if (id === "number-callers") {
      if (index < lastIndex) index++;
      else return;
    } else {
      index = (index + 1) % textArray.length;
    }

    const newEl = document.createElement(tag);
    newEl.textContent = textArray[index];
    element.appendChild(newEl);

    requestAnimationFrame(() => newEl.classList.add("active"));

    setTimeout(() => oldEl?.remove(), removalDelay);

    if (!(id === "number-callers" && index === lastIndex)) {
      element._displazeTimeout = setTimeout(loop, intervalTime);
    }
  };

  element._displazeTimeout = setTimeout(loop, intervalTime);
}

function findTranslationByKey(obj, key) {
  for (const prop in obj) {
    if (prop === key) return obj[prop];
    if (typeof obj[prop] === "object" && obj[prop] !== null) {
      const found = findTranslationByKey(obj[prop], key);
      if (found) return found;
    }
  }
  return null;
}

translatePage(window.currentLang);

async function changeNumberFast() {
  const element = document.getElementById("number");
  if (!element) return;

  let i = 0;
  let h1 = element.querySelector("h1");

  if (!h1) {
    h1 = document.createElement("h1");
    h1.classList.add("enter");
    h1.style.fontSize = "48px";
    h1.textContent = `+${i}`;
    element.innerHTML = "";
    element.appendChild(h1);
  } else {
    h1.classList.add("enter");
    h1.textContent = `+${i}`;
  }

  const interval = setInterval(() => {
    i++;
    h1.classList.remove("enter");
    h1.classList.add("exit");

    setTimeout(() => {
      h1.textContent = `+${i}`;
      h1.classList.remove("exit");
      void h1.offsetWidth;
      h1.classList.add("enter");
    }, 10);

    if (i >= 100) clearInterval(interval);
  }, 30);
}

async function getImagesCarousel() {
  if (!translationsCache[window.currentLang]) {
    await window.translatePage(window.currentLang);
  }

  const lang = window.currentLang;

  const arrayImages =
    translationsCache[lang]?.["events-section"]?.["card-videos"] || {};

  return arrayImages;
}

(async function () {
  if (!document.querySelector(".vr-carousel")) return;

  const vrCarousel = document.querySelector(".vr-carousel");
  const carousel = document.querySelector(".carousel");
  const cards = document.querySelectorAll(".card");

  if (!vrCarousel || !carousel || cards.length === 0) {
    console.log("Faltan elementos del carrusel");
    return;
  }

  const total = cards.length;
  const radius = 900;
  let angle = 0;
  let isDragging = false;
  let startX = 0;
  let snapping = false;
  let lastActive = -1;

  const imagesObj = await getImagesCarousel();
  const urls = Object.values(imagesObj || {});

  cards.forEach((card, index) => {
    if (!card.querySelector(".content-card-vr")) {
      const content = document.createElement("div");
      content.className = "content-card-vr";

      const imageContainer = document.createElement("div");
      imageContainer.className = "image-vr-carousel";
      if (urls[index])
        imageContainer.style.backgroundImage = `url('${urls[index]}')`;
      imageContainer.style.backgroundSize = "cover";
      imageContainer.style.backgroundRepeat = "no-repeat";

      const info = document.createElement("div");
      info.className = "info-card-vr";

      const h3 = document.createElement("h3");
      h3.id = `vr-title-${index}`;
      h3.setAttribute("translate-text", "");

      const span = document.createElement("span");
      span.id = `vr-subt-${index}`;
      span.setAttribute("translate-text", "");

      info.appendChild(h3);
      info.appendChild(span);

      content.appendChild(imageContainer);
      content.appendChild(info);
      card.appendChild(content);
    }
  });

  const TWO_PI = Math.PI * 2;
  const segment = TWO_PI / total;

  function norm(a) {
    return ((a % TWO_PI) + TWO_PI) % TWO_PI;
  }

  function getCenterIndex() {
    const nAngle = norm(angle);
    let bestIndex = 0;
    let bestDiff = Infinity;

    for (let i = 0; i < total; i++) {
      const theta = i * segment + nAngle;
      const thetaNorm = ((theta + Math.PI) % TWO_PI) - Math.PI;
      const diffToPi = Math.abs(
        Math.PI - (thetaNorm >= 0 ? thetaNorm : thetaNorm + TWO_PI),
      );
      const t = norm(i * segment + nAngle);
      let d = Math.abs(((Math.PI - t + Math.PI) % TWO_PI) - Math.PI);
      if (d < bestDiff) {
        bestDiff = d;
        bestIndex = i;
      }
    }
    return bestIndex;
  }

  function markCenterCard() {
    const center = getCenterIndex();
    if (center === lastActive) return;
    lastActive = center;
    cards.forEach((c, i) => c.classList.toggle("active-card", i === center));
  }

  function snapToCenter() {
    if (snapping) return;
    snapping = true;

    const targetIndex = getCenterIndex();
    const baseTarget = Math.PI - targetIndex * segment;

    const k = Math.round((angle - baseTarget) / TWO_PI);
    let target = baseTarget + k * TWO_PI;

    function animate() {
      if (!snapping) return;
      let diff = target - angle;
      diff = ((diff + Math.PI) % TWO_PI) - Math.PI;

      if (Math.abs(diff) < 0.0004) {
        angle = target;
        snapping = false;
        return;
      }

      angle += diff * 0.12;
      requestAnimationFrame(animate);
    }

    animate();
  }

  function updateCarousel() {
    const displayAngle = norm(angle);
    for (let i = 0; i < total; i++) {
      const theta = i * segment + displayAngle;
      const x = Math.sin(theta) * radius;
      const z = Math.cos(theta) * radius;

      cards[i].style.transform =
        `translateX(${x}px) translateZ(${z}px) rotateY(${theta + Math.PI}rad)`;
      const inner = cards[i].firstChild;
      if (inner) inner.style.transform = "rotateY(180deg)";

      cards[i].style.opacity = z > 0 ? 0 : 1;
      cards[i].style.pointerEvents = z > 0 ? "none" : "auto";
    }

    markCenterCard();
    requestAnimationFrame(updateCarousel);
  }

  vrCarousel.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    isDragging = true;
    startX = e.clientX;
    snapping = false;
    try {
      vrCarousel.setPointerCapture(e.pointerId);
    } catch {}
    vrCarousel.style.cursor = "grabbing";
    e.preventDefault();
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    startX = e.clientX;
    angle -= dx * 0.0007;
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      vrCarousel.releasePointerCapture(e.pointerId);
    } catch {}
    vrCarousel.style.cursor = "grab";
    requestAnimationFrame(() => snapToCenter());
  });

  vrCarousel.addEventListener("dragstart", (e) => e.preventDefault());

  vrCarousel.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        isDragging = true;
        startX = e.touches[0].clientX;
        snapping = false;
      }
    },
    { passive: false },
  );

  vrCarousel.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging) return;
      const dx = e.touches[0].clientX - startX;
      startX = e.touches[0].clientX;
      angle += dx * 0.0008;
      e.preventDefault();
    },
    { passive: false },
  );

  vrCarousel.addEventListener("touchend", () => {
    if (!isDragging) return;
    isDragging = false;
    requestAnimationFrame(() => snapToCenter());
  });

  vrCarousel.style.cursor = "grab";
  updateCarousel();
})();

window.useRouteDropdown = function (index) {
  const isAbout = window.location.pathname.includes("about-us.html");

  localStorage.setItem("aboutSnapIndex", index);

  if (!isAbout) {
    window.location.href = `/pages/about-us.html?lang=${window.currentLang}`;
    return;
  }

  scrollToAboutSection(index);
};

document.addEventListener("click", (e) => {
  const el = e.target.closest(".item-drop");

  if (!el || !el.dataset.index) return;

  const index = el.dataset.index;
  useRouteDropdown(index);
});

function waitMouseScroller() {
  const scrollIndicator = document.getElementById("mouseScroll");
  if (!scrollIndicator) return;

  setTimeout(() => scrollIndicator.classList.add("show"), 15000);

  function onScroll() {
    if (window.scrollY > 50) {
      scrollIndicator.style.opacity = "0";
      setTimeout(() => (scrollIndicator.style.display = "none"), 600);

      scrollPos = window.scrollY;

      window.removeEventListener("scroll", onScroll);
    }
  }

  window.addEventListener("scroll", onScroll);
}

waitMouseScroller();

window.initSMSCarousel = function () {
  const wrapper = document.getElementById("cardsWrapper");
  if (!wrapper) return;
  if (wrapper.dataset.smsInit === "1") return;
  wrapper.dataset.smsInit = "1";

  const lang = (window.currentLang || "EN").toUpperCase();
  const images = translationsCache[lang]?.["sms-section"]?.cards?.images;

  const originalCards = Array.from(wrapper.querySelectorAll(".card-mov-right"));
  if (!originalCards.length) {
    console.warn(
      "No se encontraron elementos .card-mov-right dentro de #cardsWrapper",
    );
    return;
  }

  if (images && Object.keys(images).length) {
    originalCards.forEach((card, i) => {
      const id = card.id || "";
      let imgUrl;

      const match = id.match(/sms-cd-(\d+)/i);
      if (match) {
        const n = match[1];
        imgUrl = images[`img${n}`];
      }

      if (!imgUrl) {
        const keys = Object.keys(images);
        const key = keys[i % keys.length];
        imgUrl = images[key];
      }

      if (imgUrl) {
        card.style.backgroundImage = `url('${imgUrl}')`;
        card.style.backgroundSize = "cover";
        card.style.backgroundPosition = "center";
        card.style.backgroundRepeat = "no-repeat";
      } else {
        console.warn("No image found for card", card, "index", i);
      }
    });
  } else {
    console.warn(
      "No images found in translations for sms-section.cards.images for lang",
      lang,
    );
  }

  const cloneStart = originalCards.map((c) => c.cloneNode(true));
  const cloneEnd = originalCards.map((c) => c.cloneNode(true));
  wrapper.prepend(...cloneStart);
  wrapper.append(...cloneEnd);

  const sectionWidth = wrapper.scrollWidth / 3;
  wrapper.scrollLeft = sectionWidth;

  let isDown = false;
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;
  let dragStartTime = 0;
  const cardWidth = originalCards[0].offsetWidth + 30;

  const getPointerX = (e) =>
    (e.touches ? e.touches[0].pageX : e.pageX) -
    wrapper.getBoundingClientRect().left;

  wrapper.addEventListener("mousedown", (e) => {
    isDown = true;
    dragStartTime = Date.now();
    startX = getPointerX(e);
    scrollLeft = wrapper.scrollLeft;
    wrapper.style.cursor = "grabbing";
    isDragging = false;
  });

  wrapper.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = getPointerX(e);
    const walk = (x - startX) * 0.8;
    if (Math.abs(walk) > 5) isDragging = true;
    wrapper.scrollLeft = scrollLeft - walk;
    adjustInfiniteScroll();
  });

  wrapper.addEventListener("mouseup", stopDragging);
  wrapper.addEventListener("mouseleave", stopDragging);

  wrapper.addEventListener("touchstart", (e) => {
    isDown = true;
    dragStartTime = Date.now();
    startX = getPointerX(e);
    scrollLeft = wrapper.scrollLeft;
    isDragging = false;
  });

  wrapper.addEventListener("touchmove", (e) => {
    if (!isDown) return;
    const x = getPointerX(e);
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 5) isDragging = true;
    wrapper.scrollLeft = scrollLeft - walk;
    adjustInfiniteScroll();
  });

  wrapper.addEventListener("touchend", stopDragging);

  wrapper.addEventListener("click", (e) => {
    stopDragging();
  });

  function stopDragging() {
    if (isDown && Date.now() - dragStartTime < 150 && !isDragging) {
      isDragging = false;
    }
    if (isDown) snapToNextCard();
    isDown = false;
    wrapper.style.cursor = "auto";
  }

  function adjustInfiniteScroll() {
    const maxScroll = sectionWidth * 2;
    const minScroll = 2;

    if (wrapper.scrollLeft <= minScroll + 10) {
      wrapper.scrollLeft += sectionWidth;
    } else if (wrapper.scrollLeft >= maxScroll - 10) {
      wrapper.scrollLeft -= sectionWidth;
    }
  }

  function snapToNextCard() {
    const current = wrapper.scrollLeft;
    const next = Math.ceil(current / cardWidth) * cardWidth;
    wrapper.scrollTo({
      left: next,
      behavior: "smooth",
    });
  }
};

function loadSVGMap(url) {
  const container = document.querySelector(".map-container");
  if (!container) return;

  fetch(url)
    .then((res) => res.text())
    .then((svgText) => {
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(svgText, "image/svg+xml");
      const svg = svgDoc.querySelector("svg");
      if (!svg) return;

      container.appendChild(svg);

      initSVGMap(svg, container);
    })
    .catch((err) => console.error("Error cargando SVG:", err));
}

function initSVGMap(svg, container) {
  const countries = [...svg.querySelectorAll("path[id][title]")];
  console.log("this is countries", countries);
  const selectedCountries = ["United States"];

  const selected = countries.filter((c) =>
    selectedCountries.includes(c.getAttribute("title")),
  );

  console.log(
    "Paises seleccionados:",
    selected.map((c) => c.getAttribute("title")),
  );

  let countryNameDiv = container.querySelector("#country-name");
  if (!countryNameDiv) {
    countryNameDiv = document.createElement("div");
    countryNameDiv.id = "country-name";
    Object.assign(countryNameDiv.style, {
      position: "absolute",
      bottom: "50px",
      left: "80px",
      background: "#03a0c9",
      color: "black",
      fontWeight: "450",
      padding: "5px 10px",
      borderRadius: "8px",
      fontSize: "20px",
      pointerEvents: "none",
      zIndex: "1000",
      display: "none",
    });
    container.appendChild(countryNameDiv);
  }

  selected.forEach((country) => {
    country.style.fill = "transparent";
    country.style.stroke = "#ededed55";
    country.style.strokeWidth = "0.4px";
    country.style.pointerEvents = "none";
  });

  countries
    .filter((c) => !selected.includes(c))
    .forEach((country) => {
      country.style.cursor = "pointer";
      country.style.fill = "#5d5d5d";
      country.style.stroke = "#edededff";
      country.style.strokeWidth = "0.4px";
      country.style.pointerEvents = "auto";
      country.style.transition = "fill 0.3s ease";

      country.addEventListener("mouseenter", () => {
        country.style.fill = "#03a0c9";
        country.style.stroke = "#03a0c9";
        const title = country.getAttribute("title");
        countryNameDiv.textContent = title;
        countryNameDiv.style.display = "block";
        console.log("Pais seleccionado:", title);
      });

      country.addEventListener("mouseleave", () => {
        country.style.fill = "#5d5d5d";
        country.style.stroke = "#edededff";
        countryNameDiv.style.display = "none";
      });
    });
}

loadSVGMap("/world-plane/worldFinal.svg");

const masonry = document.getElementById("masonry");
const ALTURA_GRANDE = 374;
const ALTURA_PEQUENA = 374;

if (masonry) {
  const columnas = [];

  for (let i = 0; i < 3; i++) {
    const col = document.createElement("div");
    col.classList.add("columna");
    col.style.display = "flex";
    col.style.flexDirection = "column";
    col.style.flex = "1";
    columnas.push(col);
    masonry.appendChild(col);
  }

  const patronesColumnas = [
    ["pequena", "grande"],
    ["grande", "pequena"],
    ["pequena", "grande"],
  ];

  function limpiarMasonry() {
    columnas.forEach((col) => (col.innerHTML = ""));
  }

  window.generarCards = function (arrayContent) {
    limpiarMasonry();

    let indiceGlobal = 0;

    for (let c = 0; c < 3; c++) {
      const columna = columnas[c];
      const patron = patronesColumnas[c];

      for (let i = 0; i < 2; i++) {
        const tipo = patron[i];
        const altura = tipo === "grande" ? ALTURA_GRANDE : ALTURA_PEQUENA;

        const content = arrayContent[indiceGlobal % arrayContent.length];
        indiceGlobal++;

        const card = document.createElement("div");
        card.classList.add("card");
        card.id = `voice-cd-${indiceGlobal}`;
        card.dataset.expandable = "true";
        card.style.height = `${altura}px`;
        card.style.transition = "opacity 0.5s ease";
        card.style.opacity = "0";

        const imageDiv = document.createElement("div");
        imageDiv.classList.add("card-image");
        imageDiv.style.backgroundImage = `url(${content.img})`;
        imageDiv.style.backgroundSize = "cover";
        imageDiv.style.backgroundPosition = "center";
        imageDiv.style.position = "relative";
        imageDiv.style.pointerEvents = "none";

        const overlay = document.createElement("div");
        overlay.classList.add("overlay");
        overlay.style.position = "absolute";
        overlay.style.pointerEvents = "none";

        const title = document.createElement("h1");
        const titlewrap = document.createElement("div");
        titlewrap.classList.add("wrapper-masonry-content");
        title.classList.add("title-card-scroller");
        titlewrap.textContent = content.title;

        const description = document.createElement("span");
        description.classList.add("desc-masonry");
        description.textContent = content.description;

        title.append(titlewrap, description);

        const btn = document.createElement("button");
        btn.id = "indicator-btn";
        btn.setAttribute("translate-text", "");
        btn.classList.add("expand-btn-global", "over-image");
        btn.textContent = "Select to expand";
        btn.style.position = "absolute";
        btn.style.top = "20px";
        btn.style.right = "20px";
        btn.style.zIndex = "3";
        btn.style.pointerEvents = "auto";

        imageDiv.appendChild(title);
        imageDiv.appendChild(overlay);
        imageDiv.appendChild(btn);

        const contentDiv = document.createElement("div");
        contentDiv.classList.add("card-content");

        card.appendChild(imageDiv);
        card.appendChild(contentDiv);

        columna.appendChild(card);

        requestAnimationFrame(() => (card.style.opacity = "1"));
      }
    }
  };
}

function activeBtnMasonry() {
  const cards = document.querySelectorAll(".card");
  const imagecard = document.querySelectorAll(".card-image");

  cards.forEach((card) => {
    card.addEventListener("mouseenter", (e) => {
      card.classList.add("active");

      e.stopPropagation();
    });
  });

  cards.forEach((card) => {
    card.addEventListener("mouseleave", () => {
      card.classList.remove("active");
    });
  });
}

window.setupDropdowns = function () {
  const dropdowns = document.querySelectorAll(".drop");

  dropdowns.forEach((drop) => {
    let closeTimeout;

    drop.addEventListener("mouseenter", () => {
      const rect = drop.getBoundingClientRect();
      drop.style.setProperty("--offset-left", rect.left + "px");

      clearTimeout(closeTimeout);
      drop.classList.add("active");
    });

    drop.addEventListener("mouseleave", () => {
      closeTimeout = setTimeout(() => {
        drop.classList.remove("active");
      }, 150);
    });
  });
};

window.addEventListener("load", () => {
  const hash = window.location.hash;
  if (hash) {
    const [sectionId, lang] = hash.substring(1).split("_");
    const target = document.querySelector(`#${sectionId}`);

    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }

    if (lang && typeof window.translatePage === "function") {
      window.translatePage(lang);
    }
  }
});

function isReadyDom() {
  const body = document.body;
  const loadingScreen = document.querySelector(".loader-box");

  if (sessionStorage.getItem("loaderShown")) {
    if (loadingScreen) loadingScreen.style.display = "none";
    body.style.overflowY = "auto";
    return;
  }

  body.style.overflowY = "hidden";

  if (document.readyState === "complete") {
    setTimeout(() => {
      if (loadingScreen) {
        loadingScreen.style.opacity = "0";

        setTimeout(() => {
          loadingScreen.style.display = "none";
        }, 1500);
      }

      body.style.overflowY = "auto";

      sessionStorage.setItem("loaderShown", "true");
    }, 8000);
  }
}

window.addEventListener("load", isReadyDom);

document.addEventListener("DOMContentLoaded", activeBtnMasonry);
document.addEventListener("DOMContentLoaded", setupDropdowns);
window.addEventListener("load", setupDropdowns);

const containerTitles = document.getElementById("containerTitles");
const mainDesc = document.getElementById("mainDesc");
const snapAreas = document.querySelectorAll(".snap-area");

let titlesArray = [];
let descArray = [];

const langFromURL = params.get("lang");

if (langFromURL) {
  window.currentLang = langFromURL.toUpperCase();
}

async function initAboutSection() {
  if (!translationsCache[window.currentLang]) {
    await window.translatePage(window.currentLang);
  }

  containerTitles.innerHTML = "";

  const langData = translationsCache[window.currentLang];
  if (!langData || !langData["about-section"]) {
    console.error("No existe 'about-section' en los langs");
    return;
  }

  const about = langData["about-section"];

  titlesArray = Object.entries(about.titles);
  descArray = Object.entries(about.descriptions);

  titlesArray.forEach(([key, value], i) => {
    const el = document.createElement("div");
    el.classList.add("changing-title");
    el.dataset.index = i;
    el.id = `title-about-${i}`;
    el.setAttribute("translate-text", key);
    el.textContent = value;
    containerTitles.appendChild(el);

    el.addEventListener("click", () => {
      updateContent(i);
      const targetArea = snapAreas[i];
      if (targetArea) {
        targetArea.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  setupObserver();
  updateContent(0);
}

function updateContent(index) {
  const smallTitles = document.querySelectorAll(".changing-title");

  smallTitles.forEach((t) => t.classList.remove("active"));
  smallTitles[index].classList.add("active");

  const [key, value] = descArray[index];
  mainDesc.id = key;
  mainDesc.setAttribute("translate-text", key);
  mainDesc.textContent = value;
}

function setupObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.dataset.index);
          updateContent(index);
        }
      });
    },
    { threshold: 0.55 },
  );

  snapAreas.forEach((area, i) => {
    area.dataset.index = i;
    observer.observe(area);
  });
}

window.updateAboutLanguage = async function (lang) {
  window.currentLang = lang;

  await translatePage(lang);

  await initAboutSection();
};

window.translatePage(window.currentLang);

if (window.location.pathname.includes("about-us")) {
  initAboutSection().then(scrollToInitialSnap);

  async function scrollToInitialSnap() {
    const savedIndex = localStorage.getItem("aboutSnapIndex");
    if (!savedIndex) return;

    const index = parseInt(savedIndex);
    const target = document.querySelector(`.snap-area[data-index="${index}"]`);

    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      updateContent(index);
    }

    localStorage.removeItem("aboutSnapIndex");
  }
}

const email = "info@alkaip.com";

function scrollToAboutSection(index) {
  const sections = [".mission-vision", ".strengths", ".choose-us"];

  const selector = sections[index];
  const target = document.querySelector(selector);

  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
}
