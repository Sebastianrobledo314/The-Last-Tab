const passages = new Map(window.storyDraft.passages.map((passage) => [passage.id, passage]));
const params = new URLSearchParams(window.location.search);
const chapter = params.get("chapter") || "01";
const firstAccount = params.get("first") || "";
const chapterLabel = document.querySelector("#chapter-label");
const chapterTitle = document.querySelector("#chapter-title");
const storyCopy = document.querySelector("#story-copy");
const storyChoices = document.querySelector("#story-choices");
const accountIds = {
  apple: ["a1", "a2", "a3"],
  lemon: ["l1", "l2", "l3"],
  oranges: ["o1", "o2", "o3"],
  peaches: ["p1", "p2", "p3"],
};
const accountNames = Object.keys(accountIds);
const accountQuestionPrompts = {
  apple: ["Press Apple about access to the case", "Ask why he hid the loss"],
  lemon: ["Press Lemon about choosing the alcove", "Ask what he feared"],
  oranges: ["Press Oranges about abandoning the corridor", "Ask what frightened him"],
  peaches: ["Press Peaches about giving Camila the date", "Ask what she wants now"],
};
const endings = [
  { id: "e1" },
  { id: "e2" },
  { id: "e3" },
  { id: "e4" },
  { id: "e5" },
  { id: "e6" },
  { id: "e7" },
  { id: "e8" },
];

