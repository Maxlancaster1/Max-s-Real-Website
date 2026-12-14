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

  layoutControls();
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

  const wrap = leftDot.offsetParent;
  const wrapLeft = wrap ? wrap.getBoundingClientRect().left : 0;

  if (leftRect.right > mediaLeft - DOT_GAP) {
    const x = Math.max(DOT_EDGE_MARGIN, mediaLeft - DOT_GAP - leftRect.width);
    leftDot.style.left = (x - wrapLeft) + "px";
  }

  if (rightRect.left < mediaRight + DOT_GAP) {
    const maxX = window.innerWidth - DOT_EDGE_MARGIN - rightRect.width;
    const x = Math.min(maxX, mediaRight + DOT_GAP);
    rightDot.style.left = (x - wrapLeft) + "px";
  }
}

window.addEventListener("resize", layoutControls);
document.querySelectorAll(".slide img").forEach((img) => {
  img.addEventListener("load", layoutControls);
});
document.querySelectorAll(".slide video").forEach((video) => {
  video.addEventListener("loadedmetadata", layoutControls);
});

/* SOUND: videos start muted (browsers block autoplay with sound); one setting for every video */
const SOUND_BUTTON_GAP = 10;
let soundOn = false;

// Speaker icon showing the current state (crossed out while muted), then the action as text
const SPEAKER = '<path d="M11 5 6 9H2v6h4l5 4V5z"/>';
const SOUND_WAVES = '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>';
const SOUND_CROSS = '<path d="m16 9 6 6"/><path d="m22 9-6 6"/>';

function soundButtonContent(on) {
  const icon =
    '<svg class="sound-icon" viewBox="0 0 24 24" aria-hidden="true">' +
    SPEAKER + (on ? SOUND_WAVES : SOUND_CROSS) +
    "</svg>";
  return icon + "<span>" + (on ? "mute" : "unmute") + "</span>";
}

function setSound(on) {
  soundOn = on;
  document.querySelectorAll(".slide video").forEach((video) => {
    video.muted = !on;
  });
  document.querySelectorAll(".sound-button").forEach((button) => {
    button.innerHTML = soundButtonContent(on);
  });
}

// Also called by clicking a video (onclick in the HTML)
function toggleVideoSound() {
  setSound(!soundOn);
}

document.querySelectorAll(".slide video").forEach((video) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sound-button";
  button.innerHTML = soundButtonContent(false);
  button.addEventListener("click", toggleVideoSound);
  video.parentElement.appendChild(button);
});

// Sit just above the video's top-right corner
function positionSoundButton() {
  const activeSlide = document.querySelector(".slide.active");
  const button = activeSlide && activeSlide.querySelector(".sound-button");
  const video = activeSlide && activeSlide.querySelector("video");
  if (!button || !video) return;

  const box = button.parentElement.getBoundingClientRect();
  const videoRect = video.getBoundingClientRect();
  button.style.top = (videoRect.top - box.top - button.offsetHeight - SOUND_BUTTON_GAP) + "px";
  button.style.right = (box.right - videoRect.right) + "px";
}

function layoutControls() {
  positionDots();
  positionSoundButton();
}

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