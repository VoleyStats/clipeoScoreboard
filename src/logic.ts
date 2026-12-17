import { STRINGS, type Lang } from './strings';
import type { Config, Gesture, GestureAction, MatchState, ScoringRule, TeamId } from './types';

export const other = (t: TeamId): TeamId => (t === 'a' ? 'b' : 'a');

/** Modos incluidos, con el nombre en el idioma indicado (el nombre se guarda y es editable). */
export const defaultRules = (lang: Lang): ScoringRule[] => {
  const s = STRINGS[lang];
  return [
    { id: 'normal', name: s.ruleNormal, ralliesRequired: 1, pointsAwarded: 1, consecutive: false, once: false },
    { id: 'double', name: s.ruleDouble, ralliesRequired: 1, pointsAwarded: 2, consecutive: false, once: true },
    { id: 'three-for-one', name: s.ruleThreeForOne, ralliesRequired: 3, pointsAwarded: 1, consecutive: true, once: false },
    {
      id: 'serve-two', name: s.ruleServeTwo, ralliesRequired: 1, pointsAwarded: 1, consecutive: false, once: false,
      serveAfter: 2, serveConsecutive: true,
    },
    {
      id: 'serve-only', name: s.ruleServeOnly, ralliesRequired: 1, pointsAwarded: 1, consecutive: false, once: false,
      scoreOnServe: true,
    },
    {
      id: 'streak-bonus', name: s.ruleStreakBonus, ralliesRequired: 1, pointsAwarded: 1, consecutive: false, once: false,
      streakEvery: 3, streakBonus: 1,
    },
    {
      id: 'from-20', name: s.ruleFrom20, ralliesRequired: 1, pointsAwarded: 1, consecutive: false, once: false,
      startPoints: { a: 20, b: 20 },
    },
  ];
};

/**
 * Modos incluidos que se añadieron en cada versión de `modesVersion`. Las reglas se guardan en el
 * dispositivo, así que sin esto quien actualiza la app no vería los modos nuevos (ver migrateConfig).
 */
const MODES_ADDED: Record<number, string[]> = {
  1: ['serve-two', 'serve-only', 'streak-bonus', 'from-20'],
};
export const MODES_VERSION = 1;

export const defaultConfig = (lang: Lang): Config => ({
  teams: {
    a: { name: STRINGS[lang].teamA, bg: '#111111', fg: '#FFFFFF' },
    b: { name: STRINGS[lang].teamB, bg: '#E63946', fg: '#FFFFFF' },
  },
  rules: defaultRules(lang),
  modesVersion: MODES_VERSION,
  gestures: { tap: 'point', longPress: 'rule:double', swipeDown: 'minus', swipeUp: 'none' },
  showNames: true,
  showServe: true,
  showSets: true,
  haptics: true,
  resetPointsOnSet: true,
  autoSets: false,
  pointsPerSet: 25,
  winByTwo: true,
  matchEnd: false,
  setsToWin: 3,
  decidingSetPoints: 15,
});

/** Configuración por defecto en español (la app usa la del idioma del dispositivo: `DEFAULTS` en i18n.ts). */
export const DEFAULT_CONFIG: Config = defaultConfig('es');
export const DEFAULT_RULES = DEFAULT_CONFIG.rules;

/** Puntos con los que empieza cada set en un modo. */
export const startOf = (rule: ScoringRule): Record<TeamId, number> => ({
  a: rule.startPoints?.a ?? 0, b: rule.startPoints?.b ?? 0,
});

const samePoints = (x: Record<TeamId, number>, y: Record<TeamId, number>) => x.a === y.a && x.b === y.b;

export const initialState = (config: Config): MatchState => ({
  points: startOf(config.rules[0]),
  sets: { a: 0, b: 0 },
  progress: { a: 0, b: 0 },
  activeRuleId: config.rules[0].id,
  swapped: false,
  serving: null,
  serveProgress: 0,
  streak: { a: 0, b: 0 },
});

