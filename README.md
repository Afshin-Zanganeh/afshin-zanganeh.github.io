# Afshin Zanganeh: portfolio

**[afshin-zanganeh.github.io](https://afshin-zanganeh.github.io/)**

[![A yellow tram on the Augustus Bridge in Dresden, with the Frauenkirche behind it](preview.jpg)](https://afshin-zanganeh.github.io/)

My work as a frontend and full-stack engineer, introduced by a tram ride through a 3D model of Dresden.

## How it works

- **`js/city.js`** builds the old town in code with three.js: the Frauenkirche, the cathedral, the Semperoper, the Zwinger, the Yenidze, two bridges and a few hundred town houses. No 3D files are loaded.
- **`js/world.js`** adds the trams, the river, the time of day and the camera that follows the page.
- **`js/visuals.js`** runs the small illustrations next to each project. They only run while they are on screen.
- **`js/main.js`** connects everything to scrolling.

## Accessibility

The content is plain HTML and works without JavaScript or WebGL. All motion can be paused, and visitors who prefer reduced motion get a still scene.

## Develop

```bash
npm install
npm run build
python3 -m http.server 8000
```

The Schibsted Grotesk typeface is used under the [SIL Open Font License](fonts/OFL.txt). Logos come from [Simple Icons](https://simpleicons.org/).
