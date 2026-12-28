# Bingo 2027

Arma un bingo de metas 5×5, márcalo durante el año, compártelo y descárgalo de fondo.

[![En vivo](https://img.shields.io/badge/en_vivo-bingo--2027--seven.vercel.app-1C1916?style=flat-square)](https://bingo-2027-seven.vercel.app)

La casilla del centro es Libre. Las otras 24 las escribes tú, o las llena Aleatorio.

La portada está en [/](https://bingo-2027-seven.vercel.app). El editor está en [/crear](https://bingo-2027-seven.vercel.app/crear). Un enlace compartido (`#b=` o `?b=`) abre el bingo directo, sin pasar por la portada.

English and Spanish. If the browser starts with `es`, you get Spanish. Everyone else gets English, ready for Product Hunt. Switch with **EN / ES** in the nav or the `⋯` menu. Random fills goals in the language you are using.

<p align="center">
  <img src="docs/desktop.jpg" alt="Bingo 2027 en escritorio" width="920">
</p>

<p align="center">
  <img src="docs/mobile.jpg" alt="Bingo 2027 en el celular" width="280">
  &nbsp;
  <img src="docs/shared.jpg" alt="Editor de casilla en el celular" width="280">
</p>

## Fondos

Sólidos, degradados y fluidos. Cada fondo trae un acento que le queda: Aurora un índigo frío, Midnight un violeta, Océano un teal. Libre se ve de vidrio, no de naranja plano. Si eliges una paleta a mano, esa gana.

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

- Portada para Product Hunt, editor en `/crear`
- Inglés y español, con detector de idioma y palanca EN / ES
- Grilla 5×5, centro fijo con estrella y Libre
- Título (por defecto “Mi Bingo 2027”) y nombre o handle opcional
- Menú `⋯`: Editar / Marcar, Aleatorio, Rellenar todo, Apariencia y Limpiar
- Aleatorio llena solo las casillas vacías, sin repetir, con ~150 metas en español
- En el celular, cada casilla se edita en una hoja, sin tapar el tablero
- Limpiar, con confirmación y deshacer
- Modo Marcar para ir tachando el año, y resalta las líneas de bingo
- Seis paletas, cuatro letras sans (Clara, Jakarta, Grotesk, Mono)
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
