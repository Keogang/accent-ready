# ¡Pide! — Learn to ask in Spanish

A one-page app that teaches young children to make requests in Spanish,
from 1-word ("Agua") up to 4-word requests ("Quiero ir al parque").
Every success earns a star and a short reward animation.

Open `pide/index.html` in any modern browser (Chrome, Safari, or Edge). It
needs no install, build, or internet connection.

## How a round works

1. The app shows a picture and says the Spanish request aloud.
2. The child taps the word tiles in order to build the request. A wrong tile
   wobbles gently. After two misses, the right tile glows and the app says it
   (errorless learning; there is no "wrong" sound).
3. Alternatives: **🎤 ¡Dilo!** listens for the child to say it (Chrome and
   Safari support this), and **⭐ ¡Lo dijo!** lets an adult award the star
   when the child says it out loud.
4. A reward plays with Spanish praise ("¡Muy bien!", "¡Fantástico!"):
   - race cars zooming down a hilly track,
   - a slingshot flinging marbles into a bucket,
   - balls rolling down a flowery hill,
   - marbles zig-zagging down a marble run.

## Choosing what to practice

1. **How many words?** Pick 1, 2, 3, or 4 words, or **¡Mezcla!** for everything.
2. **¿Qué quieres pedir?** Pick the kind of request, or **¡Todas!** for every
   type at that length:

| Words | Request types |
|---|---|
| 1 | Cosas (Agua, Pelota) · Palabras clave (Más, Ayuda, Alto) · Cariño (Abrazo, Arriba) |
| 2 | Quiero ___ · Dame ___ · Más ___ · No ___ (No quiero, Todavía no) · Acciones (Mi turno, Otra vez) |
| 3 | Quiero más ___ · Quiero un/una ___ · Dame el/la ___ · No quiero ___ · ___, por favor · Acciones (Abre la puerta) |
| 4 | Quiero ___ (Quiero ir al parque) · Dame ___, por favor · No quiero ___ · Preguntas (¿Puedo ir al baño?) |

Refusals ("No quiero agua") show a red "no" sign over the picture.

3. **¿Qué premio quieres?** The child picks the prize for the session:
   🏎️ race cars, 🔵 marbles into a cup, ⚽ balls down the hill, or 🎯 the
   marble slingshot (or 🎲 ¡Sorpresa! for a mix). Tapping a prize starts the
   session, and every success plays that prize. The chosen prize shows next
   to the star count; the ⬅️ button goes back to pick a new type and prize.

To add or change requests, edit the `LEVELS` list near the top of the script
in `index.html`. Each type has a Spanish label, an English label, an icon,
and its requests as `[Spanish, English, picture]` rows (add `true` as a
fourth value to draw the "no" sign). Each request must have exactly the
number of words for its level.

## Notes

- Speech uses the device's built-in Spanish voice (Latin American voices
  first). If the device has no Spanish voice, the home screen shows a tip.
- Stars and settings (show English, auto-speak) are saved in the browser.
