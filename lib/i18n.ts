export type Locale = "en" | "es";

export const LANG_KEY = "bingo-2027-lang";

/** Visible label on the 5×5 free center. Not translated. */
export const FREE_CELL_LABEL = "2027";

export const DEFAULT_TITLES: Record<Locale, string> = {
  es: "Mi Bingo 2027",
  en: "My 2027 Bingo",
};

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "es";
}

export function detectLocale(
  language = typeof navigator !== "undefined" ? navigator.language : "en",
): Locale {
  return language.toLowerCase().startsWith("es") ? "es" : "en";
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LANG_KEY);
    return isLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function defaultTitle(locale: Locale): string {
  return DEFAULT_TITLES[locale];
}

export function isDefaultTitle(title: string): boolean {
  const trimmed = title.trim();
  return trimmed === DEFAULT_TITLES.es || trimmed === DEFAULT_TITLES.en;
}

export type Copy = {
  htmlLang: string;
  free: string;
  freeAria: string;
  cta: string;
  ctaCard: string;
  seeExample: string;
  github: string;
  starBannerAsk: string;
  starBannerCta: string;
  starBannerClose: string;
  heroTitle: string;
  heroLine1: string;
  heroLine2: string;
  heroSub: string;
  editLead: string;
  editCta: string;
  kofi: string;
  kofiSupport: string;
  madeWith: string;
  pills: string[];
  marks: string[];
  navHow: string;
  navWalls: string;
  statement: string[];
  splitTitle: string;
  splitRows: { title: string; body: string }[];
  bentoLabel: string;
  bento: { title: string; body: string }[];
  bottomCta: string;
  share: string;
  download: string;
  more: string;
  boardMenu: string;
  edit: string;
  mark: string;
  mode: string;
  random: string;
  look: string;
  grid: string;
  clear: string;
  language: string;
  markedOf: (n: number, total?: number) => string;
  filledOf: (n: number, total?: number) => string;
  markHint: string;
  bingo: string;
  lines: (n: number) => string;
  downloadWallpaper: string;
  downloadPhone: string;
  downloadDesktop: string;
  shareError: string;
  dismissShare: string;
  sharedBanner: string;
  makeMine: string;
  titleAria: string;
  nameAria: string;
  namePlaceholder: string;
  critterReroll: (label: string) => string;
  noEmpty: string;
  filledToast: (n: number) => string;
  undone: string;
  undo: string;
  cell: string;
  cellN: (n: number) => string;
  cellGoalAria: (n: number) => string;
  cellFilledAria: (n: number, text: string) => string;
  cellEmptyAria: (n: number) => string;
  goalPlaceholder: string;
  writeGoal: string;
  another: string;
  erase: string;
  lock: string;
  locked: string;
  unlock: string;
  shuffleGoal: string;
  next: string;
  done: string;
  emptyCell: string;
  close: string;
  clearTitle: string;
  clearBody: string;
  cancel: string;
  emptyBingo: string;
  shareTitle: string;
  shareBody: string;
  link: string;
  copyLink: string;
  linkCopied: string;
  copyByHand: string;
  downloadTitle: string;
  downloadBody: string;
  wallPhone: string;
  wallDesktop: string;
  wallPost: string;
  wallStory: string;
  wallpaperSaved: string;
  wallpaperSavedShare: string;
  wallpaperSavedDownloads: string;
  wallpaperFail: string;
  theme: string;
  letter: string;
  bgKind: string;
  bgRandom: string;
  bgLight: string;
  bgDark: string;
  bgVivid: string;
  boardColor: string;
  gridAria: string;
  emptyHint: string;
  previewAria: string;
  stickers: string;
  stickersNone: string;
  wallSize: string;
  packKawaii: string;
  packGroovy: string;
  stickerAdd: string;
  stickerMove: string;
  stickerRemove: string;
  stickerScale: string;
  stickerHint: string;
  stickerHintMobile: string;
  stickerEditor: string;
};

