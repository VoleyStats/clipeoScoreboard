/**
 * Textos de la interfaz en español e inglés. Sin dependencias de Expo para poder usarse en los tests;
 * la detección del idioma del dispositivo está en `i18n.ts`.
 */
import type { Gesture } from './types';

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

const es = {
  // Datos por defecto (se guardan en la configuración: el usuario puede cambiarlos)
  teamA: 'Local',
  teamB: 'Visitante',
  ruleNormal: 'Normal',
  ruleDouble: 'Punto doble',
  ruleThreeForOne: '3 seguidas = 1',
  ruleServeTwo: 'Saque tras 2',
  ruleServeOnly: 'Solo puntúa el saque',
  ruleStreakBonus: 'Racha con bonus',
  ruleFrom20: 'Desde 20-20',
  newRule: 'Nuevo modo',

  // Pantalla principal
  scoringMode: 'Modo de puntuación',
  menu: 'Menú',

  // Menú •••
  undo: 'Deshacer',
  resetPoints: 'Reiniciar puntos (suma 1 set al que va ganando)',
  newMatch: 'Nuevo partido',
  confirmNewMatch: 'Confirmar nuevo partido',
  confirmNewMatchHint: 'Toca otra vez para empezar un partido nuevo',
  switchSides: 'Cambiar lados',
  settings: 'Ajustes',

  // Selector de modo y nuevo modo
  createRule: '+ Nuevo modo',
  cancel: 'Cancelar',
  createAndUse: 'Crear y usar',
  close: 'Cerrar',
  closeList: 'Cerrar lista',

  // Editor de modo
  name: 'Nombre',
  ralliesToWin: 'Jugadas a ganar',
  pointsAwarded: 'Puntos que suma',
  consecutive: 'Seguidas',
  consecutiveHint: 'Si el rival gana una jugada, se pierde el progreso',
  once: 'Solo una vez',
  onceHint: 'Tras sumar, vuelve al modo por defecto',
  serveAfter: 'Jugadas para recuperar el saque',
  serveAfterHint: 'Las que tiene que ganar quien recibe para pasar a sacar',
  serveConsecutive: 'Seguidas para el saque',
  serveConsecutiveHint: 'Si el equipo que saca gana una jugada, el rival pierde lo acumulado',
  scoreOnServe: 'Solo puntúa quien saca',
  scoreOnServeHint: 'Si gana quien recibe, recupera el saque pero no suma. Toca un nombre para elegir quién empieza sacando.',
  streak: 'Bonus por racha',
  streakHint: 'Puntos extra al ganar varias jugadas seguidas',
  streakEvery: 'Jugadas seguidas',
  streakBonus: 'Puntos extra',
  rivalEffect: 'Efecto en el rival',
  rivalEffectHint: 'Qué le pasa al otro equipo cuando sumas',
  rivalNone: 'Nada',
  rivalMinus: 'Pierde puntos',
  rivalReset: 'Vuelve a 0',
  rivalMinusPoints: 'Puntos que pierde',
  startPoints: 'Marcador inicial',
  startPointsHint: 'Cada set empieza con estos puntos, también al elegir el modo',
  describeServeOnly: 'solo puntúa quien saca',
  describeStreak: (n: number, bonus: number) => `cada ${n} seguidas, +${bonus} extra`,
  describeRivalMinus: (n: number) => `rival −${n}`,
  describeRivalReset: 'rival a 0',
  describeStart: (a: number, b: number) => `empieza ${a}-${b}`,
  describeServe: (n: number, consecutive: boolean) => ` · saque tras ${n}${consecutive ? ' seguidas' : ''}`,
  describeRule: (rallies: number, points: number, consecutive: boolean, once: boolean) => {
    const plays = rallies === 1 ? '1 jugada' : `${rallies} jugadas${consecutive ? ' seguidas' : ''}`;
    return `${plays} → +${points} ${points === 1 ? 'punto' : 'puntos'}${once ? ' · una vez' : ''}`;
  },

  // Ajustes
  team: (n: number) => `Equipo ${n}`,
  background: 'Fondo',
  text: 'Texto',
  scoringModes: 'Modos de puntuación',
  scoringModesHelp: 'Cada modo define cuántas jugadas hay que ganar, cuántos puntos suma y sus reglas especiales (saque, racha, rival, marcador inicial). El primero es el modo por defecto.',
  defaultRule: 'Por defecto',
  ruleN: (n: number) => `Modo ${n}`,
  sets: 'Sets',
  showSets: 'Mostrar sets',
  resetPointsOnSet: 'Reiniciar puntos al sumar set',
  setEnd: 'Final de set',
  autoSets: 'Final de set automático',
  autoSetsOn: 'El set se suma solo al llegar a los puntos',
  autoSetsOff: 'Desactivado: los sets se suman a mano',
  pointsPerSet: 'Puntos para ganar el set',
  winByTwo: 'Ganar por 2 de diferencia',
  winByTwoOn: (tie: number) => `Con ${tie} iguales se sigue jugando`,
  winByTwoOff: 'Gana quien llegue primero',
  matchEnd: 'Final de partido',
  matchEndOn: 'Marca el ganador al llegar a los sets',
  matchEndOff: 'Desactivado: sin límite de sets',
  setsToWin: 'Sets para ganar',
  bestOf: (n: number) => `Al mejor de ${n} ${n === 1 ? 'set' : 'sets'}`,
  decidingSetPoints: 'Puntos del set decisivo',
  nthSet: (n: number) => `El ${n}º set`,
  display: 'Pantalla',
  showNames: 'Mostrar nombres',
  showServe: 'Marcar quién saca',
  showServeHint: 'El círculo de sets del equipo que saca se pinta en negativo. Toca un nombre para elegir quién saca.',
  chooseServe: (team: string) => `${team}: elegir saque`,
  setsLabel: (n: number, serving: boolean) => `Sets: ${n}${serving ? ', saca' : ''}`,
  haptics: 'Vibración',
  gestures: 'Gestos',
  gesturesHelp:
    'Elige qué hace cada gesto sobre el marcador de un equipo. Los modos de 1 jugada se aplican una sola vez ' +
    'sin cambiar el modo activo. El círculo de sets siempre suma al tocar y resta al deslizar hacia abajo.',
  gesture: {
    tap: { label: 'Tocar', hint: 'Un toque corto' },
    longPress: { label: 'Mantener pulsado', hint: 'Medio segundo sin mover el dedo' },
    swipeDown: { label: 'Deslizar hacia abajo', hint: 'Arrastrar el dedo hacia abajo' },
    swipeUp: { label: 'Deslizar hacia arriba', hint: 'Arrastrar el dedo hacia arriba' },
  } as Record<Gesture, { label: string; hint: string }>,
  actionPoint: 'Sumar',
  actionMinus: 'Restar 1',
  actionUndo: 'Deshacer',
  actionNone: 'Nada',
  warnNoMinus: 'Ningún gesto resta puntos. Puedes deshacer desde el menú •••.',
  warnTapNone: 'Tocar no hace nada: el marcador solo responderá a los otros gestos.',
  restoreDefaults: 'Restaurar ajustes por defecto',
  privacy: 'Política de privacidad',

  // Selector de color
  customizeColor: (label: string) => `Personalizar color ${label}`,
  colorPicker: 'Selector de color',
  hue: 'Tono',
  saturation: 'Saturación',
  lightness: 'Luz',
};

