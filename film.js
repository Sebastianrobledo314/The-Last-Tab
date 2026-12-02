const params = new URLSearchParams(window.location.search);
const clip = params.get("clip");
const nextChapter = params.get("next");
const ending = params.get("ending");
const speaker = params.get("speaker");
const clipTitles = {
  F01: "Three versions",
  F02: "After the first account",
  F03: "After the second account",
  F04A: "The handover",
  F04B: "The separation",
  F04C: "The refusal",
};
const sceneLabel = document.querySelector("#scene-label");
const sceneTitle = document.querySelector("#scene-title");
const continueLink = document.querySelector("#continue-reading");

if (clip) {
  const title = clipTitles[clip] || "The next scene";
  sceneLabel.textContent = "FILM SCENE";
  sceneTitle.textContent = title;
}

if (speaker) {
  sceneLabel.textContent = `GARAGE SCENE — ${speaker.toUpperCase()}`;
  sceneTitle.textContent = `${speaker}'s version continues.`;
}

const nextParams = new URLSearchParams();
if (ending) {
  nextParams.set("chapter", ending);
} else if (nextChapter) {
  nextParams.set("chapter", nextChapter);
} else {
  nextParams.set("chapter", "01");
}

for (const key of ["first", "second"]) {
  const value = params.get(key);
  if (value) nextParams.set(key, value);
}
continueLink.href = `story.html?${nextParams}`;
continueLink.textContent = ending ? "Continue to the ending" : "Continue to the story";