export const COPY: Record<Locale, Copy> = {
  es: {
    htmlLang: "es",
    free: FREE_CELL_LABEL,
    freeAria: "2027, casilla libre del centro",
    cta: "Crear mi bingo",
    ctaCard: "Crear mi bingo",
    seeExample: "Ver ejemplo",
    github: "GitHub",
    starBannerAsk: "¿Te gusta Bingo 2027?",
    starBannerCta: "Star en GitHub",
    starBannerClose: "Cerrar el aviso de GitHub",
    heroTitle: "Tu 2027 en un tablero de bingo",
    heroLine1: "Tu 2027 en un",
    heroLine2: "tablero de bingo",
    heroSub: "Un bingo para lo que sí quieres hacer este año, listo para ponerlo de fondo.",
    editLead: "Toca cualquier casilla para escribir y editar tu bingo",
    editCta: "Abrir el editor",
    kofi: "Ko-fi",
    kofiSupport: "Apóyame en Ko-fi",
    madeWith: "Hecho con ❤",
    pills: ["4×4 o 5×5", "Fondos fluidos", "Wallpapers", "Sin registro"],
    marks: [
      "4×4 y 5×5",
      "150+ ideas",
      "Degradados fluidos",
      "Fondos de pantalla",
      "Fondos de escritorio",
      "Historia 9:16",
      "Link para compartir",
      "Open source",
    ],
    navHow: "Cómo funciona",
    navWalls: "Wallpapers",
    statement: [
      "Elige una grilla 4×4 o 5×5,",
      "escribe tus metas o dale a aleatorio,",
      "vístela con un fondo fluido,",
      "y lleva tu 2027 en la pantalla.",
    ],
    splitTitle: "Tu año, ya en la pantalla.",
    splitRows: [
      {
        title: "4×4 o 5×5",
        body: "Tú eliges. El 4×4 respira más. El 5×5 guarda el centro libre.",
      },
      {
        title: "Aleatorio",
        body: "Las casillas vacías reciben una meta. Sin repetir.",
      },
      {
        title: "Fondos fluidos",
        body: "Aurora, Midnight, Océano. El acento se acomoda solo.",
      },
      {
        title: "Wallpapers",
        body: "Pantalla, escritorio, historia y post. Un PNG nítido.",
      },
    ],
    bentoLabel: "Qué incluye",
    bento: [
      {
        title: "150+ ideas aleatorias",
        body: "Aleatorio llena las casillas vacías con metas, sin repetir.",
      },
      {
        title: "Fondos fluidos tipo iPhone",
        body: "Aurora, Midnight, Océano y más. El acento se acomoda solo al fondo.",
      },
      {
        title: "Wallpapers listos",
        body: "Pantalla y escritorio en PNG nítido, a la resolución de la pantalla o más.",
      },
      {
        title: "Comparte con un link",
        body: "Sin cuentas. El otro ve tu bingo, no lo edita.",
      },
    ],
    bottomCta: "Empieza tu Bingo 2027 ahora",
    share: "Compartir",
    download: "Descargar",
    more: "Más",
    boardMenu: "Tablero",
    edit: "Editar",
    mark: "Marcar",
    mode: "Modo",
    random: "Aleatorio",
    look: "Apariencia",
    grid: "Grilla",
    clear: "Limpiar",
    language: "Idioma",
    markedOf: (n, total = 24) => `${n} de ${total} casillas marcadas`,
    filledOf: (n, total = 24) => `${n} de ${total} casillas con meta`,
    markHint: "Toca una casilla cuando la cumplas",
    bingo: "¡Bingo!",
    lines: (n) => `${n} líneas`,
    downloadWallpaper: "Descargar fondo",
    downloadPhone: "Descargar fondo de pantalla",
    downloadDesktop: "Descargar fondo de escritorio",
    shareError: "Este enlace no se pudo abrir. Empieza de cero o sigue con el tuyo.",
    dismissShare: "Quitar el enlace",
    sharedBanner: "Estás viendo un bingo compartido",
    makeMine: "Crea el tuyo",
    titleAria: "Título del bingo",
    nameAria: "Nombre o handle, opcional",
    namePlaceholder: "tu nombre o @handle",
    critterReroll: (label) => `Cambiar animal, ahora ${label}`,
    noEmpty: "No hay casillas vacías",
    filledToast: (n) => (n === 1 ? "Llené 1 casilla" : `Llené ${n} casillas`),
    undone: "Deshecho",
    undo: "Deshacer",
    cell: "Casilla",
    cellN: (n) => `Casilla ${n}`,
    cellGoalAria: (n) => `Meta de la casilla ${n}`,
    cellFilledAria: (n, text) => `Casilla ${n}: ${text}`,
    cellEmptyAria: (n) => `Casilla ${n}, vacía`,
    goalPlaceholder: "meta",
    writeGoal: "Escribe la meta",
    another: "Otra",
    erase: "Borrar",
    lock: "Fijar",
    locked: "Fija",
    unlock: "Quitar fijo",
    shuffleGoal: "Cambiar esta meta",
    next: "Siguiente",
    done: "Listo",
    emptyCell: "Casilla vacía",
    close: "Cerrar",
    clearTitle: "Borrar el bingo?",
    clearBody: "Se van las metas y lo marcado. El título se queda.",
    cancel: "Cancelar",
    emptyBingo: "Bingo vacío",
    shareTitle: "Compartir",
    shareBody: "Quien abra el enlace ve tu bingo. No se puede editar desde ahí.",
    link: "Enlace",
    copyLink: "Copiar enlace",
    linkCopied: "Link copiado",
    copyByHand: "Copia el enlace a mano",
    downloadTitle: "Descargar",
    downloadBody: "Elige el tamaño. Sale un PNG nítido.",
    wallPhone: "Pantalla",
    wallDesktop: "Escritorio",
    wallPost: "Post",
    wallStory: "Historia",
    wallpaperSaved: "Wallpaper descargado",
    wallpaperSavedShare: "Toca “Guardar imagen” para añadirlo a Fotos",
    wallpaperSavedDownloads: "Guardado en Descargas, lo ves en tu galería",
    wallpaperFail: "No se pudo descargar",
    stickers: "Stickers",
    stickersNone: "Sin stickers",
    wallSize: "Tamaño",
    packKawaii: "Kawaii",
    packGroovy: "Groovy",
    stickerAdd: "Poner sticker",
    stickerMove: "Mover sticker",
    stickerRemove: "Quitar sticker",
    stickerScale: "Cambiar tamaño",
    stickerHint:
      "Arrástralo. Pellizca o usa la esquina para el tamaño. Tira afuera o toca × para quitarlo.",
    stickerHintMobile: "Toca un sticker para moverlo en grande.",
    stickerEditor: "Editar stickers",
    theme: "Tema",
    letter: "Letra",
    bgKind: "Fondo",
    bgRandom: "Fondo aleatorio",
    bgLight: "Claro",
    bgDark: "Oscuro",
    bgVivid: "Vivo",
    boardColor: "Tablero",
    gridAria: "Bingo de metas",
    emptyHint: "vacía",
    previewAria: "Ejemplo de Bingo 2027",
  },
  en: {
    htmlLang: "en",
    free: FREE_CELL_LABEL,
    freeAria: "2027, free center square",
    cta: "Make my bingo",
    ctaCard: "Make my bingo card",
    seeExample: "See an example",
    github: "GitHub",
    starBannerAsk: "Enjoying Bingo 2027?",
    starBannerCta: "Star on GitHub",
    starBannerClose: "Dismiss GitHub banner",
    heroTitle: "Your 2027 on a bingo board",
    heroLine1: "Your 2027 on a",
    heroLine2: "bingo board",
    heroSub: "A bingo card for what you actually want this year, ready for your wallpaper.",
    editLead: "Tap any square to write your own goals",
    editCta: "Open the editor",
    kofi: "Ko-fi",
    kofiSupport: "Support me on Ko-fi",
    madeWith: "Made with ❤",
    pills: ["4×4 or 5×5", "Fluid backgrounds", "Wallpapers", "No sign-up"],
    marks: [
      "4×4 & 5×5",
      "150+ Ideas",
      "Fluid Gradients",
      "Phone Wallpaper",
      "Desktop Wallpaper",
      "Story 9:16",
      "Shareable Link",
      "Open Source",
    ],
    navHow: "How it works",
    navWalls: "Wallpapers",
    statement: [
      "Pick a 4×4 or 5×5 grid,",
      "drop in your goals or hit random,",
      "wrap it in a fluid gradient,",
      "and keep 2027 on your lock screen.",
    ],
    splitTitle: "Your year, already on the lock screen.",
    splitRows: [
      {
        title: "4×4 or 5×5",
        body: "You choose. 4×4 is airier. 5×5 keeps a free center.",
      },
      {
        title: "Random fill",
        body: "Empty squares get a goal. No repeats.",
      },
      {
        title: "Fluid backgrounds",
        body: "Aurora, Midnight, Ocean. The accent follows the scene.",
      },
      {
        title: "Wallpapers",
        body: "Phone, desktop, story, post. One sharp PNG.",
      },
    ],
    bentoLabel: "What’s in it",
    bento: [
      {
        title: "150+ random ideas",
        body: "Random fills empty squares with goals, no repeats.",
      },
      {
        title: "iPhone-style fluid backgrounds",
        body: "Aurora, Midnight, Ocean, and more. The accent follows the scene.",
      },
      {
        title: "Wallpapers, ready",
        body: "Phone and desktop as a sharp PNG, at screen resolution or higher.",
      },
      {
        title: "Share with a link",
        body: "No accounts. They see your bingo. They can’t edit it.",
      },
    ],
    bottomCta: "Start your 2027 Bingo now",
    share: "Share",
    download: "Download",
    more: "More",
    boardMenu: "Board",
    edit: "Edit",
    mark: "Mark",
    mode: "Mode",
    random: "Random",
    look: "Appearance",
    grid: "Grid",
    clear: "Clear",
    language: "Language",
    markedOf: (n, total = 24) => `${n} of ${total} squares marked`,
    filledOf: (n, total = 24) => `${n} of ${total} squares with a goal`,
    markHint: "Tap a square when you do it",
    bingo: "Bingo!",
    lines: (n) => `${n} lines`,
    downloadWallpaper: "Download wallpaper",
    downloadPhone: "Download wallpaper",
    downloadDesktop: "Download desktop wallpaper",
    shareError: "This link didn’t open. Start over or keep yours.",
    dismissShare: "Drop the link",
    sharedBanner: "You’re looking at a shared bingo",
    makeMine: "Make yours",
    titleAria: "Bingo title",
    nameAria: "Name or handle, optional",
    namePlaceholder: "your name or @handle",
    critterReroll: (label) => `Change animal, currently ${label}`,
    noEmpty: "No empty squares",
    filledToast: (n) => (n === 1 ? "Filled 1 square" : `Filled ${n} squares`),
    undone: "Undone",
    undo: "Undo",
    cell: "Square",
    cellN: (n) => `Square ${n}`,
    cellGoalAria: (n) => `Goal for square ${n}`,
    cellFilledAria: (n, text) => `Square ${n}: ${text}`,
    cellEmptyAria: (n) => `Square ${n}, empty`,
    goalPlaceholder: "goal",
    writeGoal: "Write the goal",
    another: "Another",
    erase: "Delete",
    lock: "Pin",
    locked: "Pinned",
    unlock: "Unpin",
    shuffleGoal: "Shuffle this goal",
    next: "Next",
    done: "Done",
    emptyCell: "Square cleared",
    close: "Close",
    clearTitle: "Clear the bingo?",
    clearBody: "Goals and marks go. The title stays.",
    cancel: "Cancel",
    emptyBingo: "Bingo cleared",
    shareTitle: "Share",
    shareBody: "Anyone with the link can see your bingo. They can’t edit it.",
    link: "Link",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    copyByHand: "Copy the link yourself",
    downloadTitle: "Download",
    downloadBody: "Pick a size. You get a sharp PNG.",
    wallPhone: "Phone",
    wallDesktop: "Desktop",
    wallPost: "Post",
    wallStory: "Story",
    wallpaperSaved: "Wallpaper saved",
    wallpaperSavedShare: "Tap “Save Image” to add it to Photos",
    wallpaperSavedDownloads: "Saved to Downloads. You'll see it in your gallery.",
    wallpaperFail: "Couldn’t download",
    stickers: "Stickers",
    stickersNone: "None",
    wallSize: "Size",
    packKawaii: "Kawaii",
    packGroovy: "Groovy",
    stickerAdd: "Add sticker",
    stickerMove: "Move sticker",
    stickerRemove: "Remove sticker",
    stickerScale: "Resize sticker",
    stickerHint:
      "Drag it. Pinch or use the corner to resize. Throw it off or tap × to remove.",
    stickerHintMobile: "Tap a sticker to place it on a bigger canvas.",
    stickerEditor: "Edit stickers",
    theme: "Theme",
    letter: "Typeface",
    bgKind: "Background",
    bgRandom: "Pick random background",
    bgLight: "Light",
    bgDark: "Dark",
    bgVivid: "Vivid",
    boardColor: "Board",
    gridAria: "Goals bingo",
    emptyHint: "empty",
    previewAria: "Bingo 2027 example",
  },
};
