// Game state, rules and dialogue for The Last Light of Gullrock.
// Every action here is a real rule: the UI and the screenshot presets both
// call these same functions, so a screenshot frame is always a real state.

import { ITEMS, OBJECTIVES, SCENES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    scene: 'lamp',
    inventory: [],
    selected: null, // selected inventory item id
    flags: {},
    dialogue: null, // { speaker, text, choices: [{label, do}] }
    narration: 'Click to begin. The lamp is dark, and dusk is coming.',
    hover: null, // hotspot id under the cursor
    mouse: { x: 0, y: 0 },
    time: 0, // seconds of animation time (frozen for screenshots)
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    beam: 0, // lamp beam angle once lit
    lampLitAt: 0,
    toast: '', // short feedback line shown above the inventory
    toastAt: 0,
  };
}

export function hasItem(w, id) { return w.inventory.includes(id); }
export function flag(w, id) { return !!w.flags[id]; }

export function objectivesDone(w) {
  const f = w.flags;
  return {
    key: !!f.key,
    cellar: !!f.cellarUnlocked,
    supplies: !!(f.oil && f.wick && f.pipe),
    flint: !!f.flint,
    ready: !!(f.wickIn && f.oiled && f.lensClean),
    light: !!(f.lit && f.cranked),
  };
}
export function objectiveCount(w) {
  return Object.values(objectivesDone(w)).filter(Boolean).length;
}
export function objectiveList(w) {
  const done = objectivesDone(w);
  return OBJECTIVES.map((o) => ({ ...o, done: done[o.id] }));
}

export function say(w, speaker, text, choices = null) {
  w.dialogue = { speaker, text, choices: choices || [{ label: '(Continue)', do: 'close' }] };
}

export function closeDialogue(w) { w.dialogue = null; }

export function narrate(w, text) { w.narration = text; }

export function toast(w, text) { w.toast = text; w.toastAt = w.time; }

export function takeItem(w, id) {
  if (hasItem(w, id)) return false;
  w.inventory.push(id);
  return true;
}

export function startGame(w) {
  w.screen = SCREEN_PLAY;
  w.scene = 'lamp';
  w.startedAt = w.time;
  narrate(w, 'The lamp is dark. The Starling will be on the rocks by dusk unless I relight it.');
  say(w, 'Wren', 'The lamp is cold and the lens is filmed with salt. I need oil, a fresh wick — and something to strike a spark with. The cottage below holds the keeper’s stores.', [
    { label: 'Check the cottage first', do: 'goto-cottage' },
    { label: 'Look out at the sea', do: 'look-sea' },
  ]);
}

export function goTo(w, scene) {
  w.scene = scene;
  w.selected = null;
  closeDialogue(w);
  const names = { lamp: 'lamp room', cottage: 'cottage', garden: 'cliff garden', cellar: 'cellar' };
  narrate(w, `The ${names[scene]}.`);
}

// ---- dialogue actions -------------------------------------------------

function tomasDialogue(w) {
  const f = w.flags;
  if (hasItem(w, 'pipe') && !f.flint) {
    say(w, 'Old Tomas', 'That’s my pipe! I thought the rats had it. You’ve a good eye, Wren. Here — take my flint striker. Light that lamp, girl, or we’ll be fishing the Starling’s crew out of the surf.', [
      { label: 'Take the flint striker', do: 'take-flint' },
      { label: '“The storm is coming fast.”', do: 'tomas-storm' },
    ]);
    return;
  }
  if (f.flint) {
    say(w, 'Old Tomas', 'You’ve the flint, the oil, the wick? Then stop jawing and light it. The Starling’s sails are already on the horizon.', [
      { label: '“I’m going. Keep the boat ready.”', do: 'close' },
    ]);
    return;
  }
  say(w, 'Old Tomas', 'Storm’s coming, Wren. The Starling will be on the rocks by dusk if that lamp stays dark. Old Bram would spin in his grave.', [
    { label: '“What does the lamp need?”', do: 'tomas-needs' },
    { label: '“Have you a flint I could borrow?”', do: 'tomas-flint' },
    { label: '“I’ll see to the lamp.”', do: 'close' },
  ]);
}

