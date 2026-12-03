/**
 * Check an SGF game for consistency with FF[4] and with Go.
 *
 * A port of sgfmill/sgf_consistency.py: the same rules, the same order of
 * findings, the same wording. The errors are FF[4]'s own rules -- "Root
 * properties may only appear in root nodes", "Move properties must not be
 * mixed with setup properties within the same node", "B and W properties must
 * not be mixed within a node", KO without a move, setup points set twice, and
 * one game-info node per path. The warnings are legal SGF that is usually a
 * mistake: two moves of one colour in a row (with no PL to explain it), a
 * handicap game whose first move is Black, a move in the root node, and an RE
 * that is not in FF[4]'s mandatory format.
 *
 * The differential tests compare this with the Python library, so the two must
 * agree on every finding.
 */

import { formatVertex, interpretGoPoint, unescapeText } from "./properties.js";

export const ERROR = "error";
export const WARNING = "warning";

export const MOVE_PROPERTIES = new Set([
  "B", "W", "KO", "MN", "BL", "WL", "OB", "OW", "BM", "DO", "IT", "TE",
]);

export const SETUP_PROPERTIES = new Set(["AB", "AW", "AE", "PL"]);

export const ROOT_PROPERTIES = new Set(["AP", "CA", "FF", "GM", "ST", "SZ"]);

export const GAME_INFO_PROPERTIES = new Set([
  "AN", "BR", "BT", "CP", "DT", "EV", "GC", "GN", "ON", "OT", "PB", "PC",
  "PW", "RE", "RO", "RU", "SO", "TM", "US", "WR", "WT", "KM", "HA",
]);

/** The result forms FF[4] allows for RE. The score is optional. */
const RESULT = /^(?:0|Draw|Void|\?|[BW]\+(?:[0-9]+(?:\.[0-9]+)?|R|Resign|T|Time|F|Forfeit)?)$/;

const intersect = (set, identifiers) =>
  [...set].filter((identifier) => identifiers.includes(identifier)).sort();

/**
 * Check a game.
 *
 * Returns { findings, errors, warnings, codes, ok }. Each finding is
 * { severity, code, where, detail }, in tree order.
 */
export function checkConsistency(game) {
  const size = game.getSize();
  const findings = [];
  const add = (severity, code, where, detail) =>
    findings.push({ severity, code, where, detail });

  const root = game.getRoot();
  const handicapped = handicap(game) >= 2 && !hasSetup(root);

  const state = {
    index: 0,
    expected: handicapped ? "w" : "b",
    handicap: handicapped,
    movesSeen: 0,
    gameInfoSeen: false,
  };
  if (root.has("PL")) state.expected = colourOf(root);

  walk(root, true, state, size, add);

  const errors = findings.filter((finding) => finding.severity === ERROR);
  const warnings = findings.filter((finding) => finding.severity === WARNING);
  return {
    findings,
    errors,
    warnings,
    codes: [...new Set(findings.map((finding) => finding.code))].sort(),
    ok: findings.length === 0,
  };
}

