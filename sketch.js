/*
  MEMORY RECONSTRUCTION
  Original sketch code by Harlee Dao and collaborators, 2026.
  Uses p5.js 2.3.0 (LGPL-2.1); see LICENSES.md.
*/

const CANVAS_W = 1920;
const CANVAS_H = 1080;
const RED = [240, 34, 24];
const BLUE = [22, 75, 255];
const ASSET_PATH = "assets/";

const libraries = { hair: [], nose: [], mouth: [] };
const memoryOptions = {
  location: ["bus stop near campus", "parking level B2", "outside a convenience store", "the east stairwell"],
  date: ["late October", "a Thursday", "after the rain", "the night before exams"],
  time: ["around 9:40 PM", "just after sunset", "between classes", "before the last bus"],
  dialogue: ["\"You will not tell anyone.\"", "\"I remember a voice, not a face.\"", "\"Please leave me alone.\"", "\"Someone was watching.\""]
};

const state = {
  evidenceMode: false,
  match: 38,
  pausedUntil: 0,
  nextChange: { hair: 0, nose: 0, mouth: 0, ears: 0, fragment: 0 },
  features: { hair: 0, nose: 0, mouth: 0, ears: 0 },
  fragments: {},
  documented: { hair: 3, nose: 8, mouth: 1 }
};

let fixedEyes;
let documentedFace;

function preload() {
  fixedEyes = loadImage(`${ASSET_PATH}eyes-fixed.png`);
  documentedFace = loadImage(`${ASSET_PATH}documented-face.png`);
  loadLibrary("hair", 15);
  loadLibrary("nose", 15);
  loadLibrary("mouth", 15);
}

function loadLibrary(type, amount) {
  for (let number = 1; number <= amount; number += 1) {
    const name = `${type}-${nf(number, 2)}.png`;
    libraries[type].push(loadImage(`${ASSET_PATH}${name}`));
  }
}

function setup() {
  const canvas = createCanvas(CANVAS_W, CANVAS_H);
  canvas.parent("sketch-holder");
  canvas.elt.setAttribute("aria-label", "A face reconstructed from shifting fragments. Click the portrait to pause it.");
  documentedFace.filter(GRAY);
  selectNewFeatures();
  selectNewFragments();
  connectEvidenceButton();
}

function connectEvidenceButton() {
  const button = select("#evidence-button");
  button.mousePressed(toggleEvidenceMode);
}

function toggleEvidenceMode() {
  state.evidenceMode = !state.evidenceMode;
  select("#evidence-button").attribute("aria-pressed", state.evidenceMode);
}

function draw() {
  background(239, 238, 233);
  updateCursor();
  updateArtwork();
  drawInterface();
  drawPortrait();
  drawFragments();
  drawFooter();
}

function updateArtwork() {
  if (!isPaused()) cycleFeatures();
  cycleOneFragment();
  updateMatch();
}

function updateCursor() {
  cursor(state.evidenceMode ? CROSS : ARROW);
}

function isPaused() {
  return millis() < state.pausedUntil;
}

function cycleFeatures() {
  cycleFeature("hair", 5000);
  cycleFeature("nose", 3300);
  cycleFeature("mouth", 4100);
  cycleFeature("ears", 6300);
}

function cycleFeature(feature, delay) {
  if (millis() < state.nextChange[feature]) return;
  state.features[feature] = floor(random(15));
  state.nextChange[feature] = millis() + delay;
}

function cycleOneFragment() {
  if (millis() < state.nextChange.fragment) return;
  const names = Object.keys(memoryOptions);
  const name = random(names);
  state.fragments[name] = random(memoryOptions[name]);
  state.nextChange.fragment = millis() + 2600;
}

function selectNewFeatures() {
  Object.keys(state.features).forEach((name) => state.features[name] = floor(random(15)));
}

function selectNewFragments() {
  Object.keys(memoryOptions).forEach((name) => state.fragments[name] = random(memoryOptions[name]));
}

function updateMatch() {
  const target = traitMatch() + random(-1.4, 1.4);
  state.match = constrain(lerp(state.match, target, 0.035), 18, 99);
}

function traitMatch() {
  let score = 18;
  ["hair", "nose", "mouth"].forEach((name) => score += state.features[name] === state.documented[name] ? 24 : 0);
  return state.evidenceMode && overPortrait() ? max(score, 86) : score;
}

function drawInterface() {
  drawCornerMarks();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  fill(18);
  textSize(74);
  text("WHAT DO THEY LOOK LIKE?", width / 2, 100);
  drawTopText();
}

function drawTopText() {
  textAlign(RIGHT, TOP);
  textSize(20);
  text("CREATED BY THE ONE WHO REMEMBERS", 1815, 62);
  fill(RED);
  text("SDG 5.2  /  END VIOLENCE AGAINST WOMEN AND GIRLS", 1815, 92);
}

