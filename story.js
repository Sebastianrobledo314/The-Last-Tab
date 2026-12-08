const passages = new Map(window.storyDraft.passages.map((passage) => [passage.id, passage]));
const params = new URLSearchParams(window.location.search);
const chapter = params.get("chapter") || "01";
const chapterLabel = document.querySelector("#chapter-label");
const chapterTitle = document.querySelector("#chapter-title");
const storyCopy = document.querySelector("#story-copy");
const storyChoices = document.querySelector("#story-choices");
const speakers = ["apple", "lemon", "oranges", "peaches"];
const accountStarts = { apple: "03", lemon: "08", oranges: "13", peaches: "18" };
const accountQuestions = { apple: "05", lemon: "10", oranges: "15", peaches: "20" };
const accountNames = { apple: "Apple", lemon: "Lemon", oranges: "Oranges", peaches: "Peaches" };
const accountEndings = {
  "06": ["apple", "pressed"],
  "07": ["apple", "heard"],
  "11": ["lemon", "pressed"],
  "12": ["lemon", "heard"],
  "16": ["oranges", "pressed"],
  "17": ["oranges", "heard"],
  "21": ["peaches", "pressed"],
  "22": ["peaches", "heard"],
};
const trackedKeys = ["first", "second", "round", "tone-apple", "tone-lemon", "tone-oranges", "tone-peaches"];
const checkpointKey = "the-last-tab-checkpoint";

if (chapter === "01") sessionStorage.removeItem(checkpointKey);

function storyUrl(nextChapter, changes = {}) {
  const nextParams = new URLSearchParams();
  trackedKeys.forEach((key) => {
    if (params.has(key)) nextParams.set(key, params.get(key));
  });
  Object.entries(changes).forEach(([key, value]) => {
    if (value === null) nextParams.delete(key);
    else nextParams.set(key, value);
  });
  nextParams.set("chapter", nextChapter);
  return `story.html?${nextParams.toString()}`;
}

function addChoice(label, href, detail = "", isDanger = false, checkpoint = "") {
  const link = document.createElement("a");
  link.className = `story-choice${isDanger ? " story-choice-danger" : ""}`;
  link.href = href;

  const title = document.createElement("span");
  title.className = "story-choice-title";
  title.textContent = label;

  const note = document.createElement("span");
  note.className = "story-choice-detail";
  note.textContent = detail;

  const arrow = document.createElement("span");
  arrow.className = "story-choice-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(title, note, arrow);

  if (checkpoint) {
    link.addEventListener("click", () => {
      sessionStorage.setItem(checkpointKey, storyUrl(checkpoint));
    });
  }
  storyChoices.append(link);
  return link;
}

function addStoryChoice(label, nextChapter, detail = "", isDanger = false, changes = {}, checkpoint = "") {
  addChoice(label, storyUrl(nextChapter, changes), detail, isDanger, checkpoint);
}

function displayPassage(id) {
  const passage = passages.get(id);
  if (!passage) {
    throw new Error(`Narrative passage "${id}" is missing from story-content.js.`);
  }
  if (passage.title !== chapterTitle.textContent) {
    const heading = document.createElement("h2");
    heading.className = "story-passage-heading";
    heading.textContent = passage.title;
    storyCopy.append(heading);
  }
  passage.paragraphs.forEach((text) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    storyCopy.append(paragraph);
  });
}

function displayShared(id, label, title) {
  setHeader(label, title);
  displayPassage(id);
}

function setHeader(label, title) {
  chapterLabel.textContent = label;
  chapterTitle.textContent = title;
}

function profileHref(name) {
  const back = new URLSearchParams(params);
  back.set("chapter", chapter);
  const profileParams = new URLSearchParams({
    chapter: "profile",
    name,
    return: back.toString(),
  });
  return `story.html?${profileParams.toString()}`;
}

function addProfileChoice(name) {
  const label = name === "camila" ? "Camila and Wolf" : accountNames[name];
  const possessive = name === "oranges" ? "Oranges’ background" : `${label}’s background`;
  addChoice(`Read ${possessive}`, profileHref(name), "Optional character profile");
}