export function activeRule(state: MatchState, config: Config): ScoringRule {
  return config.rules.find((r) => r.id === state.activeRuleId) ?? config.rules[0];
}

/** Solo hay set decisivo si el partido tiene final (sets para ganar). */
export function isDecidingSet(state: MatchState, config: Config): boolean {
  if (!config.matchEnd) return false;
  const last = config.setsToWin - 1;
  return config.setsToWin > 1 && state.sets.a === last && state.sets.b === last;
}

export function setTarget(state: MatchState, config: Config): number {
  return isDecidingSet(state, config) ? config.decidingSetPoints : config.pointsPerSet;
}

export function matchWinner(state: MatchState, config: Config): TeamId | null {
  if (!config.matchEnd) return null;
  if (state.sets.a >= config.setsToWin) return 'a';
  if (state.sets.b >= config.setsToWin) return 'b';
  return null;
}

/** Comprueba si algún equipo ha cerrado el set (solo con autoSets). */
function checkSetWon(state: MatchState, config: Config): MatchState {
  if (!config.autoSets || matchWinner(state, config)) return state;
  const target = setTarget(state, config);
  for (const t of ['a', 'b'] as TeamId[]) {
    const lead = state.points[t] - state.points[other(t)];
    if (state.points[t] >= target && (!config.winByTwo || lead >= 2)) {
      return resetPoints({ ...state, sets: { ...state.sets, [t]: state.sets[t] + 1 } }, config);
    }
  }
  return state;
}

/**
 * Saque tras una jugada ganada por `team`, según el modo activo:
 * quien saca y gana sigue sacando; quien recibe necesita `serveAfter` jugadas para pasar a sacar.
 */
export function serveAfterRally(state: MatchState, rule: ScoringRule, team: TeamId): Pick<MatchState, 'serving' | 'serveProgress'> {
  if (state.serving === null) return { serving: team, serveProgress: 0 };
  if (state.serving === team) {
    return { serving: team, serveProgress: rule.serveConsecutive ? 0 : state.serveProgress };
  }
  const n = state.serveProgress + 1;
  return n >= Math.max(1, rule.serveAfter ?? 1) ? { serving: team, serveProgress: 0 } : { serving: state.serving, serveProgress: n };
}

/**
 * Un equipo gana una jugada. Devuelve el estado siguiente y los puntos que ha sumado.
 * Con `special` la jugada vale los puntos (y el efecto en el rival) de ese modo, sin cambiar el
 * activo: rompe la racha del rival, pero no suma progreso ni racha propios.
 */
export function playRally(
  state: MatchState, config: Config, team: TeamId, special?: ScoringRule,
): { state: MatchState; gained: number } {
  const active = activeRule(state, config);
  const rival = other(team);
  const progress = { ...state.progress };
  if (active.consecutive) progress[rival] = 0;
  const streak = { ...state.streak, [rival]: 0 };
  const base: MatchState = { ...state, ...serveAfterRally(state, active, team), progress, streak };

  // Solo puntúa quien saca: si gana quien recibe, la jugada solo cuenta para el saque.
  // Si aún no se sabe quién saca, la primera jugada puntúa.
  if ((active.scoreOnServe || special?.scoreOnServe) && state.serving === rival) return { state: base, gained: 0 };

  const rule = special ?? active;
  let scored = true;
  let gained = 0;
  if (!special) {
    progress[team] += 1;
    scored = progress[team] >= Math.max(1, rule.ralliesRequired);
    if (scored) progress[team] = 0;
    const every = rule.streakEvery ?? 0;
    if (every >= 2) {
      streak[team] += 1;
      if (streak[team] >= every) {
        streak[team] = 0;
        gained += rule.streakBonus ?? 0;
      }
    }
  }
  if (scored) gained += rule.pointsAwarded;
  if (!scored && gained === 0) return { state: base, gained };

  const points = { ...state.points, [team]: state.points[team] + gained };
  if (scored && rule.rivalEffect === 'minus') points[rival] -= rule.rivalMinus ?? 1;
  // Volver a 0 nunca beneficia a un rival en negativo
  if (scored && rule.rivalEffect === 'reset') points[rival] = Math.min(0, points[rival]);

  let next: MatchState = { ...base, points };
  const defaultId = config.rules[0].id;
  if (!special && scored && rule.once && rule.id !== defaultId) {
    next = { ...next, activeRuleId: defaultId, progress: { a: 0, b: 0 }, streak: { a: 0, b: 0 } };
  }
  return { state: checkSetWon(next, config), gained };
}

