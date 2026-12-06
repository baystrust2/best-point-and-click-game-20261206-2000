// Screenshot scenes for ?shot=cover|play|puzzle|finale.
// Each one plays the real rules forward from a fresh world — no state is
// teleported: items are taken through activateHotspot, dialogue through
// chooseDialogue, travel through goTo, exactly as a player would do it.

import { activateHotspot, chooseDialogue, goTo, startGame } from './world.js';

function step(w, fn) { fn(w); }

export function applyShot(w, name) {
  w.time = 3.0; // fixed animation time: deterministic frames
  if (name === 'cover') {
    // The cover: cliff garden, Tomas talking, key + cloth already in hand.
    startGame(w); chooseDialogue(w, 0); // go to the cottage
    activateHotspot(w, 'drawer'); // brass key
    activateHotspot(w, 'cloth-hook'); // lens cloth
    goTo(w, 'garden');
    activateHotspot(w, 'tomas'); // Tomas's dialogue, with choices
    w.mouse = { x: 890, y: 400 }; w.hover = 'tomas';
    return true;
  }
  if (name === 'play') {
    // The cottage mid-explore: drawer open, key found, note on the mantel.
    startGame(w); chooseDialogue(w, 0);
    activateHotspot(w, 'drawer');
    activateHotspot(w, 'note');
    w.mouse = { x: 285, y: 395 }; w.hover = 'drawer';
    return true;
  }
  if (name === 'puzzle') {
    // The cellar, supplies gathered: oil, wick and Tomas's pipe in hand.
    startGame(w); chooseDialogue(w, 0);
    activateHotspot(w, 'drawer');
    activateHotspot(w, 'cellar-door'); // locked: narrates
    w.selected = 'key';
    activateHotspot(w, 'cellar-door'); // unlock with the key
    activateHotspot(w, 'cellar-door'); // step down into the cellar
    activateHotspot(w, 'oil-barrel');
    activateHotspot(w, 'wick-box');
    activateHotspot(w, 'chest');
    w.mouse = { x: 800, y: 440 }; w.hover = 'chest';
    return true;
  }
  if (name === 'finale') {
    // The full playthrough to the win: lamp lit, beam turning, ship safe.
    startGame(w); chooseDialogue(w, 0);
    activateHotspot(w, 'drawer');
    activateHotspot(w, 'cloth-hook');
    w.selected = 'key'; activateHotspot(w, 'cellar-door');
    activateHotspot(w, 'cellar-door'); // step down into the cellar
    activateHotspot(w, 'oil-barrel');
    activateHotspot(w, 'wick-box');
    activateHotspot(w, 'chest');
    goTo(w, 'garden');
    activateHotspot(w, 'tomas');
    chooseDialogue(w, 0); // take the flint
    goTo(w, 'cottage');
    goTo(w, 'lamp');
    w.selected = 'wick'; activateHotspot(w, 'lamp');
    w.selected = 'oil'; activateHotspot(w, 'lamp');
    w.selected = 'cloth'; activateHotspot(w, 'lens');
    w.selected = 'flint'; activateHotspot(w, 'lamp');
    w.time = 63.0; // a believable playthrough length on the win screen
    activateHotspot(w, 'crank'); // wins the game
    w.beam = -0.5;
    return true;
  }
  return false;
}
