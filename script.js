const dialog = document.querySelector("#detail-dialog");
if (dialog) {
  const dialogEyebrow = document.querySelector("#dialog-eyebrow");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogCopy = document.querySelector("#dialog-copy");

  document.querySelectorAll("[data-character]").forEach((card) => {
    const name = card.dataset.character;
    card.addEventListener("click", () => {
      const properName = name[0].toUpperCase() + name.slice(1);
      const profile = window.storyDraft.profiles[name];
      if (!profile) {
        throw new Error(`Character profile for ${properName} is missing from story-content.js.`);
      }
      dialogEyebrow.textContent = "OPTIONAL CHARACTER PROFILE";
      dialogTitle.textContent = name === "camila" ? "Camila and Wolf" : properName;
      dialogCopy.textContent = profile;
      dialog.showModal();
    });
  });

  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