/** Un equipo gana una jugada (tap). Se aplica la regla activa. */
export const winRally = (state: MatchState, config: Config, team: TeamId): MatchState =>
  playRally(state, config, team).state;

export const GESTURES: Gesture[] = ['tap', 'longPress', 'swipeDown', 'swipeUp'];

/** Modos que un gesto puede aplicar directamente: los de una sola jugada, salvo el de por defecto. */
export function gestureRules(config: Config): ScoringRule[] {
  return config.rules.slice(1).filter((r) => r.ralliesRequired === 1);
}

export type ResolvedAction =
  | { kind: 'point' | 'minus' | 'undo' | 'none' }
  | { kind: 'rule'; rule: ScoringRule };

/** Interpreta la acción de un gesto. Un modo borrado o no válido se trata como "sumar". */
export function resolveAction(config: Config, action: GestureAction): ResolvedAction {
  if (action.startsWith('rule:')) {
    const rule = gestureRules(config).find((r) => r.id === action.slice(5));
    return rule ? { kind: 'rule', rule } : { kind: 'point' };
  }
  return { kind: action as 'point' | 'minus' | 'undo' | 'none' };
}

/** Jugada especial: el equipo gana UNA jugada que vale lo que diga el modo indicado (ver playRally). */
export const winSpecialRally = (state: MatchState, config: Config, team: TeamId, rule: ScoringRule): MatchState =>
  playRally(state, config, team, rule).state;

/** Puntos que sumaría un gesto ahora mismo (para la respuesta visual). */
export function gainOf(state: MatchState, config: Config, team: TeamId, action: ResolvedAction): number {
  if (action.kind === 'point') return playRally(state, config, team).gained;
  if (action.kind === 'rule') return playRally(state, config, team, action.rule).gained;
  return 0;
}

/** Aplica la acción de un gesto. "Deshacer" lo gestiona quien guarda el historial. */
export function applyGesture(state: MatchState, config: Config, team: TeamId, action: ResolvedAction): MatchState {
  switch (action.kind) {
    case 'point': return winRally(state, config, team);
    case 'rule': return winSpecialRally(state, config, team, action.rule);
    case 'minus': return removePoint(state, team);
    default: return state;
  }
}

/**
 * Adapta configuraciones guardadas por versiones anteriores. Los modos incluidos que sean nuevos
 * se añaden al final, una sola vez: si luego se borran, no vuelven a aparecer.
 */
export function migrateConfig(saved: Record<string, unknown>, defaults: Config = DEFAULT_CONFIG): Partial<Config> {
  const { longPressRuleId, ...rest } = saved as Partial<Config> & { longPressRuleId?: string | null };
  const out: Partial<Config> = { ...rest };
  if (!out.gestures && longPressRuleId !== undefined) {
    out.gestures = { ...DEFAULT_CONFIG.gestures, longPress: longPressRuleId ? `rule:${longPressRuleId}` : 'none' };
  }
  if (out.gestures) out.gestures = { ...DEFAULT_CONFIG.gestures, ...out.gestures };
  const from = out.modesVersion ?? 0;
  if (out.rules?.length) {
    const own = new Set(out.rules.map((x) => x.id));
    const added = Object.entries(MODES_ADDED).filter(([v]) => Number(v) > from).flatMap(([, ids]) => ids);
    out.rules = [...out.rules, ...defaults.rules.filter((x) => added.includes(x.id) && !own.has(x.id))];
  }
  out.modesVersion = Math.max(from, MODES_VERSION);
  return out;
}

