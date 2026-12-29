const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  navigation.classList.remove("open");
  document.body.classList.remove("menu-open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeMenu();
  });
}

document.querySelectorAll(".video-with-play").forEach((container) => {
  const video = container.querySelector("video");
  const playButton = container.querySelector(".video-center-play");
  if (!video || !playButton) return;

  playButton.addEventListener("click", () => video.play());
  video.addEventListener("play", () => container.classList.add("is-playing"));
  video.addEventListener("pause", () => container.classList.remove("is-playing"));
  video.addEventListener("ended", () => container.classList.remove("is-playing"));
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const gameDialog = document.querySelector("#game-dialog");
if (gameDialog) {
  const dialogTitle = gameDialog.querySelector("#dialog-title");
  const dialogCover = gameDialog.querySelector("#dialog-cover");
  const dialogKind = gameDialog.querySelector("#dialog-kind");
  const dialogDescription = gameDialog.querySelector("#dialog-description");
  const dialogRole = gameDialog.querySelector("#dialog-role");
  const dialogRoleRow = dialogRole.closest("div");
  const dialogTools = gameDialog.querySelector("#dialog-tools");
  const dialogToolsRow = dialogTools.closest("div");
  const dialogProjectLink = gameDialog.querySelector("#dialog-project-link");

  document.querySelectorAll(".game-card").forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.dataset.title || "Project";
      dialogTitle.textContent = title;
      dialogCover.src = card.dataset.image || "";
      dialogCover.alt = `${title} project artwork`;
      dialogKind.textContent = card.dataset.kind || "Project";
      dialogDescription.textContent = card.dataset.description || "";
      dialogRole.textContent = card.dataset.role || "";
      dialogRoleRow.hidden = !card.dataset.role;
      dialogTools.textContent = card.dataset.tools || "";
      dialogToolsRow.hidden = !card.dataset.tools;
      dialogProjectLink.href = card.dataset.projectUrl || "#";
      gameDialog.showModal();
    });
  });

  gameDialog.querySelector(".dialog-close").addEventListener("click", () => gameDialog.close());
  gameDialog.addEventListener("click", (event) => {
    if (event.target === gameDialog) gameDialog.close();
  });
}

