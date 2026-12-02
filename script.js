const dialog = document.querySelector("#detail-dialog");
const profilePassages = {
  apple: "a1",
  lemon: "l1",
  oranges: "o1",
  peaches: "p1",
};

if (dialog) {
  const dialogEyebrow = document.querySelector("#dialog-eyebrow");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogCopy = document.querySelector("#dialog-copy");

  document.querySelectorAll("[data-character]").forEach((card) => {
    const name = card.dataset.character;
    card.addEventListener("click", () => {
      const properName = name[0].toUpperCase() + name.slice(1);
      const passage = window.storyDraft.passages.find((item) => item.id === profilePassages[name]);
      if (!passage) {
        throw new Error(`Character account for ${properName} is missing from story-content.js.`);
      }
      dialogEyebrow.textContent = `ACCOUNT EXCERPT — ${properName.toUpperCase()}`;
      dialogTitle.textContent = properName;
      dialogCopy.textContent = passage.paragraphs[0];
      dialog.showModal();
    });
  });

  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