function doDialogue(w, action) {
  const f = w.flags;
  switch (action) {
    case 'close': closeDialogue(w); break;
    case 'goto-cottage':
      closeDialogue(w); goTo(w, 'cottage');
      narrate(w, 'Down the winding stair to the cottage. The keeper’s stores are here — somewhere.');
      break;
    case 'look-sea':
      closeDialogue(w);
      narrate(w, 'Through the salt-streaked glass: the Starling, sails reefed, beating toward the rocks. Dusk is not far off.');
      break;
    case 'tomas-needs':
      say(w, 'Old Tomas', 'A fresh wick, good oil, and a clean lens — a lamp won’t burn through salt film. And a spark, of course. No spark, no light, no ship.', [
        { label: '“Where would I find a spark?”', do: 'tomas-flint' },
        { label: '“I’ll gather it all.”', do: 'close' },
      ]);
      break;
    case 'tomas-flint':
      say(w, 'Old Tomas', 'My flint striker? Aye, I’d lend it — but I’ll want my pipe first. Carved briar, lost it down in the cellar weeks ago, down where the rats nest. Bring me the pipe, and the flint is yours.', [
        { label: '“I’ll find your pipe.”', do: 'close' },
        { label: '“What does the lamp need?”', do: 'tomas-needs' },
      ]);
      break;
    case 'tomas-storm':
      say(w, 'Old Tomas', 'Aye, fast as a gull with a stolen fish. Light that lamp, Wren.', [
        { label: '“I’m going.”', do: 'close' },
      ]);
      break;
    case 'take-flint':
      takeItem(w, 'flint');
      f.flint = true;
      w.inventory = w.inventory.filter((i) => i !== 'pipe');
      closeDialogue(w);
      toast(w, 'Got the Flint Striker!');
      narrate(w, 'Flint and steel, warm from Tomas’s pocket. Now the lamp: wick, oil, clean lens — then a spark.');
      break;
    default: closeDialogue(w);
  }
}

export function chooseDialogue(w, index) {
  if (!w.dialogue || !w.dialogue.choices[index]) return;
  doDialogue(w, w.dialogue.choices[index].do);
}

// ---- hotspots ---------------------------------------------------------

function useItemOn(w, item, hs) {
  const f = w.flags;
  // Lamp room interactions
  if (w.scene === 'lamp' && hs === 'lamp') {
    if (item === 'wick' && !f.wickIn) {
      f.wickIn = true; w.inventory = w.inventory.filter((i) => i !== 'wick');
      toast(w, 'Wick fitted into the lamp.');
      narrate(w, 'The fresh wick sits snug in the burner. It needs oil now — and a clean lens.');
      return true;
    }
    if (item === 'oil' && f.wickIn && !f.oiled) {
      f.oiled = true; w.inventory = w.inventory.filter((i) => i !== 'oil');
      toast(w, 'Lamp filled with oil.');
      narrate(w, 'Oil glugs into the reservoir. The wick drinks it up, dark and ready.');
      return true;
    }
    if (item === 'oil' && !f.wickIn) {
      narrate(w, 'No wick in the burner yet — the oil would have nothing to burn. Find a spare wick first.');
      return true;
    }
    if (item === 'flint' && f.wickIn && f.oiled) {
      f.lit = true; w.lampLitAt = w.time;
      toast(w, 'The lamp is LIT!');
      narrate(w, 'The spark catches! The wick blooms into flame — warm gold against the dusk. Now wind the crank to turn the beam.');
      return true;
    }
    if (item === 'flint' && (!f.wickIn || !f.oiled)) {
      narrate(w, 'Nothing to catch the spark yet. The lamp needs a wick and oil first.');
      return true;
    }
  }
  if (w.scene === 'lamp' && hs === 'lens' && item === 'cloth' && !f.lensClean) {
    f.lensClean = true; w.inventory = w.inventory.filter((i) => i !== 'cloth');
    toast(w, 'Lens polished clean.');
    narrate(w, 'The cloth sweeps the salt film away. The great lens gleams, ready to throw the light for miles.');
    return true;
  }
  if (w.scene === 'cottage' && hs === 'cellar-door' && item === 'key' && !f.cellarUnlocked) {
    f.cellarUnlocked = true; w.inventory = w.inventory.filter((i) => i !== 'key');
    toast(w, 'Cellar unlocked!');
    narrate(w, 'The brass key turns with a rusty clunk. Cold, oily air breathes up from the cellar steps.');
    return true;
  }
  return false;
}

