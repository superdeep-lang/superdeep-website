"use strict";
(() => {
  const link = document.querySelector(".film-play");
  const dialog = document.querySelector("#cinema");
  if (!link || !dialog?.showModal) return;
  const video = dialog.querySelector("video");
  const track = video.querySelector("track");
  const play = () => video.play().catch(() => {
    // Native controls remain available if the browser requires a second tap.
  });
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    if (!video.hasAttribute("src")) {
      // A local file preview cannot fetch sibling captions in every browser.
      track.src = location.protocol === "file:"
        ? URL.createObjectURL(new Blob([@captions@], {type:"text/vtt"}))
        : "film/superdeep.en.vtt";
      video.src = link.href;
    }
    play();
  });
  dialog.querySelector(".film-youtube")?.addEventListener("click", () => video.pause());
  dialog.querySelector(".film-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    link.focus({preventScroll:true});
  });
  dialog.querySelectorAll("[data-scene]").forEach(button => {
    button.addEventListener("click", () => {
      video.currentTime = Number(button.dataset.scene);
      play();
    });
  });
  addEventListener("pagehide", () => {
    if (dialog.open) dialog.close();
  });
})();