export type Strings = typeof es;

const en: Strings = {
  teamA: 'Home',
  teamB: 'Away',
  ruleNormal: 'Normal',
  ruleDouble: 'Double point',
  ruleThreeForOne: '3 in a row = 1',
  ruleServeTwo: 'Serve after 2',
  ruleServeOnly: 'Serve to score',
  ruleStreakBonus: 'Streak bonus',
  ruleFrom20: 'From 20-20',
  newRule: 'New mode',

  scoringMode: 'Scoring mode',
  menu: 'Menu',

  undo: 'Undo',
  resetPoints: 'Reset points (adds 1 set to the leading team)',
  newMatch: 'New match',
  confirmNewMatch: 'Confirm new match',
  confirmNewMatchHint: 'Tap again to start a new match',
  switchSides: 'Switch sides',
  settings: 'Settings',

  createRule: '+ New mode',
  cancel: 'Cancel',
  createAndUse: 'Create and use',
  close: 'Close',
  closeList: 'Close list',

  name: 'Name',
  ralliesToWin: 'Rallies to win',
  pointsAwarded: 'Points awarded',
  consecutive: 'In a row',
  consecutiveHint: 'If the opponent wins a rally, progress is lost',
  once: 'Only once',
  onceHint: 'After scoring, go back to the default mode',
  serveAfter: 'Rallies to win back the serve',
  serveAfterHint: 'Rallies the receiving team must win to start serving',
  serveConsecutive: 'In a row for the serve',
  serveConsecutiveHint: 'If the serving team wins a rally, the opponent loses their progress',
  scoreOnServe: 'Only the server scores',
  scoreOnServeHint: 'If the receiving team wins, it gets the serve but no point. Tap a name to choose who serves first.',
  streak: 'Streak bonus',
  streakHint: 'Extra points for winning several rallies in a row',
  streakEvery: 'Rallies in a row',
  streakBonus: 'Extra points',
  rivalEffect: 'Effect on the opponent',
  rivalEffectHint: 'What happens to the other team when you score',
  rivalNone: 'Nothing',
  rivalMinus: 'Loses points',
  rivalReset: 'Back to 0',
  rivalMinusPoints: 'Points lost',
  startPoints: 'Starting score',
  startPointsHint: 'Each set starts with these points, and so does choosing the mode',
  describeServeOnly: 'only the server scores',
  describeStreak: (n, bonus) => `every ${n} in a row, +${bonus} extra`,
  describeRivalMinus: (n) => `opponent −${n}`,
  describeRivalReset: 'opponent to 0',
  describeStart: (a, b) => `starts ${a}-${b}`,
  describeServe: (n, consecutive) => ` · serve after ${n}${consecutive ? ' in a row' : ''}`,
  describeRule: (rallies, points, consecutive, once) => {
    const plays = rallies === 1 ? '1 rally' : `${rallies} rallies${consecutive ? ' in a row' : ''}`;
    return `${plays} → +${points} ${points === 1 ? 'point' : 'points'}${once ? ' · once' : ''}`;
  },

  team: (n) => `Team ${n}`,
  background: 'Background',
  text: 'Text',
  scoringModes: 'Scoring modes',
  scoringModesHelp: 'Each mode sets how many rallies must be won, how many points they award and its special rules (serve, streak, opponent, starting score). The first one is the default mode.',
  defaultRule: 'Default',
  ruleN: (n) => `Mode ${n}`,
  sets: 'Sets',
  showSets: 'Show sets',
  resetPointsOnSet: 'Reset points when adding a set',
  setEnd: 'Set end',
  autoSets: 'Automatic set end',
  autoSetsOn: 'The set is added automatically at the target score',
  autoSetsOff: 'Off: sets are added by hand',
  pointsPerSet: 'Points to win the set',
  winByTwo: 'Win by 2',
  winByTwoOn: (tie) => `At ${tie}–${tie} play continues`,
  winByTwoOff: 'First to reach the target wins',
  matchEnd: 'Match end',
  matchEndOn: 'Marks the winner when the sets are reached',
  matchEndOff: 'Off: no set limit',
  setsToWin: 'Sets to win',
  bestOf: (n) => `Best of ${n} ${n === 1 ? 'set' : 'sets'}`,
  decidingSetPoints: 'Deciding set points',
  nthSet: (n) => `Set ${n}`,
  display: 'Display',
  showNames: 'Show names',
  showServe: 'Mark who serves',
  showServeHint: "The serving team's set circle is shown inverted. Tap a name to choose who serves.",
  chooseServe: (team) => `${team}: choose serve`,
  setsLabel: (n, serving) => `Sets: ${n}${serving ? ', serving' : ''}`,
  haptics: 'Vibration',
  gestures: 'Gestures',
  gesturesHelp:
    "Choose what each gesture does on a team's score. 1-rally modes are applied once " +
    'without changing the active mode. The set circle always adds on tap and subtracts on swipe down.',
  gesture: {
    tap: { label: 'Tap', hint: 'A short tap' },
    longPress: { label: 'Long press', hint: 'Half a second without moving your finger' },
    swipeDown: { label: 'Swipe down', hint: 'Drag your finger down' },
    swipeUp: { label: 'Swipe up', hint: 'Drag your finger up' },
  },
  actionPoint: 'Add',
  actionMinus: 'Subtract 1',
  actionUndo: 'Undo',
  actionNone: 'Nothing',
  warnNoMinus: 'No gesture subtracts points. You can undo from the ••• menu.',
  warnTapNone: 'Tap does nothing: the scoreboard will only respond to the other gestures.',
  restoreDefaults: 'Restore default settings',
  privacy: 'Privacy policy',

  customizeColor: (label) => `Customize ${label.toLowerCase()} color`,
  colorPicker: 'Color picker',
  hue: 'Hue',
  saturation: 'Saturation',
  lightness: 'Lightness',
};

export const STRINGS: Record<Lang, Strings> = { es, en };

/** Primer idioma soportado en la lista de preferencias del usuario; si no hay ninguno, inglés. */
export function pickLang(codes: (string | null | undefined)[]): Lang {
  for (const c of codes) {
    const code = c?.toLowerCase().split(/[-_]/)[0];
    if (code && (LANGS as string[]).includes(code)) return code as Lang;
  }
  return 'en';
}