function displayProfile() {
  const name = params.get("name");
  const profile = window.storyDraft.profiles[name];
  if (!profile) {
    throw new Error(`Character profile "${name}" is missing from story-content.js.`);
  }
  const title = name === "camila" ? "Camila and Wolf" : accountNames[name];
  setHeader("OPTIONAL CHARACTER PROFILE", title);
  const paragraph = document.createElement("p");
  paragraph.textContent = profile;
  storyCopy.append(paragraph);

  const returnParams = new URLSearchParams(params.get("return") || "");
  const returnChapter = returnParams.get("chapter");
  if (!returnChapter || returnChapter === "profile") {
    throw new Error("The character profile is missing its return passage.");
  }
  addChoice("Return to the passage", `story.html?${returnParams.toString()}`, "Continue where you left off");
}

function accountComplete(id) {
  const [speaker, tone] = accountEndings[id];
  const destination = params.get("round") === "2" ? "24" : "33";
  addStoryChoice(
    params.get("round") === "2" ? "Continue to the shared passage" : "Continue",
    destination,
    params.get("round") === "2" ? "Go to the ambulance admission" : "Finish this account",
    false,
    { [`tone-${speaker}`]: tone },
  );
}

function displayAccount(id) {
  const speaker = speakers.find((name) => window.storyDraft.accounts[name].includes(id));
  if (!speaker) throw new Error(`Passage "${id}" is not part of a character account.`);
  const name = accountNames[speaker];
  const accountIds = window.storyDraft.accounts[speaker];
  const passageIndex = accountIds.indexOf(id);
  setHeader(`${params.get("round") === "2" ? "SECOND" : "FIRST"} ACCOUNT · ${name.toUpperCase()}`, name);
  displayPassage(id);

  if (id === accountQuestions[speaker]) {
    const toneChanges = (tone) => ({ [`tone-${speaker}`]: tone });
    const questions = {
      apple: ["Press him: who could reach the case?", "Give him room: why didn’t he report it?"],
      lemon: ["Press him: whose decision was the alcove?", "Give him room: what was he trying to prevent?"],
      oranges: ["Press him: did he leave his post?", "Give him room: what frightened him?"],
      peaches: ["Press her: did she send Camila to the wedding?", "Give her room: what does she want now?"],
    }[speaker];
    addStoryChoice(questions[0], accountIds[passageIndex + 1], "Press for a fact", false, toneChanges("pressed"));
    addStoryChoice(questions[1], accountIds[passageIndex + 2], "Ask what was behind the choice", false, toneChanges("heard"));
    return;
  }

  if (accountEndings[id]) {
    accountComplete(id);
    return;
  }

  if (passageIndex + 1 < accountIds.length) {
    addStoryChoice("Continue", accountIds[passageIndex + 1], "Read the next part of this account");
  }
  if (passageIndex === 0) addProfileChoice(speaker);
}

function addSpeakerChoices(excluded = "", secondRound = false) {
  speakers
    .filter((name) => name !== excluded && (secondRound || name !== "peaches"))
    .forEach((name) => {
      const updates = secondRound
        ? { second: name, round: "2" }
        : { first: name, second: null, round: "1", "tone-apple": null, "tone-lemon": null, "tone-oranges": null, "tone-peaches": null };
      addStoryChoice(
        accountNames[name],
        accountStarts[name],
        "Hear this account",
        false,
        updates,
      );
    });
}

function displayCallbacks() {
  [params.get("first"), params.get("second")].forEach((name) => {
    const tone = params.get(`tone-${name}`);
    const text = window.storyDraft.callbacks[`${name}-${tone}`];
    if (!text) return;
    const paragraph = document.createElement("p");
    paragraph.className = "account-callback";
    paragraph.textContent = text;
    storyCopy.append(paragraph);
  });
}

function displayEnding(id) {
  setHeader("ENDING", passages.get(id)?.title || id.toUpperCase());
  displayPassage(id);
  addStoryChoice("Continue to replay", "32", "Choose what to revisit");
}

