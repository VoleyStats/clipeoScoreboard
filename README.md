# Clipeo Scoreboard

Marcador de voleibol minimalista y multiplataforma (iOS, Android y Web) hecho con Expo / React Native.

La pantalla principal son solo los números, a pantalla completa. En horizontal los equipos se ven lado a lado; en vertical, uno encima de otro.
## Compatibilidad

| | Mínimo | Por qué |
| --- | --- | --- |
| iOS / iPadOS | 15.1 (iPhone 6s, 7 y SE de 1.ª generación en adelante) | Mínimo de Expo SDK 55 / React Native 0.83 |
| Android | 7.0 (API 24), 32 y 64 bits | Igual en SDK 55 y posteriores |

**El proyecto se queda en Expo SDK 55 a propósito: no subir a SDK 56 o posterior**, porque exige iOS 16.4. Todo dispositivo con iOS 14 puede actualizarse a iOS 15. `eas.json` fija la imagen `sdk-55` (Xcode 26.2), porque una app hecha con el SDK de iOS 27 necesita el ciclo de vida por escenas, que llega en SDK posteriores. Desde abril de 2027 Apple exigirá el SDK de iOS 27 para subir versiones nuevas ([requisitos](https://developer.apple.com/app-store/submitting/)), aunque seguirá admitiendo iOS 15 como mínimo. Para entonces habrá que elegir: adaptar SDK 55 a Xcode 27 (ciclo de vida por escenas y pequeños parches en dependencias) o subir a SDK 58+ y exigir iOS 16.4.

Comprueba los cambios de interfaz también a 320 × 568 (iPhone SE), en vertical y en horizontal.

## Gestos

Cada gesto sobre el marcador de un equipo tiene una acción configurable (Ajustes → Gestos):

| Gesto | Por defecto | Acciones posibles |
|---|---|---|
| Tocar | Sumar (modo activo) | Sumar · cualquier modo de 1 jugada · Restar 1 · Deshacer · Nada |
| Mantener pulsado | Punto doble (+2) | ídem |
| Deslizar hacia abajo | Restar 1 | ídem |
| Deslizar hacia arriba | Nada | ídem |

- **Modo de 1 jugada** (p. ej. «Punto doble»): se aplica una vez sin cambiar el modo activo. Cuenta como una sola jugada: con modos de progreso («3 seguidas = 1») no suma progreso y sí rompe la racha del rival.
- **Deshacer**: revierte el último cambio, sea cual sea (punto, set, cambio de lado…). También está en el menú •••.
- El círculo de sets siempre suma al tocar y resta al deslizar hacia abajo.

### Saque

El círculo de sets del equipo que saca se pinta en negativo (fondo del color del texto y número del color de fondo; si los sets están ocultos, un punto junto al nombre). Quien gana la jugada pasa a sacar; **tocar el nombre** de un equipo lo elige a mano. Se puede desactivar en Ajustes → Pantalla.

Cada modo puede pedir varias jugadas para **recuperar el saque** (por ejemplo «Saque tras 2»): los puntos se suman en cada jugada, pero el equipo que recibe tiene que ganar N jugadas (seguidas o acumuladas) para pasar a sacar. Su progreso se ve en los puntos bajo su número.

Por qué gestos → acciones y no gestos dentro de cada modo: un modo define cuánto vale una jugada y un gesto cómo se marca; así restar y deshacer también son configurables, dos modos no compiten por el mismo gesto y todo se ajusta en un solo sitio. El doble toque se descartó porque obligaría a retrasar cada toque normal para distinguirlo.

Abajo en el centro:
- **Píldora de modo**: elige el modo de puntuación activo o crea uno nuevo (**+ Nuevo modo**).
- **•••**: fila de iconos:
  - ↶ **Deshacer** el último cambio.
  - ↻ **Reiniciar puntos**: suma 1 set al equipo que va ganando y pone los puntos a 0 (si hay empate, solo reinicia).
  - 🗑 **Nuevo partido**: puntos y sets a 0 (segundo toque para confirmar).
  - ⇄ **Cambiar lados**.
  - ⚙ **Ajustes** (popup).

## Modos de puntuación

Cada modo se define como «ganar **N** jugadas → sumar **M** puntos», con dos opciones:

- **Seguidas**: si el rival gana una jugada, se pierde el progreso.
- **Solo una vez**: tras sumar, vuelve a la jugada por defecto (útil para «este punto vale doble»).

Ejemplos incluidos (todos editables):

| Modo | N | M | Seguidas | Una vez |
|---|---|---|---|---|
| Normal (por defecto) | 1 | 1 | – | – |
| Punto doble | 1 | 2 | – | sí |
| 3 seguidas = 1 | 3 | 1 | sí | no |
| Saque tras 2 | 1 | 1 | — | no (y el saque cambia tras 2 jugadas seguidas) |

Además, cada modo puede combinar estas opciones (también al crear uno nuevo):

| Opción | Qué hace | Modo incluido |
|---|---|---|
| Jugadas para recuperar el saque | Quien recibe tiene que ganar varias para pasar a sacar | Saque tras 2 |
| Solo puntúa quien saca | Si gana quien recibe, recupera el saque pero no suma | Solo puntúa el saque |
| Bonus por racha | Puntos extra cada X jugadas seguidas | Racha con bonus (+1 cada 3) |
| Efecto en el rival | Al sumar, el rival pierde puntos o vuelve a 0 | – |
| Marcador inicial | Cada set empieza con esos puntos; elegir el modo también los pone (se puede deshacer) | Desde 20-20 |

En «Solo puntúa quien saca», la primera jugada puntúa si nadie ha elegido el saque, y quién saca se marca siempre aunque el ajuste esté desactivado.

Bajo el número aparecen puntos con el progreso de cada equipo: jugadas para sumar (N > 1), racha hacia el bonus o jugadas para recuperar el saque, en ese orden de prioridad.

Los modos se guardan en el dispositivo. Para que quien actualiza reciba un modo incluido nuevo hay que añadirlo a `defaultRules`, subir `MODES_VERSION` y apuntarlo en `MODES_ADDED` (`src/logic.ts`): se añade una sola vez.

## Ajustes

- Nombre, color de fondo y color de texto de cada equipo: cualquier color (selector de tono / saturación / luz, código hex o colores rápidos).
- Modos de puntuación: editar, añadir y borrar.
- Mostrar/ocultar nombres y sets, vibración.
- **Final de set** (desactivado por defecto): al activarlo, el set se suma solo al llegar a los puntos elegidos (15 / 21 / 25 o cualquier otro) y, opcionalmente, con 2 de diferencia.
- **Final de partido** (desactivado por defecto): al activarlo se eligen los sets para ganar (al mejor de N), se marca el ganador con 🏆 y, si el final de set es automático, los puntos del set decisivo.

Todo se guarda en el dispositivo; la pantalla no se apaga mientras el marcador está abierto.

## Idiomas

Español e inglés, según el idioma del dispositivo (en iOS también se puede elegir por app en Ajustes). Si el dispositivo no está en ninguno de los dos, inglés. Los textos están en `src/strings.ts` (los dos idiomas deben tener las mismas claves: lo comprueban los tests) y el idioma se elige en `src/i18n.ts`. Los nombres de equipos y modos por defecto se crean en el idioma del dispositivo y luego son editables.

## Animaciones

Con [Reanimated](https://docs.swmansion.com/react-native-reanimated/) (iOS, Android y web con el mismo código; las animaciones corren en el hilo de UI y respetan el ajuste de «reducir movimiento» del sistema). Tokens en `src/motion.ts`.

- **Número**: rueda hacia arriba al sumar y hacia abajo al restar (`src/components/AnimatedNumber.tsx`).
- **Toque**: destello breve sobre la mitad del equipo.
- **Sets**: el círculo late al cambiar; los puntos de progreso se rellenan con un rebote.
- **Colores**: transición suave del color de fondo.
- **Cambio de lados**: las dos mitades se encogen como tarjetas y se cruzan en sentidos opuestos, una por encima de la otra.
- **Jugada especial**: «+2» flotante y destello más intenso al mantener pulsado.
- **Menús y ventanas**: entrada con un leve escalado; los iconos del menú, escalonados.

## Identidad visual

Colores y tipografías de [clipeostats.com](https://clipeostats.com) (`src/theme.ts`):

| Token | Color | Uso |
|---|---|---|
| ink-950 | `#070A12` | Fondo de menús y popups |
| card | `#0F1524` | Tarjetas |
| brand-500 | `#3D6BFF` | Botones primarios |
| brand-400 | `#6E93FF` | Enlaces / acciones secundarias |
| volt-400 | `#CBFB45` | Modo especial activo, selección |
| slate-200 / 400 | `#E2E8F0` / `#94A3B8` | Texto / texto secundario |

La paleta se aplica a la interfaz (menús, popups, botones); los colores de los equipos son libres.

Tipografías: **Space Grotesk** (números y títulos) e **Inter** (interfaz).

### Icono

El marcador partido en dos con la mitad del equipo que puntúa en azul. Fuentes SVG en `assets/brand/`.

| Recurso | Claro | Oscuro |
|---|---|---|
| Icono iOS (`ios.icon`) | `icon.png` | `icon-dark.png` (+ `icon-tinted.png`) |
| Icono Android adaptativo | `android-icon-foreground.png` sobre `#E1E1E1` | `android-icon-monochrome.png` (iconos temáticos) |
| Splash (`expo-splash-screen`) | `splash-icon.png` sobre `#E1E1E1` | `splash-icon-dark.png` sobre `#111919` |
| Web | `favicon.png` y logo en la pantalla de carga | logo oscuro si el sistema está en modo oscuro |

## Desarrollo

```bash
npm install
npm start          # Expo: abre en Expo Go (iOS/Android) o pulsa "w" para web
npm run web        # directamente en el navegador
npm test           # tests de la lógica del marcador
npm run typecheck
npm run build:web  # exporta la web estática a dist/ (Vercel usa este comando: vercel.json) (y mueve las fuentes fuera de node_modules,
                   # que Vercel no sube)
```

Builds nativos para tiendas: `npx eas-cli@latest build -p ios|android`.

## Publicar en las tiendas

Guía paso a paso, textos de las fichas (ES/EN), capturas, gráficos y respuestas a los cuestionarios en [`store/README.md`](store/README.md).

- Builds y envío con EAS (`eas.json`): perfiles `development`, `preview` (APK / build interna) y `production`.
- Política de privacidad: `public/privacy.html`, publicada en https://scoreboard.clipeostats.com/privacy junto a la web (`?lang=es` / `?lang=en`; sin parámetro, el idioma del navegador). La app la abre desde Ajustes en su idioma.
- Capturas y gráficos (ES / EN, incluidos header y search result del App Store): `npm run build:web && npm run store:assets` (requiere Playwright).

## Estructura

```
App.tsx                      pantalla principal
src/logic.ts                 reglas del marcador y del saque (funciones puras, testeadas)
src/layout.ts                colocación según el espacio disponible y las zonas seguras (testeada)
src/types.ts                 tipos
src/storage.ts               persistencia (AsyncStorage)
src/useTapSwipe.ts           gesto tap / deslizar hacia abajo
src/components/TeamPanel.tsx mitad de pantalla de cada equipo
src/components/MainMenu.tsx   menú de iconos •••
src/theme.ts                 paleta y tipografías de Clipeo
src/strings.ts               textos de la interfaz (ES / EN)
src/i18n.ts                  idioma del dispositivo y configuración por defecto traducida
src/components/RulePicker.tsx selector de modo
src/components/NewRuleModal.tsx popup para crear un modo
src/components/RuleEditor.tsx campos de un modo
src/components/SettingsModal.tsx popup de ajustes
src/components/Popup.tsx     ventana emergente reutilizable
tests/logic.test.ts          tests
```
