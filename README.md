# Bingo 2027

Arma un bingo de metas 4×4 o 5×5, márcalo durante el año, compártelo y descárgalo de fondo.

[![En vivo](https://img.shields.io/badge/en_vivo-bingo--2027--seven.vercel.app-1C1916?style=flat-square)](https://bingo-2027-seven.vercel.app)

En 5×5 la casilla del centro es Libre. En 4×4 las 16 son tuyas. Las escribes tú, o las llena Aleatorio.

La portada está en [/](https://bingo-2027-seven.vercel.app). El editor está en [/crear](https://bingo-2027-seven.vercel.app/crear). Un enlace compartido (`#b=` o `?b=`) abre el bingo directo, sin pasar por la portada.

English and Spanish. If the browser starts with `es`, you get Spanish. Everyone else gets English, ready for Product Hunt. Switch with **EN / ES** in the nav or the `⋯` menu. Random fills goals in the language you are using.

<p align="center">
  <img src="docs/landing.jpg" alt="Portada de Bingo 2027" width="920">
</p>

<p align="center">
  <img src="docs/mobile.jpg" alt="Bingo 5×5 en el celular" width="280">
  &nbsp;
  <img src="docs/mobile-4x4.jpg" alt="Bingo 4×4 en el celular" width="280">
  &nbsp;
  <img src="docs/landing-mobile.jpg" alt="Portada en el celular" width="280">
</p>

## Fondos

Sólidos, degradados y fluidos. Rosa, Celeste, Lavanda y Durazno van primero. Aurora un índigo frío, Midnight un violeta, Océano un teal. Libre se ve de vidrio, no de naranja plano. Si eliges una paleta a mano, esa gana.

<p align="center">
  <img src="docs/bg-aurora.jpg" alt="Fondo fluido aurora" width="440">
  &nbsp;
  <img src="docs/bg-noche.jpg" alt="Fondo fluido midnight" width="440">
</p>

## Wallpaper

PNG nítido en cuatro tamaños: celular, escritorio, post e historia.

<p align="center">
  <img src="docs/bingo-2027-post.png" alt="Wallpaper cuadrado" width="360">
  &nbsp;
  <img src="docs/bingo-2027-celular.png" alt="Wallpaper de celular" width="200">
</p>

## Qué hace

- Portada aérea con brillo de borde butter-mint y dos bingos de muestra, editor en `/crear`
- Inglés y español, con detector de idioma y palanca EN / ES
- Grilla 4×4 o 5×5. El 5×5 guarda el centro Libre
- Título (por defecto “Mi Bingo 2027”) y nombre o handle opcional
- Menú `⋯`: grilla, Editar / Marcar, Aleatorio, Rellenar todo, Apariencia y Limpiar
- Aleatorio llena solo las casillas vacías, sin repetir, con ~150 metas en español
- En el celular, cada casilla se edita en una hoja, sin tapar el tablero
- Limpiar, con confirmación y deshacer
- Modo Marcar para ir tachando el año, y resalta las líneas de bingo
- Paletas pastel (Rosa, Celeste, Lavanda, Durazno) más Aurora, Midnight y Océano. Cinco letras sans, Bricolage por defecto
- Se guarda en este navegador
- Enlace para compartir: el otro ve el bingo, no lo edita
- Wallpaper en PNG: celular, escritorio, post e historia

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

No hay backend ni secretos. Todo vive en el cliente. La producción está en [bingo-2027-seven.vercel.app](https://bingo-2027-seven.vercel.app).

## Stack

Next.js (App Router), TypeScript, Tailwind, Zustand, Base UI, Sonner, lz-string.

## Licencia

MIT.