function walk(node, isRoot, state, size, add) {
  const index = state.index;
  state.index += 1;

  const move = readMove(node, size);
  let where = `node ${index}`;
  if (move.colour) {
    // When the point cannot be read at all, show what the file says.
    const shown = !move.readable ? move.raw
      : move.point ? formatVertex(move.point) : "pass";
    where += ` (${move.colour === "b" ? "B" : "W"} ${shown})`;
  }

  if (move.colour && !move.readable) {
    add(ERROR, "bad-point", where,
        `${move.colour.toUpperCase()} names a point that is not on this board`);
  }

  const identifiers = node.identifiers();
  const moves = intersect(MOVE_PROPERTIES, identifiers);
  const setups = intersect(SETUP_PROPERTIES, identifiers);
  const mixed = moves.length > 0 && setups.length > 0;

  if (!isRoot) {
    for (const identifier of intersect(ROOT_PROPERTIES, identifiers)) {
      add(ERROR, "root-property-outside-root", where,
          `${identifier} is a root property, but this is not the root node`);
    }
  }
  if (mixed) {
    add(ERROR, "move-and-setup", where,
        `${moves.join("/")} cannot be mixed with ${setups.join("/")} in one node`);
  }

  if (node.has("B") && node.has("W")) {
    add(ERROR, "both-colours", where, "B and W in the same node");
  }
  if (node.has("KO") && !move.colour) {
    add(ERROR, "ko-without-move", where, "KO without a move in the same node");
  }

  checkSetup(node, where, add);
  checkGameInfo(node, state, where, add);
  checkResult(node, where, add);

  if (isRoot && move.colour) {
    add(WARNING, "move-in-root", where,
        "a move in the root node (legal, but bad style)");
  }

  // A node that mixes a move with setup properties is already reported as
  // broken; its PL says nothing, and calling the move a repeat would be a wrong
  // diagnosis of a different fault.
  if (node.has("PL") && !mixed) state.expected = colourOf(node);

  if (move.colour) {
    if (!mixed) checkAlternation(move.colour, state, where, add);
    state.expected = move.colour === "b" ? "w" : "b";
    state.movesSeen += 1;
  }

  const expected = state.expected;
  const movesSeen = state.movesSeen;
  const gameInfoSeen = state.gameInfoSeen;
  for (const child of node.children) {
    state.expected = expected;
    state.movesSeen = movesSeen;
    state.gameInfoSeen = gameInfoSeen;
    walk(child, false, state, size, add);
  }
}

function readMove(node, size) {
  const [colour, raw] = node.getRawMove();
  if (!colour) return { colour: null, point: null, readable: true, raw: "" };
  try {
    return { colour, point: interpretGoPoint(raw, size), readable: true,
             raw };
  } catch (error) {
    return { colour, point: null, readable: false, raw };
  }
}

function checkSetup(node, where, add) {
  let black, white, empty;
  try {
    [black, white, empty] = node.getSetupStones();
  } catch (error) {
    add(ERROR, "bad-point", where, "a setup point is not on this board");
    return;
  }

  const key = ([row, col]) => row * 1000 + col;
  const asMap = (points) => new Map(points.map((point) => [key(point), point]));
  const pairs = [
    ["AB", "AW", black, white],
    ["AB", "AE", black, empty],
    ["AW", "AE", white, empty],
  ];
  for (const [first, second, a, b] of pairs) {
    const firstMap = asMap(a);
    const both = b.filter((point) => firstMap.has(key(point)));
    if (both.length === 0) continue;
    const points = both.map(formatVertex).sort().join(", ");
    add(ERROR, "setup-point-clash", where,
        `${first} and ${second} both set ${points}`);
  }
}

function checkGameInfo(node, state, where, add) {
  const present = intersect(GAME_INFO_PROPERTIES, node.identifiers());
  if (present.length === 0) return;
  if (state.gameInfoSeen) {
    add(ERROR, "game-info-twice", where,
        `a second game-info node on this path (${present.join("/")})`);
  } else {
    state.gameInfoSeen = true;
  }
}

function checkResult(node, where, add) {
  const raw = node.getRaw("RE");
  if (!raw) return;
  const value = unescapeText(raw[0]).trim();
  if (!RESULT.test(value)) {
    add(WARNING, "bad-result", where, `RE[${value}] is not an FF[4] result`);
  }
}

function checkAlternation(colour, state, where, add) {
  const expected = state.expected;
  if (expected == null || colour === expected) return;
  if (state.movesSeen === 0 && state.handicap && colour === "b") {
    add(WARNING, "handicap-first-move", where,
        "with a handicap, White plays first, but this move is Black");
    return;
  }
  add(WARNING, "no-alternation", where,
      `${colour === "b" ? "Black" : "White"} played twice in a row`);
}

function colourOf(node) {
  const raw = node.getRaw("PL");
  if (!raw || !raw[0]) return "b";
  const value = unescapeText(raw[0]).trim().toLowerCase();
  return value.startsWith("w") ? "w" : "b";
}

function handicap(game) {
  const raw = game.getRoot().getRaw("HA");
  if (!raw) return 0;
  const value = Number(unescapeText(raw[0]).trim());
  return Number.isFinite(value) ? value : 0;
}

function hasSetup(node) {
  try {
    const [black, white, empty] = node.getSetupStones();
    return black.length + white.length + empty.length > 0;
  } catch (error) {
    return true;
  }
}
