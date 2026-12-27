# Afshin Zanganeh: portfolio

**[afshin-zanganeh.github.io](https://afshin-zanganeh.github.io/)**

[![Dresden's old town on an evening by the Elbe, with a yellow tram on the bridge](preview.jpg)](https://afshin-zanganeh.github.io/)

My work as a frontend and full-stack engineer, illustrated with an evening in Dresden. The colours come from photos of the city: sandstone, copper green, brick, and lights on the Elbe.

## How it works

- **`art/draw.mjs`** is a small drawing kit: walls, windows, columns, domes, balustrades.
- **`art/city.mjs`** uses it to draw the landmarks, from the Frauenkirche to the Blue Wonder bridge.
- **`art/scenes.mjs`** puts them into the scenes next to each project.
- **`art/build.mjs`** writes everything into one HTML page as SVG. There are no libraries and no 3D.
- **`js/main.js`** runs the fireworks and the interactive parts, only while they are on screen.
- **`art/evening.css`** and **`art/styles.mjs`** hold the look: colours, type and cards.

Edit `art/page.html` and the styles, then rebuild. `index.html` and `style.css` are generated.

```bash
npm run build
python3 -m http.server 8000
```

## Accessibility

The content is plain HTML and readable without JavaScript. All motion can be paused, and it starts paused for visitors who prefer reduced motion.

The typefaces Schibsted Grotesk ([licence](fonts/OFL.txt)) and Yeseva One ([licence](fonts/OFL-Yeseva-One.txt)) are used under the SIL Open Font License. Logos come from [Simple Icons](https://simpleicons.org/).