export function activateHotspot(w, hsId) {
  const f = w.flags;
  w.clicks++;
  // Using a selected item on a hotspot.
  if (w.selected) {
    const item = w.selected;
    w.selected = null;
    if (useItemOn(w, item, hsId)) return;
    narrate(w, `That won’t work — the ${ITEMS[item].name.toLowerCase()} doesn’t belong on the ${hsId.replace(/-/g, ' ')}.`);
    return;
  }
  const scene = w.scene;
  // Navigation hotspots.
  const hs = SCENES[scene].hotspots.find((h) => h.id === hsId);
  if (hs && hs.nav) {
    if (hsId === 'cellar-door') {
      if (!f.cellarUnlocked) {
        narrate(w, 'Locked. The cellar key must be somewhere in the cottage — Old Bram never went anywhere without it.');
        return;
      }
      goTo(w, 'cellar');
      narrate(w, 'Down into the cellar. Oil, wicks and old sea chests — and something small, carved, that Tomas lost.');
      return;
    }
    goTo(w, hs.nav);
    return;
  }

  switch (`${scene}:${hsId}`) {
    case 'lamp:lamp':
      if (!f.wickIn) narrate(w, 'The great lamp, cold and dark. The burner is empty — it needs a fresh wick and oil.');
      else if (!f.oiled) narrate(w, 'The wick is in, but the reservoir is dry. It needs lamp oil.');
      else if (!f.lit) narrate(w, 'Wick in, oil in. Now it wants a spark — a flint striker would do it.');
      else if (!f.cranked) narrate(w, 'The lamp burns bright! Now wind the crank to set the beam turning.');
      else narrate(w, 'The lamp burns steady, its beam sweeping the bay.');
      break;
    case 'lamp:lens':
      narrate(w, f.lensClean ? 'The lens is polished to a shine — the light will carry for miles.' : 'The Fresnel lens is filmed with salt. It needs a good polish with a soft cloth.');
      break;
    case 'lamp:crank':
      if (!f.lit) narrate(w, 'The winding crank. No use turning it while the lamp is dark.');
      else if (!f.cranked) {
        f.cranked = true;
        w.screen = SCREEN_WIN; w.wonAt = w.time;
        toast(w, 'The beam turns!');
        narrate(w, 'The beam turns, sweeping the bay. The Starling is safe — Gullrock keeps its light.');
      } else narrate(w, 'The crank turns smoothly, the beam sweeping the sea.');
      break;
    case 'lamp:window':
      narrate(w, f.lit ? 'Through the glass: the Starling turns away from the rocks, safe in the beam.' : 'Through the salt-streaked glass: the Starling, sails reefed, beating toward the rocks. Dusk is not far off.');
      break;
    case 'lamp:logbook':
      say(w, 'Keeper’s Logbook', '“Day 41: wick changed, lens polished. Day 42: Tomas lost his pipe in the cellar again — the fool. Day 43: storm coming. If the lamp ever fails, remember: wick, oil, clean glass, spark — in that order.” — Old Bram', [
        { label: '“Wick, oil, clean glass, spark.”', do: 'close' },
      ]);
      break;
    case 'cottage:drawer':
      if (!f.key) {
        f.key = true; takeItem(w, 'key');
        toast(w, 'Found the Brass Key!');
        narrate(w, 'Under a stack of old charts: a heavy brass key. The cellar key, by the look of it.');
      } else narrate(w, 'The drawer holds only old charts and a dried-out ink pot now.');
      break;
    case 'cottage:cloth-hook':
      if (!f.cloth) {
        f.cloth = true; takeItem(w, 'cloth');
        toast(w, 'Took the Lens Cloth.');
        narrate(w, 'The lens cloth, soft and smelling faintly of oil. The great lens will shine again.');
      } else narrate(w, 'The hook is empty now.');
      break;
    case 'cottage:fireplace':
      narrate(w, 'The fire is banked low, peat smoke curling up the chimney. A kettle ticks as it cools.');
      break;
    case 'cottage:note':
      say(w, 'A note on the mantel', '“Wren — if the lamp fails, don’t panic. Wick in the cellar box, oil in the barrel, my flint is with Tomas (he owes me a pipe). Polish the lens or the light won’t carry. — Bram”', [
        { label: '“Bram always knew.”', do: 'close' },
      ]);
      break;
    case 'cottage:portrait':
      narrate(w, 'Old Bram, keeper for forty years, painted with his pipe and his stubborn chin. He’d want the lamp lit.');
      break;
    case 'cottage:cellar-door':
      if (!f.cellarUnlocked) narrate(w, 'Locked. The cellar key must be somewhere in the cottage — Old Bram never went anywhere without it.');
      else { goTo(w, 'cellar'); narrate(w, 'Down into the cellar. Oil, wicks and old sea chests — and something small, carved, that Tomas lost.'); }
      break;
    case 'garden:tomas': tomasDialogue(w); break;
    case 'garden:boat':
      narrate(w, 'Tomas’s rowboat, tarred and patched, riding at its mooring. He keeps it ready for a rescue — let’s hope he won’t need it tonight.');
      break;
    case 'garden:shed':
      narrate(w, 'The tool shed, padlocked against the gulls. Nothing here but rope, tar and a broken oar.');
      break;
    case 'garden:gulls':
      narrate(w, 'Gulls wheel over the bay, crying. They know a storm is coming before any sailor does.');
      break;
    case 'garden:cliff':
      narrate(w, 'The cliff edge, sheer down to the rocks. From here the Starling’s lights are already visible, beating in toward the bay.');
      break;
    case 'cellar:oil-barrel':
      if (!f.oil) {
        f.oil = true; takeItem(w, 'oil');
        toast(w, 'Took the Oil Can.');
        narrate(w, 'The barrel is nearly full. I fill the dented oil can — enough for a whole night’s burning.');
      } else narrate(w, 'The oil barrel, dark and slick-smelling. The can is already full.');
      break;
    case 'cellar:wick-box':
      if (!f.wick) {
        f.wick = true; takeItem(w, 'wick');
        toast(w, 'Took a Spare Wick.');
        narrate(w, 'A box of fresh cotton wicks, each in its paper. One will do — the lamp takes only one.');
      } else narrate(w, 'The wick box, still full of spares.');
      break;
    case 'cellar:chest':
      if (!f.pipe) {
        f.pipe = true; takeItem(w, 'pipe');
        toast(w, 'Found Tomas’s Pipe!');
        narrate(w, 'Under a coil of rope in the old sea chest: a carved briar pipe. Tomas’s! He’ll trade his flint striker for this, no question.');
      } else narrate(w, 'The sea chest, open and empty now, smelling of salt and old rope.');
      break;
    case 'cellar:cobweb':
      narrate(w, 'Cobwebs thick as fishing net. Something small scuttles away into the dark. Best not to linger.');
      break;
    default:
      narrate(w, 'Nothing more here.');
  }
}

export function hotspotAt(w, x, y) {
  if (w.screen !== SCREEN_PLAY || w.dialogue) return null;
  for (const h of SCENES[w.scene].hotspots) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

export function inventorySlotAt(w, x, y) {
  if (y < 712 || y > 788) return -1;
  const i = Math.floor((x - 300) / 72);
  return i >= 0 && i < w.inventory.length ? i : -1;
}

export function playTime(w) {
  const end = w.screen === SCREEN_WIN ? w.wonAt : w.time;
  return Math.max(0, end - w.startedAt);
}