/** Restar: deshace progreso pendiente o resta un punto. Los puntos pueden ser negativos. */
export function removePoint(prev: MatchState, team: TeamId): MatchState {
  // La jugada que se corrige tampoco cuenta para la racha
  const state = { ...prev, streak: { ...prev.streak, [team]: Math.max(0, prev.streak[team] - 1) } };
  if (state.progress[team] > 0) {
    return { ...state, progress: { ...state.progress, [team]: state.progress[team] - 1 } };
  }
  return { ...state, points: { ...state.points, [team]: state.points[team] - 1 } };
}

export function addSet(state: MatchState, config: Config, team: TeamId): MatchState {
  const next = { ...state, sets: { ...state.sets, [team]: state.sets[team] + 1 } };
  return config.resetPointsOnSet ? resetPoints(next, config) : next;
}

export function removeSet(state: MatchState, team: TeamId): MatchState {
  return { ...state, sets: { ...state.sets, [team]: Math.max(0, state.sets[team] - 1) } };
}

/**
 * Cambia de modo. Si el nuevo tiene marcador inicial, el set empieza desde ahí (se puede deshacer);
 * si no, se conservan los puntos, salvo que el set aún no haya empezado.
 */
export function selectRule(state: MatchState, config: Config, ruleId: string): MatchState {
  if (ruleId === state.activeRuleId) return state;
  const untouched = samePoints(state.points, startOf(activeRule(state, config)));
  const next = { ...state, activeRuleId: ruleId, progress: { a: 0, b: 0 }, serveProgress: 0, streak: { a: 0, b: 0 } };
  const start = startOf(activeRule(next, config));
  return untouched || start.a !== 0 || start.b !== 0 ? { ...next, points: start } : next;
}

/** Puntos al marcador inicial del modo activo (0-0 si no tiene) y progreso a cero. */
export function resetPoints(state: MatchState, config: Config): MatchState {
  return {
    ...state, points: startOf(activeRule(state, config)), progress: { a: 0, b: 0 }, serveProgress: 0, streak: { a: 0, b: 0 },
  };
}

/** Elegir a mano qué equipo saca (tocando su nombre). */
export function setServing(state: MatchState, team: TeamId): MatchState {
  if (state.serving === team && state.serveProgress === 0) return state;
  return { ...state, serving: team, serveProgress: 0 };
}

/**
 * Cierra el set: suma 1 set al equipo con más puntos y reinicia los puntos.
 * Con empate, o si el set no ha empezado (marcador inicial con ventaja), no suma ninguno.
 */
export function closeSet(state: MatchState, config: Config): MatchState {
  const { a, b } = state.points;
  const untouched = samePoints(state.points, startOf(activeRule(state, config)));
  const leader: TeamId | null = untouched ? null : a > b ? 'a' : b > a ? 'b' : null;
  const sets = leader ? { ...state.sets, [leader]: state.sets[leader] + 1 } : state.sets;
  return { ...resetPoints(state, config), sets };
}

export function resetMatch(state: MatchState, config: Config): MatchState {
  return { ...initialState(config), swapped: state.swapped };
}

/**
 * Asegura que el estado sigue siendo válido tras cambiar la configuración. Con `prev` (la anterior),
 * si el set no ha empezado y cambia el marcador inicial del modo activo, se aplica el nuevo.
 */
export function reconcile(state: MatchState, config: Config, prev?: Config): MatchState {
  const next = config.rules.some((r) => r.id === state.activeRuleId)
    ? state
    : { ...state, activeRuleId: config.rules[0].id, progress: { a: 0, b: 0 }, serveProgress: 0, streak: { a: 0, b: 0 } };
  if (!prev) return next;
  const before = startOf(activeRule(state, prev));
  const start = startOf(activeRule(next, config));
  return samePoints(state.points, before) && !samePoints(before, start) ? { ...next, points: start } : next;
}

export const newRuleId = () => `rule-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