if (chapter === "profile") {
  displayProfile();
} else if (window.storyDraft.accounts.apple.includes(chapter)
  || window.storyDraft.accounts.lemon.includes(chapter)
  || window.storyDraft.accounts.oranges.includes(chapter)
  || window.storyDraft.accounts.peaches.includes(chapter)) {
  displayAccount(chapter);
} else if (chapter === "01") {
  displayShared("01", "ACT I · FIRST ACCOUNT", "Everybody has an explanation");
  addStoryChoice("Continue", "02", "Enter the garage");
} else if (chapter === "02") {
  displayShared("02", "ACT I · FIRST ACCOUNT", "Who gets the floor?");
  addSpeakerChoices();
} else if (chapter === "33") {
  displayShared("33", "ACT I · FIRST ACCOUNT", "Before the next account");
  addStoryChoice("Listen", "23", "Continue to Peaches’ arrival");
  addStoryChoice("Leave", "e7", "End the story early", false, {}, "33");
  addStoryChoice("Confront Lemon", "34", "A warning and a chance to step back", false);
} else if (chapter === "34") {
  displayShared("34", "ACT I · A CONFRONTATION", "A warning is still a way back");
  addStoryChoice("Step back", "23", "Continue to Peaches’ arrival");
  addStoryChoice("Shove Lemon", "e4", "Risk seriously hurting him", true, {}, "34");
} else if (chapter === "23") {
  displayShared("23", "ACT II · ARRIVAL AND SECOND ACCOUNT", "A different three");
  addStoryChoice("Hear another", "36", "Choose a different speaker");
  addStoryChoice("Accuse Peaches", "35", "Challenge her before she speaks");
} else if (chapter === "35") {
  displayShared("35", "ACT II · BEFORE SHE ANSWERS", "Before she answers");
  addStoryChoice("Let her speak", "36", "Choose a different speaker");
  addStoryChoice("Follow and restrain her", "37", "A dangerous struggle on the ramp", true);
} else if (chapter === "37") {
  displayShared("37", "ACT II · RELEASE OR RESTRAIN", "Let go");
  addStoryChoice("Release her", "36", "Choose a different speaker");
  addStoryChoice("Keep restraining her", "e5", "Risk a serious fall", true, {}, "37");
} else if (chapter === "36") {
  displayShared("36", "ACT II · SECOND ACCOUNT", "Choose the second account");
  addSpeakerChoices(params.get("first") || "", true);
} else if (chapter === "24") {
  displayShared("24", "ACT II · THE OFFER", "The message above the message");
  addStoryChoice("Continue", "25", "Choose what Apple does with the offer");
} else if (chapter === "25") {
  displayShared("25", "ACT III · THE DECISION", "Two accounts, one decision");
  displayCallbacks();
  addStoryChoice("Back Lemon’s deal", "26", "Consider the handover");
  addStoryChoice("Expose the offer", "27", "Show the exchange to the others");
  addStoryChoice("Ask Lemon to refuse Wolf", "28", "Let the refusal be his choice");
  addStoryChoice("Confront Lemon", "38", "A warning and a chance to step back");
} else if (chapter === "26") {
  displayShared("26", "ACT III · BACK THE DEAL", "The price of agreement");
  addStoryChoice("Confirm the handover", "29", "Peaches is handed over to Wolf", true, {}, "26");
  addStoryChoice("Reconsider", "27", "Expose the offer instead");
} else if (chapter === "27") {
  displayShared("27", "ACT III · EXPOSE THE OFFER", "No private version");
  addStoryChoice("Let Peaches leave", "30", "The crew separates", false, {}, "27");
  addStoryChoice("Give Lemon a chance to refuse", "28", "Ask him to withdraw the offer");
  addStoryChoice("Save and send the proof", "e8", "Keep the exact exchange", false, {}, "27");
} else if (chapter === "28") {
  displayShared("28", "ACT III · REFUSAL", "A refusal has to be his");
  addStoryChoice("Accept Peaches’ terms", "31", "Leave together without following Camila", false, {}, "28");
  addStoryChoice("Separate instead", "30", "End the partnership", false, {}, "28");
} else if (chapter === "38") {
  displayShared("38", "ACT III · CONFRONTATION", "Punishment is not an answer");
  addStoryChoice("Step back", "27", "Expose the offer and let the others choose");
  addStoryChoice("Attack Lemon", "e6", "Risk fatally injuring him", true, {}, "38");
} else if (chapter === "32") {
  displayShared("32", "REPLAY · CHARACTER PROFILES", "Another version of the night");
  const checkpoint = sessionStorage.getItem(checkpointKey);
  if (checkpoint) addChoice("Revisit the saved decision", checkpoint, "Return to the choice before the ending");
  const restartChoice = addChoice("Start again", "story.html?chapter=01", "Return to the garage and reset this run");
  restartChoice.addEventListener("click", () => sessionStorage.removeItem(checkpointKey));
  Object.keys(window.storyDraft.profiles).forEach(addProfileChoice);
} else if (["29", "30", "31", "e4", "e5", "e6", "e7", "e8"].includes(chapter)) {
  displayEnding(chapter);
} else {
  throw new Error(`Unknown story chapter "${chapter}".`);
}