const imageLightbox = document.querySelector("#image-lightbox");
if (imageLightbox) {
  const lightboxImage = imageLightbox.querySelector("#lightbox-image");
  const lightboxVideo = imageLightbox.querySelector("#lightbox-video");
  const videoPlayButton = imageLightbox.querySelector("#image-video-play");
  const lightboxCaption = imageLightbox.querySelector("#lightbox-caption");
  const thumbnails = imageLightbox.querySelector("#lightbox-thumbnails");
  const imageButtons = [...document.querySelectorAll(".image-open")];
  const sourceVideos = [
    ...document.querySelectorAll(".featured-trailer, .featured-gallery video"),
  ];
  const videoItems = sourceVideos.map((video, index) => ({
    type: "video",
    src: video.querySelector("source")?.getAttribute("src") || "",
    sourceVideo: video,
    poster: "",
    title: index === 0 ? "Trailer" : `Video ${String(index).padStart(2, "0")}`,
    alt: index === 0 ? "Ninja Blitz trailer" : `Ninja Blitz video ${index}`,
  }));
  const mediaItems = [
    videoItems[0],
    ...imageButtons.map((button) => ({
      type: "image",
      src: button.dataset.image,
      alt: button.dataset.alt || "Ninja Blitz image",
      title: button.dataset.title || "Ninja Blitz",
    })),
    ...videoItems.slice(1),
  ];
  let activeImage = 0;
  let pageScrollY = 0;

  function createVideoPoster(source) {
    return new Promise((resolve) => {
      const preview = document.createElement("video");
      preview.muted = true;
      preview.playsInline = true;
      preview.preload = "metadata";
      preview.src = source;
      preview.addEventListener("error", () => resolve(""), { once: true });
      preview.addEventListener("loadedmetadata", () => {
        if (!Number.isFinite(preview.duration) || preview.duration <= 0) {
          resolve("");
          return;
        }
        preview.currentTime = Math.min(1.2, preview.duration * 0.15);
      }, { once: true });
      preview.addEventListener("seeked", () => {
        try {
          const scale = Math.min(1, 640 / preview.videoWidth);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(preview.videoWidth * scale));
          canvas.height = Math.max(1, Math.round(preview.videoHeight * scale));
          canvas.getContext("2d").drawImage(preview, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        } catch {
          resolve("");
        }
        preview.removeAttribute("src");
        preview.load();
      }, { once: true });
    });
  }

  videoItems.forEach((item) => {
    createVideoPoster(item.src).then((poster) => {
      if (!poster) return;
      item.poster = poster;
      item.sourceVideo.poster = poster;
    });
  });

  function showImage(index) {
    activeImage = (index + mediaItems.length) % mediaItems.length;
    const item = mediaItems[activeImage];
    videoPlayButton.hidden = item.type !== "video";
    lightboxVideo.parentElement.classList.toggle("is-video", item.type === "video");
    lightboxVideo.parentElement.classList.remove("is-playing");
    if (item.type === "video") {
      lightboxImage.hidden = true;
      lightboxVideo.hidden = false;
      lightboxVideo.pause();
      lightboxVideo.src = item.src;
      lightboxVideo.poster = item.poster;
      lightboxVideo.load();
      lightboxVideo.setAttribute("aria-label", item.alt);
    } else {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();
      lightboxVideo.hidden = true;
      lightboxImage.hidden = false;
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
    }
    lightboxCaption.textContent = item.title;
    [...thumbnails.children].forEach((thumbnail, thumbnailIndex) => {
      thumbnail.setAttribute("aria-current", String(thumbnailIndex === activeImage));
    });
  }

  mediaItems.forEach((item, index) => {
    const thumbnail = document.createElement("button");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", `View ${item.title}`);
    if (item.type === "image") {
      const thumbnailImage = document.createElement("img");
      thumbnailImage.src = item.src;
      thumbnailImage.alt = "";
      thumbnail.append(thumbnailImage);
    } else {
      const thumbnailVideo = document.createElement("video");
      thumbnailVideo.muted = true;
      thumbnailVideo.playsInline = true;
      thumbnailVideo.preload = "metadata";
      thumbnailVideo.poster = item.poster;
      thumbnailVideo.src = item.src;
      thumbnailVideo.addEventListener("loadedmetadata", () => {
        if (thumbnailVideo.duration > 0) thumbnailVideo.currentTime = Math.min(0.7, thumbnailVideo.duration / 4);
      }, { once: true });
      const playBadge = document.createElement("span");
      playBadge.className = "media-thumbnail-play";
      playBadge.setAttribute("aria-hidden", "true");
      playBadge.textContent = "▶";
      thumbnail.classList.add("video-thumbnail");
      thumbnail.append(thumbnailVideo, playBadge);
    }
    thumbnail.addEventListener("click", () => showImage(index));
    thumbnails.append(thumbnail);
  });

  imageButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      pageScrollY = window.scrollY;
      showImage(index + 1);
      imageLightbox.showModal();
      requestAnimationFrame(() => window.scrollTo(0, pageScrollY));
    });
  });

  imageLightbox.querySelector(".image-project-prev").addEventListener("click", () => showImage(activeImage - 1));
  imageLightbox.querySelector(".image-project-next").addEventListener("click", () => showImage(activeImage + 1));
  videoPlayButton.addEventListener("click", () => lightboxVideo.play());
  lightboxVideo.addEventListener("play", () => lightboxVideo.parentElement.classList.add("is-playing"));
  lightboxVideo.addEventListener("pause", () => lightboxVideo.parentElement.classList.remove("is-playing"));
  lightboxVideo.addEventListener("ended", () => lightboxVideo.parentElement.classList.remove("is-playing"));
  imageLightbox.querySelector(".image-lightbox-close").addEventListener("click", () => imageLightbox.close());
  imageLightbox.addEventListener("click", (event) => {
    if (event.target === imageLightbox) imageLightbox.close();
  });
  imageLightbox.addEventListener("close", () => {
    lightboxVideo.pause();
    window.scrollTo(0, pageScrollY);
  });
}
