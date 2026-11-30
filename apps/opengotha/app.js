(() => {
  // app/js/core/ranks.js
  var RANK_RE = /^(\d{1,2})\s*([KD])$/i;
  function parseRank(raw) {
    const text = String(raw ?? "").trim().toUpperCase();
    const match = RANK_RE.exec(text);
    if (!match) return null;
    const n = Number(match[1]);
    const dan = match[2] === "D";
    if (dan && (n < 1 || n > 9)) return null;
    if (!dan && (n < 1 || n > 30)) return null;
    return { dan, n };
  }
  function isValidRank(raw) {
    return parseRank(raw) !== null;
  }
  function isValidRating(raw) {
    if (raw === "" || raw === void 0 || raw === null) return true;
    const n = Number(raw);
    return Number.isFinite(n) && n >= -3e3 && n <= 3e3 && Number.isInteger(n);
  }
  function rankToInt(raw) {
    const parsed = parseRank(raw);
    if (!parsed) return -99;
    return parsed.dan ? parsed.n - 1 : -parsed.n;
  }
  function intToRank(value) {
    if (value >= 0) return `${value + 1}D`;
    return `${-value}K`;
  }

  // app/js/core/model.js
  var PARTICIPATION_BITS = 20;
  var RESULT_UNKNOWN = "RESULT_UNKNOWN";
  var RESULT_WHITE_WINS = "RESULT_WHITEWINS";
  var RESULT_BLACK_WINS = "RESULT_BLACKWINS";
  var RESULT_BOTH_WIN = "RESULT_BOTHWIN";
  var DEFAULT_GENERAL = {
    name: "New tournament",
    shortName: "",
    location: "",
    director: "",
    beginDate: today(),
    endDate: today(),
    numberOfRounds: "5",
    numberOfCategories: "1",
    size: "19",
    komi: "7.5",
    basicTime: "60",
    complementaryTimeSystem: "STDBYOYOMI",
    stdByoYomiTime: "30",
    nbMovesCanTime: "15",
    canByoYomiTime: "300",
    fischerTime: "10",
    bInternet: "false",
    genMMBar: "4D",
    genMMFloor: "20K",
    genMMZero: "30K",
    genNBW2ValueAbsent: "0",
    genNBW2ValueBye: "1",
    genMMS2ValueAbsent: "1",
    genMMS2ValueBye: "1",
    genRoundDownNBWMMS: "true",
    genCountNotPlayedGamesAsHalfPoint: "false"
  };
  var DEFAULT_HANDICAP = {
    hdBasedOnMMS: "true",
    hdNoHdRankThreshold: "1D",
    hdCorrection: "1",
    hdCeiling: "9"
  };
  var DEFAULT_PAIRING = {
    paiStandardNX1Factor: "0.5",
    paiBaAvoidDuplGame: "500000000000000",
    paiBaRandom: "0",
    paiBaDeterministic: "true",
    paiBaBalanceWB: "1000",
    paiMaAvoidMixingCategories: "20000000000000",
    paiMaMinimizeScoreDifference: "100000000000",
    paiMaDUDDWeight: "100000000",
    paiMaCompensateDUDD: "true",
    paiMaDUDDUpperMode: "MID",
    paiMaDUDDLowerMode: "MID",
    paiMaMaximizeSeeding: "5000000",
    paiMaLastRoundForSeedSystem1: "2",
    paiMaSeedSystem1: "SPLITANDRANDOM",
    paiMaSeedSystem2: "SPLITANDFOLD",
    paiMaAdditionalPlacementCritSystem1: "RATING",
    paiMaAdditionalPlacementCritSystem2: "NULL",
    paiSeBarThresholdActive: "true",
    paiSeRankThreshold: "4D",
    paiSeNbWinsThresholdActive: "true",
    paiSeDefSecCrit: "100000000000",
    paiSeMinimizeHandicap: "0",
    paiSeAvoidSameGeo: "100000000000",
    paiSePreferMMSDiffRatherThanSameCountry: "1",
    paiSePreferMMSDiffRatherThanSameClub: "3"
  };
  var DEFAULT_DP = {
    playerSortType: "name",
    gameFormat: "full",
    showPlayerGrade: "true",
    showPlayerCountry: "false",
    showPlayerClub: "true",
    showByePlayer: "true",
    showNotPairedPlayers: "true",
    showNotParticipatingPlayers: "false",
    showNotFinallyRegisteredPlayers: "false",
    displayNPPlayers: "false",
    displayNumCol: "true",
    displayPlCol: "true",
    displayCoCol: "true",
    displayClCol: "true",
    displayIndGamesInMatches: "true"
  };
  var DEFAULT_PUBLISH = {
    print: "true",
    exportToLocalFile: "true",
    htmlAutoScroll: "false"
  };
  var DEFAULT_PLACEMENT = [
    { name: "MMS", number: "1" },
    { name: "SOSM", number: "2" },
    { name: "SOSOSM", number: "3" },
    { name: "DC", number: "4" },
    { name: "NBW", number: "5" },
    { name: "NULL", number: "6" }
  ];
  var DEFAULT_TEAM_GENERAL = { teamSize: "4" };
  function nowStamp(date = /* @__PURE__ */ new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  }
  function newTournamentId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return `og-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  function today(date = /* @__PURE__ */ new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function createTournament(overrides = {}) {
    return {
      system: overrides.system === "SWISS" ? "SWISS" : "MACMAHON",
      meta: {
        dataVersion: "201",
        ogTournamentId: newTournamentId(),
        externalIPAddress: "127.0.0.1",
        runningMode: "---",
        fullVersionNumber: "3.52.03-web",
        saveDT: nowStamp(),
        extra: {},
        ...overrides.meta || {}
      },
      params: {
        general: { ...DEFAULT_GENERAL, ...overrides.general || {} },
        handicap: { ...DEFAULT_HANDICAP, ...overrides.handicap || {} },
        pairing: { ...DEFAULT_PAIRING, ...overrides.pairing || {} },
        dp: { ...DEFAULT_DP, ...overrides.dp || {} },
        publish: { ...DEFAULT_PUBLISH, ...overrides.publish || {} },
        placement: (overrides.placement || DEFAULT_PLACEMENT).map((c, i) => ({
          name: c.name,
          number: String(c.number ?? i + 1),
          extra: c.extra || {}
        })),
        categories: (overrides.categories || []).map((c) => ({ ...c })),
        unknown: []
      },
      team: {
        general: { ...DEFAULT_TEAM_GENERAL, ...overrides.team && overrides.team.general || {} },
        placement: (overrides.team && overrides.team.placement || []).map((c) => ({ ...c })),
        extra: {}
      },
      players: [],
      games: [],
      byes: [],
      teams: [],
      unknown: [],
      diagnostics: []
    };
  }
  function playerKey(name, firstName) {
    return `${String(name ?? "")}${String(firstName ?? "")}`.replace(/\s+/g, "").toUpperCase();
  }
  var GAME_RESULTS = [
    { value: RESULT_WHITE_WINS, label: "White wins", short: "W" },
    { value: RESULT_BLACK_WINS, label: "Black wins", short: "B" },
    { value: "RESULT_EQUAL", label: "Draw", short: "=" },
    { value: RESULT_BOTH_WIN, label: "Both win", short: "WW" },
    { value: "RESULT_BOTHLOSE", label: "Both lose", short: "LL" },
    { value: RESULT_UNKNOWN, label: "Not played yet", short: "?" }
  ];
  function baseResult(result) {
    return String(result || "").replace(/_BYDEF$/, "");
  }
  function pointsFor(result, isWhite) {
    const base = baseResult(result);
    switch (base) {
      case RESULT_WHITE_WINS:
        return isWhite ? 2 : 0;
      case RESULT_BLACK_WINS:
        return isWhite ? 0 : 2;
      case "RESULT_EQUAL":
        return 1;
      case RESULT_BOTH_WIN:
        return 2;
      case "RESULT_BOTHLOSE":
        return 0;
      default:
        return null;
    }
  }
  function makePlayer(data = {}) {
    const name = String(data.name ?? "").trim();
    const firstName = String(data.firstName ?? "").trim();
    return {
      key: data.key || playerKey(name, firstName),
      name,
      firstName,
      country: data.country ?? "",
      club: data.club ?? "",
      egfPin: data.egfPin ?? "",
      ffgLicence: data.ffgLicence ?? "",
      ffgLicenceStatus: data.ffgLicenceStatus ?? "",
      agaId: data.agaId ?? "",
      agaExpirationDate: data.agaExpirationDate ?? "",
      rank: data.rank ?? "30K",
      grade: data.grade ?? "",
      rating: data.rating ?? "0",
      ratingOrigin: data.ratingOrigin ?? "INI",
      smmsCorrection: data.smmsCorrection ?? "0",
      participating: data.participating ?? "1".repeat(PARTICIPATION_BITS),
      registeringStatus: data.registeringStatus ?? "FIN",
      extra: data.extra || {}
    };
  }
  function findPlayer(model, key) {
    return model.players.find((player) => player.key === key) || null;
  }
  function uniqueKey(model, base, ignoreKey = null) {
    const baseKey = String(base || "PLAYER").toUpperCase();
    const taken = new Set(model.players.filter((p) => p.key !== ignoreKey).map((p) => p.key));
    if (!taken.has(baseKey)) return baseKey;
    let suffix = 2;
    while (taken.has(`${baseKey}${suffix}`)) suffix += 1;
    return `${baseKey}${suffix}`;
  }
  function addPlayer(model, data) {
    const key = uniqueKey(model, playerKey(data.name, data.firstName));
    const player = makePlayer({ ...data, key });
    model.players.push(player);
    return player;
  }
  function updatePlayer(model, oldKey, patch) {
    const player = findPlayer(model, oldKey);
    if (!player) throw new Error(`Unknown player: ${oldKey}`);
    const nextName = patch.name !== void 0 ? String(patch.name).trim() : player.name;
    const nextFirst = patch.firstName !== void 0 ? String(patch.firstName).trim() : player.firstName;
    const nameChanged = nextName !== player.name || nextFirst !== player.firstName;
    const nextKey = nameChanged ? uniqueKey(model, playerKey(nextName, nextFirst), oldKey) : oldKey;
    Object.assign(player, patch, { name: nextName, firstName: nextFirst, key: nextKey });
    if (patch.extra) player.extra = { ...player.extra, ...patch.extra };
    if (nextKey !== oldKey) {
      for (const game of model.games) {
        if (game.white === oldKey) game.white = nextKey;
        if (game.black === oldKey) game.black = nextKey;
      }
      for (const bye of model.byes) {
        if (bye.player === oldKey) bye.player = nextKey;
      }
      for (const team of model.teams) {
        for (const board of team.boards) {
          if (board.player === oldKey) board.player = nextKey;
        }
      }
    }
    return player;
  }
  function removePlayer(model, key) {
    const gamesBefore = model.games.length;
    model.players = model.players.filter((player) => player.key !== key);
    model.games = model.games.filter((game) => game.white !== key && game.black !== key);
    model.byes = model.byes.filter((bye) => bye.player !== key);
    for (const team of model.teams) {
      team.boards = team.boards.filter((board) => board.player !== key);
    }
    return { removedGames: gamesBefore - model.games.length };
  }
  function roundCount(model) {
    const n = Number(model.params.general.numberOfRounds);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }
  function setParam(model, path2, value) {
    const parts = path2.split(".");
    const last = parts.pop();
    const target = parts.reduce((node, part) => node[part], model.params);
    target[last] = value;
  }
  function isParticipating(player, round) {
    const bits = String(player.participating || "");
    if (round < 1 || round > bits.length) return true;
    return bits[round - 1] !== "0";
  }
  function ensureCategories(model, count) {
    const n = Math.max(0, Math.min(10, Number(count) || 0));
    const defaults = ["1D", "5K", "10K", "15K", "20K"];
    const current3 = model.params.categories || [];
    if (current3.length === n) return current3;
    const next = [];
    for (let i = 0; i < n; i += 1) {
      next.push(current3[i] || { number: String(i + 1), lowerLimit: defaults[i] || "20K", label: "", extra: {} });
    }
    model.params.categories = next;
    return next;
  }
  function setParticipating(player, round, value) {
    const bits = String(player.participating || "").padEnd(PARTICIPATION_BITS, "1").split("");
    if (round >= 1 && round <= PARTICIPATION_BITS) bits[round - 1] = value ? "1" : "0";
    player.participating = bits.join("");
  }
  function setGameResult(model, round, table, result) {
    const game = model.games.find((entry) => entry.round === round && entry.table === table);
    if (!game) throw new Error(`No game at round ${round}, table ${table}.`);
    game.result = result;
    return game;
  }
  function validate(model) {
    const errors = [];
    const warnings = [];
    const general = model.params.general;
    if (!String(general.name || "").trim()) errors.push("Tournament name is required.");
    const rounds = roundCount(model);
    if (rounds < 1 || rounds > 20) errors.push("Number of rounds must be between 1 and 20.");
    if (!general.beginDate) errors.push("Begin date is required.");
    if (!general.endDate) errors.push("End date is required.");
    if (general.beginDate && general.endDate && general.beginDate > general.endDate) {
      errors.push("Begin date must not be after the end date.");
    }
    if (general.komi !== "" && !Number.isFinite(Number(general.komi))) {
      errors.push("Komi must be a number.");
    }
    if (!["9", "13", "19"].includes(String(general.size))) {
      warnings.push("Board size is unusual (expected 9, 13 or 19).");
    }
    if (!isValidRank(general.genMMBar)) errors.push(`McMahon bar "${general.genMMBar}" is not a valid rank.`);
    if (!isValidRank(general.genMMFloor)) errors.push(`McMahon floor "${general.genMMFloor}" is not a valid rank.`);
    if (!isValidRank(general.genMMZero)) errors.push(`McMahon zero "${general.genMMZero}" is not a valid rank.`);
    const seenKeys = /* @__PURE__ */ new Set();
    const seenPins = /* @__PURE__ */ new Map();
    for (const player of model.players) {
      const label = `${player.firstName} ${player.name}`.trim() || "(unnamed)";
      if (!player.name.trim()) errors.push(`Player ${label}: family name is required.`);
      if (!player.firstName.trim()) errors.push(`Player ${label}: given name is required.`);
      if (!isValidRank(player.rank)) errors.push(`Player ${label}: invalid rank "${player.rank}".`);
      if (!isValidRating(player.rating)) errors.push(`Player ${label}: rating must be an integer.`);
      if (seenKeys.has(player.key)) errors.push(`Duplicate player key "${player.key}".`);
      seenKeys.add(player.key);
      if (player.egfPin) {
        if (seenPins.has(player.egfPin)) {
          warnings.push(`EGF PIN ${player.egfPin} is used by ${label} and ${seenPins.get(player.egfPin)}.`);
        } else {
          seenPins.set(player.egfPin, label);
        }
        if (!/^\d{5,10}$/.test(player.egfPin)) warnings.push(`Player ${label}: EGF PIN looks unusual.`);
      }
      if (String(player.participating || "").length < rounds) {
        warnings.push(`Player ${label}: participation bitmap is shorter than the tournament.`);
      }
    }
    const tables = /* @__PURE__ */ new Set();
    for (const game of model.games) {
      const label = `Round ${game.round}, table ${game.table}`;
      if (!(game.round >= 1 && game.round <= rounds)) errors.push(`${label}: round outside 1\u2013${rounds}.`);
      if (!game.white || !game.black) errors.push(`${label}: both players are required.`);
      if (game.white && game.white === game.black) errors.push(`${label}: a player cannot play themself.`);
      if (game.white && !findPlayer(model, game.white)) errors.push(`${label}: white player "${game.white}" is not registered.`);
      if (game.black && !findPlayer(model, game.black)) errors.push(`${label}: black player "${game.black}" is not registered.`);
      const tableKey = `${game.round}:${game.table}`;
      if (tables.has(tableKey)) errors.push(`${label}: table number is duplicated in this round.`);
      tables.add(tableKey);
    }
    return { errors, warnings };
  }

  // app/js/core/xml.js
  var META_FIELDS = ["dataVersion", "externalIPAddress", "runningMode", "fullVersionNumber", "saveDT", "ogTournamentId"];
  var PLAYER_FIELDS = [
    "agaExpirationDate",
    "agaId",
    "club",
    "country",
    "egfPin",
    "ffgLicence",
    "ffgLicenceStatus",
    "firstName",
    "grade",
    "name",
    "participating",
    "rank",
    "rating",
    "ratingOrigin",
    "registeringStatus",
    "smmsCorrection"
  ];
  var GAME_FIELDS = ["blackPlayer", "handicap", "knownColor", "result", "roundNumber", "tableNumber", "whitePlayer"];
  var BYE_FIELDS = ["player", "roundNumber"];
  var TEAM_FIELDS = ["teamName", "teamNumber"];
  var BOARD_FIELDS = ["boardNumber", "player", "roundNumber"];
  function childElements(parent, tag) {
    if (!parent) return [];
    const out = [];
    for (const node of parent.children) {
      if (!node.localName) continue;
      if (node.localName === tag) out.push(node);
    }
    return out;
  }
  function firstChild(parent, tag) {
    return childElements(parent, tag)[0] || null;
  }
  function attrsOf(element) {
    const out = {};
    if (!element) return out;
    for (const attribute of element.attributes) out[attribute.name] = attribute.value;
    return out;
  }
  function splitAttrs(element, knownFields) {
    const all = attrsOf(element);
    const known = {};
    const extra = {};
    for (const [name, value] of Object.entries(all)) {
      if (knownFields.includes(name)) known[name] = value;
      else extra[name] = value;
    }
    return { known, extra };
  }
  function serializeRaw(element, serializer) {
    try {
      return serializer ? serializer.serializeToString(element) : element.outerHTML;
    } catch {
      return "";
    }
  }
  function parseTournament(text, dom = {}) {
    const Parser = dom.DOMParserImpl || globalThis.DOMParser;
    const Serializer = dom.XMLSerializerImpl || globalThis.XMLSerializer;
    if (!Parser) throw new Error("No DOMParser available in this environment.");
    const doc = new Parser().parseFromString(text, "application/xml");
    const serializer = Serializer ? new Serializer() : null;
    const parseError = doc.getElementsByTagName ? doc.getElementsByTagName("parsererror")[0] : null;
    if (parseError) {
      throw new Error(`Not well-formed XML: ${String(parseError.textContent || "").trim().slice(0, 160)}`);
    }
    const root = doc.documentElement;
    if (!root || root.localName !== "Tournament") {
      throw new Error(`Expected a <Tournament> root element, found <${root ? root.localName : "nothing"}>.`);
    }
    const metaSplit = splitAttrs(root, META_FIELDS);
    const ogSystem = metaSplit.extra.ogSystem;
    delete metaSplit.extra.ogSystem;
    const model = {
      system: ogSystem === "SWISS" ? "SWISS" : "MACMAHON",
      meta: { ...metaSplit.known, extra: metaSplit.extra },
      params: {
        general: {},
        handicap: {},
        pairing: {},
        dp: {},
        publish: {},
        placement: [],
        categories: [],
        unknown: []
      },
      team: { general: {}, placement: [], extra: {} },
      players: [],
      games: [],
      byes: [],
      teams: [],
      unknown: [],
      diagnostics: []
    };
    const playersEl = firstChild(root, "Players");
    for (const element of childElements(playersEl, "Player")) {
      const { known, extra } = splitAttrs(element, PLAYER_FIELDS);
      const player = makePlayer(known);
      player.extra = extra;
      const resolved = uniqueKey({ players: model.players }, player.key);
      if (resolved !== player.key) {
        model.diagnostics.push(`Duplicate player key "${player.key}" renamed to "${resolved}".`);
        player.key = resolved;
      }
      model.players.push(player);
    }
    const gamesEl = firstChild(root, "Games");
    for (const element of childElements(gamesEl, "Game")) {
      const { known, extra } = splitAttrs(element, GAME_FIELDS);
      model.games.push({
        round: Number(known.roundNumber) || 0,
        table: Number(known.tableNumber) || 0,
        white: known.whitePlayer || "",
        black: known.blackPlayer || "",
        knownColor: known.knownColor ?? "true",
        handicap: known.handicap ?? "0",
        result: known.result ?? "RESULT_UNKNOWN",
        extra
      });
    }
    const byesEl = firstChild(root, "ByePlayers");
    for (const element of childElements(byesEl, "ByePlayer")) {
      const { known, extra } = splitAttrs(element, BYE_FIELDS);
      model.byes.push({ round: Number(known.roundNumber) || 0, player: known.player || "", extra });
    }
    const teamsEl = firstChild(root, "Teams");
    for (const element of childElements(teamsEl, "Team")) {
      const { known, extra } = splitAttrs(element, TEAM_FIELDS);
      const boards = childElements(element, "Board").map((boardElement) => {
        const board = splitAttrs(boardElement, BOARD_FIELDS);
        return {
          round: Number(board.known.roundNumber) || 0,
          board: Number(board.known.boardNumber) || 0,
          player: board.known.player || "",
          extra: board.extra
        };
      });
      model.teams.push({
        teamNumber: Number(known.teamNumber) || 0,
        teamName: known.teamName || "",
        boards,
        extra
      });
    }
    const paramsEl = firstChild(root, "TournamentParameterSet");
    if (paramsEl) {
      for (const element of paramsEl.children) {
        switch (element.localName) {
          case "GeneralParameterSet":
            model.params.general = attrsOf(element);
            model.params.categories = childElements(firstChild(element, "Categories"), "Category").map((category) => {
              const { known, extra } = splitAttrs(category, ["number", "lowerLimit"]);
              return { ...known, label: category.textContent.trim(), extra };
            });
            break;
          case "HandicapParameterSet":
            model.params.handicap = attrsOf(element);
            break;
          case "PairingParameterSet":
            model.params.pairing = attrsOf(element);
            break;
          case "DPParameterSet":
            model.params.dp = attrsOf(element);
            break;
          case "PublishParameterSet":
            model.params.publish = attrsOf(element);
            break;
          case "PlacementParameterSet":
            model.params.placement = childElements(firstChild(element, "PlacementCriteria"), "PlacementCriterion").map(
              (criterion) => {
                const { known, extra } = splitAttrs(criterion, ["name", "number"]);
                return { name: known.name || "NULL", number: known.number || "1", extra };
              }
            );
            break;
          default: {
            const raw = serializeRaw(element, serializer);
            if (raw) model.params.unknown.push({ tag: element.localName, xml: raw });
          }
        }
      }
    }
    const teamParamsEl = firstChild(root, "TeamTournamentParameterSet");
    if (teamParamsEl) {
      const teamGeneral = firstChild(teamParamsEl, "TeamGeneralParameterSet");
      if (teamGeneral) model.team.general = attrsOf(teamGeneral);
      const teamPlacement = firstChild(teamParamsEl, "TeamPlacementParameterSet");
      if (teamPlacement) {
        model.team.placement = childElements(firstChild(teamPlacement, "PlacementCriteria"), "PlacementCriterion").map(
          (criterion) => {
            const { known, extra } = splitAttrs(criterion, ["name", "number"]);
            return { name: known.name || "NULL", number: known.number || "1", extra };
          }
        );
      }
      const teamExtra = splitAttrs(teamParamsEl, []).extra;
      if (Object.keys(teamExtra).length) model.team.extra = teamExtra;
    }
    const knownTopLevel = /* @__PURE__ */ new Set([
      "Players",
      "Games",
      "ByePlayers",
      "Teams",
      "TournamentParameterSet",
      "TeamTournamentParameterSet"
    ]);
    for (const element of root.children) {
      if (!element.localName || knownTopLevel.has(element.localName)) continue;
      const raw = serializeRaw(element, serializer);
      if (raw) model.unknown.push({ tag: element.localName, xml: raw });
    }
    return model;
  }
  function escapeAttr(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escapeText(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function attrString(attributes) {
    return Object.keys(attributes).filter((name) => attributes[name] !== void 0 && attributes[name] !== null).sort().map((name) => ` ${name}="${escapeAttr(attributes[name])}"`).join("");
  }
  function playerAttrs(player) {
    return {
      agaExpirationDate: player.agaExpirationDate,
      agaId: player.agaId,
      club: player.club,
      country: player.country,
      egfPin: player.egfPin,
      ffgLicence: player.ffgLicence,
      ffgLicenceStatus: player.ffgLicenceStatus,
      firstName: player.firstName,
      grade: player.grade,
      name: player.name,
      participating: player.participating,
      rank: player.rank,
      rating: player.rating,
      ratingOrigin: player.ratingOrigin,
      registeringStatus: player.registeringStatus,
      smmsCorrection: player.smmsCorrection,
      ...player.extra
    };
  }
  function gameAttrs(game) {
    return {
      blackPlayer: game.black,
      handicap: game.handicap,
      knownColor: game.knownColor,
      result: game.result,
      roundNumber: String(game.round),
      tableNumber: String(game.table),
      whitePlayer: game.white,
      ...game.extra
    };
  }
  function serializeTournament(model) {
    const lines = ['<?xml version="1.0" encoding="UTF-8" standalone="no"?>'];
    const meta = { ...model.meta.extra, ...model.meta };
    delete meta.extra;
    if (model.system === "SWISS") meta.ogSystem = "SWISS";
    lines.push(`<Tournament${attrString(meta)}>`);
    if (model.players.length === 0) {
      lines.push("<Players/>");
    } else {
      lines.push("<Players>");
      for (const player of model.players) {
        lines.push(`<Player${attrString(playerAttrs(player))}/>`);
      }
      lines.push("</Players>");
    }
    if (model.games.length === 0) {
      lines.push("<Games/>");
    } else {
      lines.push("<Games>");
      const games = [...model.games].sort((a, b2) => a.round - b2.round || a.table - b2.table);
      for (const game of games) {
        lines.push(`<Game${attrString(gameAttrs(game))}/>`);
      }
      lines.push("</Games>");
    }
    if (model.byes.length > 0) {
      lines.push("<ByePlayers>");
      for (const bye of model.byes) {
        lines.push(
          `<ByePlayer${attrString({ player: bye.player, roundNumber: String(bye.round), ...bye.extra })}/>`
        );
      }
      lines.push("</ByePlayers>");
    }
    if (model.teams.length > 0) {
      lines.push("<Teams>");
      for (const team of model.teams) {
        lines.push(
          `<Team${attrString({
            teamName: team.teamName,
            teamNumber: String(team.teamNumber),
            ...team.extra
          })}>`
        );
        for (const board of team.boards) {
          lines.push(
            `<Board${attrString({
              boardNumber: String(board.board),
              player: board.player,
              roundNumber: String(board.round),
              ...board.extra
            })}/>`
          );
        }
        lines.push("</Team>");
      }
      lines.push("</Teams>");
    }
    lines.push("<TournamentParameterSet>");
    const general = model.params.general;
    if (model.params.categories.length === 0) {
      lines.push(`<GeneralParameterSet${attrString(general)}/>`);
    } else {
      lines.push(`<GeneralParameterSet${attrString(general)}>`);
      lines.push("<Categories>");
      for (const category of model.params.categories) {
        const attributes = attrString({ number: category.number, lowerLimit: category.lowerLimit, ...category.extra });
        lines.push(`<Category${attributes}>${escapeText(category.label ?? "")}</Category>`);
      }
      lines.push("</Categories>");
      lines.push("</GeneralParameterSet>");
    }
    lines.push(`<HandicapParameterSet${attrString(model.params.handicap)}/>`);
    if (model.params.placement.length > 0) {
      lines.push("<PlacementParameterSet>");
      lines.push("<PlacementCriteria>");
      for (const criterion of model.params.placement) {
        lines.push(
          `<PlacementCriterion${attrString({
            name: criterion.name,
            number: criterion.number,
            ...criterion.extra
          })}/>`
        );
      }
      lines.push("</PlacementCriteria>");
      lines.push("</PlacementParameterSet>");
    }
    lines.push(`<PairingParameterSet${attrString(model.params.pairing)}/>`);
    lines.push(`<DPParameterSet${attrString(model.params.dp)}/>`);
    lines.push(`<PublishParameterSet${attrString(model.params.publish)}/>`);
    for (const unknown of model.params.unknown) lines.push(unknown.xml);
    lines.push("</TournamentParameterSet>");
    if (model.team.placement.length > 0 || model.teams.length > 0) {
      lines.push(`<TeamTournamentParameterSet${attrString(model.team.extra)}>`);
      lines.push(`<TeamGeneralParameterSet${attrString(model.team.general)}/>`);
      lines.push("<TeamPlacementParameterSet>");
      lines.push("<PlacementCriteria>");
      for (const criterion of model.team.placement) {
        lines.push(`<PlacementCriterion${attrString({ name: criterion.name, number: criterion.number })}/>`);
      }
      lines.push("</PlacementCriteria>");
      lines.push("</TeamPlacementParameterSet>");
      lines.push("</TeamTournamentParameterSet>");
    }
    for (const unknown of model.unknown) lines.push(unknown.xml);
    lines.push("</Tournament>");
    return `${lines.join("\n")}
`;
  }

  // app/js/vendor/blossom.js
  var b;
  var path;
  var v;
  function blossom(edges, maxCardinality) {
    if (edges.length === 0) {
      return edges;
    }
    var edmonds = new Edmonds(edges, maxCardinality);
    return edmonds.maxWeightMatching();
  }
  var Edmonds = function(edges, maxCardinality) {
    this.edges = edges;
    this.maxCardinality = maxCardinality;
    this.nEdge = edges.length;
    this.init();
  };
  Edmonds.prototype.maxWeightMatching = function() {
    for (var t2 = 0; t2 < this.nVertex; t2++) {
      this.label = filledArray(2 * this.nVertex, 0);
      this.bestEdge = filledArray(2 * this.nVertex, -1);
      this.blossomBestEdges = initArrArr(2 * this.nVertex);
      this.allowEdge = filledArray(this.nEdge, false);
      this.queue = [];
      for (var v2 = 0; v2 < this.nVertex; v2++) {
        if (this.mate[v2] === -1 && this.label[this.inBlossom[v2]] === 0) {
          this.assignLabel(v2, 1, -1);
        }
      }
      var augmented = false;
      while (true) {
        while (this.queue.length > 0 && !augmented) {
          v2 = this.queue.pop();
          for (var ii = 0; ii < this.neighbend[v2].length; ii++) {
            var p = this.neighbend[v2][ii];
            var k = ~~(p / 2);
            var w = this.endpoint[p];
            if (this.inBlossom[v2] === this.inBlossom[w]) continue;
            if (!this.allowEdge[k]) {
              var kSlack = this.slack(k);
              if (kSlack <= 0) {
                this.allowEdge[k] = true;
              }
            }
            if (this.allowEdge[k]) {
              if (this.label[this.inBlossom[w]] === 0) {
                this.assignLabel(w, 2, p ^ 1);
              } else if (this.label[this.inBlossom[w]] === 1) {
                var base = this.scanBlossom(v2, w);
                if (base >= 0) {
                  this.addBlossom(base, k);
                } else {
                  this.augmentMatching(k);
                  augmented = true;
                  break;
                }
              } else if (this.label[w] === 0) {
                this.label[w] = 2;
                this.labelEnd[w] = p ^ 1;
              }
            } else if (this.label[this.inBlossom[w]] === 1) {
              var b2 = this.inBlossom[v2];
              if (this.bestEdge[b2] === -1 || kSlack < this.slack(this.bestEdge[b2])) {
                this.bestEdge[b2] = k;
              }
            } else if (this.label[w] === 0) {
              if (this.bestEdge[w] === -1 || kSlack < this.slack(this.bestEdge[w])) {
                this.bestEdge[w] = k;
              }
            }
          }
        }
        if (augmented) break;
        var deltaType = -1;
        var delta = [];
        var deltaEdge = [];
        var deltaBlossom = [];
        if (!this.maxCardinality) {
          deltaType = 1;
          delta = getMin(this.dualVar, 0, this.nVertex - 1);
        }
        for (v2 = 0; v2 < this.nVertex; v2++) {
          if (this.label[this.inBlossom[v2]] === 0 && this.bestEdge[v2] !== -1) {
            var d = this.slack(this.bestEdge[v2]);
            if (deltaType === -1 || d < delta) {
              delta = d;
              deltaType = 2;
              deltaEdge = this.bestEdge[v2];
            }
          }
        }
        for (b2 = 0; b2 < 2 * this.nVertex; b2++) {
          if (this.blossomParent[b2] === -1 && this.label[b2] === 1 && this.bestEdge[b2] !== -1) {
            kSlack = this.slack(this.bestEdge[b2]);
            d = kSlack / 2;
            if (deltaType === -1 || d < delta) {
              delta = d;
              deltaType = 3;
              deltaEdge = this.bestEdge[b2];
            }
          }
        }
        for (b2 = this.nVertex; b2 < this.nVertex * 2; b2++) {
          if (this.blossomBase[b2] >= 0 && this.blossomParent[b2] === -1 && this.label[b2] === 2 && (deltaType === -1 || this.dualVar[b2] < delta)) {
            delta = this.dualVar[b2];
            deltaType = 4;
            deltaBlossom = b2;
          }
        }
        if (deltaType === -1) {
          deltaType = 1;
          delta = Math.max(0, getMin(this.dualVar, 0, this.nVertex - 1));
        }
        for (v2 = 0; v2 < this.nVertex; v2++) {
          var curLabel = this.label[this.inBlossom[v2]];
          if (curLabel === 1) {
            this.dualVar[v2] -= delta;
          } else if (curLabel === 2) {
            this.dualVar[v2] += delta;
          }
        }
        for (b2 = this.nVertex; b2 < this.nVertex * 2; b2++) {
          if (this.blossomBase[b2] >= 0 && this.blossomParent[b2] === -1) {
            if (this.label[b2] === 1) {
              this.dualVar[b2] += delta;
            } else if (this.label[b2] === 2) {
              this.dualVar[b2] -= delta;
            }
          }
        }
        if (deltaType === 1) {
          break;
        } else if (deltaType === 2) {
          this.allowEdge[deltaEdge] = true;
          var i = this.edges[deltaEdge][0];
          var j = this.edges[deltaEdge][1];
          var wt = this.edges[deltaEdge][2];
          if (this.label[this.inBlossom[i]] === 0) {
            i = i ^ j;
            j = j ^ i;
            i = i ^ j;
          }
          this.queue.push(i);
        } else if (deltaType === 3) {
          this.allowEdge[deltaEdge] = true;
          i = this.edges[deltaEdge][0];
          j = this.edges[deltaEdge][1];
          wt = this.edges[deltaEdge][2];
          this.queue.push(i);
        } else if (deltaType === 4) {
          this.expandBlossom(deltaBlossom, false);
        }
      }
      if (!augmented) break;
      for (b2 = this.nVertex; b2 < this.nVertex * 2; b2++) {
        if (this.blossomParent[b2] === -1 && this.blossomBase[b2] >= 0 && this.label[b2] === 1 && this.dualVar[b2] === 0) {
          this.expandBlossom(b2, true);
        }
      }
    }
    for (v2 = 0; v2 < this.nVertex; v2++) {
      if (this.mate[v2] >= 0) {
        this.mate[v2] = this.endpoint[this.mate[v2]];
      }
    }
    for (v2 = 0; v2 < this.nVertex; v2++) {
    }
    return this.mate;
  };
  Edmonds.prototype.slack = function(k) {
    var i = this.edges[k][0];
    var j = this.edges[k][1];
    var wt = this.edges[k][2];
    return this.dualVar[i] + this.dualVar[j] - 2 * wt;
  };
  Edmonds.prototype.blossomLeaves = function(b2) {
    if (b2 < this.nVertex) {
      return [b2];
    }
    var leaves = [];
    var childList = this.blossomChilds[b2];
    for (var t2 = 0; t2 < childList.length; t2++) {
      if (childList[t2] <= this.nVertex) {
        leaves.push(childList[t2]);
      } else {
        var leafList = this.blossomLeaves(childList[t2]);
        for (var v2 = 0; v2 < leafList.length; v2++) {
          leaves.push(leafList[v2]);
        }
      }
    }
    return leaves;
  };
  Edmonds.prototype.assignLabel = function(w, t2, p) {
    var b2 = this.inBlossom[w];
    this.label[w] = this.label[b2] = t2;
    this.labelEnd[w] = this.labelEnd[b2] = p;
    this.bestEdge[w] = this.bestEdge[b2] = -1;
    if (t2 === 1) {
      this.queue.push.apply(this.queue, this.blossomLeaves(b2));
    } else if (t2 === 2) {
      var base = this.blossomBase[b2];
      this.assignLabel(this.endpoint[this.mate[base]], 1, this.mate[base] ^ 1);
    }
  };
  Edmonds.prototype.scanBlossom = function(v2, w) {
    var path2 = [];
    var base = -1;
    while (v2 !== -1 || w !== -1) {
      var b2 = this.inBlossom[v2];
      if (this.label[b2] & 4) {
        base = this.blossomBase[b2];
        break;
      }
      path2.push(b2);
      this.label[b2] = 5;
      if (this.labelEnd[b2] === -1) {
        v2 = -1;
      } else {
        v2 = this.endpoint[this.labelEnd[b2]];
        b2 = this.inBlossom[v2];
        v2 = this.endpoint[this.labelEnd[b2]];
      }
      if (w !== -1) {
        v2 = v2 ^ w;
        w = w ^ v2;
        v2 = v2 ^ w;
      }
    }
    for (var ii = 0; ii < path2.length; ii++) {
      b2 = path2[ii];
      this.label[b2] = 1;
    }
    return base;
  };
  Edmonds.prototype.addBlossom = function(base, k) {
    var v2 = this.edges[k][0];
    var w = this.edges[k][1];
    var wt = this.edges[k][2];
    var bb = this.inBlossom[base];
    var bv = this.inBlossom[v2];
    var bw = this.inBlossom[w];
    b = this.unusedBlossoms.pop();
    this.blossomBase[b] = base;
    this.blossomParent[b] = -1;
    this.blossomParent[bb] = b;
    path = this.blossomChilds[b] = [];
    var endPs = this.blossomEndPs[b] = [];
    while (bv !== bb) {
      this.blossomParent[bv] = b;
      path.push(bv);
      endPs.push(this.labelEnd[bv]);
      v2 = this.endpoint[this.labelEnd[bv]];
      bv = this.inBlossom[v2];
    }
    path.push(bb);
    path.reverse();
    endPs.reverse();
    endPs.push(2 * k);
    while (bw !== bb) {
      this.blossomParent[bw] = b;
      path.push(bw);
      endPs.push(this.labelEnd[bw] ^ 1);
      w = this.endpoint[this.labelEnd[bw]];
      bw = this.inBlossom[w];
    }
    this.label[b] = 1;
    this.labelEnd[b] = this.labelEnd[bb];
    this.dualVar[b] = 0;
    var leaves = this.blossomLeaves(b);
    for (var ii = 0; ii < leaves.length; ii++) {
      v2 = leaves[ii];
      if (this.label[this.inBlossom[v2]] === 2) {
        this.queue.push(v2);
      }
      this.inBlossom[v2] = b;
    }
    var bestEdgeTo = filledArray(2 * this.nVertex, -1);
    for (ii = 0; ii < path.length; ii++) {
      bv = path[ii];
      if (this.blossomBestEdges[bv].length === 0) {
        var nbLists = [];
        leaves = this.blossomLeaves(bv);
        for (var x = 0; x < leaves.length; x++) {
          v2 = leaves[x];
          nbLists[x] = [];
          for (var y = 0; y < this.neighbend[v2].length; y++) {
            var p = this.neighbend[v2][y];
            nbLists[x].push(~~(p / 2));
          }
        }
      } else {
        nbLists = [this.blossomBestEdges[bv]];
      }
      for (x = 0; x < nbLists.length; x++) {
        var nbList = nbLists[x];
        for (y = 0; y < nbList.length; y++) {
          k = nbList[y];
          var i = this.edges[k][0];
          var j = this.edges[k][1];
          wt = this.edges[k][2];
          if (this.inBlossom[j] === b) {
            i = i ^ j;
            j = j ^ i;
            i = i ^ j;
          }
          var bj = this.inBlossom[j];
          if (bj !== b && this.label[bj] === 1 && (bestEdgeTo[bj] === -1 || this.slack(k) < this.slack(bestEdgeTo[bj]))) {
            bestEdgeTo[bj] = k;
          }
        }
      }
      this.blossomBestEdges[bv] = [];
      this.bestEdge[bv] = -1;
    }
    var be = [];
    for (ii = 0; ii < bestEdgeTo.length; ii++) {
      k = bestEdgeTo[ii];
      if (k !== -1) {
        be.push(k);
      }
    }
    this.blossomBestEdges[b] = be;
    this.bestEdge[b] = -1;
    for (ii = 0; ii < this.blossomBestEdges[b].length; ii++) {
      k = this.blossomBestEdges[b][ii];
      if (this.bestEdge[b] === -1 || this.slack(k) < this.slack(this.bestEdge[b])) {
        this.bestEdge[b] = k;
      }
    }
  };
  Edmonds.prototype.expandBlossom = function(b2, endStage) {
    for (var ii = 0; ii < this.blossomChilds[b2].length; ii++) {
      var s = this.blossomChilds[b2][ii];
      this.blossomParent[s] = -1;
      if (s < this.nVertex) {
        this.inBlossom[s] = s;
      } else if (endStage && this.dualVar[s] === 0) {
        this.expandBlossom(s, endStage);
      } else {
        var leaves = this.blossomLeaves(s);
        for (var jj = 0; jj < leaves.length; jj++) {
          v = leaves[jj];
          this.inBlossom[v] = s;
        }
      }
    }
    if (!endStage && this.label[b2] === 2) {
      var entryChild = this.inBlossom[this.endpoint[this.labelEnd[b2] ^ 1]];
      var j = this.blossomChilds[b2].indexOf(entryChild);
      if (j & 1) {
        j -= this.blossomChilds[b2].length;
        var jStep = 1;
        var endpTrick = 0;
      } else {
        jStep = -1;
        endpTrick = 1;
      }
      var p = this.labelEnd[b2];
      while (j !== 0) {
        this.label[this.endpoint[p ^ 1]] = 0;
        this.label[this.endpoint[pIndex(this.blossomEndPs[b2], j - endpTrick) ^ endpTrick ^ 1]] = 0;
        this.assignLabel(this.endpoint[p ^ 1], 2, p);
        this.allowEdge[~~(pIndex(this.blossomEndPs[b2], j - endpTrick) / 2)] = true;
        j += jStep;
        p = pIndex(this.blossomEndPs[b2], j - endpTrick) ^ endpTrick;
        this.allowEdge[~~(p / 2)] = true;
        j += jStep;
      }
      var bv = pIndex(this.blossomChilds[b2], j);
      this.label[this.endpoint[p ^ 1]] = this.label[bv] = 2;
      this.labelEnd[this.endpoint[p ^ 1]] = this.labelEnd[bv] = p;
      this.bestEdge[bv] = -1;
      j += jStep;
      while (pIndex(this.blossomChilds[b2], j) !== entryChild) {
        bv = pIndex(this.blossomChilds[b2], j);
        if (this.label[bv] === 1) {
          j += jStep;
          continue;
        }
        leaves = this.blossomLeaves(bv);
        for (ii = 0; ii < leaves.length; ii++) {
          v = leaves[ii];
          if (this.label[v] !== 0) break;
        }
        if (this.label[v] !== 0) {
          this.label[v] = 0;
          this.label[this.endpoint[this.mate[this.blossomBase[bv]]]] = 0;
          this.assignLabel(v, 2, this.labelEnd[v]);
        }
        j += jStep;
      }
    }
    this.label[b2] = this.labelEnd[b2] = -1;
    this.blossomEndPs[b2] = this.blossomChilds[b2] = [];
    this.blossomBase[b2] = -1;
    this.blossomBestEdges[b2] = [];
    this.bestEdge[b2] = -1;
    this.unusedBlossoms.push(b2);
  };
  Edmonds.prototype.augmentBlossom = function(b2, v2) {
    var i, j;
    var t2 = v2;
    while (this.blossomParent[t2] !== b2) {
      t2 = this.blossomParent[t2];
    }
    if (t2 > this.nVertex) {
      this.augmentBlossom(t2, v2);
    }
    i = j = this.blossomChilds[b2].indexOf(t2);
    if (i & 1) {
      j -= this.blossomChilds[b2].length;
      var jStep = 1;
      var endpTrick = 0;
    } else {
      jStep = -1;
      endpTrick = 1;
    }
    while (j !== 0) {
      j += jStep;
      t2 = pIndex(this.blossomChilds[b2], j);
      var p = pIndex(this.blossomEndPs[b2], j - endpTrick) ^ endpTrick;
      if (t2 >= this.nVertex) {
        this.augmentBlossom(t2, this.endpoint[p]);
      }
      j += jStep;
      t2 = pIndex(this.blossomChilds[b2], j);
      if (t2 >= this.nVertex) {
        this.augmentBlossom(t2, this.endpoint[p ^ 1]);
      }
      this.mate[this.endpoint[p]] = p ^ 1;
      this.mate[this.endpoint[p ^ 1]] = p;
    }
    this.blossomChilds[b2] = this.blossomChilds[b2].slice(i).concat(this.blossomChilds[b2].slice(0, i));
    this.blossomEndPs[b2] = this.blossomEndPs[b2].slice(i).concat(this.blossomEndPs[b2].slice(0, i));
    this.blossomBase[b2] = this.blossomBase[this.blossomChilds[b2][0]];
  };
  Edmonds.prototype.augmentMatching = function(k) {
    var v2 = this.edges[k][0];
    var w = this.edges[k][1];
    for (var ii = 0; ii < 2; ii++) {
      if (ii === 0) {
        var s = v2;
        var p = 2 * k + 1;
      } else {
        s = w;
        p = 2 * k;
      }
      while (true) {
        var bs = this.inBlossom[s];
        if (bs >= this.nVertex) {
          this.augmentBlossom(bs, s);
        }
        this.mate[s] = p;
        if (this.labelEnd[bs] === -1) break;
        var t2 = this.endpoint[this.labelEnd[bs]];
        var bt = this.inBlossom[t2];
        s = this.endpoint[this.labelEnd[bt]];
        var j = this.endpoint[this.labelEnd[bt] ^ 1];
        if (bt >= this.nVertex) {
          this.augmentBlossom(bt, j);
        }
        this.mate[j] = this.labelEnd[bt];
        p = this.labelEnd[bt] ^ 1;
      }
    }
  };
  Edmonds.prototype.init = function() {
    this.nVertexInit();
    this.maxWeightInit();
    this.endpointInit();
    this.neighbendInit();
    this.mate = filledArray(this.nVertex, -1);
    this.label = filledArray(2 * this.nVertex, 0);
    this.labelEnd = filledArray(2 * this.nVertex, -1);
    this.inBlossomInit();
    this.blossomParent = filledArray(2 * this.nVertex, -1);
    this.blossomChilds = initArrArr(2 * this.nVertex);
    this.blossomBaseInit();
    this.blossomEndPs = initArrArr(2 * this.nVertex);
    this.bestEdge = filledArray(2 * this.nVertex, -1);
    this.blossomBestEdges = initArrArr(2 * this.nVertex);
    this.unusedBlossomsInit();
    this.dualVarInit();
    this.allowEdge = filledArray(this.nEdge, false);
    this.queue = [];
  };
  Edmonds.prototype.blossomBaseInit = function() {
    var base = [];
    for (var i = 0; i < this.nVertex; i++) {
      base[i] = i;
    }
    var negs = filledArray(this.nVertex, -1);
    this.blossomBase = base.concat(negs);
  };
  Edmonds.prototype.dualVarInit = function() {
    var mw = filledArray(this.nVertex, this.maxWeight);
    var zeros = filledArray(this.nVertex, 0);
    this.dualVar = mw.concat(zeros);
  };
  Edmonds.prototype.unusedBlossomsInit = function() {
    var i, unusedBlossoms = [];
    for (i = this.nVertex; i < 2 * this.nVertex; i++) {
      unusedBlossoms.push(i);
    }
    this.unusedBlossoms = unusedBlossoms;
  };
  Edmonds.prototype.inBlossomInit = function() {
    var i, inBlossom = [];
    for (i = 0; i < this.nVertex; i++) {
      inBlossom[i] = i;
    }
    this.inBlossom = inBlossom;
  };
  Edmonds.prototype.neighbendInit = function() {
    var k, i, j;
    var neighbend = initArrArr(this.nVertex);
    for (k = 0; k < this.nEdge; k++) {
      i = this.edges[k][0];
      j = this.edges[k][1];
      neighbend[i].push(2 * k + 1);
      neighbend[j].push(2 * k);
    }
    this.neighbend = neighbend;
  };
  Edmonds.prototype.endpointInit = function() {
    var p;
    var endpoint = [];
    for (p = 0; p < 2 * this.nEdge; p++) {
      endpoint[p] = this.edges[~~(p / 2)][p % 2];
    }
    this.endpoint = endpoint;
  };
  Edmonds.prototype.nVertexInit = function() {
    var nVertex = 0;
    for (var k = 0; k < this.nEdge; k++) {
      var i = this.edges[k][0];
      var j = this.edges[k][1];
      if (i >= nVertex) nVertex = i + 1;
      if (j >= nVertex) nVertex = j + 1;
    }
    this.nVertex = nVertex;
  };
  Edmonds.prototype.maxWeightInit = function() {
    var maxWeight = 0;
    for (var k = 0; k < this.nEdge; k++) {
      var weight = this.edges[k][2];
      if (weight > maxWeight) {
        maxWeight = weight;
      }
    }
    this.maxWeight = maxWeight;
  };
  function filledArray(len, fill) {
    var i, newArray = [];
    for (i = 0; i < len; i++) {
      newArray[i] = fill;
    }
    return newArray;
  }
  function initArrArr(len) {
    var arr = [];
    for (var i = 0; i < len; i++) {
      arr[i] = [];
    }
    return arr;
  }
  function getMin(arr, start, end) {
    var min = Infinity;
    for (var i = start; i <= end; i++) {
      if (arr[i] < min) {
        min = arr[i];
      }
    }
    return min;
  }
  function pIndex(arr, idx) {
    return idx < 0 ? arr[arr.length + idx] : arr[idx];
  }

  // app/js/core/standings.js
  function smms(model, player) {
    const general = model.params.general;
    const zero = rankToInt(general.genMMZero);
    const floor = rankToInt(general.genMMFloor);
    const bar = rankToInt(general.genMMBar);
    const correction = Number(player.smmsCorrection) || 0;
    let value = rankToInt(player.rank) - zero;
    if (Number.isFinite(floor) && value < floor - zero) value = floor - zero;
    if (Number.isFinite(bar) && value > bar - zero) value = bar - zero;
    return value + correction;
  }
  function colourHistory(model, round) {
    const stats = /* @__PURE__ */ new Map();
    const ensure = (key) => {
      if (!stats.has(key)) stats.set(key, { white: 0, black: 0 });
      return stats.get(key);
    };
    for (const game of model.games) {
      if (game.round >= round) continue;
      if (game.white) ensure(game.white).white += 1;
      if (game.black) ensure(game.black).black += 1;
    }
    return stats;
  }
  function gameIndex(model, uptoRound) {
    const byRound = /* @__PURE__ */ new Map();
    const byes = /* @__PURE__ */ new Map();
    const ensureRound = (round) => {
      if (!byRound.has(round)) byRound.set(round, /* @__PURE__ */ new Map());
      return byRound.get(round);
    };
    for (const game of model.games) {
      if (game.round > uptoRound) continue;
      const entries = ensureRound(game.round);
      if (game.white) entries.set(game.white, { opponent: game.black, isWhite: true, result: game.result });
      if (game.black) entries.set(game.black, { opponent: game.white, isWhite: false, result: game.result });
    }
    for (const bye of model.byes) {
      if (bye.round > uptoRound) continue;
      if (!byes.has(bye.round)) byes.set(bye.round, /* @__PURE__ */ new Set());
      byes.get(bye.round).add(bye.player);
    }
    return { byRound, byes };
  }
  function computeStandings(model, uptoRound = roundCount(model)) {
    const rounds = Math.max(0, Math.min(uptoRound, roundCount(model)));
    const index = gameIndex(model, rounds);
    const general = model.params.general;
    const byeValue = Number(general.genMMS2ValueBye) || 0;
    const absentValue = Number(general.genMMS2ValueAbsent) || 0;
    const rows = /* @__PURE__ */ new Map();
    for (const player of model.players) {
      const row = {
        key: player.key,
        player,
        start: smms(model, player),
        nbwX2: 0,
        mmsX2: 0,
        sosmX2: 0,
        sossmX2: 0,
        dc: 0,
        opponents: [],
        results: []
      };
      for (let round = 1; round <= rounds; round += 1) {
        const entry = index.byRound.get(round)?.get(player.key);
        if (entry) {
          const points = pointsFor(entry.result, entry.isWhite);
          if (points === null) continue;
          row.nbwX2 += points;
          if (entry.opponent) row.opponents.push(entry.opponent);
          row.results.push({ round, opponent: entry.opponent, points });
        } else if (index.byes.get(round)?.has(player.key)) {
          row.nbwX2 += byeValue;
        } else if (!isParticipating(player, round)) {
          row.nbwX2 += absentValue;
        }
      }
      row.mmsX2 = 2 * row.start + row.nbwX2;
      rows.set(player.key, row);
    }
    for (const row of rows.values()) {
      row.sosmX2 = row.opponents.reduce((sum, key) => sum + (rows.get(key)?.mmsX2 ?? 0), 0);
    }
    for (const row of rows.values()) {
      row.sossmX2 = row.opponents.reduce((sum, key) => sum + (rows.get(key)?.sosmX2 ?? 0), 0);
    }
    for (const row of rows.values()) {
      row.dc = row.results.reduce((count, result) => {
        if (result.points !== 2) return count;
        const opponent = rows.get(result.opponent);
        return opponent && opponent.mmsX2 === row.mmsX2 ? count + 1 : count;
      }, 0);
    }
    return { rows, byKey: rows };
  }
  var CRITERIA = {
    MMS: (row) => row.mmsX2,
    SOSM: (row) => row.sosmX2,
    SOSOSM: (row) => row.sossmX2,
    DC: (row) => row.dc,
    NBW: (row) => row.nbwX2,
    RATING: (row) => Number(row.player.rating) || 0,
    RANK: (row) => rankToInt(row.player.rank)
  };
  function categoryOf(player, general) {
    const categories = general?.categories || [];
    if (categories.length <= 1) return 0;
    const rank = rankToInt(player.rank);
    for (let i = 0; i < categories.length; i += 1) {
      const limit = rankToInt(categories[i].lowerLimit);
      if (Number.isFinite(limit) && rank >= limit) return i;
    }
    return categories.length;
  }
  function sortStandings(model, rows) {
    const criteria = (model.params.placement || []).map((criterion) => String(criterion.name || "").toUpperCase()).filter((name) => name && name !== "NULL" && (name === "CAT" || CRITERIA[name]));
    const list = [...rows].map((row) => ({
      ...row,
      __category: categoryOf(row.player, model.params)
    }));
    list.sort((a, b2) => {
      for (const name of criteria) {
        let av;
        let bv;
        if (name === "CAT") {
          av = -a.__category;
          bv = -b2.__category;
        } else {
          av = CRITERIA[name](a);
          bv = CRITERIA[name](b2);
        }
        if (av !== bv) return bv - av;
      }
      return `${a.player.name} ${a.player.firstName}`.localeCompare(`${b2.player.name} ${b2.player.firstName}`);
    });
    return list.map((row, index) => ({ ...row, place: index + 1 }));
  }
  function formatHalf(value) {
    const whole = Math.trunc(value / 2);
    const half = value % 2 !== 0;
    if (!half) return String(whole);
    return whole === 0 ? "\xBD" : `${whole}\xBD`;
  }

  // app/js/core/pairing.js
  var MAX_FIELD = 400;
  var BASE_WEIGHT = 1e9;
  function gamesForRound(model, round) {
    return model.games.filter((game) => game.round === round);
  }
  function byesForRound(model, round) {
    return model.byes.filter((bye) => bye.round === round);
  }
  function roundHasPairing(model, round) {
    return gamesForRound(model, round).length > 0;
  }
  function nextRound(model) {
    const total = roundCount(model);
    for (let round = 1; round <= total; round += 1) {
      if (!roundHasPairing(model, round)) return round;
    }
    return total;
  }
  function pairKey(a, b2) {
    return a < b2 ? `${a}|${b2}` : `${b2}|${a}`;
  }
  function hash32(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  function colourPreference(history, key) {
    const entry = history.get(key) || { white: 0, black: 0 };
    return { white: entry.white, black: entry.black, pref: entry.black - entry.white };
  }
  function pickBye(players, standings, previousByes, isSwiss) {
    const scoreOf = (player) => {
      const row = standings.byKey.get(player.key);
      return row ? isSwiss ? row.nbwX2 : row.mmsX2 : 0;
    };
    const sorted = [...players].sort((a, b2) => {
      const sa = scoreOf(a);
      const sb = scoreOf(b2);
      if (sa !== sb) return sa - sb;
      const ra = rankToInt(a.rank);
      const rb = rankToInt(b2.rank);
      if (ra !== rb) return ra - rb;
      return a.key.localeCompare(b2.key);
    });
    return sorted.find((player) => !previousByes.has(player.key)) || sorted[0];
  }
  function computeFloatHistory(model, beforeRound) {
    const counts = /* @__PURE__ */ new Map();
    const ensure = (key) => {
      if (!counts.has(key)) counts.set(key, { du: 0, dd: 0 });
      return counts.get(key);
    };
    for (let round = 1; round < beforeRound; round += 1) {
      const standings = computeStandings(model, round - 1);
      for (const game of gamesForRound(model, round)) {
        if (!game.white || !game.black) continue;
        const whiteScore = standings.byKey.get(game.white)?.mmsX2 ?? 0;
        const blackScore = standings.byKey.get(game.black)?.mmsX2 ?? 0;
        if (whiteScore === blackScore) continue;
        const up = whiteScore < blackScore ? game.white : game.black;
        const down = up === game.white ? game.black : game.white;
        ensure(up).du += 1;
        ensure(down).dd += 1;
      }
    }
    return counts;
  }
  function computeHandicap(model, a, b2, scoreA, scoreB) {
    const hd = model.params.handicap || {};
    const ceiling = Math.max(0, Number(hd.hdCeiling) || 0);
    const correction = Number(hd.hdCorrection) || 0;
    const threshold = rankToInt(hd.hdNoHdRankThreshold);
    const rankA = rankToInt(a.rank);
    const rankB = rankToInt(b2.rank);
    const hasThreshold = Number.isFinite(threshold) && threshold >= -30;
    if (hasThreshold && Math.max(rankA, rankB) >= threshold) return 0;
    const diff = hd.hdBasedOnMMS === "true" ? Math.abs(scoreA - scoreB) / 2 : Math.abs(rankA - rankB);
    const stones = Math.round(diff - correction);
    return Math.max(0, Math.min(ceiling, stones));
  }
  function pairRound(model, round, { force = false } = {}) {
    const total = roundCount(model);
    if (!(round >= 1 && round <= total)) {
      throw new Error(`Round ${round} is outside 1\u2013${total}.`);
    }
    if (roundHasPairing(model, round) && !force) {
      throw new Error(`Round ${round} is already paired.`);
    }
    if (force) {
      model.games = model.games.filter((game) => game.round !== round);
      model.byes = model.byes.filter((bye2) => bye2.round !== round);
    }
    const isSwiss = model.system === "SWISS";
    const standings = computeStandings(model, round - 1);
    const scoreOf = (key) => {
      const row = standings.byKey.get(key);
      return row ? isSwiss ? row.nbwX2 : row.mmsX2 : 0;
    };
    const players = model.players.filter((player) => isParticipating(player, round));
    if (players.length < 2) throw new Error("At least two participating players are required.");
    if (players.length > MAX_FIELD) {
      throw new Error(`Pairing is currently limited to ${MAX_FIELD} players per round.`);
    }
    const previousByes = new Set(model.byes.filter((bye2) => bye2.round !== round).map((bye2) => bye2.player));
    let bye = null;
    let field = players;
    if (players.length % 2 === 1) {
      bye = pickBye(players, standings, previousByes, isSwiss);
      field = players.filter((player) => player.key !== bye.key);
    }
    const history = colourHistory(model, round);
    const floats = computeFloatHistory(model, round);
    const played = /* @__PURE__ */ new Set();
    for (const game of model.games) {
      if (game.round >= round) continue;
      if (game.white && game.black) played.add(pairKey(game.white, game.black));
    }
    const params = model.params;
    const avoidMixingCategories = Number(params.pairing.paiMaAvoidMixingCategories) > 0;
    const scoreWeight = isSwiss ? 8e6 : 2e6;
    const n = field.length;
    const scores = field.map((player) => scoreOf(player.key));
    const categories = field.map((player) => categoryOf(player, params));
    const seed = hash32(`${params.general.name}|${params.general.shortName}|${round}`);
    const edges = [];
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const a = field[i];
        const b2 = field[j];
        let penalty = 0;
        if (played.has(pairKey(a.key, b2.key))) penalty += 4e8;
        penalty += scoreWeight * Math.abs(scores[i] - scores[j]);
        if (avoidMixingCategories && categories[i] !== categories[j]) penalty += 6e6;
        if (a.club && b2.club && a.club === b2.club) penalty += 5e4;
        const ca = colourPreference(history, a.key);
        const cb = colourPreference(history, b2.key);
        if (ca.pref > 0 && cb.pref > 0 || ca.pref < 0 && cb.pref < 0) penalty += 15e4;
        if (scores[i] !== scores[j]) {
          const up = scores[i] < scores[j] ? i : j;
          const down = up === i ? j : i;
          const fa = floats.get(field[up].key) || { du: 0, dd: 0 };
          const fb = floats.get(field[down].key) || { du: 0, dd: 0 };
          penalty += 6e4 * (fa.du + fb.dd);
        }
        penalty += hash32(`${seed}|${a.key}|${b2.key}`) % 1e3;
        edges.push([i, j, BASE_WEIGHT - penalty]);
      }
    }
    const mate = blossom(edges, true);
    const pairs = [];
    for (let i = 0; i < n; i += 1) {
      const j = mate[i];
      if (j > i) pairs.push([field[i], field[j]]);
    }
    if (pairs.length !== n / 2) {
      throw new Error("The matching engine could not pair the whole field.");
    }
    const coloured = pairs.map(([a, b2]) => {
      const ca = colourPreference(history, a.key);
      const cb = colourPreference(history, b2.key);
      let white;
      let black;
      if (ca.pref > cb.pref) {
        [white, black] = [a, b2];
      } else if (cb.pref > ca.pref) {
        [white, black] = [b2, a];
      } else if (rankToInt(a.rank) >= rankToInt(b2.rank)) {
        [white, black] = [a, b2];
      } else {
        [white, black] = [b2, a];
      }
      const handicap = computeHandicap(model, a, b2, scoreOf(a.key), scoreOf(b2.key));
      if (handicap > 0 && rankToInt(black.rank) > rankToInt(white.rank)) {
        [white, black] = [black, white];
      }
      const average = (scoreOf(a.key) + scoreOf(b2.key)) / 2;
      return { white, black, average, handicap };
    }).sort((x, y) => y.average - x.average || x.white.key.localeCompare(y.white.key));
    const games = coloured.map((pair, index) => ({
      round,
      table: index + 1,
      white: pair.white.key,
      black: pair.black.key,
      knownColor: "true",
      handicap: String(pair.handicap),
      result: RESULT_UNKNOWN,
      extra: {}
    }));
    model.games.push(...games);
    if (bye) model.byes.push({ round, player: bye.key, extra: {} });
    for (const player of players) setParticipating(player, round, true);
    const warnings = [];
    for (const game of games) {
      if (played.has(pairKey(game.white, game.black))) {
        warnings.push(`Table ${game.table}: repeat of an earlier game.`);
      }
    }
    const pairsOut = coloured.map((pair, index) => ({
      table: index + 1,
      white: pair.white,
      black: pair.black,
      handicap: pair.handicap,
      whiteScore: scoreOf(pair.white.key),
      blackScore: scoreOf(pair.black.key)
    }));
    return { pairs: pairsOut, bye, games, warnings };
  }

  // app/js/core/playerdb.js
  var EGF_LINE = /^\s*(\d{5,10})\s+(.+?)\s{2,}([A-Z]{2})\s+(\S+)\s+(\d{1,2}\s*[kKdD]|\d{1,2}\s*[pP])\s+(\S+)\s+(-?\d+)\s+(\d+)\s*(\S*)\s*$/;
  var FFG_LINE = /^(.*?)\s+(-?\d+)\s+(\S+)\s+(\S{6,7})\s+(\S{3,4})\s+([A-Z]{2})\s*$/;
  var AGA_LINE = /^([^,\t]+),\s*(.*?)\t/;
  function splitName(fullName) {
    const clean = String(fullName || "").replace(/\(undefined\)\s*/gi, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
    const space = clean.indexOf(" ");
    if (space === -1) return { name: clean, firstName: "" };
    return { name: clean.slice(0, space), firstName: clean.slice(space + 1) };
  }
  function normalizeGrade(grade) {
    const text = String(grade || "").trim().toLowerCase();
    const pro = /^(\d{1,2})\s*p$/.exec(text);
    if (pro) {
      const n2 = Number(pro[1]);
      const rankInt = n2 <= 3 ? 6 : n2 <= 6 ? 7 : 8;
      return intToRank(rankInt);
    }
    const kd = /^(\d{1,2})\s*([kd])$/.exec(text);
    if (!kd) return null;
    const n = Number(kd[1]);
    return intToRank(kd[2] === "d" ? n - 1 : -n);
  }
  function parseEgf(text) {
    const preMatch = /<pre[^>]*>([\s\S]*?)<\/pre>/i.exec(text);
    const body = preMatch ? preMatch[1] : text;
    const records = [];
    const warnings = [];
    for (const line of body.split(/\r?\n/)) {
      const match = EGF_LINE.exec(line);
      if (!match) continue;
      const [, pin, fullName, country, club, grade, , gor] = match;
      const name = splitName(fullName);
      const rank = normalizeGrade(grade);
      if (!name.name || !name.firstName || !rank) {
        warnings.push(`Skipped malformed EGF line: ${line.trim().slice(0, 60)}`);
        continue;
      }
      const rating = Number(gor);
      records.push({
        name: name.name,
        firstName: name.firstName,
        country,
        club,
        rank,
        rating: String(Number.isFinite(rating) ? rating : 0),
        ratingOrigin: "EGF",
        egfPin: pin,
        ffgLicence: "",
        agaId: ""
      });
    }
    return { format: "EGF", records, warnings };
  }
  function parseFfg(text) {
    const records = [];
    const warnings = [];
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim() || line.startsWith("#")) continue;
      const match = FFG_LINE.exec(line);
      if (!match) continue;
      const [, fullName, rawRating, , licence, club, country] = match;
      const name = splitName(fullName);
      if (!name.name || !name.firstName) continue;
      const rating = Number(rawRating);
      const rankInt = Math.max(-30, Math.min(8, Math.round(rating / 100)));
      records.push({
        name: name.name,
        firstName: name.firstName,
        country,
        club: club === "xxxx" ? "" : club,
        rank: intToRank(rankInt),
        rating: String(Number.isFinite(rating) ? rating + 2050 : 0),
        ratingOrigin: "FFG",
        egfPin: "",
        ffgLicence: licence === "-------" ? "" : licence,
        agaId: ""
      });
    }
    return { format: "FFG", records, warnings };
  }
  function parseAga(text) {
    const records = [];
    const warnings = [];
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const fields = line.split("	");
      if (fields.length < 3) continue;
      const [, id, status, rating] = fields;
      if (!/^\d+$/.test(id)) continue;
      const match = AGA_LINE.exec(line);
      if (!match) continue;
      const name = String(match[1]).trim();
      const firstName = String(match[2]).trim();
      const value = Number(rating);
      records.push({
        name,
        firstName,
        country: "US",
        club: fields[5] ? String(fields[5]).trim() : "",
        rank: "30K",
        rating: String(Number.isFinite(value) ? Math.round(value * 100) : 0),
        ratingOrigin: "AGA",
        egfPin: "",
        ffgLicence: "",
        agaId: id
      });
      if (status && !/^(Full|Life|Youth|Non|Spons|Forgn)$/i.test(status)) {
        warnings.push(`Unknown AGA membership status "${status}" for ${name}.`);
      }
    }
    return { format: "AGA", records, warnings };
  }
  function detectFormat(text) {
    if (/<pre[\s>]/i.test(text) || /\bGoR\b/.test(text) || /Notation:/i.test(text)) return "EGF";
    if (/^#Echelle/im.test(text) || /\r?\n[A-Z][A-Z _-]{2,}\s+-?\d+\s+\S\s+\S{6,7}\s+\S{3,4}\s+[A-Z]{2}\r?\n/.test(text)) {
      return "FFG";
    }
    if (/\t/.test(text) && /\d+\t(Full|Life|Youth|Non|Spons|Forgn)\t/i.test(text)) return "AGA";
    return null;
  }
  function parsePlayerDatabase(text, { fileName = "" } = {}) {
    if (!text || !text.trim()) throw new Error("The database file is empty.");
    const lower = fileName.toLowerCase();
    let format = null;
    if (lower.includes("egf")) format = "EGF";
    else if (lower.includes("ffg") || lower.includes("ech_")) format = "FFG";
    else if (lower.includes("tdlist") || lower.includes("aga")) format = "AGA";
    if (!format) format = detectFormat(text);
    if (!format) throw new Error("Unrecognised player database format (expected EGF, FFG or AGA).");
    const parsed = format === "EGF" ? parseEgf(text) : format === "FFG" ? parseFfg(text) : parseAga(text);
    if (parsed.records.length === 0) throw new Error(`No players found \u2014 is this really an ${format} list?`);
    return parsed;
  }
  function searchRecords(records, query, { limit = 80 } = {}) {
    const tokens = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return records.slice(0, limit);
    const scored = [];
    for (const record of records) {
      const name = `${record.name} ${record.firstName}`.toLowerCase();
      const haystack = [name, record.club, record.country, record.egfPin, record.ffgLicence, record.agaId].join(" ").toLowerCase();
      let score = 0;
      let ok = true;
      for (const token of tokens) {
        if (!haystack.includes(token)) {
          ok = false;
          break;
        }
        if (name.startsWith(token)) score += 4;
        else if (name.includes(token)) score += 2;
        else score += 1;
      }
      if (ok) scored.push({ record, score });
    }
    scored.sort((a, b2) => b2.score - a.score || `${a.record.name}`.localeCompare(`${b2.record.name}`));
    return scored.slice(0, limit).map((entry) => entry.record);
  }
  function existingIndex(model) {
    const keys = new Set(model.players.map((player) => player.key));
    const pins = new Set(model.players.map((player) => player.egfPin).filter(Boolean));
    const ffg = new Set(model.players.map((player) => player.ffgLicence).filter(Boolean));
    const aga = new Set(model.players.map((player) => player.agaId).filter(Boolean));
    return {
      has(record) {
        if (record.egfPin && pins.has(record.egfPin)) return true;
        if (record.ffgLicence && ffg.has(record.ffgLicence)) return true;
        if (record.agaId && aga.has(record.agaId)) return true;
        return keys.has(playerKey(record.name, record.firstName));
      }
    };
  }

  // app/js/core/history.js
  var clone = (value) => JSON.parse(JSON.stringify(value));
  function createHistory(limit = 40) {
    return { past: [], future: [], limit, lastLabel: null, lastAt: 0 };
  }
  function pushHistory(history, model, label, { coalesceMs = 0 } = {}) {
    const now = Date.now();
    if (coalesceMs && history.lastLabel === label && now - history.lastAt < coalesceMs) {
      history.lastAt = now;
      return;
    }
    history.past.push({ model: clone(model), label });
    if (history.past.length > history.limit) history.past.shift();
    history.future = [];
    history.lastLabel = label;
    history.lastAt = now;
  }
  function undoHistory(history, currentModel) {
    const entry = history.past.pop();
    if (!entry) return null;
    history.future.push({ model: clone(currentModel), label: entry.label });
    history.lastLabel = null;
    return entry;
  }
  function redoHistory(history, currentModel) {
    const entry = history.future.pop();
    if (!entry) return null;
    history.past.push({ model: clone(currentModel), label: entry.label });
    history.lastLabel = null;
    return entry;
  }
  function resetHistory(history) {
    history.past = [];
    history.future = [];
    history.lastLabel = null;
    history.lastAt = 0;
  }

  // app/js/ui/i18n.js
  var DICTS = {
    en: {
      "nav.setup": "Setup",
      "nav.catalog": "Tournaments",
      "nav.players": "Players",
      "nav.pairings": "Pairings",
      "nav.results": "Results",
      "nav.standings": "Standings",
      "nav.publish": "Publish",
      "nav.tournament": "Tournament",
      "nav.admin": "Admin",
      "nav.settings": "Settings",
      "top.open": "Open\u2026",
      "top.new": "New tournament",
      "top.undo": "Undo",
      "top.redo": "Redo",
      "action.addPlayer": "Add player",
      "action.importList": "Import list\u2026",
      "action.pairRound": "Pair round",
      "action.repairRound": "Re-pair round",
      "action.exportHtml": "Export HTML",
      "action.exportCsv": "Export CSV",
      "action.cancel": "Cancel",
      "action.save": "Save",
      "action.delete": "Delete",
      "action.close": "Close",
      "action.selectShown": "Select shown",
      "action.clear": "Clear",
      "title.setup": "Setup",
      "title.players": "Players",
      "title.pairings": "Pairings",
      "title.results": "Results",
      "title.standings": "Standings",
      "title.publish": "Publish",
      "title.settings": "Settings",
      "title.import": "Import players",
      "language.label": "Language",
      "theme.dark": "Dark",
      "theme.medium": "Medium",
      "theme.light": "Light",
      "theme.label": "Theme",
      "recovery.title": "Recover unsaved tournament?",
      "recovery.body": "The previous session did not finish cleanly. my-OpenGotha saved a recovery copy.",
      "recovery.recover": "Recover",
      "recovery.discard": "Discard"
    },
    fr: {
      "nav.setup": "Configuration",
      "nav.catalog": "Tournois",
      "nav.players": "Joueurs",
      "nav.pairings": "Appariements",
      "nav.results": "R\xE9sultats",
      "nav.standings": "Classement",
      "nav.publish": "Publier",
      "nav.tournament": "Tournoi",
      "nav.admin": "Administration",
      "nav.settings": "R\xE9glages",
      "top.open": "Ouvrir\u2026",
      "top.new": "Nouveau tournoi",
      "top.undo": "Annuler",
      "top.redo": "R\xE9tablir",
      "action.addPlayer": "Ajouter un joueur",
      "action.importList": "Importer une liste\u2026",
      "action.pairRound": "Apparier le round",
      "action.repairRound": "R\xE9apparier le round",
      "action.exportHtml": "Exporter en HTML",
      "action.exportCsv": "Exporter en CSV",
      "action.cancel": "Annuler",
      "action.save": "Enregistrer",
      "action.delete": "Supprimer",
      "action.close": "Fermer",
      "action.selectShown": "Tout cocher",
      "action.clear": "Vider",
      "title.setup": "Configuration",
      "title.players": "Joueurs",
      "title.pairings": "Appariements",
      "title.results": "R\xE9sultats",
      "title.standings": "Classement",
      "title.publish": "Publier",
      "title.settings": "R\xE9glages",
      "title.import": "Importer des joueurs",
      "language.label": "Langue",
      "theme.dark": "Sombre",
      "theme.medium": "Moyen",
      "theme.light": "Clair",
      "theme.label": "Th\xE8me",
      "recovery.title": "R\xE9cup\xE9rer le tournoi non enregistr\xE9 ?",
      "recovery.body": "La session pr\xE9c\xE9dente ne s'est pas termin\xE9e correctement. Une copie de secours est disponible.",
      "recovery.recover": "R\xE9cup\xE9rer",
      "recovery.discard": "Ignorer"
    },
    zh: {
      "nav.setup": "\u8BBE\u7F6E",
      "nav.catalog": "\u6BD4\u8D5B\u5217\u8868",
      "nav.players": "\u68CB\u624B",
      "nav.pairings": "\u5BF9\u9635",
      "nav.results": "\u6210\u7EE9",
      "nav.standings": "\u6392\u540D",
      "nav.publish": "\u53D1\u5E03",
      "nav.tournament": "\u6BD4\u8D5B",
      "nav.admin": "\u6743\u9650\u7BA1\u7406",
      "nav.settings": "\u7CFB\u7EDF\u8BBE\u7F6E",
      "top.open": "\u6253\u5F00\u2026",
      "top.new": "\u65B0\u5EFA\u6BD4\u8D5B",
      "top.undo": "\u64A4\u9500",
      "top.redo": "\u91CD\u505A",
      "action.addPlayer": "\u6DFB\u52A0\u68CB\u624B",
      "action.importList": "\u5BFC\u5165\u540D\u5355\u2026",
      "action.pairRound": "\u7F16\u6392\u672C\u8F6E",
      "action.repairRound": "\u91CD\u65B0\u7F16\u6392",
      "action.exportHtml": "\u5BFC\u51FA HTML",
      "action.exportCsv": "\u5BFC\u51FA CSV",
      "action.cancel": "\u53D6\u6D88",
      "action.save": "\u4FDD\u5B58",
      "action.delete": "\u5220\u9664",
      "action.close": "\u5173\u95ED",
      "action.selectShown": "\u5168\u9009\u5F53\u524D",
      "action.clear": "\u6E05\u7A7A",
      "title.setup": "\u6BD4\u8D5B\u8BBE\u7F6E",
      "title.players": "\u68CB\u624B",
      "title.pairings": "\u5BF9\u9635\u7F16\u6392",
      "title.results": "\u6210\u7EE9\u5F55\u5165",
      "title.standings": "\u6392\u540D",
      "title.publish": "\u53D1\u5E03",
      "title.settings": "\u7CFB\u7EDF\u8BBE\u7F6E",
      "title.import": "\u5BFC\u5165\u68CB\u624B",
      "language.label": "\u8BED\u8A00",
      "theme.dark": "\u6DF1\u8272",
      "theme.medium": "\u4E2D\u7B49",
      "theme.light": "\u6D45\u8272",
      "theme.label": "\u4E3B\u9898",
      "recovery.title": "\u6062\u590D\u672A\u4FDD\u5B58\u7684\u6BD4\u8D5B\uFF1F",
      "recovery.body": "\u4E0A\u6B21\u4F1A\u8BDD\u672A\u6B63\u5E38\u7ED3\u675F\uFF0Cmy-OpenGotha \u4FDD\u5B58\u4E86\u6062\u590D\u526F\u672C\u3002",
      "recovery.recover": "\u6062\u590D",
      "recovery.discard": "\u653E\u5F03"
    }
  };
  var LANGUAGES = [
    { code: "en", label: "English" },
    { code: "fr", label: "Fran\xE7ais" },
    { code: "zh", label: "\u4E2D\u6587" }
  ];
  var current = "en";
  function setLanguage(code) {
    current = DICTS[code] ? code : "en";
    try {
      window.localStorage.setItem("og.lang", current);
    } catch {
    }
    return current;
  }
  function getLanguage() {
    return current;
  }
  function t(key, fallback = "") {
    const dict = DICTS[current] || DICTS.en;
    return dict[key] ?? DICTS.en[key] ?? (fallback || key);
  }
  function applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n, element.textContent);
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder, element.placeholder);
    });
    root.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.title = t(element.dataset.i18nTitle, element.title);
    });
  }

  // app/js/ui/theme.js
  var THEMES = ["dark", "medium", "light"];
  var THEME_ICONS = {
    dark: "\u263E",
    medium: "\u25D0",
    light: "\u2600"
  };
  var current2 = "dark";
  function getTheme() {
    return current2;
  }
  function setTheme(name, { persist = true } = {}) {
    current2 = THEMES.includes(name) ? name : "dark";
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = current2;
    }
    if (persist) {
      try {
        window.localStorage.setItem("og.theme", current2);
      } catch {
      }
    }
    updateToggle();
    return current2;
  }
  function cycleTheme() {
    const index = THEMES.indexOf(current2);
    return setTheme(THEMES[(index + 1) % THEMES.length]);
  }
  function initTheme() {
    let stored = null;
    try {
      stored = window.localStorage.getItem("og.theme");
    } catch {
      stored = null;
    }
    setTheme(THEMES.includes(stored) ? stored : "dark", { persist: false });
  }
  function updateToggle() {
    if (typeof document === "undefined") return;
    const button = document.querySelector("#theme-toggle");
    if (!button) return;
    button.textContent = THEME_ICONS[current2];
    button.title = `Theme: ${current2[0].toUpperCase()}${current2.slice(1)}`;
    button.setAttribute("aria-label", `Theme: ${current2}. Click to switch.`);
  }

  // app/js/core/export.js
  var VERSION = "0.4.0";
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[ch]);
  }
  function displayName(player) {
    return `${player.name} ${player.firstName}`.trim();
  }
  function rankLabel(player) {
    return String(player.rank || "").trim();
  }
  function standingsRows(model, round) {
    const { rows } = computeStandings(model, round);
    return sortStandings(model, [...rows.values()]);
  }
  function roundList(model) {
    return Array.from({ length: roundCount(model) }, (_, index) => index + 1);
  }
  function resultLabel(result) {
    const entry = GAME_RESULTS.find((item) => item.value === baseResult(result));
    return entry ? entry.short : "?";
  }
  function csvField(value) {
    const text = String(value ?? "");
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }
  function exportCsv(model, { round = roundCount(model) } = {}) {
    const header = [
      "Place",
      "Name",
      "First name",
      "Rank",
      "Rating",
      "Club",
      "Country",
      "EGF PIN",
      "MMS",
      "SOSM",
      "SOSOSM",
      "DC",
      "NBW"
    ];
    const lines = [header.join(",")];
    for (const row of standingsRows(model, round)) {
      lines.push(
        [
          row.place,
          row.player.name,
          row.player.firstName,
          rankLabel(row.player),
          row.player.rating,
          row.player.club,
          row.player.country,
          row.player.egfPin,
          formatHalf(row.mmsX2),
          formatHalf(row.sosmX2),
          formatHalf(row.sossmX2),
          row.dc,
          formatHalf(row.nbwX2)
        ].map(csvField).join(",")
      );
    }
    return `\uFEFF${lines.join("\r\n")}\r
`;
  }
  var PUBLISH_CSS = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#f3f1ec;color:#1e242b;font:15px/1.45 "Segoe UI",system-ui,sans-serif}
.wrap{max-width:1040px;margin:0 auto;padding:32px 24px 60px}
header h1{margin:0 0 4px;font-size:30px;letter-spacing:-.02em}
.meta{color:#5c6672;font-size:14px;margin-bottom:6px}
.badge{display:inline-block;border:1px solid #bdb5a5;border-radius:999px;padding:1px 9px;font-size:12px;color:#5c6672}
h2{margin:34px 0 10px;font-size:18px;text-transform:uppercase;letter-spacing:.06em;color:#5c6672}
table{width:100%;border-collapse:collapse;background:#fff;box-shadow:0 2px 8px rgb(40 35 25 / 8%)}
th,td{padding:7px 10px;border-bottom:1px solid #e4dfd5;text-align:left;vertical-align:top}
th{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#8a929c;font-weight:600}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;font-family:ui-monospace,Consolas,monospace}
tr:nth-child(-n+4) td:first-child{font-weight:700;color:#9a6c15}
.sub{display:block;font-size:11px;color:#8a929c;font-family:ui-monospace,Consolas,monospace}
footer{margin-top:36px;color:#8a929c;font-size:12px}
@media print{
  body{background:#fff}
  .wrap{max-width:none;padding:0}
  table{box-shadow:none}
  h2{break-after:avoid}
  tr{break-inside:avoid}
}
`;
  function standingsTableHtml(rows, withCategories) {
    return `
    <table>
      <thead>
        <tr>
          <th class="num">#</th><th>Player</th><th class="num">MMS</th><th class="num">SOSM</th>
          <th class="num">SOSOSM</th><th class="num">DC</th><th class="num">NBW</th>
          ${withCategories ? '<th class="num">Cat</th>' : ""}
        </tr>
      </thead>
      <tbody>
        ${rows.map(
      (row) => `
          <tr>
            <td class="num">${row.place}</td>
            <td>${escapeHtml(displayName(row.player))}<span class="sub">${escapeHtml(rankLabel(row.player))}${row.player.club ? ` \xB7 ${escapeHtml(row.player.club)}` : ""}</span></td>
            <td class="num">${formatHalf(row.mmsX2)}</td>
            <td class="num">${formatHalf(row.sosmX2)}</td>
            <td class="num">${formatHalf(row.sossmX2)}</td>
            <td class="num">${row.dc}</td>
            <td class="num">${formatHalf(row.nbwX2)}</td>
            ${withCategories ? `<td class="num">${row.__category !== void 0 ? row.__category + 1 : ""}</td>` : ""}
          </tr>`
    ).join("")}
      </tbody>
    </table>`;
  }
  function roundTableHtml(model, round) {
    const games = gamesForRound(model, round).sort((a, b2) => a.table - b2.table);
    const byes = byesForRound(model, round);
    if (games.length === 0) return "";
    return `
    <h2>Round ${round}</h2>
    <table>
      <thead><tr><th class="num">Board</th><th>White</th><th class="num">H</th><th>Result</th><th>Black</th></tr></thead>
      <tbody>
        ${games.map((game) => {
      const white = findPlayer(model, game.white);
      const black = findPlayer(model, game.black);
      return `<tr>
              <td class="num">${game.table}</td>
              <td>${escapeHtml(white ? displayName(white) : game.white)}<span class="sub">${escapeHtml(white?.rank || "")}</span></td>
              <td class="num">${game.handicap && game.handicap !== "0" ? escapeHtml(game.handicap) : "\u2014"}</td>
              <td>${resultLabel(game.result)}</td>
              <td>${escapeHtml(black ? displayName(black) : game.black)}<span class="sub">${escapeHtml(black?.rank || "")}</span></td>
            </tr>`;
    }).join("")}
      </tbody>
    </table>
    ${byes.map((bye) => `<p class="meta">Bye: ${escapeHtml(displayName(findPlayer(model, bye.player) || { name: bye.player, firstName: "" }))}</p>`).join("")}`;
  }
  function exportHtml(model, { round = roundCount(model) } = {}) {
    const general = model.params.general;
    const rows = standingsRows(model, round);
    const withCategories = (model.params.categories || []).length > 1;
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(general.name)} \u2014 results</title>
<style>${PUBLISH_CSS}</style>
</head><body><div class="wrap">
<header>
  <h1>${escapeHtml(general.name)}</h1>
  <div class="meta">${escapeHtml(general.location || "")}${general.location ? " \xB7 " : ""}${escapeHtml(general.beginDate)}${general.endDate && general.endDate !== general.beginDate ? ` \u2013 ${escapeHtml(general.endDate)}` : ""}</div>
  <div class="meta">Director: ${escapeHtml(general.director || "\u2014")} <span class="badge">${model.system === "SWISS" ? "Swiss" : "MacMahon"}</span> <span class="badge">${rows.length} players</span></div>
</header>
<h2>Standings after round ${round}</h2>
${standingsTableHtml(rows, withCategories)}
${roundList(model).filter((number) => gamesForRound(model, number).length > 0).map((number) => roundTableHtml(model, number)).join("")}
<footer>Generated by my-OpenGotha ${VERSION} \xB7 ${escapeHtml((/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " "))}</footer>
</div></body></html>`;
  }
  function exportPrintHtml(model, { view = "standings", round = roundCount(model) } = {}) {
    const general = model.params.general;
    const base = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(
      general.name
    )} \u2014 ${view}</title><style>
    @page{size:A4 ${view === "pairings" || view === "results" ? "landscape" : "portrait"};margin:14mm}
    *{box-sizing:border-box}
    body{margin:0;color:#111;font:13px/1.4 "Segoe UI",system-ui,sans-serif}
    h1{margin:0 0 2px;font-size:22px}
    .meta{color:#555;font-size:12px;margin-bottom:12px}
    table{width:100%;border-collapse:collapse}
    th,td{padding:5px 6px;border-bottom:1px solid #bbb;text-align:left}
    th{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#555}
    td.num{text-align:right}
    .board{font-weight:700}
    .blank{height:22px}
    footer{margin-top:14px;color:#666;font-size:10px}
  </style></head><body>`;
    const header = `<h1>${escapeHtml(general.name)}</h1>
    <div class="meta">${escapeHtml(general.location || "")} \xB7 round ${round} of ${roundCount(model)} \xB7 ${model.system === "SWISS" ? "Swiss" : "MacMahon"}</div>`;
    let body = "";
    if (view === "standings") {
      const rows = standingsRows(model, round);
      body = `<table><thead><tr><th>#</th><th>Player</th><th>Rank</th><th>Club</th><th>MMS</th><th>SOSM</th><th>SOSOSM</th><th>DC</th><th>NBW</th></tr></thead><tbody>
      ${rows.map(
        (row) => `<tr><td>${row.place}</td><td>${escapeHtml(displayName(row.player))}</td><td>${escapeHtml(
          rankLabel(row.player)
        )}</td><td>${escapeHtml(row.player.club)}</td><td>${formatHalf(row.mmsX2)}</td><td>${formatHalf(
          row.sosmX2
        )}</td><td>${formatHalf(row.sossmX2)}</td><td>${row.dc}</td><td>${formatHalf(row.nbwX2)}</td></tr>`
      ).join("")}
    </tbody></table>`;
    } else {
      const games = gamesForRound(model, round).sort((a, b2) => a.table - b2.table);
      body = `<table><thead><tr><th>Board</th><th>White</th><th>H</th><th>Result</th><th>Black</th></tr></thead><tbody>
      ${games.map((game) => {
        const white = findPlayer(model, game.white);
        const black = findPlayer(model, game.black);
        return `<tr><td class="board">${game.table}</td><td>${escapeHtml(
          white ? displayName(white) : game.white
        )} <small>${escapeHtml(white?.rank || "")}</small></td><td>${game.handicap && game.handicap !== "0" ? escapeHtml(game.handicap) : ""}</td><td class="blank">${view === "results" ? resultLabel(game.result) : ""}</td><td>${escapeHtml(
          black ? displayName(black) : game.black
        )} <small>${escapeHtml(black?.rank || "")}</small></td></tr>`;
      }).join("")}
    </tbody></table>
    ${byesForRound(model, round).map((bye) => `<p>Bye: ${escapeHtml(displayName(findPlayer(model, bye.player) || { name: bye.player, firstName: "" }))}</p>`).join("")}`;
    }
    return `${base}${header}${body}<footer>my-OpenGotha ${VERSION}</footer></body></html>`;
  }
  function touResult(model, player, game, position) {
    if (!game) return "0=";
    const isWhite = game.white === player.key;
    const points = pointsFor(game.result, isWhite);
    const resultChar = points === 2 ? "+" : points === 1 ? "=" : points === null ? "?" : "-";
    const colour = game.knownColor === "false" ? "?" : isWhite ? "w" : "b";
    const handicap = String(game.handicap || "0").slice(0, 1);
    return `${position}${resultChar}${colour}${handicap}`;
  }
  function gamesByPlayer(model) {
    const map = /* @__PURE__ */ new Map();
    for (const game of model.games) {
      if (!map.has(game.white)) map.set(game.white, /* @__PURE__ */ new Map());
      if (!map.has(game.black)) map.set(game.black, /* @__PURE__ */ new Map());
      map.get(game.white).set(game.round, game);
      map.get(game.black).set(game.round, game);
    }
    return map;
  }
  function exportTou(model) {
    const general = model.params.general;
    const rows = standingsRows(model, roundCount(model));
    const positions = new Map(rows.map((row, index2) => [row.key, index2 + 1]));
    const index = gamesByPlayer(model);
    const totalRounds = roundCount(model);
    const lines = [
      `;name=${general.name}`,
      `;date=${(general.beginDate || "").split("-").reverse().join("/")}`,
      `;vill=${general.location || ""}`,
      `;comm=${general.name}`,
      `;prog=my-OpenGotha ${VERSION}`,
      `;size=${general.size || "19"}`,
      `;time=${general.basicTime || "60"}+b`,
      `;komi=${general.komi || "7.5"}`,
      `; Generated by my-OpenGotha ${VERSION}`,
      ";Num Nom Prenom               Niv Licence Club"
    ];
    const width = 25;
    for (const row of rows) {
      const player = row.player;
      const place = String(row.place).padStart(4);
      const name = displayName(player).slice(0, width).padEnd(width);
      const rank = rankLabel(player).padStart(3);
      const licence = String(player.ffgLicence || player.egfPin || "").slice(0, 7).padEnd(7);
      const club = String(player.club || "").slice(0, 4).padEnd(4);
      let results = "";
      for (let round = 1; round <= totalRounds; round += 1) {
        const game = index.get(player.key)?.get(round);
        if (!game) {
          results += "0=".padStart(8);
          continue;
        }
        const opponentKey = game.white === player.key ? game.black : game.white;
        const opponentPosition = positions.get(opponentKey) || 0;
        results += touResult(model, player, game, opponentPosition).padStart(8);
      }
      lines.push(`${place} ${name}${rank} ${licence} ${club}${results}`.trimEnd());
    }
    return `${lines.join("\r\n")}\r
`;
  }
  function h9Game(game, player, position) {
    if (!game) return "0-";
    const isWhite = game.white === player.key;
    const points = pointsFor(game.result, isWhite);
    const resultChar = points === 2 ? "+" : points === 1 ? "=" : points === null ? "?" : "-";
    const colour = isWhite ? "w" : "b";
    return `${position}${resultChar}/${colour}${String(game.handicap || "0").slice(0, 1)}`;
  }
  function exportH9(model) {
    const general = model.params.general;
    const rounds = roundCount(model);
    const rows = standingsRows(model, rounds);
    const positions = new Map(rows.map((row, index2) => [row.key, index2 + 1]));
    const index = gamesByPlayer(model);
    const totalRounds = rounds;
    const lines = [
      "; CL[A]",
      `; EV[${general.name}]`,
      `; PC[${general.location ? `,${general.location}` : ""}]`,
      `; DT[${general.beginDate},${general.endDate}]`,
      "; HA[h1]",
      `; KM[${general.komi || "7.5"}]`,
      `; TM[${general.basicTime || "120"}]`,
      "; CM[Standard byo-yomi]",
      `; Generated by my-OpenGotha ${VERSION}`,
      ";",
      "; Pl Name                            Rk Co Club  MMS  SOSSOSOS"
    ];
    for (const row of rows) {
      const player = row.player;
      const place = String(row.place).padStart(4);
      const name = displayName(player).slice(0, 32).padEnd(32);
      const rank = rankLabel(player).slice(0, 3).padStart(2);
      const country = String(player.country || "XX").slice(0, 2).padEnd(2);
      const club = String(player.club || "xxxx").slice(0, 4).padEnd(4);
      const mms = String(Math.floor(row.mmsX2 / 2)).padStart(4);
      const sos = String(row.sosmX2).padStart(5);
      const sosos = String(row.sossmX2).padStart(5);
      const dc = String(row.dc).padStart(2);
      let games = "";
      for (let round = 1; round <= totalRounds; round += 1) {
        const game = index.get(player.key)?.get(round);
        const opponentKey = game ? game.white === player.key ? game.black : game.white : null;
        games += (game ? h9Game(game, player, positions.get(opponentKey) || 0) : "0-").padStart(9);
      }
      lines.push(`${place} ${name}${rank} ${country} ${club}${mms}${sos}${sosos}${dc}${games}`.trimEnd());
    }
    return `${lines.join("\r\n")}\r
`;
  }
  function buildProjectorState(model, { round = roundCount(model), view = "standings" } = {}) {
    if (!model) return null;
    const rows = standingsRows(model, round);
    const games = gamesForRound(model, round).sort((a, b2) => a.table - b2.table).map((game) => {
      const white = findPlayer(model, game.white);
      const black = findPlayer(model, game.black);
      return {
        table: game.table,
        white: white ? displayName(white) : game.white,
        whiteRank: white ? rankLabel(white) : "",
        black: black ? displayName(black) : game.black,
        blackRank: black ? rankLabel(black) : "",
        handicap: game.handicap,
        result: resultLabel(game.result)
      };
    });
    return {
      tournament: model.params.general.name,
      system: model.system === "SWISS" ? "Swiss" : "MacMahon",
      round,
      totalRounds: roundCount(model),
      view: view === "pairings" ? "pairings" : "standings",
      generatedAt: Date.now(),
      standings: rows.map((row) => ({
        place: row.place,
        name: displayName(row.player),
        rank: rankLabel(row.player),
        club: row.player.club,
        mms: formatHalf(row.mmsX2),
        sosm: formatHalf(row.sosmX2),
        sossm: formatHalf(row.sossmX2),
        dc: row.dc,
        nbw: formatHalf(row.nbwX2)
      })),
      games
    };
  }

  // app/js/ui/dom.js
  var ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  function escapeHtml2(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
  }

  // app/js/views/setup.js
  var PLACEMENT_CHOICES = ["MMS", "SOSM", "SOSOSM", "SOS", "SOSOS", "DC", "NBW", "RATING", "NULL"];
  function renderSetup(model) {
    const g = model.params.general;
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.setup")}</h2>
        <p>Tournament identity, schedule, board rules and the McMahon / placement parameters.</p>
      </div>
      <div class="head-meta">${roundCount(model)} rounds \xB7 ${model.players.length} players</div>
    </div>
    ${renderValidation(model)}
    <form class="card form" id="setup-form" autocomplete="off" novalidate>
      <h3>Identity</h3>
      <div class="form-grid">
        <label class="field span-2">
          <span>Tournament name</span>
          <input data-param="general.name" value="${escapeHtml2(g.name)}" required />
        </label>
        <label class="field">
          <span>Short name</span>
          <input data-param="general.shortName" value="${escapeHtml2(g.shortName)}" />
        </label>
        <label class="field">
          <span>Director</span>
          <input data-param="general.director" value="${escapeHtml2(g.director)}" />
        </label>
        <label class="field span-2">
          <span>Location</span>
          <input data-param="general.location" value="${escapeHtml2(g.location)}" />
        </label>
      </div>

      <h3>Schedule and rules</h3>
      <div class="form-grid">
        <label class="field">
          <span>Begin date</span>
          <input type="date" data-param="general.beginDate" value="${escapeHtml2(g.beginDate)}" />
        </label>
        <label class="field">
          <span>End date</span>
          <input type="date" data-param="general.endDate" value="${escapeHtml2(g.endDate)}" />
        </label>
        <label class="field">
          <span>Rounds</span>
          <input type="number" min="1" max="20" step="1" data-param="general.numberOfRounds" value="${escapeHtml2(g.numberOfRounds)}" />
        </label>
        <label class="field">
          <span>Komi</span>
          <input type="number" step="0.5" data-param="general.komi" value="${escapeHtml2(g.komi)}" />
        </label>
        <label class="field">
          <span>Board size</span>
          <select data-param="general.size">
            ${["19", "13", "9"].map((size) => `<option value="${size}"${String(g.size) === size ? " selected" : ""}>${size}\xD7${size}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>Categories</span>
          <input type="number" min="1" max="10" step="1" data-param="general.numberOfCategories" value="${escapeHtml2(g.numberOfCategories)}" />
        </label>
      </div>

      <h3>McMahon</h3>
      <div class="form-grid">
        <label class="field">
          <span>Bar</span>
          <input data-param="general.genMMBar" value="${escapeHtml2(g.genMMBar)}" placeholder="4D" />
        </label>
        <label class="field">
          <span>Floor</span>
          <input data-param="general.genMMFloor" value="${escapeHtml2(g.genMMFloor)}" placeholder="20K" />
        </label>
        <label class="field">
          <span>Zero point</span>
          <input data-param="general.genMMZero" value="${escapeHtml2(g.genMMZero)}" placeholder="30K" />
        </label>
      </div>

      <h3>Pairing system</h3>
      <div class="form-grid">
        <label class="field">
          <span>System</span>
          <select data-system>
            <option value="MACMAHON"${model.system !== "SWISS" ? " selected" : ""}>MacMahon</option>
            <option value="SWISS"${model.system === "SWISS" ? " selected" : ""}>Swiss</option>
          </select>
        </label>
        <p class="muted small span-2">
          MacMahon groups players by McMahon score; Swiss groups by number of wins. Both use the same
          weighted matching for the boards.
        </p>
      </div>

      <h3>Handicap</h3>
      <div class="form-grid">
        <label class="field">
          <span>Based on</span>
          <select data-param="handicap.hdBasedOnMMS">
            <option value="true"${model.params.handicap.hdBasedOnMMS === "true" ? " selected" : ""}>McMahon score</option>
            <option value="false"${model.params.handicap.hdBasedOnMMS === "false" ? " selected" : ""}>Rank</option>
          </select>
        </label>
        <label class="field">
          <span>No handicap at or above</span>
          <input data-param="handicap.hdNoHdRankThreshold" value="${escapeHtml2(model.params.handicap.hdNoHdRankThreshold)}" />
        </label>
        <label class="field">
          <span>Correction</span>
          <input type="number" step="1" data-param="handicap.hdCorrection" value="${escapeHtml2(model.params.handicap.hdCorrection)}" />
        </label>
        <label class="field">
          <span>Ceiling</span>
          <input type="number" step="1" min="0" max="9" data-param="handicap.hdCeiling" value="${escapeHtml2(model.params.handicap.hdCeiling)}" />
        </label>
      </div>

      ${model.params.categories.length > 1 ? `<h3>Category limits</h3>
             <p class="muted small">Players at or above a limit belong to that category.</p>
             <div class="form-grid">
               ${model.params.categories.map(
      (category, index) => `
                 <label class="field">
                   <span>Category ${index + 1} \u2265</span>
                   <input data-category="${index}" value="${escapeHtml2(category.lowerLimit)}" placeholder="1D" />
                 </label>`
    ).join("")}
             </div>` : ""}

      <h3>Placement criteria</h3>
      <p class="muted small">Ordered from strongest to weakest tie-breaker.</p>
      <div class="placement-grid">
        ${model.params.placement.map(
      (criterion, index) => `
          <label class="field">
            <span>#${index + 1}</span>
            <select data-placement="${index}">
              ${PLACEMENT_CHOICES.map(
        (name) => `<option value="${name}"${criterion.name === name ? " selected" : ""}>${name}</option>`
      ).join("")}
            </select>
          </label>`
    ).join("")}
      </div>
    </form>
  `;
  }
  function renderValidation(model) {
    const { errors, warnings } = validate(model);
    if (errors.length === 0 && warnings.length === 0) {
      return `
      <div class="validation ok" id="validation-panel">
        <strong>Ready.</strong> <span class="muted">No blocking problems found.</span>
      </div>`;
    }
    return `
    <div class="validation ${errors.length ? "bad" : "warn"}" id="validation-panel">
      <strong>${errors.length} problem${errors.length === 1 ? "" : "s"}${warnings.length ? `, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}` : ""}.</strong>
      <ul>
        ${errors.map((message) => `<li>${escapeHtml2(message)}</li>`).join("")}
        ${warnings.slice(0, 6).map((message) => `<li class="faint">${escapeHtml2(message)}</li>`).join("")}
      </ul>
    </div>`;
  }

  // app/js/views/players.js
  function filterPlayers(model, query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return model.players;
    return model.players.filter(
      (player) => [player.name, player.firstName, player.club, player.country, player.egfPin, player.rank].join(" ").toLowerCase().includes(q)
    );
  }
  function renderPlayers(model, { query = "", canEdit = true, canSeePrivate = true, canImport = true, mobile = false } = {}) {
    const rounds = roundCount(model);
    const players = filterPlayers(model, query);
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.players")}</h2>
        <p>Registration, ranks and federation identifiers. ${model.players.length} registered${rounds ? ` \xB7 ${rounds} rounds` : ""}.</p>
      </div>
      <div class="toolbar">
        <input id="player-search" class="search" type="search" placeholder="Search name, club, PIN\u2026" value="${escapeHtml2(query)}" />
        ${canImport ? `<button class="btn" type="button" data-action="import-db">${t("action.importList")}</button>` : ""}
        ${canEdit ? `<button class="btn btn-primary" type="button" data-action="add-player">${t("action.addPlayer")}</button>` : ""}
      </div>
    </div>
    ${model.players.length === 0 ? `<div class="empty">
             <div class="glyph" aria-hidden="true">\u7881</div>
             <h2>No players yet</h2>
             <p>Add the first player, or import a federation database in a later phase.</p>
             ${canEdit ? '<div class="empty-actions"><button class="btn btn-primary" type="button" data-action="add-player">Add player</button></div>' : ""}
           </div>` : mobile ? `<div class="mobile-list">
               ${players.map((player) => {
      const activeRounds = Array.from({ length: rounds || 0 }, (_, i) => i + 1).filter(
        (round) => isParticipating(player, round)
      );
      return `
                     <article class="mobile-card" data-key="${escapeHtml2(player.key)}">
                       <div class="mobile-card-head">
                         <div>
                           <strong>${escapeHtml2(player.name)}</strong>
                           ${player.firstName ? `<span class="muted"> ${escapeHtml2(player.firstName)}</span>` : ""}
                         </div>
                         <span class="badge ${player.registeringStatus === "FIN" ? "ok" : "warn"}">${escapeHtml2(player.registeringStatus || "\u2014")}</span>
                       </div>
                       <div class="mobile-card-meta">
                         <span class="mono">${escapeHtml2(player.rank)}</span>
                         <span>Rating ${escapeHtml2(player.rating) || "\u2014"}</span>
                         <span>${escapeHtml2(player.club) || "No club"}</span>
                         <span>${escapeHtml2(player.country) || "\u2014"}</span>
                       </div>
                       <div class="mobile-card-foot">
                         <span class="faint tiny">${activeRounds.length}/${rounds || "\u2014"} rounds${canSeePrivate && player.egfPin ? ` \xB7 PIN ${escapeHtml2(player.egfPin)}` : ""}</span>
                         ${canEdit ? `<div class="mobile-card-actions">
                                  <button class="btn btn-small" type="button" data-action="edit-player" data-key="${escapeHtml2(player.key)}">Edit</button>
                                  <button class="btn btn-small btn-danger" type="button" data-action="delete-player" data-key="${escapeHtml2(player.key)}">Delete</button>
                                </div>` : ""}
                       </div>
                     </article>`;
    }).join("")}
               ${players.length === 0 ? '<p class="muted empty-filter">No player matches this search.</p>' : ""}
             </div>` : `<div class="card table-card">
             <table class="table players">
               <thead>
                 <tr>
                   <th class="num">#</th>
                   <th>Name</th>
                   <th>Rank</th>
                   <th class="num">Rating</th>
                   <th>Club</th>
                   <th>Country</th>
                   <th>Status</th>
                   ${canSeePrivate ? "<th>EGF PIN</th>" : ""}
                   ${canEdit ? '<th class="actions-col">Actions</th>' : ""}
                 </tr>
               </thead>
               <tbody>
                 ${players.map((player, index) => {
      const activeRounds = Array.from({ length: rounds || 0 }, (_, i) => i + 1).filter(
        (round) => isParticipating(player, round)
      );
      return `
                       <tr data-key="${escapeHtml2(player.key)}">
                         <td class="num faint">${index + 1}</td>
                         <td>
                           <strong>${escapeHtml2(player.name)}</strong>
                           ${player.firstName ? `<span class="muted"> ${escapeHtml2(player.firstName)}</span>` : ""}
                           <div class="faint tiny">${activeRounds.length}/${rounds || "\u2014"} rounds</div>
                         </td>
                         <td class="mono">${escapeHtml2(player.rank)}</td>
                         <td class="num">${escapeHtml2(player.rating)}</td>
                         <td>${escapeHtml2(player.club) || '<span class="faint">\u2014</span>'}</td>
                         <td>${escapeHtml2(player.country) || '<span class="faint">\u2014</span>'}</td>
                         <td><span class="badge ${player.registeringStatus === "FIN" ? "ok" : "warn"}">${escapeHtml2(player.registeringStatus || "\u2014")}</span></td>
                         ${canSeePrivate ? `<td class="mono faint">${escapeHtml2(player.egfPin) || "\u2014"}</td>` : ""}
                         ${canEdit ? `<td class="actions-col">
                          <button class="btn btn-small" type="button" data-action="edit-player" data-key="${escapeHtml2(player.key)}">Edit</button>
                          <button class="btn btn-small btn-danger" type="button" data-action="delete-player" data-key="${escapeHtml2(player.key)}">Delete</button>
                        </td>` : ""}
                       </tr>`;
    }).join("")}
               </tbody>
             </table>
             ${players.length === 0 ? '<p class="muted empty-filter">No player matches this search.</p>' : ""}
           </div>`}
  `;
  }
  var RANK_OPTIONS = [
    ...Array.from({ length: 9 }, (_, i) => `${i + 1}D`),
    ...Array.from({ length: 30 }, (_, i) => `${i + 1}K`)
  ];
  function renderPlayerForm(dialog) {
    const player = dialog.draft;
    const title = dialog.mode === "add" ? "Add player" : "Edit player";
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="player-dialog-title" data-modal>
        <form id="player-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="player-dialog-title">${title}</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          ${dialog.errors?.length ? `<div class="validation bad compact"><ul>${dialog.errors.map((message) => `<li>${escapeHtml2(message)}</li>`).join("")}</ul></div>` : ""}
          <div class="form-grid modal-grid">
            <label class="field">
              <span>Family name</span>
              <input name="name" value="${escapeHtml2(player.name)}" required autofocus />
            </label>
            <label class="field">
              <span>Given name</span>
              <input name="firstName" value="${escapeHtml2(player.firstName)}" required />
            </label>
            <label class="field">
              <span>Rank</span>
              <input name="rank" list="rank-options" value="${escapeHtml2(player.rank)}" required />
              <datalist id="rank-options">
                ${RANK_OPTIONS.map((rank) => `<option value="${rank}"></option>`).join("")}
              </datalist>
            </label>
            <label class="field">
              <span>Rating</span>
              <input name="rating" type="number" step="1" value="${escapeHtml2(player.rating)}" />
            </label>
            <label class="field">
              <span>Club</span>
              <input name="club" value="${escapeHtml2(player.club)}" />
            </label>
            <label class="field">
              <span>Country</span>
              <input name="country" maxlength="3" value="${escapeHtml2(player.country)}" placeholder="FR" />
            </label>
            <label class="field">
              <span>EGF PIN</span>
              <input name="egfPin" value="${escapeHtml2(player.egfPin)}" inputmode="numeric" />
            </label>
            <label class="field">
              <span>Registration status</span>
              <input name="registeringStatus" value="${escapeHtml2(player.registeringStatus)}" placeholder="FIN" />
            </label>
          </div>
          <footer class="modal-foot">
            <span class="faint tiny">Key: <code>${escapeHtml2(player.name || "\u2026")}${escapeHtml2(player.firstName || "")}</code></span>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="close-dialog">Cancel</button>
              <button class="btn btn-primary" type="submit">${dialog.mode === "add" ? "Add player" : "Save changes"}</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }
  function renderDeleteDialog(model, dialog) {
    const player = model.players.find((entry) => entry.key === dialog.key);
    if (!player) return "";
    const games = model.games.filter((game) => game.white === player.key || game.black === player.key).length;
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="delete-title" data-modal>
        <header class="modal-head">
          <h2 id="delete-title">Remove player</h2>
          <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
        </header>
        <p class="modal-body">
          Remove <strong>${escapeHtml2(player.name)} ${escapeHtml2(player.firstName)}</strong>?
          ${games ? `This also removes ${games} game${games === 1 ? "" : "s"} that reference this player.` : "This player has no games."}
        </p>
        <footer class="modal-foot">
          <span class="faint tiny">Key: <code>${escapeHtml2(player.key)}</code></span>
          <div class="modal-actions">
            <button class="btn" type="button" data-action="close-dialog">Cancel</button>
            <button class="btn btn-danger" type="button" data-action="confirm-delete">Remove player</button>
          </div>
        </footer>
      </div>
    </div>
  `;
  }

  // app/js/views/pairings.js
  function playerCell(model, standings, key) {
    const player = findPlayer(model, key);
    if (!player) return `<span class="faint">${escapeHtml2(key)}</span>`;
    const score = standings.byKey.get(key);
    return `
    <span class="player-name">${escapeHtml2(player.name)} ${escapeHtml2(player.firstName)}</span>
    <span class="player-meta">${escapeHtml2(player.rank)}${player.club ? ` \xB7 ${escapeHtml2(player.club)}` : ""}${score ? ` \xB7 ${formatHalf(score.mmsX2)}` : ""}</span>`;
  }
  function resultLabel2(game) {
    const entry = GAME_RESULTS.find((result) => result.value === baseResult(game.result));
    return entry ? entry.short : "?";
  }
  function renderPairings(model, { round, canPair = true, mobile = false }) {
    const total = roundCount(model);
    const games = gamesForRound(model, round).sort((a, b2) => a.table - b2.table);
    const byes = byesForRound(model, round);
    const standings = computeStandings(model, round - 1);
    const paired = games.length > 0;
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.pairings")}</h2>
        <p>${model.system === "SWISS" ? "Swiss" : "MacMahon"} pairing for round ${round} of ${total}. Weights favour close scores, fresh opponents and colour balance.</p>
      </div>
      <div class="toolbar">
        ${renderRoundSelect(total, round)}
        ${canPair ? `<button class="btn ${paired ? "" : "btn-primary"}" type="button" data-action="pair-round" data-round="${round}" data-force="${paired}">
          ${paired ? t("action.repairRound") : `${t("action.pairRound")} ${round}`}
        </button>` : '<span class="badge">read-only</span>'}
      </div>
    </div>
    ${model.players.length === 0 ? `<div class="card"><h3>No players</h3><p class="muted">Register players before pairing.</p></div>` : !paired ? `<div class="card">
               <h3>Round ${round} is not paired yet</h3>
               <p class="muted">Scores are computed from rounds 1\u2013${round - 1}. Pairing will create ${Math.floor(
      model.players.length / 2
    )} boards${model.players.length % 2 ? " and one bye" : ""}.</p>
             </div>` : mobile ? `<div class="mobile-list">
                 ${games.map((game) => {
      const white = findPlayer(model, game.white);
      const black = findPlayer(model, game.black);
      return `
                       <article class="mobile-card board-card">
                         <div class="mobile-card-head">
                           <span class="board-number">Board ${game.table}</span>
                           <span>
                             ${game.handicap && game.handicap !== "0" ? `<span class="badge">H${escapeHtml2(game.handicap)}</span> ` : ""}
                             <span class="badge">${resultLabel2(game)}</span>
                           </span>
                         </div>
                         <div class="board-line">
                           <span class="board-player">${escapeHtml2(white ? `${white.name} ${white.firstName}` : game.white)} <span class="faint tiny">${escapeHtml2(white?.rank || "")}</span></span>
                           <span class="faint tiny">vs</span>
                           <span class="board-player">${escapeHtml2(black ? `${black.name} ${black.firstName}` : game.black)} <span class="faint tiny">${escapeHtml2(black?.rank || "")}</span></span>
                         </div>
                       </article>`;
    }).join("")}
               </div>` : `<div class="card table-card">
               <table class="table pairings">
                 <thead>
                   <tr><th class="num">Board</th><th class="num">H</th><th>White</th><th class="result-col">Result</th><th>Black</th></tr>
                 </thead>
                 <tbody>
                   ${games.map(
      (game) => `
                     <tr>
                       <td class="num">${game.table}</td>
                       <td class="num faint">${game.handicap && game.handicap !== "0" ? escapeHtml2(game.handicap) : "\u2014"}</td>
                       <td>${playerCell(model, standings, game.white)}</td>
                       <td class="result-col"><span class="badge">${resultLabel2(game)}</span></td>
                       <td>${playerCell(model, standings, game.black)}</td>
                     </tr>`
    ).join("")}
                 </tbody>
               </table>
             </div>`}
    ${byes.length ? `<div class="card"><h3>Bye</h3>${byes.map((bye) => `<p>${playerCell(model, standings, bye.player)}</p>`).join("")}</div>` : ""}
    ${paired ? `<div class="card">
             <h3>Checks</h3>
             <p class="muted">Repeat games are highlighted below; if one appears, the engine had no legal alternative.</p>
             <ul class="plain-list">
               ${repeatChecks(model, round, games).map((message) => `<li>${escapeHtml2(message)}</li>`).join("") || "<li>No repeat games in this round.</li>"}
             </ul>
           </div>` : ""}
  `;
  }
  function repeatChecks(model, round, games) {
    const earlier = /* @__PURE__ */ new Set();
    for (const game of model.games) {
      if (game.round < round && game.white && game.black) {
        earlier.add([game.white, game.black].sort().join("|"));
      }
    }
    return games.filter((game) => earlier.has([game.white, game.black].sort().join("|"))).map((game) => `Table ${game.table}: ${game.white} vs ${game.black} already met`);
  }
  function renderRoundSelect(total, active) {
    return `
    <label class="inline-field">
      <span class="faint tiny">Round</span>
      <select id="round-select">
        ${Array.from({ length: total }, (_, index) => index + 1).map((round) => `<option value="${round}"${round === active ? " selected" : ""}>${round}</option>`).join("")}
      </select>
    </label>`;
  }

  // app/js/views/results.js
  function winnerOf(game) {
    const result = baseResult(game.result);
    if (result === "RESULT_WHITEWINS") return "white";
    if (result === "RESULT_BLACKWINS") return "black";
    return null;
  }
  function resultDisplay(game) {
    const entry = GAME_RESULTS.find((result) => result.value === baseResult(game.result));
    const winner = winnerOf(game);
    return `<span class="result-value${winner ? ` is-${winner}` : ""}">${escapeHtml2(entry ? entry.label : "\u2014")}</span>`;
  }
  function resultControl(game, readOnly) {
    if (readOnly) return resultDisplay(game);
    const winner = winnerOf(game);
    return `<select class="result-select${winner ? ` is-${winner}` : ""}" data-result data-round="${game.round}" data-table="${game.table}" aria-label="Result board ${game.table}">
    ${GAME_RESULTS.map(
      (result) => `<option value="${result.value}"${baseResult(game.result) === result.value ? " selected" : ""}>${result.label}</option>`
    ).join("")}
  </select>`;
  }
  function renderResults(model, { round, readOnly = false, mobile = false }) {
    const total = roundCount(model);
    const games = gamesForRound(model, round).sort((a, b2) => a.table - b2.table);
    const byes = byesForRound(model, round);
    const played = games.filter((game) => baseResult(game.result) !== "RESULT_UNKNOWN").length;
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.results")}</h2>
        <p>Round ${round} of ${total} \xB7 ${played}/${games.length} results entered${byes.length ? ` \xB7 ${byes.length} bye` : ""}.</p>
      </div>
      <div class="toolbar">${renderRoundSelect(total, round)}</div>
    </div>
    ${games.length === 0 ? `<div class="card">
             <h3>No pairings for round ${round}</h3>
             <p class="muted">Generate the pairings first, then return here to enter results.</p>
             <button class="btn" type="button" data-action="goto-pairings" data-round="${round}">Go to Pairings</button>
           </div>` : mobile ? `<div class="mobile-list">
               ${games.map((game) => {
      const white = findPlayer(model, game.white);
      const black = findPlayer(model, game.black);
      const winner = winnerOf(game);
      return `
                     <article class="mobile-card board-card">
                       <div class="mobile-card-head">
                         <span class="board-number">Board ${game.table}</span>
                         ${game.handicap && game.handicap !== "0" ? `<span class="badge">H${escapeHtml2(game.handicap)}</span>` : ""}
                       </div>
                       <div class="board-line">
                         <span class="board-player${winner === "white" ? " is-winner" : ""}">${escapeHtml2(white ? `${white.name} ${white.firstName}` : game.white)} <span class="faint tiny">${escapeHtml2(white?.rank || "")}</span></span>
                         <span class="faint tiny">vs</span>
                         <span class="board-player${winner === "black" ? " is-winner" : ""}">${escapeHtml2(black ? `${black.name} ${black.firstName}` : game.black)} <span class="faint tiny">${escapeHtml2(black?.rank || "")}</span></span>
                       </div>
                       ${resultControl(game, readOnly)}
                     </article>`;
    }).join("")}
             </div>` : `<div class="card table-card">
               <table class="table results">
                 <thead>
                   <tr><th class="num">Board</th><th>White</th><th>Result</th><th>Black</th></tr>
                 </thead>
                 <tbody>
                   ${games.map((game) => {
      const white = findPlayer(model, game.white);
      const black = findPlayer(model, game.black);
      const winner = winnerOf(game);
      return `
                         <tr>
                           <td class="num">${game.table}</td>
                           <td class="${winner === "white" ? "is-winner" : ""}">${escapeHtml2(white ? `${white.name} ${white.firstName}` : game.white)} <span class="faint tiny">${escapeHtml2(white?.rank || "")}</span>${game.handicap && game.handicap !== "0" ? ` <span class="badge">H${escapeHtml2(game.handicap)}</span>` : ""}</td>
                           <td>${resultControl(game, readOnly)}</td>
                           <td class="${winner === "black" ? "is-winner" : ""}">${escapeHtml2(black ? `${black.name} ${black.firstName}` : game.black)} <span class="faint tiny">${escapeHtml2(black?.rank || "")}</span></td>
                         </tr>`;
    }).join("")}
                 </tbody>
               </table>
             </div>`}
    ${byes.length ? `<div class="card"><h3>Byes</h3>${byes.map((bye) => {
      const player = findPlayer(model, bye.player);
      return `<p>${escapeHtml2(player ? `${player.name} ${player.firstName}` : bye.player)}</p>`;
    }).join("")}</div>` : ""}
  `;
  }

  // app/js/views/standings.js
  function renderStandings(model, { round }) {
    const total = roundCount(model);
    const { rows } = computeStandings(model, round);
    const sorted = sortStandings(model, [...rows.values()]);
    const withCategories = (model.params.categories || []).length > 1;
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.standings")}</h2>
        <p>After round ${round} of ${total}. Order follows the placement criteria configured in Setup.</p>
      </div>
      <div class="toolbar">
        ${renderRoundSelect(total, round)}
        <button class="btn" type="button" data-action="open-projector">Projector</button>
      </div>
    </div>
    ${sorted.length === 0 ? `<div class="card"><h3>No players</h3><p class="muted">Register players to see standings.</p></div>` : `<div class="card table-card">
             <table class="table standings">
               <thead>
                 <tr>
                   <th class="num">#</th>
                   <th>Player</th>
                   <th class="num">MMS</th>
                   <th class="num">SOSM</th>
                   <th class="num">SOSOSM</th>
                   <th class="num">DC</th>
                   <th class="num">NBW</th>
                   ${withCategories ? '<th class="num">Cat</th>' : ""}
                   <th class="num">Rating</th>
                 </tr>
               </thead>
               <tbody>
                 ${sorted.map(
      (row) => `
                   <tr>
                     <td class="num">${row.place}</td>
                     <td>
                       <span class="player-name">${escapeHtml2(row.player.name)} ${escapeHtml2(row.player.firstName)}</span>
                       <span class="player-meta">${escapeHtml2(row.player.rank)}${row.player.club ? ` \xB7 ${escapeHtml2(row.player.club)}` : ""}</span>
                     </td>
                     <td class="num strong">${formatHalf(row.mmsX2)}</td>
                     <td class="num">${formatHalf(row.sosmX2)}</td>
                     <td class="num">${formatHalf(row.sossmX2)}</td>
                     <td class="num">${row.dc}</td>
                     <td class="num">${formatHalf(row.nbwX2)}</td>
                     ${withCategories ? `<td class="num faint">${categoryOf(row.player, model.params) + 1}</td>` : ""}
                     <td class="num faint">${escapeHtml2(row.player.rating)}</td>
                   </tr>`
    ).join("")}
               </tbody>
             </table>
           </div>
           <p class="muted small">MMS = McMahon score, SOSM = sum of opponents' McMahon scores, SOSOSM = sum of opponents' SOSM, DC = direct confrontation, NBW = wins.</p>`}
  `;
  }

  // app/js/views/publish.js
  function renderPublish(model, { round }) {
    const total = roundCount(model);
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.publish")}</h2>
        <p>Offline HTML results, spreadsheet export, federation files and printable sheets for round ${round}.</p>
      </div>
      <div class="toolbar">${renderRoundSelect(total, round)}</div>
    </div>

    <div class="card">
      <h3>Web publication</h3>
      <p class="muted">One self-contained HTML file: standings plus every round played. No server, no external assets.</p>
      <div class="export-actions">
        <button class="btn btn-primary" type="button" data-action="export-html">Export HTML</button>
        <button class="btn" type="button" data-action="export-csv">Export CSV</button>
      </div>
    </div>

    <div class="card">
      <h3>Federation files</h3>
      <p class="muted">Rating-submission formats used by the FFG and the AGA. Best effort: verify with the federation before sending.</p>
      <div class="export-actions">
        <button class="btn" type="button" data-action="export-tou">FFG .tou</button>
        <button class="btn" type="button" data-action="export-h9">AGA .h9</button>
      </div>
    </div>

    <div class="card">
      <h3>Print</h3>
      <p class="muted">A4 sheets: standings in portrait, boards in landscape.</p>
      <div class="export-actions">
        <button class="btn" type="button" data-action="print-standings">Standings sheet</button>
        <button class="btn" type="button" data-action="print-pairings">Pairing sheet</button>
        <button class="btn" type="button" data-action="print-results">Result sheet</button>
      </div>
    </div>

    <div class="card">
      <h3>Projector</h3>
      <p class="muted">A second window for the tournament hall: large standings and pairings, refreshed as you work.</p>
      <div class="export-actions">
        <button class="btn" type="button" data-action="open-projector">Open projector window</button>
        <button class="btn btn-ghost" type="button" data-action="close-projector">Close projector</button>
      </div>
    </div>

    <div class="card">
      <h3>Current file</h3>
      <dl class="kv">
        <dt>Tournament</dt><dd>${escapeHtml2(model.params.general.name)}</dd>
        <dt>System</dt><dd>${model.system === "SWISS" ? "Swiss" : "MacMahon"}</dd>
        <dt>Rounds</dt><dd>${total}</dd>
        <dt>Players</dt><dd>${model.players.length}</dd>
      </dl>
    </div>
  `;
  }

  // app/js/views/importdb.js
  function renderImportDialog(model, dialog) {
    const existing = existingIndex(model);
    const filtered = searchRecords(dialog.records, dialog.query, { limit: 80 });
    const selectedCount = dialog.selected.size;
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="import-title" data-modal>
        <header class="modal-head">
          <h2 id="import-title">${t("title.import")}</h2>
          <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
        </header>
        <p class="modal-body">
          <strong>${escapeHtml2(dialog.format)}</strong> list \xB7 ${dialog.records.length} players \xB7 source
          <code>${escapeHtml2(dialog.source)}</code>
        </p>
        ${dialog.warnings?.length ? `<p class="muted small">${dialog.warnings.length} warning(s) while parsing.</p>` : ""}
        <div class="import-toolbar">
          <input id="import-search" class="search" type="search" placeholder="Search name, club, country, PIN\u2026" value="${escapeHtml2(dialog.query)}" />
          <button class="btn btn-small" type="button" data-action="select-all-import">Select shown</button>
          <button class="btn btn-small btn-ghost" type="button" data-action="clear-import-selection">Clear</button>
          <span class="faint tiny">${selectedCount} selected</span>
        </div>
        <div class="import-list">
          ${filtered.length === 0 ? '<p class="muted" style="padding:14px">No match.</p>' : `<table class="table import-table">
                  <thead><tr><th></th><th>Name</th><th>Rank</th><th>Club</th><th>Country</th><th>Federation id</th><th></th></tr></thead>
                  <tbody>
                    ${filtered.map((record) => {
      const duplicate = existing.has(record);
      const checked = dialog.selected.has(record._index);
      return `
                        <tr class="${duplicate ? "is-existing" : ""}">
                          <td><input type="checkbox" data-import-index="${record._index}" ${checked ? "checked" : ""} /></td>
                          <td>${escapeHtml2(record.name)} ${escapeHtml2(record.firstName)}</td>
                          <td class="mono">${escapeHtml2(record.rank)}</td>
                          <td>${escapeHtml2(record.club) || '<span class="faint">\u2014</span>'}</td>
                          <td>${escapeHtml2(record.country)}</td>
                          <td class="mono faint">${escapeHtml2(record.egfPin || record.ffgLicence || record.agaId || "")}</td>
                          <td>${duplicate ? '<span class="badge warn">registered</span>' : ""}</td>
                        </tr>`;
    }).join("")}
                  </tbody>
                </table>`}
        </div>
        <footer class="modal-foot">
          <span class="faint tiny">${filtered.length} shown \xB7 duplicates are skipped on import</span>
          <div class="modal-actions">
            <button class="btn" type="button" data-action="close-dialog">Cancel</button>
            <button class="btn btn-primary" type="button" data-action="confirm-import" ${selectedCount ? "" : "disabled"}>
              Add ${selectedCount} player${selectedCount === 1 ? "" : "s"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  `;
  }

  // app/js/views/recovery.js
  function renderRecoveryDialog(dialog) {
    const when = dialog.savedAt ? new Date(dialog.savedAt).toLocaleString() : "\u2014";
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="recovery-title" data-modal>
        <header class="modal-head">
          <h2 id="recovery-title">${t("recovery.title")}</h2>
          <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
        </header>
        <p class="modal-body">${t("recovery.body")}</p>
        <dl class="kv">
          <dt>Tournament</dt><dd>${escapeHtml2(dialog.name || "\u2014")}</dd>
          <dt>Saved</dt><dd>${escapeHtml2(when)}</dd>
          <dt>File</dt><dd>${escapeHtml2(dialog.filePath || "never saved")}</dd>
        </dl>
        <footer class="modal-foot">
          <span class="faint tiny">Autosave</span>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="discard-recovery">${t("recovery.discard")}</button>
            <button class="btn btn-primary" type="button" data-action="recover-session">${t("recovery.recover")}</button>
          </div>
        </footer>
      </div>
    </div>
  `;
  }

  // app/js/views/tournament.js
  function options(list, selected = "") {
    return list.map(
      (user) => `<option value="${escapeHtml2(user.username)}"${user.username === selected ? " selected" : ""}>${escapeHtml2(
        user.displayName
      )} (${escapeHtml2(user.roleId)})</option>`
    ).join("");
  }
  function teamCard(team, access, directory) {
    const rights = access.rights;
    const session = access.session || {};
    const isOwnCoach = rights.canManageOwnTeam && (team.coachUsername === session.username || team.members.some((member) => member.username === session.username && member.memberRole === "coach"));
    const canEdit = rights.canManageTeams || isOwnCoach;
    if (!canEdit) {
      return `
      <div class="card">
        <h3>${escapeHtml2(team.name)}${team.club ? ` \xB7 ${escapeHtml2(team.club)}` : ""}</h3>
        <p class="muted small">Coach: ${escapeHtml2(team.coachUsername || "\u2014")}</p>
        <ul class="plain-list">
          ${team.members.map((member) => `<li>${escapeHtml2(member.displayName)} \u2014 ${escapeHtml2(member.memberRole)}</li>`).join("") || "<li>No members yet.</li>"}
        </ul>
      </div>`;
    }
    const coaches = directory.filter((user) => user.roleId === "coach");
    const players = directory.filter((user) => user.roleId === "player" || user.roleId === "coach");
    return `
    <div class="card">
      <form data-team-form data-team-id="${team.id}">
        <h3>Team</h3>
        <div class="form-grid">
          <label class="field"><span>Name</span><input name="name" value="${escapeHtml2(team.name)}" /></label>
          <label class="field"><span>Club</span><input name="club" value="${escapeHtml2(team.club)}" /></label>
          ${rights.canManageTeams ? `<label class="field"><span>Coach</span><select name="coachUsername">${options(
      coaches,
      team.coachUsername
    )}</select></label>` : ""}
        </div>
        <div class="export-actions">
          <button class="btn btn-small" type="submit">Save team</button>
          ${rights.canManageTeams ? `<button class="btn btn-small btn-danger" type="button" data-action="delete-team" data-team-id="${team.id}">Delete team</button>` : ""}
        </div>
      </form>
      <h4>Members</h4>
      <ul class="plain-list">
        ${team.members.map(
      (member) => `<li>${escapeHtml2(member.displayName)} \u2014 ${escapeHtml2(member.memberRole)}
              <button class="btn btn-small btn-ghost" type="button" data-action="remove-team-member" data-team-id="${team.id}" data-username="${escapeHtml2(member.username)}">Remove</button></li>`
    ).join("") || "<li>No members yet.</li>"}
      </ul>
      <form data-team-member-form data-team-id="${team.id}" class="import-toolbar">
        <select name="username">${options(players.filter((user) => !team.members.some((member) => member.username === user.username)))}</select>
        <button class="btn btn-small" type="submit">Add member</button>
      </form>
    </div>`;
  }
  function renderTournamentAccess(state2) {
    const access = state2.tournamentAccess;
    if (!state2.model) {
      return `<div class="view-head"><div><h2>Tournament</h2><p>Staff, entries and teams.</p></div></div>
      <div class="card"><p class="muted">Open or create a tournament first.</p></div>`;
    }
    if (!access || !access.registered) {
      return `
      <div class="view-head"><div><h2>Tournament</h2><p>Staff, entries and teams.</p></div></div>
      <div class="card">
        <h3>Not registered</h3>
        <p class="muted">This tournament has no access record yet. The organiser who saves it becomes its owner.</p>
      </div>`;
    }
    const rights = access.rights;
    const session = state2.session;
    const directory = state2.directory || [];
    const staff = access.staff || [];
    const entries = access.entries || [];
    const pending = entries.filter((entry) => entry.status === "pending");
    const approved = entries.filter((entry) => entry.status === "approved");
    const teams = access.teams || [];
    const staffCandidates = directory.filter(
      (user) => (user.roleId === "judge" || user.roleId === "organiser") && !staff.some((row) => row.username === user.username)
    );
    const entryCandidates = directory.filter(
      (user) => (user.roleId === "player" || user.roleId === "coach") && !entries.some((row) => row.username === user.username)
    );
    return `
    <div class="view-head">
      <div>
        <h2>Tournament access</h2>
        <p>${escapeHtml2(access.tournament.name || state2.model.params.general.name)} \xB7 owner: ${escapeHtml2(
      access.tournament.ownerUsername || "unassigned"
    )}</p>
      </div>
      <div class="toolbar">
        <span class="badge">${escapeHtml2(session.roleName)}</span>
        ${rights.isOwner ? '<span class="badge ok">owner</span>' : ""}
        ${rights.isStaffJudge ? '<span class="badge ok">judge</span>' : ""}
        ${rights.isApprovedPlayer ? '<span class="badge ok">approved player</span>' : ""}
        ${rights.isPendingPlayer ? '<span class="badge warn">entry pending</span>' : ""}
      </div>
    </div>

    ${rights.canRequestEntry || rights.isPendingPlayer ? `<div class="card">
             <h3>Your entry</h3>
             ${rights.isPendingPlayer ? '<p class="muted">Your request is waiting for the organiser.</p>' : rights.canRequestEntry ? '<button class="btn btn-primary" type="button" data-action="request-entry">Request tournament entry</button>' : ""}
           </div>` : ""}

    ${rights.canManageAccess ? `<div class="card">
             <h3>Staff</h3>
             <p class="muted small">Assign a judge to this tournament. Assigned judges can enter results.</p>
             <ul class="plain-list">
               ${staff.map(
      (row) => `<li>${escapeHtml2(row.displayName)} \u2014 ${escapeHtml2(row.staffRole)}
                   <button class="btn btn-small btn-ghost" type="button" data-action="remove-staff" data-username="${escapeHtml2(row.username)}">Remove</button></li>`
    ).join("") || "<li>No staff assigned yet.</li>"}
             </ul>
             <form id="assign-staff-form" class="import-toolbar">
               <select name="username">${options(staffCandidates)}</select>
               <select name="staffRole"><option value="judge">Judge</option></select>
               <button class="btn btn-small" type="submit">Assign</button>
             </form>
           </div>

           <div class="card">
             <h3>Player entries</h3>
             <p class="muted small">Approve or reject entry requests.</p>
             ${pending.length ? `<table class="table">
                      <thead><tr><th>Player</th><th>Requested</th><th></th></tr></thead>
                      <tbody>
                        ${pending.map(
      (entry) => `<tr>
                              <td>${escapeHtml2(entry.displayName)} <span class="faint tiny">${escapeHtml2(entry.username)}</span></td>
                              <td class="faint tiny">${escapeHtml2(new Date(entry.requestedAt).toLocaleString())}</td>
                              <td class="actions-col">
                                <button class="btn btn-small btn-primary" type="button" data-action="approve-entry" data-username="${escapeHtml2(entry.username)}">Approve</button>
                                <button class="btn btn-small btn-danger" type="button" data-action="reject-entry" data-username="${escapeHtml2(entry.username)}">Reject</button>
                              </td>
                            </tr>`
    ).join("")}
                      </tbody>
                    </table>` : '<p class="muted">No pending entry requests.</p>'}
             <h4>Approved</h4>
             <ul class="plain-list">
               ${approved.map((entry) => `<li>${escapeHtml2(entry.displayName)} <span class="faint tiny">${escapeHtml2(entry.username)}</span></li>`).join("") || "<li>Nobody approved yet.</li>"}
             </ul>
             <form id="add-entry-form" class="import-toolbar">
               <select name="username">${options(entryCandidates)}</select>
               <button class="btn btn-small" type="submit">Add approved player</button>
             </form>
           </div>` : ""}

    ${rights.canManageTeams || rights.canManageOwnTeam ? `<div class="view-head" style="margin-top:26px">
             <div><h3>Teams</h3><p class="muted small">Optional: use teams or clubs for team events; individual events can skip this.</p></div>
           </div>
           ${rights.canManageTeams ? `<div class="card">
                    <form id="create-team-form">
                      <h3>New team</h3>
                      <div class="form-grid">
                        <label class="field"><span>Name</span><input name="name" required /></label>
                        <label class="field"><span>Club</span><input name="club" /></label>
                        <label class="field"><span>Coach</span><select name="coachUsername">${options(directory.filter((user) => user.roleId === "coach"))}</select></label>
                      </div>
                      <div class="export-actions"><button class="btn btn-small btn-primary" type="submit">Create team</button></div>
                    </form>
                  </div>` : ""}
           ${teams.map((team) => teamCard(team, { ...access, session: state2.session }, directory)).join("")}` : ""}
  `;
  }

  // app/js/views/catalog.js
  var STATUS_LABEL = {
    running: "Running now",
    upcoming: "Upcoming",
    finished: "Finished",
    unknown: "Tournament"
  };
  function dates(item) {
    if (item.beginDate && item.endDate && item.beginDate !== item.endDate) {
      return `${item.beginDate} \u2192 ${item.endDate}`;
    }
    return item.beginDate || item.endDate || "No dates set";
  }
  function catalogCard(item) {
    if (item.error) {
      return `
      <article class="catalog-card">
        <div class="catalog-head">
          <div>
            <h3>${escapeHtml2(item.fileName)}</h3>
            <p class="faint tiny">Could not read this file</p>
          </div>
          <span class="badge warn">Error</span>
        </div>
        <p class="muted small">${escapeHtml2(item.error)}</p>
      </article>`;
    }
    const status = item.status || "unknown";
    return `
    <article class="catalog-card">
      <div class="catalog-head">
        <div>
          <h3>${escapeHtml2(item.name || item.fileName)}</h3>
          <p class="faint tiny">${escapeHtml2(item.shortName || item.fileName)}${item.location ? ` \xB7 ${escapeHtml2(item.location)}` : ""}</p>
        </div>
        <span class="badge ${status === "running" ? "ok" : status === "upcoming" ? "warn" : ""}">${STATUS_LABEL[status]}</span>
      </div>
      <p class="catalog-dates">${escapeHtml2(dates(item))}</p>
      <div class="catalog-meta">
        <span>${item.players} player${item.players === 1 ? "" : "s"}</span>
        <span>${item.rounds} round${item.rounds === 1 ? "" : "s"}</span>
        <span>latest result: round ${item.latestRound}</span>
      </div>
      <div class="catalog-actions">
        <button class="btn btn-primary btn-small" type="button" data-action="open-catalog-tournament"
                data-file="${escapeHtml2(item.filePath)}" data-round="${item.latestRound}">
          View latest results
        </button>
        <span class="faint tiny">Round ${item.latestRound} of ${item.rounds}</span>
      </div>
    </article>`;
  }
  function renderCatalog(state2) {
    const catalog = state2.catalog || { loading: true, items: [], dir: "" };
    const running = catalog.items.filter((item) => item.status === "running");
    const upcoming = catalog.items.filter((item) => item.status === "upcoming");
    const finished = catalog.items.filter((item) => item.status === "finished" || item.status === "unknown");
    return `
    <div class="view-head">
      <div>
        <h2>Tournaments</h2>
        <p>Tournaments found in <code>${escapeHtml2(catalog.dir || "tournamentfiles/")}</code>.</p>
      </div>
      <div class="toolbar">
        <button class="btn btn-small" type="button" data-action="refresh-catalog">Refresh</button>
        ${window.og?.phoneClient ? "" : '<button class="btn btn-small" type="button" data-action="open-tournament">Open file\u2026</button>'}
      </div>
    </div>
    ${catalog.loading ? `<div class="card"><p class="muted">Reading tournament files\u2026</p></div>` : catalog.items.length === 0 ? `<div class="card">
               <h3>No tournaments found</h3>
               <p class="muted">Put OpenGotha <code>.xml</code> or <code>.gotha</code> files in
                 <code>${escapeHtml2(catalog.dir || "tournamentfiles/")}</code> and press Refresh.</p>
               <button class="btn btn-primary" type="button" data-action="open-tournament">Open a file\u2026</button>
             </div>` : `${running.length ? `<h3 class="catalog-section">Running now</h3><div class="catalog-grid">${running.map(catalogCard).join("")}</div>` : '<p class="muted catalog-note">No tournament is running today.</p>'}
             ${upcoming.length ? `<h3 class="catalog-section">Upcoming</h3><div class="catalog-grid">${upcoming.map(catalogCard).join("")}</div>` : ""}
             ${finished.length ? `<h3 class="catalog-section">Finished / other</h3><div class="catalog-grid">${finished.map(catalogCard).join("")}</div>` : ""}`}
    ${catalog.error ? `<p class="muted small">${escapeHtml2(catalog.error)}</p>` : ""}
  `;
  }

  // shared/acl.json
  var acl_default = {
    schemaVersion: 2,
    roles: [
      {
        id: "admin",
        name: "Admin",
        description: "Full control; manages users, roles and capabilities.",
        rank: 60
      },
      {
        id: "organiser",
        name: "Organiser",
        description: "Runs the tournament: players, pairing, results, publishing.",
        rank: 50
      },
      {
        id: "judge",
        name: "Judge",
        description: "Assists with pairings and result corrections.",
        rank: 40
      },
      {
        id: "coach",
        name: "Coach",
        description: "Read-only access to draws, results and player profiles.",
        rank: 30
      },
      {
        id: "player",
        name: "Player",
        description: "Read-only access to draws, results and player profiles.",
        rank: 20
      },
      {
        id: "fan",
        name: "Fan",
        description: "Least privilege: read-only results and player biographies.",
        rank: 10
      }
    ],
    capabilities: [
      {
        id: "view_players",
        group: "Viewing",
        name: "View players",
        description: "Player list and biography."
      },
      {
        id: "view_player_private",
        group: "Viewing",
        name: "View private player data",
        description: "PIN, licence and contact details."
      },
      {
        id: "view_pairings",
        group: "Viewing",
        name: "View pairings",
        description: "Boards for every round."
      },
      {
        id: "view_results",
        group: "Viewing",
        name: "View results",
        description: "Game results per round."
      },
      {
        id: "view_standings",
        group: "Viewing",
        name: "View standings",
        description: "Ranking tables and the projector window."
      },
      {
        id: "view_audit",
        group: "Viewing",
        name: "View audit log",
        description: "Recent activity shown in Settings."
      },
      {
        id: "edit_players",
        group: "Editing",
        name: "Edit players",
        description: "Add, edit and remove players."
      },
      {
        id: "import_players",
        group: "Editing",
        name: "Import player lists",
        description: "Import EGF, FFG or AGA databases."
      },
      {
        id: "edit_settings",
        group: "Editing",
        name: "Edit tournament settings",
        description: "Setup parameters, categories and placement criteria."
      },
      {
        id: "run_pairing",
        group: "Editing",
        name: "Run pairing",
        description: "Pair and re-pair rounds."
      },
      {
        id: "edit_results",
        group: "Editing",
        name: "Edit results",
        description: "Enter and correct game results."
      },
      {
        id: "publish",
        group: "Editing",
        name: "Publish and export",
        description: "HTML, CSV, federation exports and printing."
      },
      {
        id: "save_tournament",
        group: "Editing",
        name: "Create and save tournaments",
        description: "Start new tournaments and save files."
      },
      {
        id: "manage_users",
        group: "Administration",
        name: "Manage users",
        description: "Create users, reset passwords and assign roles."
      },
      {
        id: "manage_roles",
        group: "Administration",
        name: "Manage role capabilities",
        description: "Turn capabilities on or off for each role."
      },
      {
        id: "manage_tournament_access",
        group: "Tournament",
        name: "Manage tournament access",
        description: "Assign judges and approve player entries for a tournament."
      },
      {
        id: "manage_teams",
        group: "Tournament",
        name: "Manage teams",
        description: "Create teams and assign coaches and players."
      },
      {
        id: "manage_own_team",
        group: "Tournament",
        name: "Manage own team",
        description: "Add or remove players in a team you coach."
      },
      {
        id: "request_entry",
        group: "Tournament",
        name: "Request tournament entry",
        description: "Ask the organiser to be entered in a tournament."
      }
    ],
    defaults: {
      admin: ["*"],
      organiser: [
        "view_players",
        "view_player_private",
        "view_pairings",
        "view_results",
        "view_standings",
        "view_audit",
        "edit_players",
        "import_players",
        "edit_settings",
        "run_pairing",
        "edit_results",
        "publish",
        "save_tournament",
        "manage_tournament_access",
        "manage_teams",
        "request_entry"
      ],
      judge: [
        "view_players",
        "view_player_private",
        "view_pairings",
        "view_results",
        "view_standings",
        "edit_players",
        "run_pairing",
        "edit_results",
        "save_tournament"
      ],
      coach: [
        "view_players",
        "view_pairings",
        "view_results",
        "view_standings",
        "manage_own_team",
        "request_entry"
      ],
      player: ["view_players", "view_pairings", "view_results", "view_standings", "request_entry"],
      fan: ["view_players", "view_results", "view_standings"]
    },
    initialUsers: {
      admin: { role: "admin", displayName: "Administrator" },
      organiser: { role: "organiser", displayName: "Organiser" },
      judge: { role: "judge", displayName: "Judge" },
      coach: { role: "coach", displayName: "Coach" },
      player: { role: "player", displayName: "Player" }
    },
    requestableRoles: ["organiser", "judge", "coach", "player"]
  };

  // app/js/core/acl.js
  var ROLES = acl_default.roles;
  var CAPABILITIES = acl_default.capabilities;
  var CAPABILITY_GROUPS = [...new Set(acl_default.capabilities.map((capability) => capability.group))];
  function has(session, capability) {
    return Boolean(session?.capabilities?.includes(capability));
  }
  function defaultSession() {
    return {
      authenticated: false,
      userId: null,
      username: "fan",
      displayName: "Fan",
      roleId: "fan",
      roleName: "Fan",
      capabilities: [...acl_default.defaults.fan || []],
      mustChangePassword: false
    };
  }

  // app/js/views/admin.js
  function formatDate(value) {
    if (!value) return '<span class="faint">never</span>';
    try {
      return escapeHtml2(new Date(value).toLocaleString());
    } catch {
      return escapeHtml2(value);
    }
  }
  function renderAdmin(state2) {
    const session = state2.session;
    const acl = state2.acl;
    const canUsers = has(session, "manage_users");
    const canRoles = has(session, "manage_roles");
    if (!acl) {
      return `
      <div class="view-head"><div><h2>Access control</h2><p>Users, roles and capabilities.</p></div></div>
      <div class="card"><p class="muted">Loading ACL data\u2026</p></div>`;
    }
    const users = state2.aclUsers || [];
    const requests = state2.joinRequests || [];
    const roleOptions = (selected) => acl.roles.map(
      (role) => `<option value="${role.id}"${role.id === selected ? " selected" : ""}>${escapeHtml2(role.name)}</option>`
    ).join("");
    return `
    <div class="view-head">
      <div>
        <h2>Access control</h2>
        <p>Users, roles and the capability matrix. Changes take effect immediately.</p>
      </div>
      ${canUsers ? `<button class="btn btn-primary" type="button" data-action="add-user">Add user</button>` : ""}
    </div>

    ${canUsers ? `<div class="card">
             <h3>Join requests</h3>
             ${requests.length === 0 ? '<p class="muted">No pending requests. Anonymous users can request access from the sign-in dialog.</p>' : `<table class="table">
                      <thead><tr><th>User id</th><th>Name</th><th>Requested role</th><th>Message</th><th>Approve as</th><th></th></tr></thead>
                      <tbody>
                        ${requests.map(
      (request) => `
                          <tr>
                            <td class="mono">${escapeHtml2(request.username)}</td>
                            <td>${escapeHtml2(request.displayName)}</td>
                            <td>${escapeHtml2(request.requestedRole)}</td>
                            <td class="faint tiny">${escapeHtml2(request.message || "\u2014")}</td>
                            <td>
                              <select data-join-role data-id="${request.id}">
                                ${roleOptions(request.requestedRole)}
                              </select>
                            </td>
                            <td class="actions-col">
                              <button class="btn btn-small btn-primary" type="button" data-action="approve-join" data-id="${request.id}">Approve</button>
                              <button class="btn btn-small btn-danger" type="button" data-action="reject-join" data-id="${request.id}">Reject</button>
                            </td>
                          </tr>`
    ).join("")}
                      </tbody>
                    </table>`}
           </div>` : ""}

    ${canUsers ? `<div class="card table-card">
             <table class="table acl-users">
               <thead>
                 <tr><th>User id</th><th>Name</th><th>Role</th><th>Active</th><th>Password</th><th>Last sign-in</th><th></th></tr>
               </thead>
               <tbody>
                 ${users.map(
      (user) => `
                   <tr data-user-id="${user.id}">
                     <td class="mono">${escapeHtml2(user.username)}</td>
                     <td>${escapeHtml2(user.displayName)}</td>
                     <td>
                       <select data-user-role data-id="${user.id}" aria-label="Role of ${escapeHtml2(user.username)}">
                         ${roleOptions(user.roleId)}
                       </select>
                     </td>
                     <td><input type="checkbox" data-user-active data-id="${user.id}" ${user.active ? "checked" : ""} aria-label="Active" /></td>
                     <td>${user.mustChangePassword ? '<span class="badge warn">initial</span>' : '<span class="badge ok">set</span>'}</td>
                     <td class="faint tiny">${formatDate(user.lastLoginAt)}</td>
                     <td class="actions-col">
                       <button class="btn btn-small" type="button" data-action="reset-user-password" data-id="${user.id}" data-username="${escapeHtml2(user.username)}">Reset password</button>
                     </td>
                   </tr>`
    ).join("")}
               </tbody>
             </table>
           </div>` : '<div class="card"><p class="muted">You can manage roles but not users.</p></div>'}

    ${canRoles ? `<div class="card">
             <h3>Role capabilities</h3>
             <p class="muted small">Tick what each role may do. Admin must keep user and role management.</p>
             <div class="acl-matrix-wrap">
               <table class="table acl-matrix">
                 <thead>
                   <tr>
                     <th>Capability</th>
                     ${acl.roles.map((role) => `<th class="num">${escapeHtml2(role.name)}</th>`).join("")}
                   </tr>
                 </thead>
                 <tbody>
                   ${acl.capabilities.map((capability) => {
      const locked = capability.id === "manage_users" || capability.id === "manage_roles";
      const adminLocked = locked;
      return `<tr>
                         <td>
                           <strong>${escapeHtml2(capability.name)}</strong>
                           <span class="player-meta">${escapeHtml2(capability.group)} \xB7 ${escapeHtml2(capability.description || "")}</span>
                         </td>
                         ${acl.roles.map((role) => {
        const checked = Boolean(acl.matrix[role.id]?.[capability.id]);
        const disabled = !role.id || role.id === "admin" && adminLocked;
        return `<td class="num">
                               <input type="checkbox"
                                      data-cap-role="${role.id}"
                                      data-capability="${capability.id}"
                                      ${checked ? "checked" : ""}
                                      ${disabled ? "disabled" : ""}
                                      aria-label="${escapeHtml2(capability.name)} for ${escapeHtml2(role.name)}" />
                             </td>`;
      }).join("")}
                       </tr>`;
    }).join("")}
                 </tbody>
               </table>
             </div>
           </div>` : ""}

    <div class="card">
      <h3>Roles</h3>
      <ul class="plain-list">
        ${acl.roles.map(
      (role) => `<li><strong>${escapeHtml2(role.name)}</strong> \u2014 ${escapeHtml2(role.description || "")}</li>`
    ).join("")}
      </ul>
    </div>
  `;
  }

  // app/js/views/auth.js
  function renderJoinRequestDialog(dialog) {
    const roles = ["organiser", "judge", "coach", "player"];
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="join-title" data-modal>
        <form id="join-request-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="join-title">Request access</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          <p class="modal-body">Your request goes to the Admin, who approves it and assigns the final role.</p>
          ${dialog.error ? `<div class="validation bad compact"><ul><li>${escapeHtml2(dialog.error)}</li></ul></div>` : ""}
          <div class="form-grid modal-grid">
            <label class="field">
              <span>User id</span>
              <input name="username" value="${escapeHtml2(dialog.username || "")}" required autofocus />
            </label>
            <label class="field">
              <span>Display name</span>
              <input name="displayName" value="${escapeHtml2(dialog.displayName || "")}" />
            </label>
            <label class="field">
              <span>Requested role</span>
              <select name="requestedRole">
                ${roles.map(
      (role) => `<option value="${role}"${dialog.requestedRole === role ? " selected" : ""}>${role[0].toUpperCase()}${role.slice(1)}</option>`
    ).join("")}
              </select>
            </label>
            <label class="field">
              <span>Password</span>
              <input name="password" type="password" minlength="4" required />
            </label>
            <label class="field span-2">
              <span>Message (optional)</span>
              <input name="message" value="${escapeHtml2(dialog.message || "")}" />
            </label>
          </div>
          <footer class="modal-foot">
            <span class="faint tiny">The Admin can change the role when approving.</span>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="close-dialog">${t("action.cancel")}</button>
              <button class="btn btn-primary" type="submit">Send request</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }
  function renderLoginDialog(dialog) {
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="login-title" data-modal>
        <form id="login-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="login-title">Sign in</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          <p class="modal-body">Fan access needs no account. Sign in for Organiser, Judge, Coach, Player or Admin.</p>
          ${dialog.error ? `<div class="validation bad compact"><ul><li>${escapeHtml2(dialog.error)}</li></ul></div>` : ""}
          <div class="form-grid modal-grid">
            <label class="field">
              <span>User id</span>
              <input name="username" value="${escapeHtml2(dialog.username || "")}" autocomplete="username" required autofocus />
            </label>
            <label class="field">
              <span>Password</span>
              <input name="password" type="password" autocomplete="current-password" required />
            </label>
          </div>
          <footer class="modal-foot">
            <button class="btn btn-ghost" type="button" data-action="open-join-request">Request access</button>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="continue-as-fan">Continue as fan</button>
              <button class="btn btn-primary" type="submit">Sign in</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }
  function renderAccountDialog(dialog) {
    const session = dialog.session;
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="account-title" data-modal>
        <header class="modal-head">
          <h2 id="account-title">Account</h2>
          <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
        </header>
        <dl class="kv">
          <dt>User</dt><dd>${escapeHtml2(session.username)}</dd>
          <dt>Name</dt><dd>${escapeHtml2(session.displayName)}</dd>
          <dt>Role</dt><dd>${escapeHtml2(session.roleName)}</dd>
        </dl>
        ${session.mustChangePassword ? '<p class="validation warn compact">You are still using the initial password. Change it.</p>' : ""}
        <div class="export-actions" style="margin-top:14px">
          <button class="btn" type="button" data-action="open-change-password">Change password</button>
          <button class="btn btn-danger" type="button" data-action="sign-out">Sign out</button>
        </div>
        <footer class="modal-foot">
          <span class="faint tiny">Signed in</span>
          <div class="modal-actions">
            <button class="btn" type="button" data-action="close-dialog">${t("action.close")}</button>
          </div>
        </footer>
      </div>
    </div>
  `;
  }
  function renderChangePasswordDialog(dialog) {
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="change-password-title" data-modal>
        <form id="change-password-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="change-password-title">Change password</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          ${dialog.error ? `<div class="validation bad compact"><ul><li>${escapeHtml2(dialog.error)}</li></ul></div>` : ""}
          <div class="form-grid modal-grid">
            <label class="field">
              <span>Current password</span>
              <input name="currentPassword" type="password" required autofocus />
            </label>
            <label class="field">
              <span>New password</span>
              <input name="newPassword" type="password" minlength="4" required />
            </label>
          </div>
          <footer class="modal-foot">
            <span class="faint tiny">At least 4 characters</span>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="close-dialog">${t("action.cancel")}</button>
              <button class="btn btn-primary" type="submit">Change password</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }
  function renderNewUserDialog(dialog, roles) {
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="new-user-title" data-modal>
        <form id="new-user-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="new-user-title">Add user</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          ${dialog.error ? `<div class="validation bad compact"><ul><li>${escapeHtml2(dialog.error)}</li></ul></div>` : ""}
          <div class="form-grid modal-grid">
            <label class="field">
              <span>User id</span>
              <input name="username" value="${escapeHtml2(dialog.username || "")}" required autofocus />
            </label>
            <label class="field">
              <span>Display name</span>
              <input name="displayName" value="${escapeHtml2(dialog.displayName || "")}" />
            </label>
            <label class="field">
              <span>Role</span>
              <select name="roleId">
                ${roles.map(
      (role) => `<option value="${role.id}"${dialog.roleId === role.id ? " selected" : ""}>${escapeHtml2(role.name)}</option>`
    ).join("")}
              </select>
            </label>
            <label class="field">
              <span>Initial password</span>
              <input name="password" type="password" minlength="4" required />
            </label>
          </div>
          <footer class="modal-foot">
            <span class="faint tiny">The user should change it after the first sign-in.</span>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="close-dialog">${t("action.cancel")}</button>
              <button class="btn btn-primary" type="submit">Create user</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }
  function renderResetPasswordDialog(dialog) {
    return `
    <div class="modal-backdrop" data-backdrop>
      <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="reset-password-title" data-modal>
        <form id="reset-password-form" autocomplete="off" novalidate>
          <header class="modal-head">
            <h2 id="reset-password-title">Reset password</h2>
            <button class="btn btn-ghost" type="button" data-action="close-dialog" aria-label="Close">\u2715</button>
          </header>
          <p class="modal-body">Set a new password for <strong>${escapeHtml2(dialog.username)}</strong>.</p>
          ${dialog.error ? `<div class="validation bad compact"><ul><li>${escapeHtml2(dialog.error)}</li></ul></div>` : ""}
          <div class="form-grid">
            <label class="field">
              <span>New password</span>
              <input name="password" type="password" minlength="4" required autofocus />
            </label>
          </div>
          <footer class="modal-foot">
            <span class="faint tiny">At least 4 characters</span>
            <div class="modal-actions">
              <button class="btn" type="button" data-action="close-dialog">${t("action.cancel")}</button>
              <button class="btn btn-primary" type="submit">Reset password</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  `;
  }

  // app/js/main.js
  var state = {
    model: null,
    filePath: null,
    dirty: false,
    view: "setup",
    round: 1,
    query: "",
    dialog: null,
    info: null,
    history: createHistory(),
    auditLines: [],
    session: defaultSession(),
    sessionLoaded: false,
    acl: null,
    aclUsers: [],
    joinRequests: [],
    tournamentAccess: null,
    directory: [],
    mobileSheet: false,
    phoneStatus: null,
    preferences: null,
    catalog: { loading: false, loaded: false, dir: "", items: [], error: null }
  };
  var $ = (selector) => document.querySelector(selector);
  var viewMeta = {
    catalog: "Running and recent tournaments from tournamentfiles.",
    setup: "Tournament identity, schedule, board rules and McMahon parameters.",
    players: "Registration, ranks and federation identifiers.",
    pairings: "MacMahon and Swiss pairing with weighted constraints (P2).",
    results: "Keyboard-first results entry and corrections (P2).",
    standings: "MMS, SOS, SOSOS, direct confrontation (P2).",
    publish: "Printable sheets and offline HTML results (P4).",
    tournament: "Staff, player entries and teams for this tournament.",
    admin: "Users, roles and the capability matrix.",
    settings: "Runtime and storage information for this USB copy."
  };
  function can(capability) {
    return has(state.session, capability);
  }
  function isPhoneClient() {
    return window.og?.phoneClient === true;
  }
  function accessRights() {
    return state.tournamentAccess?.rights || {};
  }
  function canEditResultsNow() {
    return !isPhoneClient() && can("edit_results") && Boolean(accessRights().canEditResults);
  }
  function canSaveNow() {
    return !isPhoneClient() && (can("save_tournament") || can("edit_results") && Boolean(accessRights().isStaffJudge));
  }
  function canPairNow() {
    return !isPhoneClient() && can("run_pairing") && (Boolean(accessRights().canPair) || !state.model);
  }
  function canPublishNow() {
    return !isPhoneClient() && can("publish") && (Boolean(accessRights().canPublish) || !state.model);
  }
  function viewAllowed(view) {
    switch (view) {
      case "catalog":
        return !state.session.authenticated || state.session.roleId === "fan";
      case "setup":
        return !isPhoneClient() && can("edit_settings");
      case "players":
        return can("view_players");
      case "pairings":
        return can("view_pairings");
      case "results":
        return can("view_results");
      case "standings":
        return can("view_standings");
      case "publish":
        return canPublishNow();
      case "tournament":
        return state.session.authenticated && (can("manage_tournament_access") || can("manage_teams") || can("manage_own_team") || can("request_entry"));
      case "admin":
        return can("manage_users") || can("manage_roles");
      case "settings":
        return Boolean(state.session.authenticated) || can("manage_users");
      default:
        return false;
    }
  }
  var VIEW_ORDER = [
    "catalog",
    "players",
    "results",
    "standings",
    "tournament",
    "setup",
    "pairings",
    "publish",
    "admin",
    "settings"
  ];
  function firstAllowedView() {
    return VIEW_ORDER.find(viewAllowed) || "settings";
  }
  function applyAccess() {
    document.querySelectorAll(".nav-item").forEach((element) => {
      if (!element.dataset.view) return;
      element.hidden = !viewAllowed(element.dataset.view);
      if (!element.title) {
        const label = element.querySelector("span")?.textContent;
        if (label) element.title = label;
      }
    });
    const chip = $("#user-chip");
    if (chip) {
      chip.textContent = state.session.authenticated ? state.session.displayName : "Fan";
      chip.classList.toggle("is-signed-in", state.session.authenticated);
      chip.title = state.session.authenticated ? `${state.session.roleName} \u2014 account` : "Fan (read-only) \u2014 click to sign in";
    }
    const newButton = $("#btn-new");
    if (newButton) newButton.hidden = isPhoneClient() || !(can("save_tournament") && can("edit_settings"));
    const editor = !isPhoneClient() && (can("edit_players") || can("edit_settings") || can("run_pairing") || can("edit_results") || can("save_tournament"));
    for (const id of ["#btn-undo", "#btn-redo"]) {
      const button = $(id);
      if (button) button.hidden = !editor;
    }
    if (state.sessionLoaded && !viewAllowed(state.view)) {
      state.view = firstAllowedView();
      updateNav();
    }
    buildMobileNav();
  }
  function mobileIsActive() {
    return typeof window.matchMedia === "function" && window.matchMedia("(max-width: 699px)").matches;
  }
  function mobilePriority() {
    if (can("manage_users") || can("manage_tournament_access")) {
      return ["players", "pairings", "results", "standings"];
    }
    if (state.session.roleId === "judge") {
      return ["pairings", "results", "standings", "players"];
    }
    return ["players", "results", "standings", "tournament"];
  }
  function mobileButtonHtml(view, className) {
    const source = document.querySelector(`.nav-item[data-view="${view}"]`);
    const icon = source?.querySelector(".nav-icon")?.outerHTML || "";
    const label = source?.querySelector("span")?.textContent || view;
    const key = source?.querySelector("span")?.dataset.i18n || "";
    return `<button class="${className}" type="button" data-mobile-view="${view}">
    ${icon}<span${key ? ` data-i18n="${key}"` : ""}>${escapeHtml2(label)}</span>
  </button>`;
  }
  function buildMobileNav() {
    const nav = $("#mobile-nav");
    if (!nav) return;
    const allowed = VIEW_ORDER.filter(viewAllowed);
    const priority = mobilePriority();
    const primary = [];
    for (const view of priority) {
      if (allowed.includes(view) && !primary.includes(view)) primary.push(view);
      if (primary.length === 4) break;
    }
    for (const view of allowed) {
      if (primary.length >= 4) break;
      if (!primary.includes(view)) primary.push(view);
    }
    const remaining = allowed.filter((view) => !primary.includes(view));
    state.mobileRemaining = remaining;
    nav.innerHTML = primary.map((view) => mobileButtonHtml(view, "mobile-tab")).join("") + (remaining.length ? `<button class="mobile-tab" type="button" data-mobile-more="1" aria-label="More sections">
           <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>
           <span>More</span>
         </button>` : "");
    nav.hidden = !mobileIsActive();
  }
  function openMobileSheet() {
    state.mobileSheet = true;
    renderMobileSheet();
  }
  function closeMobileSheet() {
    state.mobileSheet = false;
    renderMobileSheet();
  }
  function renderMobileSheet() {
    const root = $("#mobile-sheet-root");
    if (!root) return;
    if (!state.mobileSheet) {
      root.innerHTML = "";
      return;
    }
    const remaining = state.mobileRemaining || [];
    const actions = [];
    if (!isPhoneClient() && can("save_tournament") && can("edit_settings")) {
      actions.push('<button type="button" data-action="new-tournament"><span>New tournament</span></button>');
    }
    actions.push('<button type="button" data-action="open-tournament"><span>Open tournament</span></button>');
    actions.push('<button type="button" data-action="toggle-theme"><span>Switch theme</span></button>');
    if (state.session.authenticated) {
      actions.push('<button type="button" data-action="open-account"><span>Account</span></button>');
    } else {
      actions.push('<button type="button" data-action="open-login"><span>Sign in</span></button>');
    }
    root.innerHTML = `
    <div class="mobile-sheet-backdrop" data-close-sheet>
      <section class="mobile-sheet" role="dialog" aria-label="More sections">
        <div class="mobile-sheet-head">
          <h3>More</h3>
          <button class="btn btn-ghost btn-icon" type="button" data-close-sheet aria-label="Close">\u2715</button>
        </div>
        <div class="mobile-sheet-grid">
          ${remaining.map((view) => mobileButtonHtml(view, "mobile-sheet-item")).join("")}
        </div>
        <h3 style="margin-top:16px">Actions</h3>
        <div class="mobile-sheet-grid">${actions.join("")}</div>
      </section>
    </div>
  `;
  }
  async function loadSession() {
    try {
      const session = await window.og?.authSession?.();
      state.session = session || defaultSession();
    } catch {
      state.session = defaultSession();
    }
    state.sessionLoaded = true;
    applyAccess();
    await refreshTournamentAccess({ renderNow: false });
    render();
    applyI18n();
    if (state.view === "catalog") void loadCatalog();
    checkRecovery();
  }
  function localTodayIso() {
    const date = /* @__PURE__ */ new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function catalogStatus(general) {
    const today2 = localTodayIso();
    if (general.beginDate && today2 < general.beginDate) return "upcoming";
    if (general.endDate && today2 > general.endDate) return "finished";
    return "running";
  }
  function latestRoundWithGames(model) {
    let latest = 1;
    for (const game of model.games) {
      if (Number(game.round) > latest) latest = Number(game.round);
    }
    return latest;
  }
  async function loadCatalog({ force = false } = {}) {
    if (!force && state.catalog.loaded && state.catalog.items.length) {
      if (state.view === "catalog") render();
      return;
    }
    state.catalog = { ...state.catalog, loading: true, error: null };
    if (state.view === "catalog") render();
    try {
      const listing = await window.og?.listTournamentFiles?.();
      if (!listing) {
        state.catalog = { loading: false, loaded: true, dir: "tournamentfiles/", items: [], error: null };
        if (state.view === "catalog") render();
        return;
      }
      const files = (listing.files || []).slice(0, 80);
      const items = await Promise.all(
        files.map(async (file) => {
          try {
            const data = await window.og?.readTournamentFile?.({ filePath: file.filePath });
            const model = parseTournament(data.content);
            const general = model.params.general;
            return {
              filePath: file.filePath,
              fileName: file.fileName,
              modifiedAt: file.modifiedAt,
              name: general.name || file.fileName,
              shortName: general.shortName || "",
              location: general.location || "",
              beginDate: general.beginDate || "",
              endDate: general.endDate || "",
              players: model.players.length,
              rounds: roundCount(model),
              latestRound: latestRoundWithGames(model),
              status: catalogStatus(general)
            };
          } catch (error) {
            return {
              filePath: file.filePath,
              fileName: file.fileName,
              error: error.message || "Unreadable tournament file."
            };
          }
        })
      );
      state.catalog = {
        loading: false,
        loaded: true,
        dir: listing.dir || "tournamentfiles/",
        items,
        error: listing.error || null
      };
    } catch (error) {
      state.catalog = {
        loading: false,
        loaded: true,
        dir: "tournamentfiles/",
        items: [],
        error: error.message
      };
    }
    if (state.view === "catalog") render();
  }
  async function openCatalogTournament(filePath, round) {
    try {
      const data = await window.og?.readTournamentFile?.({ filePath });
      if (!data) return;
      loadTournament({
        filePath: data.filePath || filePath,
        content: data.content,
        view: "results",
        round: Number(round) || void 0
      });
    } catch (error) {
      toast(error.message);
    }
  }
  async function refreshTournamentAccess({ renderNow = true } = {}) {
    if (!state.model) {
      state.tournamentAccess = null;
      state.directory = [];
      return;
    }
    const id = state.model.meta.ogTournamentId;
    if (!id) {
      state.tournamentAccess = null;
      return;
    }
    try {
      const access = await window.og?.tournamentAccess?.({
        id,
        name: state.model.params.general.name
      });
      state.tournamentAccess = access || null;
      state.directory = access?.registered && state.session.authenticated ? await window.og?.directoryList?.() || [] : [];
    } catch {
      state.tournamentAccess = null;
    }
    applyAccess();
    if (renderNow) render();
  }
  async function loadJoinRequests() {
    if (!can("manage_users")) {
      state.joinRequests = [];
      return;
    }
    try {
      state.joinRequests = await window.og?.joinList?.("pending") || [];
    } catch {
      state.joinRequests = [];
    }
    if (state.view === "admin") render();
  }
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => el.classList.remove("is-visible"), 2600);
  }
  function setStatus(message) {
    $("#status-text").textContent = message;
  }
  var autosaveTimer = null;
  function audit(action, details = "") {
    try {
      window.og?.audit?.({ action, details: String(details) });
    } catch {
    }
  }
  function snapshot(label, options2) {
    if (state.model) pushHistory(state.history, state.model, label, options2);
  }
  function scheduleAutosave() {
    if (!state.model) return;
    if (autosaveTimer) window.clearTimeout(autosaveTimer);
    autosaveTimer = window.setTimeout(() => {
      autosaveTimer = null;
      if (!state.model || !state.dirty) return;
      window.og?.autosave?.({
        content: serializeTournament(state.model),
        filePath: state.filePath,
        name: state.model.params.general.name
      })?.catch?.(() => {
      });
    }, 1200);
  }
  function cancelAutosave() {
    if (autosaveTimer) {
      window.clearTimeout(autosaveTimer);
      autosaveTimer = null;
    }
  }
  function updateHistoryButtons() {
    const undoButton = $("#btn-undo");
    const redoButton = $("#btn-redo");
    if (undoButton) undoButton.disabled = state.history.past.length === 0;
    if (redoButton) redoButton.disabled = state.history.future.length === 0;
  }
  function undo() {
    if (!state.model) return;
    if (!can("edit_players") && !can("edit_settings") && !can("run_pairing") && !can("edit_results")) {
      toast("Not permitted: undo is restricted.");
      return;
    }
    const entry = undoHistory(state.history, state.model);
    if (!entry) {
      toast("Nothing to undo");
      return;
    }
    state.model = entry.model;
    state.dirty = true;
    render();
    toast(`Undo: ${entry.label}`);
    audit("undo", entry.label);
    scheduleAutosave();
  }
  function redo() {
    if (!state.model) return;
    if (!can("edit_players") && !can("edit_settings") && !can("run_pairing") && !can("edit_results")) {
      toast("Not permitted: redo is restricted.");
      return;
    }
    const entry = redoHistory(state.history, state.model);
    if (!entry) {
      toast("Nothing to redo");
      return;
    }
    state.model = entry.model;
    state.dirty = true;
    render();
    toast(`Redo: ${entry.label}`);
    audit("redo", entry.label);
    scheduleAutosave();
  }
  function markDirty() {
    state.dirty = true;
    updateChrome();
    refreshValidation();
    scheduleAutosave();
    schedulePhonePublish();
  }
  function tournamentName() {
    return state.model?.params?.general?.name?.trim() || "Untitled tournament";
  }
  function baseName(filePath) {
    if (!filePath) return "not saved";
    return filePath.split(/[\\/]/).pop();
  }
  function updateChrome() {
    $("#tournament-name").textContent = state.model ? tournamentName() : "No tournament open";
    document.title = state.model ? `${tournamentName()} \u2014 my-OpenGotha` : "my-OpenGotha";
    if (!state.model) {
      setStatus("Ready");
      $("#status-right").textContent = "";
      return;
    }
    const players = state.model.players.length;
    const rounds = roundCount(state.model);
    setStatus(
      `${players} player${players === 1 ? "" : "s"} \xB7 ${rounds} round${rounds === 1 ? "" : "s"}` + (state.dirty ? " \xB7 unsaved changes" : "")
    );
    $("#status-right").textContent = baseName(state.filePath);
    updateHistoryButtons();
  }
  function refreshValidation() {
    const panel = $("#validation-panel");
    if (!panel || !state.model) return;
    panel.outerHTML = renderValidation(state.model);
  }
  function render() {
    const content = $("#content");
    if (state.view === "catalog") {
      content.innerHTML = renderCatalog(state);
      updateChrome();
      applyI18n();
      broadcastProjector();
      return;
    }
    if (!state.model) {
      if (state.view === "admin") content.innerHTML = renderAdmin(state);
      else if (state.view === "settings") content.innerHTML = renderSettings();
      else content.innerHTML = renderWelcome();
      updateChrome();
      applyI18n();
      broadcastProjector();
      return;
    }
    const mobile = mobileIsActive();
    switch (state.view) {
      case "setup":
        content.innerHTML = renderSetup(state.model);
        if (!can("edit_settings")) {
          content.querySelectorAll("input, select").forEach((element) => {
            element.disabled = true;
          });
        }
        break;
      case "players":
        content.innerHTML = renderPlayers(state.model, {
          query: state.query,
          canEdit: can("edit_players") && !isPhoneClient(),
          canSeePrivate: can("view_player_private"),
          canImport: can("import_players") && !isPhoneClient(),
          mobile
        });
        break;
      case "pairings":
        content.innerHTML = renderPairings(state.model, { round: state.round, canPair: canPairNow(), mobile });
        break;
      case "results":
        content.innerHTML = renderResults(state.model, { round: state.round, readOnly: !canEditResultsNow(), mobile });
        break;
      case "standings":
        content.innerHTML = renderStandings(state.model, { round: state.round });
        break;
      case "publish":
        content.innerHTML = renderPublish(state.model, { round: state.round });
        break;
      case "tournament":
        content.innerHTML = renderTournamentAccess(state);
        break;
      case "admin":
        content.innerHTML = renderAdmin(state);
        break;
      case "settings":
        content.innerHTML = renderSettings();
        break;
      default:
        content.innerHTML = renderPlaceholder(state.view);
        break;
    }
    updateChrome();
    applyI18n();
    broadcastProjector();
    schedulePhonePublish();
  }
  var phonePublishTimer = null;
  function schedulePhonePublish() {
    if (!window.og?.phonePublish || isPhoneClient()) return;
    clearTimeout(phonePublishTimer);
    phonePublishTimer = setTimeout(() => {
      if (!state.model) return;
      try {
        const privateContent = serializeTournament(state.model);
        const publicModel = JSON.parse(JSON.stringify(state.model));
        for (const player of publicModel.players || []) {
          player.egfPin = "";
          player.ffgLicence = "";
          player.ffgLicenceStatus = "";
          player.agaId = "";
          player.agaExpirationDate = "";
        }
        const publicContent = serializeTournament(publicModel);
        window.og.phonePublish({
          tournamentId: state.model.meta.ogTournamentId,
          name: state.model.params.general.name,
          publicContent,
          privateContent
        });
      } catch {
      }
    }, 700);
  }
  async function initializePhoneMode() {
    if (!isPhoneClient()) return;
    if (state.session.authenticated) {
      await openSharedTournament();
      window.og?.onPhoneUpdate?.((event) => {
        if (event?.type === "access" || event?.type === "join") {
          void refreshTournamentAccess();
          return;
        }
        clearTimeout(window.__ogPhoneReload);
        window.__ogPhoneReload = setTimeout(() => {
          void openSharedTournament();
        }, 250);
      });
      return;
    }
    state.view = "catalog";
    updateNav();
    render();
    await loadCatalog();
  }
  async function openSharedTournament() {
    try {
      const result = await window.og?.openTournament?.();
      if (result) applySharedResult(result);
    } catch {
    }
  }
  function applySharedResult(result) {
    try {
      const model = parseTournament(result.content);
      const previousView = state.model ? state.view : null;
      const previousRound = state.round;
      state.model = model;
      state.filePath = result.filePath || null;
      state.dirty = false;
      state.round = previousView ? Math.min(Math.max(1, previousRound), roundCount(model)) : nextRound(model);
      if (previousView && viewMeta[previousView] && viewAllowed(previousView)) state.view = previousView;
      updateChrome();
      applyAccess();
      render();
      void refreshTournamentAccess();
    } catch {
    }
  }
  function renderWelcome() {
    return `
    <div class="empty">
      <div class="glyph" aria-hidden="true">\u7881</div>
      <h2>Start or open a tournament</h2>
      <p>
        OpenGotha reads the original XML tournament format (DTD dataVersion&nbsp;200/201), so your
        existing files keep working. Everything is stored on this USB stick \u2014 nothing is installed
        on the host machine.
      </p>
      <div class="empty-actions">
        <button class="btn btn-primary" type="button" data-action="new-tournament">New tournament</button>
        <button class="btn" type="button" data-action="open-tournament">Open tournament file\u2026</button>
      </div>
    </div>
  `;
  }
  function renderPlaceholder(view) {
    return `
    <div class="view-head">
      <div>
        <h2>${escapeHtml2(capitalise(view))}</h2>
        <p>${escapeHtml2(viewMeta[view] || "")}</p>
      </div>
    </div>
    <div class="card">
      <h3>Scheduled</h3>
      <p class="muted">This section arrives in a later phase. Setup and Players are live now.</p>
    </div>
  `;
  }
  function capitalise(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  function renderTournamentFilesPreference() {
    const prefs = state.preferences;
    if (!prefs) {
      return `<p class="muted small">Tournament folder status is loading\u2026</p>
      <button class="btn btn-small" type="button" data-action="refresh-tournament-files">Refresh</button>`;
    }
    return `<p><code>${escapeHtml2(prefs.tournamentFilesDir)}</code>
      <span class="badge${prefs.custom ? " warn" : " ok"}">${prefs.custom ? "custom" : "default"}</span></p>
    <div class="export-actions">
      <button class="btn" type="button" data-action="open-tournament-folder">Open folder</button>
      <button class="btn" type="button" data-action="choose-tournament-folder">Change folder\u2026</button>
      <button class="btn btn-small" type="button" data-action="reset-tournament-folder"${prefs.custom ? "" : " disabled"}>Use default</button>
      <button class="btn btn-small" type="button" data-action="refresh-tournament-files">Refresh</button>
    </div>`;
  }
  async function loadPreferences() {
    if (isPhoneClient() || !can("edit_settings")) return;
    try {
      state.preferences = await window.og?.prefsGet?.() || null;
    } catch {
      state.preferences = null;
    }
    if (state.view === "settings") render();
  }
  async function chooseTournamentFolder() {
    try {
      const next = await window.og?.prefsChooseTournamentDir?.();
      state.preferences = next || state.preferences;
      render();
      if (next) toast(`Tournament files: ${next.tournamentFilesDir}`);
    } catch (error) {
      toast(error.message);
    }
  }
  async function resetTournamentFolder() {
    try {
      const next = await window.og?.prefsResetTournamentDir?.();
      state.preferences = next || state.preferences;
      render();
      toast("Tournament folder reset to default");
    } catch (error) {
      toast(error.message);
    }
  }
  function renderPhoneStatus() {
    const status = state.phoneStatus;
    if (!status) {
      return `<p class="muted small">Phone access status is loading\u2026</p>
      <button class="btn btn-small" type="button" data-action="refresh-phone">Refresh</button>`;
    }
    if (!status.enabled) {
      return `<p><span class="badge">Off</span></p>
      <p class="muted small">Starting the server opens a port on this PC. Windows may ask for firewall permission; allow it on private networks only.</p>
      <div class="export-actions">
        <button class="btn btn-primary" type="button" data-action="toggle-phone">Start phone access</button>
        <button class="btn btn-small" type="button" data-action="refresh-phone">Refresh</button>
      </div>`;
    }
    return `<p><span class="badge ok">On</span> <span class="faint tiny">${status.clients || 0} connected</span></p>
    <p class="muted small">Open one of these addresses on the phone (same Wi-Fi):</p>
    <ul class="plain-list">
      ${(status.urls || []).map((url) => `<li><code>${escapeHtml2(url)}</code></li>`).join("") || '<li class="muted">No local network address found.</li>'}
    </ul>
    ${status.tournamentName ? `<p class="faint tiny">Sharing: ${escapeHtml2(status.tournamentName)}</p>` : '<p class="faint tiny">Open a tournament on the PC to publish it to phones.</p>'}
    <div class="export-actions">
      <button class="btn btn-danger" type="button" data-action="toggle-phone">Stop phone access</button>
      <button class="btn btn-small" type="button" data-action="refresh-phone">Refresh</button>
    </div>`;
  }
  async function loadPhoneStatus() {
    if (isPhoneClient() || !can("edit_settings")) return;
    try {
      state.phoneStatus = await window.og?.phoneStatus?.() || null;
    } catch {
      state.phoneStatus = null;
    }
    if (state.view === "settings") render();
  }
  async function togglePhoneAccess() {
    try {
      const status = state.phoneStatus?.enabled ? await window.og?.phoneStop?.() : await window.og?.phoneStart?.();
      state.phoneStatus = status || null;
      render();
      toast(status?.enabled ? `Phone access on${status.urls?.[0] ? `: ${status.urls[0]}` : ""}` : "Phone access off");
    } catch (error) {
      toast(error.message);
      await loadPhoneStatus();
    }
  }
  function renderSettings() {
    const i = state.info;
    if (!i) return '<p class="muted">Loading\u2026</p>';
    const auditItems = state.auditLines.map((line) => {
      try {
        const entry = JSON.parse(line);
        const when = new Date(entry.at).toLocaleTimeString();
        return `<li><code>${escapeHtml2(when)}</code> ${escapeHtml2(entry.action)}${entry.details ? ` \u2014 ${escapeHtml2(entry.details)}` : ""}</li>`;
      } catch {
        return "";
      }
    }).filter(Boolean).join("");
    return `
    <div class="view-head">
      <div>
        <h2>${t("title.settings")}</h2>
        <p>Runtime and storage information for this USB copy.</p>
      </div>
    </div>
    ${!isPhoneClient() && can("edit_settings") ? `<div class="card">
             <h3>Phone access</h3>
             <p class="muted small">
               Let players, coaches and judges on the same Wi-Fi open this tournament in a phone browser.
               The PC must stay open; the phone client is read-only except entry requests, teams and account.
             </p>
             ${renderPhoneStatus()}
           </div>` : ""}
    ${!isPhoneClient() && can("edit_settings") ? `<div class="card">
             <h3>Tournament files</h3>
             <p class="muted small">
               New <strong>Open\u2026</strong> and <strong>Save As\u2026</strong> dialogs start in this folder.
               The default sits below the app folder and travels with the stick.
             </p>
             ${renderTournamentFilesPreference()}
           </div>` : ""}
    <div class="card">
      <h3>Account</h3>
      <dl class="kv">
        <dt>User</dt><dd>${escapeHtml2(state.session.username)}</dd>
        <dt>Role</dt><dd>${escapeHtml2(state.session.roleName)}</dd>
        <dt>Password</dt><dd>${state.session.mustChangePassword ? "initial (change it)" : "custom"}</dd>
      </dl>
      <div class="export-actions">
        <button class="btn" type="button" data-action="open-change-password">Change password</button>
        <button class="btn btn-danger" type="button" data-action="sign-out">Sign out</button>
      </div>
    </div>
    <div class="card">
      <h3>Appearance</h3>
      <div class="theme-choices" role="radiogroup" aria-label="${t("theme.label")}">
        ${THEMES.map(
      (name) => `
          <button class="theme-choice${getTheme() === name ? " is-active" : ""}" type="button"
                  role="radio" aria-checked="${getTheme() === name}"
                  data-action="set-theme" data-theme="${name}">
            <span class="theme-swatch" data-swatch="${name}" aria-hidden="true"></span>
            ${t(`theme.${name}`)}
          </button>`
    ).join("")}
      </div>
      <p class="muted small" style="margin-top:10px">Dark, Medium and Light. The sidebar button also cycles through them.</p>
    </div>
    <div class="card">
      <h3>Interface</h3>
      <label class="field" style="max-width:260px">
        <span>${t("language.label")}</span>
        <select data-language>
          ${LANGUAGES.map(
      (language) => `<option value="${language.code}"${language.code === getLanguage() ? " selected" : ""}>${language.label}</option>`
    ).join("")}
        </select>
      </label>
      <p class="muted small" style="margin-top:10px">Navigation and main actions are translated; detailed help stays in English for now.</p>
    </div>
    <div class="card">
      <h3>Audit log</h3>
      ${auditItems ? `<ul class="plain-list">${auditItems}</ul>` : '<p class="muted">No entries yet. Actions are appended to <code>data/logs/audit.log</code>.</p>'}
    </div>
    <div class="card">
      <h3>Portable storage</h3>
      <dl class="kv">
        <dt>Mode</dt><dd>${escapeHtml2(i.mode)}</dd>
        <dt>Root</dt><dd>${escapeHtml2(i.portableRoot)}</dd>
        <dt>Data folder</dt><dd>${escapeHtml2(i.dataDir)}</dd>
        <dt>Writable</dt><dd>${i.writable ? "yes" : "NO \u2014 read-only medium"}</dd>
      </dl>
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn" type="button" data-action="open-data-folder">Open data folder</button>
        <button class="btn btn-ghost" type="button" data-action="quit">Quit</button>
      </div>
    </div>
    <div class="card">
      <h3>Runtime</h3>
      <dl class="kv">
        <dt>Version</dt><dd>${escapeHtml2(i.appVersion)}</dd>
        <dt>Electron</dt><dd>${escapeHtml2(i.electron)}</dd>
        <dt>Chromium</dt><dd>${escapeHtml2(i.chrome)}</dd>
        <dt>Node</dt><dd>${escapeHtml2(i.node)}</dd>
        <dt>Platform</dt><dd>${escapeHtml2(i.platform)} / ${escapeHtml2(i.arch)}</dd>
      </dl>
    </div>
  `;
  }
  async function loadAudit() {
    const lines = await window.og?.auditTail?.(20);
    state.auditLines = Array.isArray(lines) ? lines : [];
    if (state.view === "settings") render();
  }
  async function newTournament() {
    if (!can("save_tournament") || !can("edit_settings")) {
      toast("Not permitted: creating tournaments is restricted.");
      return;
    }
    if (state.dirty && !window.confirm("Discard unsaved changes and start a new tournament?")) return;
    state.model = createTournament();
    state.filePath = null;
    state.dirty = false;
    state.dialog = null;
    state.query = "";
    state.round = 1;
    resetHistory(state.history);
    cancelAutosave();
    window.og?.clearAutosave?.();
    audit("new", "tournament");
    setView("setup");
    render();
    void refreshTournamentAccess();
    toast("New tournament started");
  }
  async function openTournament() {
    if (state.dirty && !window.confirm("Discard unsaved changes and open another tournament?")) return;
    const result = await window.og?.openTournament?.();
    if (result) loadTournament(result);
  }
  function loadTournament(result) {
    try {
      const model = parseTournament(result.content);
      if (!model.meta.ogTournamentId) model.meta.ogTournamentId = newTournamentId();
      state.model = model;
      state.filePath = result.filePath || null;
      state.dirty = false;
      state.dialog = null;
      state.query = "";
      state.round = nextRound(model);
      if (result.round && Number.isFinite(Number(result.round))) {
        state.round = Math.min(Math.max(1, Number(result.round)), roundCount(model));
      }
      if (result.view && viewMeta[result.view]) state.view = result.view;
      else if (state.view === "catalog") {
        state.view = "results";
        state.round = latestRoundWithGames(model);
      }
      updateNav();
      applyAccess();
      render();
      resetHistory(state.history);
      cancelAutosave();
      window.og?.clearAutosave?.();
      audit("open", result.filePath || "untitled");
      void refreshTournamentAccess();
      if (state.view === "settings") loadAudit();
      const diagnostic = model.diagnostics.length ? ` (${model.diagnostics.length} diagnostics)` : "";
      toast(`Opened ${model.params.general.name || "tournament"}${diagnostic}`);
    } catch (error) {
      toast(`Cannot read file: ${error.message}`);
      setStatus("Import failed");
    }
  }
  async function save({ forceDialog = false } = {}) {
    if (!state.model) return;
    if (!canSaveNow()) {
      toast("Not permitted: saving is restricted.");
      return;
    }
    state.model.meta.saveDT = nowStamp();
    const xml = serializeTournament(state.model);
    const suggestion = `${(state.model.params.general.shortName || state.model.params.general.name || "tournament").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "tournament"}.xml`;
    try {
      if (window.og?.saveTournament) {
        const result = await window.og.saveTournament({
          filePath: state.filePath,
          content: xml,
          forceDialog,
          suggestedName: suggestion,
          firstSave: !state.filePath,
          tournamentId: state.model.meta.ogTournamentId,
          tournamentName: state.model.params.general.name
        });
        if (!result) return;
        state.filePath = result.filePath;
      } else {
        const blob = new Blob([xml], { type: "application/xml" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = suggestion;
        link.click();
        URL.revokeObjectURL(link.href);
      }
      state.dirty = false;
      updateChrome();
      cancelAutosave();
      window.og?.clearAutosave?.();
      audit("save", state.filePath || "exported");
      void refreshTournamentAccess();
      toast("Saved");
    } catch (error) {
      toast(`Save failed: ${error.message}`);
    }
  }
  function openPlayerDialog(mode, key = null) {
    if (!can("edit_players")) {
      toast("Not permitted: player editing is restricted.");
      return;
    }
    if (!state.dialog) state.preDialogFocus = document.activeElement;
    const existing = key ? findPlayer(state.model, key) : null;
    state.dialog = {
      type: "player",
      mode,
      key,
      errors: [],
      draft: existing ? { ...existing } : makePlayer({ rank: "10K", rating: "0" })
    };
    renderDialog();
  }
  function openDeleteDialog(key) {
    if (!state.dialog) state.preDialogFocus = document.activeElement;
    state.dialog = { type: "delete", key };
    renderDialog();
  }
  async function openImportDatabase() {
    if (!can("import_players")) {
      toast("Not permitted: player import is restricted.");
      return;
    }
    try {
      if (!state.dialog) state.preDialogFocus = document.activeElement;
      const result = await window.og?.importDatabase?.();
      if (result) loadDatabaseFile(result);
    } catch (error) {
      toast(`Import failed: ${error.message}`);
    }
  }
  function loadDatabaseFile(result) {
    if (!can("import_players")) {
      toast("Not permitted: player import is restricted.");
      return;
    }
    try {
      const parsed = parsePlayerDatabase(result.content, { fileName: result.filePath });
      parsed.records.forEach((record, index) => {
        record._index = index;
      });
      state.dialog = {
        type: "import",
        source: result.filePath.split(/[\\/]/).pop(),
        format: parsed.format,
        records: parsed.records,
        query: "",
        selected: /* @__PURE__ */ new Set(),
        warnings: parsed.warnings
      };
      renderDialog();
    } catch (error) {
      toast(`Import failed: ${error.message}`);
    }
  }
  function selectAllImport() {
    const dialog = state.dialog;
    if (!dialog) return;
    for (const record of searchRecords(dialog.records, dialog.query, { limit: 80 })) {
      dialog.selected.add(record._index);
    }
    renderDialog();
  }
  function updateImportFooter() {
    const dialog = state.dialog;
    if (!dialog || dialog.type !== "import") return;
    const count = dialog.selected.size;
    const label = document.querySelector("#modal-root .import-toolbar .tiny");
    if (label) label.textContent = `${count} selected`;
    const button = document.querySelector('#modal-root [data-action="confirm-import"]');
    if (button) {
      button.disabled = count === 0;
      button.textContent = `Add ${count} player${count === 1 ? "" : "s"}`;
    }
  }
  function confirmImport() {
    const dialog = state.dialog;
    if (!dialog || dialog.type !== "import") return;
    const existing = existingIndex(state.model);
    let added = 0;
    let skipped = 0;
    snapshot("Import players");
    for (const record of dialog.records) {
      if (!dialog.selected.has(record._index)) continue;
      if (existing.has(record)) {
        skipped += 1;
        continue;
      }
      addPlayer(state.model, {
        name: record.name,
        firstName: record.firstName,
        rank: record.rank,
        rating: record.rating,
        ratingOrigin: record.ratingOrigin,
        country: record.country,
        club: record.club,
        egfPin: record.egfPin,
        ffgLicence: record.ffgLicence,
        agaId: record.agaId
      });
      added += 1;
    }
    closeDialog();
    markDirty();
    render();
    audit("import", `${added} players from ${dialog.format}`);
    toast(
      `${added} player${added === 1 ? "" : "s"} imported${skipped ? `, ${skipped} already registered` : ""}`
    );
  }
  function checkRecovery() {
    window.og?.checkRecovery?.()?.then((result) => {
      if (!result?.available) return;
      state.dialog = { type: "recovery", ...result };
      renderDialog();
    })?.catch?.(() => {
    });
  }
  function recoverSession() {
    const dialog = state.dialog;
    if (!dialog || dialog.type !== "recovery") return;
    try {
      const model = parseTournament(dialog.content);
      state.model = model;
      state.filePath = dialog.filePath || null;
      state.dirty = true;
      resetHistory(state.history);
      state.round = nextRound(model);
      closeDialog();
      render();
      audit("recover", model.params.general.name);
      toast("Recovered unsaved tournament");
      scheduleAutosave();
    } catch (error) {
      toast(`Recovery failed: ${error.message}`);
    }
  }
  function discardRecovery() {
    window.og?.discardRecovery?.();
    closeDialog();
    toast("Recovery discarded");
  }
  function closeDialog() {
    state.dialog = null;
    renderDialog();
    const previous = state.preDialogFocus;
    state.preDialogFocus = null;
    previous?.focus?.();
  }
  function trapFocus(container) {
    container.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...container.querySelectorAll("button, input, select, textarea, a[href]")].filter(
        (element) => !element.disabled && element.offsetParent !== null
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
  function renderDialog() {
    const root = $("#modal-root");
    if (!root) return;
    if (!state.dialog) {
      root.innerHTML = "";
      return;
    }
    if (!state.preDialogFocus) state.preDialogFocus = document.activeElement;
    if (state.dialog.type === "player") {
      root.innerHTML = renderPlayerForm(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="name"]')?.focus();
    } else if (state.dialog.type === "delete") {
      root.innerHTML = renderDeleteDialog(state.model, state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
    } else if (state.dialog.type === "import") {
      root.innerHTML = renderImportDialog(state.model, state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector("#import-search")?.focus();
    } else if (state.dialog.type === "recovery") {
      root.innerHTML = renderRecoveryDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
    } else if (state.dialog.type === "login") {
      root.innerHTML = renderLoginDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="username"]')?.focus();
    } else if (state.dialog.type === "account") {
      root.innerHTML = renderAccountDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
    } else if (state.dialog.type === "change-password") {
      root.innerHTML = renderChangePasswordDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="currentPassword"]')?.focus();
    } else if (state.dialog.type === "new-user") {
      root.innerHTML = renderNewUserDialog(state.dialog, state.acl?.roles || []);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="username"]')?.focus();
    } else if (state.dialog.type === "reset-password") {
      root.innerHTML = renderResetPasswordDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="password"]')?.focus();
    } else if (state.dialog.type === "join-request") {
      root.innerHTML = renderJoinRequestDialog(state.dialog);
      root.querySelector("[data-backdrop]")?.addEventListener("click", (event) => {
        if (event.target === event.currentTarget) closeDialog();
      });
      root.querySelector('input[name="username"]')?.focus();
    }
    if (!root.dataset.trapped) {
      trapFocus(root);
      root.dataset.trapped = "1";
    }
  }
  function submitPlayerForm(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    const dialog = state.dialog;
    dialog.draft = { ...dialog.draft, ...data };
    const errors = [];
    if (!String(data.name || "").trim()) errors.push("Family name is required.");
    if (!String(data.firstName || "").trim()) errors.push("Given name is required.");
    if (!isValidRank(data.rank)) errors.push(`Rank "${data.rank}" is not valid (examples: 4K, 1D).`);
    if (!isValidRating(data.rating)) errors.push("Rating must be an integer.");
    if (errors.length) {
      dialog.errors = errors;
      renderDialog();
      return;
    }
    if (dialog.mode === "add") {
      snapshot("Add player");
      addPlayer(state.model, data);
      audit("player.add", `${data.firstName} ${data.name}`);
      toast(`${data.firstName} ${data.name} added`);
    } else {
      snapshot("Edit player");
      updatePlayer(state.model, dialog.key, data);
      audit("player.edit", `${data.firstName} ${data.name}`);
      toast("Player updated");
    }
    closeDialog();
    markDirty();
    render();
  }
  function confirmDelete() {
    if (!can("edit_players")) {
      toast("Not permitted: player editing is restricted.");
      return;
    }
    const dialog = state.dialog;
    if (!dialog) return;
    const player = findPlayer(state.model, dialog.key);
    snapshot("Delete player");
    const { removedGames } = removePlayer(state.model, dialog.key);
    audit("player.delete", player ? `${player.firstName} ${player.name}` : dialog.key);
    closeDialog();
    markDirty();
    render();
    toast(`Removed ${player ? `${player.firstName} ${player.name}` : "player"}${removedGames ? ` and ${removedGames} game(s)` : ""}`);
  }
  function updateNav() {
    document.querySelectorAll(".nav-item").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.view === state.view);
    });
    document.querySelectorAll("[data-mobile-view]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.mobileView === state.view);
    });
  }
  function setView(view) {
    if (!viewMeta[view] || !viewAllowed(view)) return;
    state.view = view;
    updateNav();
    state.dialog = null;
    renderDialog();
    render();
    if (view === "settings") {
      loadAudit();
      loadPhoneStatus();
      loadPreferences();
    }
    if (view === "catalog") loadCatalog();
    if (view === "admin") loadAclData();
    if (view === "tournament") refreshTournamentAccess();
  }
  function updateResultWinner(select) {
    const winner = select.value === "RESULT_WHITEWINS" ? "white" : select.value === "RESULT_BLACKWINS" ? "black" : null;
    select.classList.toggle("is-white", winner === "white");
    select.classList.toggle("is-black", winner === "black");
    const card = select.closest(".board-card");
    if (card) {
      const players = [...card.querySelectorAll(".board-player")];
      players.forEach((element, index) => {
        element.classList.toggle("is-winner", index === 0 && winner === "white" || index === 1 && winner === "black");
      });
    }
    const row = select.closest("tr");
    if (row) {
      const cells = row.querySelectorAll("td");
      cells[1]?.classList.toggle("is-winner", winner === "white");
      cells[3]?.classList.toggle("is-winner", winner === "black");
    }
  }
  function runPairing(round, force) {
    if (!canPairNow()) {
      toast("Not permitted: pairing is restricted to the tournament organiser.");
      return;
    }
    if (force && !window.confirm(`Round ${round} is already paired. Replace its pairings and results?`)) return;
    try {
      snapshot(`Pair round ${round}`);
      const result = pairRound(state.model, round, { force });
      audit("pair", `round ${round}${force ? " (re-pair)" : ""}`);
      markDirty();
      render();
      const bye = result.bye ? ` \xB7 bye ${result.bye.firstName} ${result.bye.name}` : "";
      const repeat = result.warnings.length ? ` \xB7 ${result.warnings.length} repeat warning(s)` : "";
      toast(`Round ${round} paired${bye}${repeat}`);
    } catch (error) {
      toast(`Pairing failed: ${error.message}`);
    }
  }
  function broadcastProjector() {
    if (!state.model) return;
    try {
      const payload = buildProjectorState(state.model, {
        round: state.round,
        view: state.view === "pairings" ? "pairings" : "standings"
      });
      window.og?.sendProjectorState?.(payload);
    } catch {
    }
  }
  function exportSlug() {
    const general = state.model.params.general;
    return (general.shortName || general.name || "tournament").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "tournament";
  }
  async function exportTournament(kind) {
    if (!state.model) return;
    if (!canPublishNow()) {
      toast("Not permitted: publishing is restricted to the tournament organiser.");
      return;
    }
    const round = state.round;
    const slug = exportSlug();
    let content;
    let suggestedName;
    switch (kind) {
      case "html":
        content = exportHtml(state.model, { round });
        suggestedName = `${slug}-results.html`;
        break;
      case "csv":
        content = exportCsv(state.model, { round });
        suggestedName = `${slug}-standings.csv`;
        break;
      case "tou":
        content = exportTou(state.model);
        suggestedName = `${slug}.tou`;
        break;
      case "h9":
        content = exportH9(state.model);
        suggestedName = `${slug}.h9`;
        break;
      default:
        return;
    }
    try {
      const result = await window.og?.saveExport?.({ kind, content, suggestedName });
      if (result?.filePath) {
        toast(`Exported ${result.filePath.split(/[\\/]/).pop()}`);
      } else {
        toast("Export cancelled");
      }
    } catch (error) {
      toast(`Export failed: ${error.message}`);
    }
  }
  async function printSheet(view) {
    if (!state.model) return;
    if (!canPublishNow()) {
      toast("Not permitted: printing is restricted to the tournament organiser.");
      return;
    }
    const html = exportPrintHtml(state.model, { view, round: state.round });
    try {
      const result = await window.og?.printHtml?.({ html });
      if (result?.success) toast("Sent to printer");
      else if (result?.reason) toast(`Print: ${result.reason}`);
    } catch (error) {
      toast(`Print failed: ${error.message}`);
    }
  }
  async function openProjector() {
    if (!can("view_standings")) {
      toast("Not permitted: projector access is restricted.");
      return;
    }
    const result = await window.og?.openProjector?.();
    if (result?.ok) {
      broadcastProjector();
      toast("Projector opened");
    }
  }
  async function closeProjector() {
    await window.og?.closeProjector?.();
    toast("Projector closed");
  }
  function openJoinRequest() {
    state.dialog = { type: "join-request", username: "", displayName: "", requestedRole: "judge", error: null };
    renderDialog();
  }
  async function submitJoinRequest(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.joinCreate?.({
        username: data.username,
        displayName: data.displayName,
        requestedRole: data.requestedRole,
        password: data.password,
        message: data.message
      });
      if (!result?.ok) {
        state.dialog.error = result?.error || "Could not send the request.";
        state.dialog.username = data.username;
        state.dialog.displayName = data.displayName;
        state.dialog.requestedRole = data.requestedRole;
        renderDialog();
        return;
      }
      closeDialog();
      toast("Request sent. An Admin will review it.");
    } catch (error) {
      state.dialog.error = error.message;
      renderDialog();
    }
  }
  async function approveJoin(id) {
    const select = document.querySelector(`[data-join-role][data-id="${id}"]`);
    try {
      const result = await window.og?.joinApprove?.({ id: Number(id), roleId: select?.value });
      if (!result?.ok) {
        toast(result?.error || "Could not approve the request.");
        return;
      }
      toast(`Approved ${result.username}`);
      await loadJoinRequests();
      await loadAclData();
    } catch (error) {
      toast(error.message);
    }
  }
  async function rejectJoin(id) {
    try {
      const result = await window.og?.joinReject?.({ id: Number(id) });
      if (!result?.ok) {
        toast(result?.error || "Could not reject the request.");
        return;
      }
      toast("Request rejected");
      await loadJoinRequests();
    } catch (error) {
      toast(error.message);
    }
  }
  async function requestTournamentEntry() {
    if (!state.model?.meta.ogTournamentId) return;
    try {
      const result = await window.og?.tournamentRequestEntry?.({ id: state.model.meta.ogTournamentId });
      if (!result?.ok) {
        toast(result?.error || "Could not request entry.");
        return;
      }
      toast("Entry request sent to the organiser");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function setEntry(username, status) {
    if (!state.model?.meta.ogTournamentId) return;
    try {
      const result = await window.og?.tournamentSetEntry?.({
        id: state.model.meta.ogTournamentId,
        username,
        status
      });
      if (!result?.ok) {
        toast(result?.error || "Could not update the entry.");
        return;
      }
      toast(`Entry ${status}`);
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function addEntry(username) {
    if (!state.model?.meta.ogTournamentId) return;
    try {
      const result = await window.og?.tournamentAddEntry?.({
        id: state.model.meta.ogTournamentId,
        username
      });
      if (!result?.ok) {
        toast(result?.error || "Could not add the entry.");
        return;
      }
      toast("Entry approved");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function removeStaff(username) {
    if (!state.model?.meta.ogTournamentId) return;
    try {
      const result = await window.og?.tournamentRemoveStaff?.({
        id: state.model.meta.ogTournamentId,
        username
      });
      if (!result?.ok) {
        toast(result?.error || "Could not remove the staff member.");
        return;
      }
      toast("Staff removed");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function submitAssignStaff(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.username) return;
    try {
      const result = await window.og?.tournamentAssignStaff?.({
        id: state.model.meta.ogTournamentId,
        username: data.username,
        staffRole: data.staffRole || "judge"
      });
      if (!result?.ok) {
        toast(result?.error || "Could not assign staff.");
        return;
      }
      toast("Staff assigned");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function submitCreateTeam(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.tournamentCreateTeam?.({
        tournamentId: state.model.meta.ogTournamentId,
        name: data.name,
        club: data.club,
        coachUsername: data.coachUsername
      });
      if (!result?.ok) {
        toast(result?.error || "Could not create the team.");
        return;
      }
      toast("Team created");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function submitTeamUpdate(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    const patch = { name: data.name, club: data.club };
    if (data.coachUsername !== void 0) patch.coachUsername = data.coachUsername;
    try {
      const result = await window.og?.tournamentUpdateTeam?.({
        teamId: Number(form.dataset.teamId),
        patch
      });
      if (!result?.ok) {
        toast(result?.error || "Could not update the team.");
        return;
      }
      toast("Team saved");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function submitTeamMember(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.tournamentAddTeamMember?.({
        teamId: Number(form.dataset.teamId),
        username: data.username,
        memberRole: "player"
      });
      if (!result?.ok) {
        toast(result?.error || "Could not add the member.");
        return;
      }
      toast("Member added");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function removeTeamMember(teamId, username) {
    try {
      const result = await window.og?.tournamentRemoveTeamMember?.({ teamId: Number(teamId), username });
      if (!result?.ok) {
        toast(result?.error || "Could not remove the member.");
        return;
      }
      toast("Member removed");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  async function deleteTeam(teamId) {
    try {
      const result = await window.og?.tournamentDeleteTeam?.({ teamId: Number(teamId) });
      if (!result?.ok) {
        toast(result?.error || "Could not delete the team.");
        return;
      }
      toast("Team deleted");
      await refreshTournamentAccess();
    } catch (error) {
      toast(error.message);
    }
  }
  function openLogin() {
    state.preDialogFocus = document.activeElement;
    state.dialog = { type: "login", username: "", error: null };
    renderDialog();
  }
  function openAccount() {
    state.preDialogFocus = document.activeElement;
    state.dialog = { type: "account", session: state.session };
    renderDialog();
  }
  function openChangePassword() {
    state.dialog = { type: "change-password", error: null };
    renderDialog();
  }
  function openNewUser() {
    state.preDialogFocus = document.activeElement;
    state.dialog = { type: "new-user", username: "", displayName: "", roleId: "organiser", error: null };
    renderDialog();
  }
  function openResetPassword(id, username) {
    state.preDialogFocus = document.activeElement;
    state.dialog = { type: "reset-password", id: Number(id), username, error: null };
    renderDialog();
  }
  async function refreshSession() {
    try {
      state.session = await window.og?.authSession?.() || defaultSession();
    } catch {
      state.session = defaultSession();
    }
    applyAccess();
    render();
    applyI18n();
    void refreshTournamentAccess();
  }
  async function submitLogin(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.authLogin?.({
        username: data.username,
        password: data.password
      });
      if (!result?.ok) {
        state.dialog.error = result?.error || "Sign-in failed.";
        state.dialog.username = data.username;
        renderDialog();
        return;
      }
      state.session = result.session;
      closeDialog();
      applyAccess();
      render();
      applyI18n();
      void refreshTournamentAccess();
      toast(`Signed in as ${state.session.displayName} (${state.session.roleName})`);
      if (state.session.mustChangePassword) {
        toast("You are using the initial password. Change it in Account.");
      }
    } catch (error) {
      state.dialog.error = error.message;
      renderDialog();
    }
  }
  async function submitChangePassword(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.authChangePassword?.({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
      if (!result?.ok) {
        state.dialog.error = result?.error || "Could not change the password.";
        renderDialog();
        return;
      }
      await refreshSession();
      closeDialog();
      toast("Password changed");
    } catch (error) {
      state.dialog.error = error.message;
      renderDialog();
    }
  }
  async function submitNewUser(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.aclCreateUser?.({
        username: data.username,
        displayName: data.displayName,
        roleId: data.roleId,
        password: data.password
      });
      if (!result?.ok) {
        state.dialog.error = result?.error || "Could not create the user.";
        state.dialog.username = data.username;
        state.dialog.displayName = data.displayName;
        state.dialog.roleId = data.roleId;
        renderDialog();
        return;
      }
      closeDialog();
      toast("User created");
      await loadAclData();
    } catch (error) {
      state.dialog.error = error.message;
      renderDialog();
    }
  }
  async function submitResetPassword(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await window.og?.aclResetPassword?.({
        id: state.dialog.id,
        password: data.password
      });
      if (!result?.ok) {
        state.dialog.error = result?.error || "Could not reset the password.";
        renderDialog();
        return;
      }
      closeDialog();
      toast("Password reset");
      await loadAclData();
    } catch (error) {
      state.dialog.error = error.message;
      renderDialog();
    }
  }
  async function signOut() {
    try {
      const result = await window.og?.authLogout?.();
      state.session = result?.session || defaultSession();
    } catch {
      state.session = defaultSession();
    }
    closeDialog();
    applyAccess();
    render();
    applyI18n();
    void refreshTournamentAccess();
    toast("Signed out");
  }
  async function loadAclData() {
    if (!can("manage_users") && !can("manage_roles")) return;
    try {
      state.acl = await window.og?.aclState?.();
      if (can("manage_users")) {
        state.aclUsers = await window.og?.aclUsers?.() || [];
        state.joinRequests = await window.og?.joinList?.("pending") || [];
      }
    } catch (error) {
      toast(`Access data unavailable: ${error.message}`);
      return;
    }
    if (state.view === "admin") render();
  }
  async function reloadAclUsers() {
    try {
      state.aclUsers = await window.og?.aclUsers?.() || [];
    } catch {
    }
    if (state.view === "admin") render();
  }
  async function handleCapabilityChange(target) {
    const roleId = target.dataset.capRole;
    const capabilityId = target.dataset.capability;
    const enabled = target.checked;
    try {
      const result = await window.og?.aclSetCapability?.({ roleId, capabilityId, enabled });
      if (!result?.ok) {
        target.checked = !enabled;
        toast(result?.error || "Could not change the capability.");
        return;
      }
      if (state.acl) state.acl.matrix[roleId][capabilityId] = enabled;
      await refreshSession();
      toast(`${capabilityId} ${enabled ? "enabled" : "disabled"} for ${roleId}`);
    } catch (error) {
      target.checked = !enabled;
      toast(error.message);
    }
  }
  async function handleUserRoleChange(target) {
    const result = await window.og?.aclUpdateUser?.({
      id: Number(target.dataset.id),
      patch: { roleId: target.value }
    });
    if (!result?.ok) {
      toast(result?.error || "Could not change the role.");
      await reloadAclUsers();
      return;
    }
    toast("Role updated");
    await reloadAclUsers();
    await refreshSession();
  }
  async function handleUserActiveChange(target) {
    const result = await window.og?.aclUpdateUser?.({
      id: Number(target.dataset.id),
      patch: { active: target.checked }
    });
    if (!result?.ok) {
      target.checked = !target.checked;
      toast(result?.error || "Could not change the account state.");
      return;
    }
    toast(target.checked ? "Account enabled" : "Account disabled");
    await reloadAclUsers();
    await refreshSession();
  }
  function handleAction(action, element) {
    switch (action) {
      case "new-tournament":
        newTournament();
        break;
      case "open-tournament":
        openTournament();
        break;
      case "open-login":
        openLogin();
        break;
      case "open-account":
        openAccount();
        break;
      case "toggle-theme":
        cycleTheme();
        render();
        break;
      case "toggle-phone":
        togglePhoneAccess();
        break;
      case "refresh-phone":
        loadPhoneStatus();
        break;
      case "choose-tournament-folder":
        chooseTournamentFolder();
        break;
      case "reset-tournament-folder":
        resetTournamentFolder();
        break;
      case "refresh-tournament-files":
        loadPreferences();
        break;
      case "open-tournament-folder":
        window.og?.openTournamentFolder?.();
        break;
      case "refresh-catalog":
        loadCatalog({ force: true });
        break;
      case "open-catalog-tournament":
        openCatalogTournament(element.dataset.file, element.dataset.round);
        break;
      case "add-player":
        openPlayerDialog("add");
        break;
      case "import-db":
        openImportDatabase();
        break;
      case "select-all-import":
        selectAllImport();
        break;
      case "clear-import-selection":
        if (state.dialog?.type === "import") {
          state.dialog.selected.clear();
          renderDialog();
        }
        break;
      case "confirm-import":
        confirmImport();
        break;
      case "add-user":
        openNewUser();
        break;
      case "reset-user-password":
        openResetPassword(element.dataset.id, element.dataset.username);
        break;
      case "open-change-password":
        openChangePassword();
        break;
      case "open-join-request":
        openJoinRequest();
        break;
      case "approve-join":
        approveJoin(element.dataset.id);
        break;
      case "reject-join":
        rejectJoin(element.dataset.id);
        break;
      case "request-entry":
        requestTournamentEntry();
        break;
      case "approve-entry":
        setEntry(element.dataset.username, "approved");
        break;
      case "reject-entry":
        setEntry(element.dataset.username, "rejected");
        break;
      case "remove-staff":
        removeStaff(element.dataset.username);
        break;
      case "remove-team-member":
        removeTeamMember(element.dataset.teamId, element.dataset.username);
        break;
      case "delete-team":
        deleteTeam(element.dataset.teamId);
        break;
      case "sign-out":
        signOut();
        break;
      case "continue-as-fan":
        closeDialog();
        break;
      case "edit-player":
        openPlayerDialog("edit", element.dataset.key);
        break;
      case "delete-player":
        openDeleteDialog(element.dataset.key);
        break;
      case "pair-round":
        runPairing(Number(element.dataset.round), element.dataset.force === "true");
        break;
      case "goto-pairings":
        setView("pairings");
        break;
      case "export-html":
        exportTournament("html");
        break;
      case "export-csv":
        exportTournament("csv");
        break;
      case "export-tou":
        exportTournament("tou");
        break;
      case "export-h9":
        exportTournament("h9");
        break;
      case "print-standings":
        printSheet("standings");
        break;
      case "print-pairings":
        printSheet("pairings");
        break;
      case "print-results":
        printSheet("results");
        break;
      case "open-projector":
        openProjector();
        break;
      case "close-projector":
        closeProjector();
        break;
      case "set-theme":
        setTheme(element.dataset.theme);
        render();
        break;
      case "close-dialog":
        closeDialog();
        break;
      case "confirm-delete":
        confirmDelete();
        break;
      case "recover-session":
        recoverSession();
        break;
      case "discard-recovery":
        discardRecovery();
        break;
      case "open-data-folder":
        window.og?.openDataFolder?.();
        break;
      case "quit":
        window.og?.quit?.();
        break;
      default:
        break;
    }
  }
  function wireEvents() {
    $("#theme-toggle")?.addEventListener("click", () => {
      cycleTheme();
      if (state.view === "settings") render();
    });
    $("#user-chip")?.addEventListener("click", () => {
      if (state.session.authenticated) openAccount();
      else openLogin();
    });
    $("#mobile-nav")?.addEventListener("click", (event) => {
      const more = event.target.closest("[data-mobile-more]");
      if (more) {
        openMobileSheet();
        return;
      }
      const tab = event.target.closest("[data-mobile-view]");
      if (tab) {
        closeMobileSheet();
        setView(tab.dataset.mobileView);
      }
    });
    $("#mobile-sheet-root")?.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-sheet]") && (event.target === event.currentTarget || event.target.closest("button"))) {
        closeMobileSheet();
        return;
      }
      const tab = event.target.closest("[data-mobile-view]");
      if (tab) {
        closeMobileSheet();
        setView(tab.dataset.mobileView);
        return;
      }
      const action = event.target.closest("[data-action]");
      if (action) setTimeout(closeMobileSheet, 0);
    });
    window.addEventListener("resize", () => {
      buildMobileNav();
      if (!mobileIsActive() && state.mobileSheet) closeMobileSheet();
      renderMobileSheet();
      clearTimeout(window.__ogResizeTimer);
      window.__ogResizeTimer = setTimeout(() => {
        if (state.model) render();
      }, 140);
    });
    document.querySelectorAll(".nav-item").forEach((el) => {
      el.addEventListener("click", () => setView(el.dataset.view));
    });
    $("#btn-new")?.addEventListener("click", newTournament);
    $("#btn-open")?.addEventListener("click", openTournament);
    $("#btn-undo")?.addEventListener("click", undo);
    $("#btn-redo")?.addEventListener("click", redo);
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-action]");
      if (!trigger) return;
      handleAction(trigger.dataset.action, trigger);
    });
    document.addEventListener("input", (event) => {
      const target = event.target;
      if (target.id === "import-search") {
        if (state.dialog?.type !== "import") return;
        state.dialog.query = target.value;
        const caret = target.selectionStart;
        renderDialog();
        const search = $("#import-search");
        if (search) {
          search.focus();
          search.setSelectionRange(caret, caret);
        }
        return;
      }
      if (target.id === "player-search") {
        state.query = target.value;
        const caret = target.selectionStart;
        render();
        const search = $("#player-search");
        if (search) {
          search.focus();
          search.setSelectionRange(caret, caret);
        }
        return;
      }
      if (target.dataset.param) {
        if (!can("edit_settings")) {
          toast("Not permitted: tournament settings are restricted.");
          return;
        }
        snapshot("Edit setup", { coalesceMs: 1500 });
        setParam(state.model, target.dataset.param, target.value);
        if (target.dataset.param === "general.numberOfCategories") {
          ensureCategories(state.model, target.value);
          markDirty();
          render();
          return;
        }
        markDirty();
      }
    });
    document.addEventListener("change", (event) => {
      const target = event.target;
      if (target.dataset.capRole && target.dataset.capability) {
        handleCapabilityChange(target);
        return;
      }
      if (target.dataset.userRole !== void 0) {
        handleUserRoleChange(target);
        return;
      }
      if (target.dataset.userActive !== void 0) {
        handleUserActiveChange(target);
        return;
      }
      if (target.dataset.importIndex !== void 0) {
        const index = Number(target.dataset.importIndex);
        if (target.checked) state.dialog.selected.add(index);
        else state.dialog.selected.delete(index);
        updateImportFooter();
        return;
      }
      if (target.id === "round-select") {
        state.round = Number(target.value) || 1;
        render();
        return;
      }
      if (target.dataset.result !== void 0) {
        if (!canEditResultsNow()) {
          toast("Not permitted: only the organiser or an assigned judge can edit results.");
          return;
        }
        snapshot(`Result board ${target.dataset.table}`);
        setGameResult(state.model, Number(target.dataset.round), Number(target.dataset.table), target.value);
        updateResultWinner(target);
        audit("result", `round ${target.dataset.round} board ${target.dataset.table}: ${target.value}`);
        markDirty();
        broadcastProjector();
        return;
      }
      if (target.dataset.system) {
        if (!can("edit_settings")) {
          toast("Not permitted: tournament settings are restricted.");
          return;
        }
        snapshot("Change pairing system");
        state.model.system = target.value;
        audit("system", target.value);
        markDirty();
        return;
      }
      if (target.dataset.category !== void 0) {
        if (!can("edit_settings")) {
          toast("Not permitted: tournament settings are restricted.");
          return;
        }
        snapshot("Edit categories");
        const index = Number(target.dataset.category);
        ensureCategories(state.model, state.model.params.categories.length);
        state.model.params.categories[index].lowerLimit = target.value;
        markDirty();
        return;
      }
      if (target.dataset.language) {
        setLanguage(target.value);
        applyI18n();
        render();
        return;
      }
      if (target.dataset.param) {
        if (!can("edit_settings")) {
          toast("Not permitted: tournament settings are restricted.");
          return;
        }
        snapshot("Edit setup", { coalesceMs: 1500 });
        setParam(state.model, target.dataset.param, target.value);
        markDirty();
      }
      if (target.dataset.placement !== void 0) {
        if (!can("edit_settings")) {
          toast("Not permitted: tournament settings are restricted.");
          return;
        }
        snapshot("Edit placement criteria", { coalesceMs: 1500 });
        const index = Number(target.dataset.placement);
        state.model.params.placement[index].name = target.value;
        markDirty();
      }
    });
    document.addEventListener("submit", (event) => {
      if (event.target.dataset.teamForm !== void 0) {
        event.preventDefault();
        submitTeamUpdate(event.target);
        return;
      }
      if (event.target.dataset.teamMemberForm !== void 0) {
        event.preventDefault();
        submitTeamMember(event.target);
        return;
      }
      const submitHandlers = {
        "player-form": submitPlayerForm,
        "login-form": submitLogin,
        "change-password-form": submitChangePassword,
        "new-user-form": submitNewUser,
        "reset-password-form": submitResetPassword,
        "join-request-form": submitJoinRequest,
        "assign-staff-form": submitAssignStaff,
        "create-team-form": submitCreateTeam,
        "add-entry-form": (form) => addEntry(new FormData(form).get("username"))
      };
      const handler = submitHandlers[event.target.id];
      if (!handler) return;
      event.preventDefault();
      handler(event.target);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.dialog) {
        closeDialog();
        return;
      }
      if (event.ctrlKey || event.metaKey) {
        if (event.key.toLowerCase() === "s") {
          event.preventDefault();
          save({ forceDialog: event.shiftKey });
        }
        if (event.key.toLowerCase() === "o") {
          event.preventDefault();
          openTournament();
        }
        if (event.key.toLowerCase() === "n") {
          event.preventDefault();
          newTournament();
        }
        if (event.key.toLowerCase() === "z") {
          event.preventDefault();
          if (event.shiftKey) redo();
          else undo();
        }
        if (event.key.toLowerCase() === "y") {
          event.preventDefault();
          redo();
        }
        return;
      }
      if (event.altKey) return;
      const map = {
        1: "setup",
        2: "players",
        3: "pairings",
        4: "results",
        5: "standings",
        6: "publish",
        7: "admin",
        8: "tournament",
        9: "catalog"
      };
      if (map[event.key]) setView(map[event.key]);
    });
    document.addEventListener("dragover", (event) => event.preventDefault());
    document.addEventListener("drop", async (event) => {
      event.preventDefault();
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      loadTournament({ filePath: file.name, content: await file.text() });
    });
    window.og?.onMenu?.((action) => {
      if (action === "file:open") openTournament();
      if (action === "file:new") newTournament();
      if (action === "file:save") save();
      if (action === "file:save-as") save({ forceDialog: true });
    });
    window.og?.onOpenFile?.(loadTournament);
    window.og?.onImportFile?.((payload) => loadDatabaseFile(payload));
    window.og?.onPhoneChange?.((change) => {
      if (change?.type === "join") void loadJoinRequests();
      if (change?.type === "access") void refreshTournamentAccess();
    });
  }
  function boot() {
    try {
      setLanguage(window.localStorage?.getItem("og.lang") || "en");
    } catch {
      setLanguage("en");
    }
    initTheme();
    wireEvents();
    applyAccess();
    render();
    applyI18n();
    loadSession().then(() => initializePhoneMode()).catch(() => {
    });
    window.og?.info?.().then((info) => {
      state.info = info;
      $("#mode-pill").textContent = info.mode;
      $("#mode-pill").title = info.dataDir;
      if (info.startTheme) {
        setTheme(info.startTheme, { persist: false });
        render();
      }
      if (state.view === "settings") render();
    }).catch(() => {
      $("#mode-pill").textContent = "browser";
    });
  }
  boot();
})();
//# sourceMappingURL=app.js.map
