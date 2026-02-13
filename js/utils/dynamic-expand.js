const LANG_PATHS = {
  ES: "/langs/es_ES.json",
  EN: "/langs/en_EN.json",
};

const params = new URLSearchParams(window.location.search);
const sectionName = params.get("section");
const target = params.get("target") || "";
let lang = params.get("lang")?.toUpperCase() || "EN";

function removeExistingSlider() {
  document.querySelectorAll(".slider-container").forEach((s) => s.remove());
}

function checkStorage() {
  const storedLang = localStorage.getItem("dynamicExpand");
  if (storedLang) lang = storedLang.toUpperCase();
  return lang;
}

window.addEventListener("langChange", async (e) => {
  lang = e.detail.toUpperCase();
  console.log("Idioma cambió a:", lang);
  await dynamicChangesExpand();
});

checkStorage();

export async function dynamicChangesExpand() {
  try {
    checkStorage();
    const basePath = "../";
    const path = LANG_PATHS[lang];

    const response = await fetch(path);
    const translation = await response.json();

    const voiceSection = translation["voice-section"];
    const cardsData = voiceSection["scroller-cards-voice"];
    const sliderControlsText = translation["slider-controls"] || {};

    const voicesProductArray = Object.keys(cardsData.titles).map((key) => {
      const index = parseInt(key);
      return {
        id: `voice-cd-${index}`,
        title: cardsData.titles[key],
        img: basePath + cardsData.images[`img${index}`],
        description: cardsData.desc[`desc${index}`],
      };
    });

    const smsSection = translation["sms-section"];
    const cardDataSms = smsSection["cards"];

    const smsProductArray = Object.entries(cardDataSms).map(([id, title]) => ({
      id,
      title,
    }));

    function createSlider(items, options = {}) {
      const {
        showImage = true,
        showDesc = true,
        containerClass = "",
        autoPlay = true,
        autoPlayDelay = 15,
        startIndex = 0,
      } = options;

      let currentPage = startIndex;
      let interval;
      let countdown = autoPlayDelay;

      const sliderContainer = document.createElement("div");
      sliderContainer.classList.add("slider-container");
      if (containerClass) sliderContainer.classList.add(containerClass);

      const topBar = document.createElement("div");
      topBar.classList.add("slider-top-bar");


      const indicators = document.createElement("div");
      indicators.classList.add("slider-indicators");

      const timer = document.createElement("div");
      timer.classList.add("slider-timer");
      timer.id = "opt-2";
      timer.textContent = sliderControlsText.manual || "";


      items.forEach((item, i) => {
        const slide = document.createElement("div");
        slide.classList.add("slider-item");
        if (i !== currentPage) slide.classList.add("hidden");

        if (showImage && item.img) {
          const img = document.createElement("img");
          img.classList.add("image-contain");
          img.src = item.img;
          img.alt = item.title;
          slide.appendChild(img);
        }
        

        const content = document.createElement("div");
        content.classList.add("slider-content");

        const title = document.createElement("h3");
        title.classList.add("slider-title");
        title.textContent = item.title;
        content.appendChild(title);

        if (showDesc && item.description) {
          const desc = document.createElement("p");
          desc.textContent = item.description;
          content.appendChild(desc);
        }

        slide.appendChild(content);
        sliderContainer.appendChild(slide);

        const dot = document.createElement("span");
        dot.classList.add("indicator-dot");
        if (i === currentPage) dot.classList.add("active");
        indicators.appendChild(dot);

        dot.addEventListener("click", () => {
          currentPage = i;
          updateSlider();
          resetAutoPlay();
        });
      });

      const base = document.createElement("div");
      base.classList.add("wrapper-timer-obj");

      const controls = document.createElement("div");
      controls.classList.add("slider-controls");

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.textContent = sliderControlsText.prevBtn || "Prev";

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.textContent = sliderControlsText.nxtBtn || "Next";

      base.appendChild(timer);
      controls.append(prevBtn, nextBtn,indicators);
      sliderContainer.append(base,controls);

      function updateSlider() {
        const slides = sliderContainer.querySelectorAll(".slider-item");
        const dots = sliderContainer.querySelectorAll(".indicator-dot");

        slides.forEach((slide, i) =>
          slide.classList.toggle("hidden", i !== currentPage)
        );
        dots.forEach((dot, i) =>
          dot.classList.toggle("active", i === currentPage)
        );

        prevBtn.disabled = currentPage === 0;
        nextBtn.disabled = currentPage === items.length - 1;
      }

      function startAutoPlay() {
        if (!autoPlay) return;
        clearInterval(interval);
        countdown = autoPlayDelay;

        const timerWrapper = `
      <div class="indicator">
        <p>${sliderControlsText.next || ""}</p>
        <div class="timer-wrapper">
          <svg class="timer-circle" viewBox="0 0 36 36">
            <path class="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path class="circle-progress-slider" stroke-dasharray="0, 100"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <span class="timer-text">${countdown}</span>
        </div>
      </div>
    `;
        timer.innerHTML = timerWrapper;

        const progressCircle = timer.querySelector(".circle-progress-slider");
        const timerText = timer.querySelector(".timer-text");

        interval = setInterval(() => {
          countdown--;
          timerText.textContent = countdown;

          const percent = ((autoPlayDelay - countdown) / autoPlayDelay) * 100;
          if (progressCircle)
            progressCircle.setAttribute("stroke-dasharray", `${percent}, 100`);

          if (countdown <= 0) {
            countdown = autoPlayDelay;
            if (currentPage >= items.length - 1) {
              currentPage = 0;
            } else {
              currentPage++;
            }
            updateSlider();
          }
        }, 1000);
      }

      function resetAutoPlay() {
        clearInterval(interval);
        countdown = autoPlayDelay;
        startAutoPlay();
      }

      nextBtn.addEventListener("click", () => {
        if (currentPage < items.length - 1) currentPage++;
        else currentPage = 0;
        updateSlider();
        resetAutoPlay();
      });

      prevBtn.addEventListener("click", () => {
        if (currentPage > 0) currentPage--;
        else currentPage = items.length - 1;
        updateSlider();
        resetAutoPlay();
      });

      updateSlider();
      startAutoPlay();

      return sliderContainer;
    }


    removeExistingSlider();

    if (
      sectionName === "service" &&
      target.startsWith("voice") &&
      target !== "voice-features"
    ) {
      const indexTarget = voicesProductArray.findIndex(
        (item) => item.id === target
      );

      if (indexTarget !== -1) {
        const slider = createSlider(voicesProductArray, {
          showImage: true,
          showDesc: true,
          autoPlay: false,
          containerClass: "voice-slider-container",
          startIndex: indexTarget,
        });

        document.body.appendChild(slider);
      }
    }

    if (
      sectionName === "service" &&
      target.startsWith("sms") &&
      target !== "sms-features"
    ) {
      const indexTarget = smsProductArray.findIndex(
        (item) => item.id === target
      );

      if (indexTarget !== -1) {
        const slider = createSlider(smsProductArray, {
          showImage: false,
          showDesc: false,
          autoPlay: false,
          containerClass: "sms-slider-container",
          startIndex: indexTarget,
        });

        document.body.appendChild(slider);
      }
    }

    if (sectionName === "service" && target === "voice-features") {
      const slider = createSlider(voicesProductArray, {
        showImage: true,
        showDesc: true,
        containerClass: "voice-slider-container",
      });
      document.body.appendChild(slider);
    }

    if (sectionName === "service" && target === "sms-features") {
      const slider = createSlider(smsProductArray, {
        showImage: false,
        showDesc: false,
        containerClass: "sms-slider-container",
      });
      document.body.appendChild(slider);
    }

    if (sectionName === "aboutus") {
      window.location.href = `about-us.html?lang=${lang}`;
    }
  } catch (error) {
    console.error("Error cargando las traducciones:", error);
  }
}
