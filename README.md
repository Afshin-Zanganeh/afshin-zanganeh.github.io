# Afshin Zanganeh: portfolio

**[afshin-zanganeh.github.io](https://afshin-zanganeh.github.io/)**

[![Dresden's old town drawn in porcelain blue, with a yellow tram on the bridge](preview.jpg)](https://afshin-zanganeh.github.io/)

My work as a frontend and full-stack engineer, illustrated with Dresden. The city is drawn like an architect's elevation, in the blue of Meissen porcelain.

## How it works

- **`art/draw.mjs`** is a small drawing kit: walls, windows, columns, domes, balustrades.
- **`art/city.mjs`** uses it to draw the landmarks, from the Frauenkirche to the Blue Wonder bridge.
- **`art/scenes.mjs`** puts them into the scenes next to each project.
- **`art/build.mjs`** writes everything into one HTML page as SVG. There are no libraries and no 3D.
- **`js/main.js`** runs the interactive parts, only while they are on screen.

Edit `art/page.html` and `art/page.css`, then rebuild. `index.html` and `style.css` are generated.

```bash
npm run build
python3 -m http.server 8000
```

## Accessibility

The content is plain HTML and readable without JavaScript. All motion can be paused, and it starts paused for visitors who prefer reduced motion. There is a night view.

The Schibsted Grotesk typeface is used under the [SIL Open Font License](fonts/OFL.txt). Logos come from [Simple Icons](https://simpleicons.org/).
