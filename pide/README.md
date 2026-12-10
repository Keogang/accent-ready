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

## Levels

| Level | Example |
|---|---|
| 1 palabra | Agua, Más, Ayuda, Galleta |
| 2 palabras | Más agua, Mi turno, Abre esto |
| 3 palabras | Quiero más agua, Ayúdame, por favor |
| 4 palabras | Quiero ir al baño, ¿Me ayudas, por favor? |
| ¡Mezcla! | All levels mixed |

Edit the `LEVELS` list near the top of the script in `index.html` to add or
change requests. Each request needs a Spanish phrase, an English gloss, and
an emoji picture.

## Notes

- Speech uses the device's built-in Spanish voice (Latin American voices
  first). If the device has no Spanish voice, the home screen shows a tip.
- Stars and settings (show English, auto-speak) are saved in the browser.
