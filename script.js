let currentSlide = 0;

function getSlides() {
  return document.querySelectorAll(".slide");
}

function showSlide(index) {
  const slides = getSlides();
  if (slides.length === 0) return;

  if (index >= slides.length) {
    currentSlide = 0;
  } else if (index < 0) {
    currentSlide = slides.length - 1;
  } else {
    currentSlide = index;
  }

  slides.forEach((slide) => {
    slide.classList.remove("active");

    const video = slide.querySelector("video");
    if (video) {
      video.pause();
    }
  });

  const activeSlide = slides[currentSlide];
  activeSlide.classList.add("active");

  const activeVideo = activeSlide.querySelector("video");
  if (activeVideo) {
    activeVideo.play();
  }

  positionDots();
}

/* Move a dot outwards only when the current image would reach it */
const DOT_GAP = 24;
const DOT_EDGE_MARGIN = 8;

function positionDots() {
  const leftDot = document.querySelector(".left-button");
  const rightDot = document.querySelector(".right-button");
  const activeSlide = document.querySelector(".slide.active");
  if (!leftDot || !rightDot || !activeSlide) return;

  leftDot.style.left = "";
  rightDot.style.left = "";

  const media = Array.from(activeSlide.querySelectorAll("img, video"));
  if (media.length === 0 || leftDot.offsetWidth === 0) return; // dots are hidden on mobile

  const rects = media.map((el) => el.getBoundingClientRect());
  const mediaLeft = Math.min(...rects.map((r) => r.left));
  const mediaRight = Math.max(...rects.map((r) => r.right));
  const leftRect = leftDot.getBoundingClientRect();
  const rightRect = rightDot.getBoundingClientRect();

  if (leftRect.right > mediaLeft - DOT_GAP) {
    const x = mediaLeft - DOT_GAP - leftRect.width;
    leftDot.style.left = Math.max(DOT_EDGE_MARGIN, x) + "px";
  }

  if (rightRect.left < mediaRight + DOT_GAP) {
    const x = mediaRight + DOT_GAP;
    const maxX = window.innerWidth - DOT_EDGE_MARGIN - rightRect.width;
    rightDot.style.left = Math.min(maxX, x) + "px";
  }
}

window.addEventListener("resize", positionDots);
document.querySelectorAll(".slide img").forEach((img) => {
  img.addEventListener("load", positionDots);
});
document.querySelectorAll(".slide video").forEach((video) => {
  video.addEventListener("loadedmetadata", positionDots);
});

document.querySelectorAll('video').forEach(video => {
  video.muted = false;
});

function nextSlide() {
  showSlide(currentSlide + 1);
}

function prevSlide() {
  showSlide(currentSlide - 1);
}



/* KEYBOARD ARROWS */
document.addEventListener("keydown", function(e) {
  // Leave browser shortcuts like Cmd+Left (back) alone, and don't race through slides while a key is held
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;

  if (e.key === "ArrowRight") {
    nextSlide();
  } else if (e.key === "ArrowLeft") {
    prevSlide();
  }
});

/* MOBILE SWIPE */
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", function(e) {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener("touchend", function(e) {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeDistance = touchEndX - touchStartX;

  if (swipeDistance < -50) {
    nextSlide();
  }

  if (swipeDistance > 50) {
    prevSlide();
  }
}

/* CUSTOM CURSOR DESKTOP ONLY */
const cursor = document.querySelector(".custom-cursor");

if (cursor && window.innerWidth > 768) {
  document.addEventListener("mousemove", function(e) {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });

  document.querySelectorAll("a, button, video").forEach(el => {
    el.addEventListener("mouseenter", () => {
      cursor.classList.add("hover");
    });

    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("hover");
    });
  });
}

showSlide(0);