function addChoice(label, href, detail, isDanger = false) {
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
  storyChoices.append(link);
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

function displayPassages(ids) {
  ids.forEach(displayPassage);
}

function setHeader(label, title) {
  chapterLabel.textContent = label;
  chapterTitle.textContent = title;
}

function currentAccountUrl(account, isSecond = false) {
  const query = new URLSearchParams({ chapter: account });
  if (firstAccount) query.set("first", firstAccount);
  if (isSecond) query.set("second", account);
  return `story.html?${query}`;
}

function showAccountChoices(excluded = "", isSecond = false) {
  accountNames
    .filter((name) => name !== excluded)
    .forEach((name) => addChoice(
      name[0].toUpperCase() + name.slice(1),
      currentAccountUrl(name, isSecond),
      "Read this character's account",
    ));
}

function showEmphasisChoices(account, continueHref) {
  const [firstPrompt, secondPrompt] = accountQuestionPrompts[account];
  addChoice(firstPrompt, continueHref, "Emphasize this question");
  addChoice(secondPrompt, continueHref, "Emphasize this question");
}

function displayEnding(id) {
  const ending = endings.find((item) => item.id === id);
  const passage = passages.get(id);
  if (!ending || !passage) {
    throw new Error(`Ending "${id}" is missing from the narrative draft.`);
  }
  const isStandoff = ["e4", "e5", "e6"].includes(id);
  setHeader(
    isStandoff ? "STAND-OFF — ENDS IN DEATH" : "ENDING",
    passage.title,
  );
  displayPassage(id);
  addChoice("Start again", "film.html", "Return to the opening scene");
  addChoice("Return to the final choice", "story.html?chapter=25", "Choose another path");
}

function showAccount(account, isSecond) {
  const ids = accountIds[account];
  if (!ids) {
    throw new Error(`Unknown account "${account}".`);
  }
  const properName = account[0].toUpperCase() + account.slice(1);
  setHeader(
    `${isSecond ? "SECOND ACCOUNT" : "FIRST ACCOUNT"} — ${properName.toUpperCase()}`,
    `${properName}'s account`,
  );
  displayPassages(ids);

  const clipQuery = new URLSearchParams({
    clip: isSecond ? "F03" : "F02",
    next: isSecond ? "24" : "d2",
    ...(isSecond ? { first: firstAccount, second: account } : { first: account }),
  });
  const destination = `film.html?${clipQuery}`;
  showEmphasisChoices(account, destination);
}

function displayShared(id, label, title) {
  const passage = passages.get(id);
  if (!passage) {
    throw new Error(`Shared passage "${id}" is missing from story-content.js.`);
  }
  setHeader(label, title);
  displayPassage(id);
}

if (chapter === "01") {
  displayShared("01", "ACT I — THE PLACE THEY AGREED ON", "The place they agreed on");
  addChoice("Watch the garage scene", "film.html?clip=F01&next=02", "Watch F01 before the accounts begin");
} else if (chapter === "02") {
  displayShared("02", "ACT I — BEFORE ANYBODY TELLS IT", "Before anybody tells it");
  showAccountChoices("peaches");
} else if (accountIds[chapter]) {
  const isSecond = Boolean(params.get("second"));
  showAccount(chapter, isSecond);
} else if (chapter === "23") {
  displayShared("23", "ACT II — THE PERSON THEY LEFT OUT", "A fourth voice");
  const accountQuery = new URLSearchParams({ chapter: "second-round", first: firstAccount });
  addChoice("Listen to Peaches", `story.html?${accountQuery}`, "Let her explain before choosing");
  const accusationQuery = new URLSearchParams({ chapter: "r2", first: firstAccount });
  addChoice("Accuse her at gunpoint", `story.html?${accusationQuery}`, "The accusation changes the room", true);
} else if (chapter === "r2") {
  setHeader("THE ROOM TURNS", "Peaches asks to explain");
  storyCopy.textContent = "The draft branches here. Decide whether Apple listens or fires before Peaches can explain.";
  const accountQuery = new URLSearchParams({ chapter: "second-round", first: firstAccount });
  addChoice("Let her explain", `story.html?${accountQuery}`, "Return to the account choice");
  addChoice("Fire before she explains", "story.html?chapter=e5", "Reach the stand-off ending", true);
} else if (chapter === "second-round") {
  setHeader("ACT II — CHOOSE A SECOND ACCOUNT", "Whose version comes next?");
  showAccountChoices(firstAccount, true);
} else if (chapter === "24") {
  displayShared("24", "ACT II — THE MESSAGE ABOVE THE MESSAGE", "The message above the message");
  addChoice("Continue to the final decision", "story.html?chapter=25", "Move into Act III");
} else if (chapter === "d2") {
  setHeader("ACT I — THE FIRST ACCOUNT IS HEARD", "What happens next?");
  storyCopy.textContent = "The account is over. Apple can continue, threaten Lemon, or leave before Peaches arrives.";
  const continueQuery = new URLSearchParams({ chapter: "23", first: firstAccount });
  const threatQuery = new URLSearchParams({ chapter: "r1", first: firstAccount });
  const leaveQuery = new URLSearchParams({ chapter: "e7", first: firstAccount });
  addChoice("Continue to the garage conversation", `story.html?${continueQuery}`, "Peaches is about to arrive");
  addChoice("Threaten Lemon", `story.html?${threatQuery}`, "Raise the weapon", true);
  addChoice("Leave the garage", `story.html?${leaveQuery}`, "End this account early");
} else if (chapter === "r1") {
  setHeader("A WARNING", "Lemon may fire");
  storyCopy.textContent = "Lemon warns Apple that he may fire. Apple can back down or maintain the threat.";
  const returnQuery = new URLSearchParams({ chapter: "23", first: firstAccount });
  addChoice("Back down", `story.html?${returnQuery}`, "Return to the garage conversation");
  addChoice("Maintain the threat", "story.html?chapter=e4", "Reach the stand-off ending", true);
} else if (chapter === "25") {
  displayShared("25", "ACT III — WHAT LEAVES THE ROOM", "Enough to choose");
  addChoice("Back Lemon's deal", "story.html?chapter=26", "Accept the handover");
  addChoice("Expose the offer", "story.html?chapter=27", "Read Lemon's message aloud");
  addChoice("Demand that Lemon refuse", "story.html?chapter=28", "Make the refusal his choice");
  addChoice("Threaten Lemon", "story.html?chapter=r3", "Raise the weapon", true);
} else if (chapter === "26") {
  displayShared("26", "ACT III — THE PRICE OF AGREEMENT", "The price of agreement");
  addChoice("Confirm the handover", "film.html?clip=F04A&ending=e1", "Continue to the filmed ending");
  addChoice("Reconsider the deal", "story.html?chapter=27", "Return to the offer");
} else if (chapter === "27") {
  displayShared("27", "ACT III — NO PRIVATE VERSION", "No private version");
  addChoice("Let Peaches leave", "film.html?clip=F04B&ending=e2", "Continue to the filmed ending");
  addChoice("Send the exact offer to Camila", "story.html?chapter=e8", "Keep the receipt");
  addChoice("Demand that Lemon refuse", "story.html?chapter=28", "Return to the final demand");
} else if (chapter === "28") {
  displayShared("28", "ACT III — A REFUSAL HAS TO BE HIS", "A refusal has to be his");
  addChoice("Lemon sends his refusal", "film.html?clip=F04C&ending=e3", "Continue to the filmed ending");
} else if (chapter === "r3") {
  setHeader("THE LAST WARNING", "Lemon raises his gun");
  storyCopy.textContent = "The draft gives Apple one last chance to lower his weapon. What happens next depends on that choice.";
  addChoice("Lower the weapon", "story.html?chapter=27", "Rejoin the exposed offer");
  addChoice("Keep the threat", "story.html?chapter=e6", "Reach the stand-off ending", true);
} else if (endings.some((ending) => ending.id === chapter)) {
  displayEnding(chapter);
} else {
  throw new Error(`Unknown story chapter "${chapter}".`);
}
