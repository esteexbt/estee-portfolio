/* =========================================================
   ESTEEXBT — MOTION SYSTEM
========================================================= */

const cursor = document.getElementById("cursor");
const cursorLabel = document.getElementById("cursorLabel");
const scrollProgress = document.getElementById("scrollProgress");

const coarseQuery = window.matchMedia("(pointer: coarse)");
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const isCoarse = coarseQuery.matches;
const reduceMotion = reduceQuery.matches;


/* =========================================================
   CUSTOM CURSOR
========================================================= */

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

let cursorX = mouseX;
let cursorY = mouseY;

let labelX = mouseX;
let labelY = mouseY;

if (!isCoarse && !reduceMotion && cursor) {

  document.addEventListener("mousemove", (event) => {

    mouseX = event.clientX;
    mouseY = event.clientY;

  });

  function cursorLoop() {

    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;

    labelX += (mouseX - labelX) * 0.12;
    labelY += (mouseY - labelY) * 0.12;

    cursor.style.transform =
      `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;

    if (cursorLabel) {

      cursorLabel.style.transform =
        `translate(${labelX}px, ${labelY}px) translate(18px, 18px)`;

    }

    requestAnimationFrame(cursorLoop);
  }

  cursorLoop();


  const cursorTargets = document.querySelectorAll(
    "a, .project, .service, .marquee, .hero-image-wrap"
  );

  cursorTargets.forEach((element) => {

    element.addEventListener("mouseenter", () => {

      cursor.classList.add("active");

      const label = element.dataset.cursor;

      if (label && cursorLabel) {

        cursorLabel.textContent = label;
        cursorLabel.classList.add("show");

      }

    });

    element.addEventListener("mouseleave", () => {

      cursor.classList.remove("active");

      if (cursorLabel) {
        cursorLabel.classList.remove("show");
      }

    });

  });

} else {

  if (cursor) {
    cursor.style.display = "none";
  }

  if (cursorLabel) {
    cursorLabel.style.display = "none";
  }

}


/* =========================================================
   MAGNETIC ELEMENTS
========================================================= */

if (!isCoarse && !reduceMotion) {

  const magneticElements = document.querySelectorAll(
    ".magnetic, .social-links a"
  );

  magneticElements.forEach((element) => {

    element.addEventListener("mousemove", (event) => {

      const rect = element.getBoundingClientRect();

      const x =
        event.clientX -
        (rect.left + rect.width / 2);

      const y =
        event.clientY -
        (rect.top + rect.height / 2);

      element.style.transform =
        `translate(${x * 0.18}px, ${y * 0.18}px)`;

    });

    element.addEventListener("mouseleave", () => {

      element.style.transform = "";

    });

  });

}


/* =========================================================
   REVEAL ON SCROLL
========================================================= */

const revealElements =
  document.querySelectorAll(".reveal");

if (!reduceMotion) {

  const revealObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add("in-view");

            revealObserver.unobserve(entry.target);

          }

        });

      },
      {
        threshold:0.12,
        rootMargin:"0px 0px -50px 0px"
      }
    );

  revealElements.forEach((element, index) => {

    element.style.transitionDelay =
      `${Math.min(index * 0.07, 0.35)}s`;

    revealObserver.observe(element);

  });

} else {

  revealElements.forEach((element) => {
    element.classList.add("in-view");
  });

}


/* =========================================================
   SECTION HEADING OBSERVER
========================================================= */

const headingElements =
  document.querySelectorAll(".reveal-heading");

if (!reduceMotion) {

  const headingObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add("in-view");

            headingObserver.unobserve(entry.target);

          }

        });

      },
      {
        threshold:0.2
      }
    );

  headingElements.forEach((element) => {
    headingObserver.observe(element);
  });

} else {

  headingElements.forEach((element) => {
    element.classList.add("in-view");
  });

}


/* =========================================================
   SCROLL PROGRESS
========================================================= */

let ticking = false;

function updateScrollProgress() {

  const scrollTop =
    window.scrollY;

  const documentHeight =
    document.documentElement.scrollHeight -
    window.innerHeight;

  const progress =
    documentHeight > 0
      ? (scrollTop / documentHeight) * 100
      : 0;

  if (scrollProgress) {
    scrollProgress.style.width = `${progress}%`;
  }

}

window.addEventListener("scroll", () => {

  if (!ticking) {

    window.requestAnimationFrame(() => {

      updateScrollProgress();

      ticking = false;

    });

    ticking = true;

  }

}, { passive:true });

updateScrollProgress();


/* =========================================================
   NAV SCROLL STATE
========================================================= */

const nav =
  document.querySelector(".site-nav");

function updateNav() {

  if (!nav) return;

  if (window.scrollY > 40) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }

}

window.addEventListener(
  "scroll",
  updateNav,
  { passive:true }
);

updateNav();


/* =========================================================
   HERO PARALLAX
========================================================= */

const heroImage =
  document.querySelector(".hero-image");

const heroWrap =
  document.querySelector(".hero-image-wrap");

const heroGlow =
  document.querySelector(".hero");

if (!isCoarse && !reduceMotion && heroImage) {

  let heroTick = false;

  window.addEventListener("scroll", () => {

    if (heroTick) return;

    heroTick = true;

    requestAnimationFrame(() => {

      const scroll =
        window.scrollY;

      const imageMove =
        Math.min(scroll * 0.08, 45);

      heroImage.style.transform =
        `translateY(${imageMove}px) scale(${1 + Math.min(scroll * 0.00008, 0.025)})`;

      if (heroGlow) {

        heroGlow.style.setProperty(
          "--scroll-offset",
          `${scroll * 0.12}px`
        );

      }

      heroTick = false;

    });

  }, { passive:true });

}


/* =========================================================
   MOUSE PARALLAX ON HERO IMAGE
========================================================= */

if (!isCoarse && !reduceMotion && heroWrap && heroImage) {

  heroWrap.addEventListener("mousemove", (event) => {

    const rect =
      heroWrap.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) /
      rect.width -
      0.5;

    const y =
      (event.clientY - rect.top) /
      rect.height -
      0.5;

    heroImage.style.transform =
      `translate(${x * 12}px, ${y * 12}px) scale(1.045)`;

  });

  heroWrap.addEventListener("mouseleave", () => {

    heroImage.style.transform =
      "translate(0,0) scale(1)";

  });

}


/* =========================================================
   PROJECT CARD 3D TILT
========================================================= */

if (!isCoarse && !reduceMotion) {

  const cards =
    document.querySelectorAll(".tilt-card");

  cards.forEach((card) => {

    card.addEventListener("mousemove", (event) => {

      const rect =
        card.getBoundingClientRect();

      const x =
        event.clientX - rect.left;

      const y =
        event.clientY - rect.top;

      const centerX =
        rect.width / 2;

      const centerY =
        rect.height / 2;

      const rotateX =
        ((y - centerY) / centerY) * -2.5;

      const rotateY =
        ((x - centerX) / centerX) * 2.5;

      card.style.transform =
        `perspective(1000px)
         rotateX(${rotateX}deg)
         rotateY(${rotateY}deg)
         translateY(-4px)`;

    });

    card.addEventListener("mouseleave", () => {

      card.style.transform =
        "";

    });

  });

}


/* =========================================================
   PROJECT IMAGE MOUSE PARALLAX
========================================================= */

if (!isCoarse && !reduceMotion) {

  const projects =
    document.querySelectorAll(".project");

  projects.forEach((project) => {

    const image =
      project.querySelector(
        ".project-image-wrap img, .video-thumbnail"
      );

    if (!image) return;

    project.addEventListener("mousemove", (event) => {

      const rect =
        project.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) /
        rect.width -
        0.5;

      const y =
        (event.clientY - rect.top) /
        rect.height -
        0.5;

      image.style.transform =
        `translate(${x * 8}px, ${y * 8}px) scale(1.06)`;

    });

    project.addEventListener("mouseleave", () => {

      image.style.transform = "";

    });

  });

}


/* =========================================================
   SCROLL VELOCITY MARQUEE
========================================================= */

const marqueeTrack =
  document.querySelector(".marquee-track");

let previousScroll =
  window.scrollY;

let scrollVelocity = 0;

if (!reduceMotion && marqueeTrack) {

  function updateMarquee() {

    const currentScroll =
      window.scrollY;

    scrollVelocity =
      currentScroll -
      previousScroll;

    previousScroll =
      currentScroll;

    const speed =
      Math.max(
        -5,
        Math.min(5, scrollVelocity * 0.35)
      );

    marqueeTrack.style.transform =
      `translateX(${speed}px)`;

    requestAnimationFrame(() => {

      marqueeTrack.style.transform =
        `translateX(${speed}px)`;

    });

  }

  window.addEventListener(
    "scroll",
    updateMarquee,
    { passive:true }
  );

}


/* =========================================================
   SERVICE ROW MAGNETIC EFFECT
========================================================= */

if (!isCoarse && !reduceMotion) {

  const serviceRows =
    document.querySelectorAll(".magnetic-row");

  serviceRows.forEach((row) => {

    row.addEventListener("mousemove", (event) => {

      const rect =
        row.getBoundingClientRect();

      const x =
        event.clientX -
        (rect.left + rect.width / 2);

      const y =
        event.clientY -
        (rect.top + rect.height / 2);

      const arrow =
        row.querySelector(".service-arrow");

      row.style.transform =
        `translateX(${x * 0.015}px)`;

      if (arrow) {

        arrow.style.transform =
          `translate(${x * 0.08}px, ${y * 0.08}px)`;

      }

    });

    row.addEventListener("mouseleave", () => {

      row.style.transform = "";

      const arrow =
        row.querySelector(".service-arrow");

      if (arrow) {
        arrow.style.transform = "";
      }

    });

  });

}


/* =========================================================
   SMOOTH IMAGE LOAD
========================================================= */

document.querySelectorAll("img").forEach((image) => {

  if (image.complete) {

    image.classList.add("loaded");

  } else {

    image.addEventListener(
      "load",
      () => image.classList.add("loaded"),
      { once:true }
    );

  }

});


/* =========================================================
   CONTACT TITLE PARALLAX
========================================================= */

const contactTitle =
  document.querySelector(".contact-title");

if (!isCoarse && !reduceMotion && contactTitle) {

  window.addEventListener(
    "scroll",
    () => {

      const rect =
        contactTitle.getBoundingClientRect();

      const center =
        window.innerHeight / 2;

      const distance =
        (rect.top + rect.height / 2) -
        center;

      const movement =
        Math.max(
          -12,
          Math.min(12, distance * -0.025)
        );

      contactTitle.style.transform =
        `translateY(${movement}px)`;

    },
    { passive:true }
  );

}


/* =========================================================
   HASH LINK SMOOTH OFFSET
========================================================= */

document.querySelectorAll(
  'a[href^="#"]'
).forEach((link) => {

  link.addEventListener("click", (event) => {

    const targetId =
      link.getAttribute("href");

    if (
      !targetId ||
      targetId === "#"
    ) return;

    const target =
      document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    const navHeight =
      document.querySelector(".site-nav")
        ?.offsetHeight || 76;

    const targetPosition =
      target.getBoundingClientRect().top +
      window.scrollY -
      navHeight;

    window.scrollTo({
      top:targetPosition,
      behavior:reduceMotion
        ? "auto"
        : "smooth"
    });

  });

});


/* =========================================================
   INITIAL PAGE STATE
========================================================= */

window.addEventListener(
  "load",
  () => {

    document.body.classList.add("page-loaded");

    updateScrollProgress();
    updateNav();

  }
);