function drawCornerMarks() {
  stroke(18);
  strokeWeight(6);
  noFill();
  corner(42, 43, 1, 1);
  corner(1878, 43, -1, 1);
  corner(42, 1037, 1, -1);
  corner(1878, 1037, -1, -1);
}

function corner(x, y, horizontal, vertical) {
  line(x, y, x + 80 * horizontal, y);
  line(x, y, x, y + 70 * vertical);
}

function portraitArea() {
  return { x: 705, y: 158, w: 510, h: 650 };
}

function drawPortrait() {
  const area = portraitArea();
  drawFaceBase(area);
  drawEars(area);
  image(libraries.hair[state.features.hair], 630, 158, 660, 334);
  image(fixedEyes, 710, 400, 500, 103);
  image(libraries.nose[state.features.nose], 710, 480, 500, 102);
  image(libraries.mouth[state.features.mouth], 710, 562, 500, 202);
  if (state.evidenceMode && overPortrait()) revealEvidence(area);
  drawFeatureMarkers();
}

function drawFaceBase(area) {
  noStroke();
  fill(183);
  rect(area.x + 175, area.y + 525, 160, 190, 28);
  fill(202);
  ellipse(area.x + area.w / 2, area.y + 340, 470, 600);
  fill(226);
  ellipse(area.x + area.w / 2 - 62, area.y + 336, 155, 490);
}

function drawEars(area) {
  const earHeight = 115 + state.features.ears * 4;
  fill(188);
  ellipse(area.x + 28, area.y + 370, 64, earHeight);
  ellipse(area.x + area.w - 28, area.y + 370, 64, earHeight);
}

function revealEvidence(area) {
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.arc(mouseX, mouseY, 115, 0, TWO_PI);
  drawingContext.clip();
  image(documentedFace, area.x, area.y, area.w, area.h);
  drawingContext.restore();
  drawScannerRing();
}

function drawScannerRing() {
  noFill();
  stroke(RED);
  strokeWeight(4);
  ellipse(mouseX, mouseY, 230);
  line(mouseX - 132, mouseY, mouseX - 92, mouseY);
  line(mouseX + 92, mouseY, mouseX + 132, mouseY);
}

function drawFeatureMarkers() {
  const markers = [
    [680, 270, 150, 72, "HAIR", "UNVERIFIED"], [765, 401, 118, 65, "EYES", "REMEMBERED"],
    [850, 500, 95, 70, "NOSE", "UNVERIFIED"], [770, 590, 125, 72, "MOUTH", "UNVERIFIED"]
  ];
  markers.forEach((marker) => drawMarker(...marker));
}

function drawMarker(x, y, w, h, label, status) {
  noFill();
  stroke(RED);
  strokeWeight(3);
  rect(x, y, w, h);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(15);
  fill(18);
  text(label, x + w + 10, y);
  fill(label === "EYES" ? BLUE : RED);
  text(status, x + w + 10, y + 18);
}

function drawFragments() {
  drawFragment(182, 305, "APPROX. LOCATION", state.fragments.location);
  drawFragment(1340, 330, "DATE", state.fragments.date);
  drawFragment(1390, 470, "TIME", state.fragments.time);
  drawFragment(1400, 605, "REMEMBERED DIALOGUE", state.fragments.dialogue);
}

function drawFragment(x, y, label, content) {
  textAlign(LEFT, TOP);
  textSize(16);
  fill(18);
  text(label, x, y);
  fill(BLUE);
  textSize(21);
  text(content || "...", x, y + 23, 300);
  stroke(RED);
  strokeWeight(2);
  line(x, y + 58, x + 250, y + 58);
}

function drawFooter() {
  drawReconstructionStatus();
  drawMessage();
}

function drawReconstructionStatus() {
  textAlign(LEFT, TOP);
  fill(18);
  textSize(24);
  text("MEMORY RECONSTRUCTION", 66, 820);
  textSize(20);
  text(`STATUS: ${isPaused() ? "PAUSED" : "INCOMPLETE"}`, 66, 866);
  fill(RED);
  text(`MEMORY MATCH: ${round(state.match)}%`, 66, 902);
}

function drawMessage() {
  const paragraph = "\"If not me, who? If not now, when?\" — Emma Watson. Supporting SDG 5.2 means choosing to respond safely. Learn the 5Ds: Distract, Delegate, Document, Direct and Delay. Documentation can help validate someone’s experience: record only if it is safe, then share evidence privately with the person affected.";
  textAlign(CENTER, TOP);
  textStyle(NORMAL);
  fill(18);
  textSize(18);
  text(paragraph, 390, 853, 1050, 125);
  fill(RED);
  textSize(22);
  text("DON'T STAND BY, STAND UP.", 915, 984);
}

function overPortrait() {
  const area = portraitArea();
  return mouseX > area.x && mouseX < area.x + area.w && mouseY > area.y && mouseY < area.y + area.h;
}

function mousePressed() {
  if (overPortrait() && !state.evidenceMode) state.pausedUntil = millis() + 3000;
}
