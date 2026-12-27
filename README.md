# Afshin Zanganeh: portfolio

**[afshin-zanganeh.github.io](https://afshin-zanganeh.github.io/)**

[![A yellow tram crosses a bridge in front of the Dresden Frauenkirche and a large yellow moon](preview.jpg)](https://afshin-zanganeh.github.io/)

A tram ride through my work as a frontend and full-stack engineer. Scroll to drive. Every stop is a job or a project, every building is a Dresden landmark, and the ride goes from night to morning.

## How it works

- **`art/stops.mjs`** is the route: the text of every stop.
- **`art/city.mjs`** draws the landmarks, the bridge and the tram. **`art/props.mjs`** draws the object at each stop.
- **`art/build.mjs`** writes everything into `index.html` and `tiles.css`.
- **`js/ride.js`** turns the scroll position into the tram's position. There are no libraries.

```bash
npm run build
python3 -m http.server 8000
```

## Accessibility

The text is plain HTML and readable without JavaScript. The ride works with the keyboard: arrow keys move between stops, and Tab brings the right stop into view. Animation can be paused, and it starts paused for visitors who prefer reduced motion.

The typeface is Barlow ([licence](fonts/OFL.txt)), under the SIL Open Font License. Logos come from [Simple Icons](https://simpleicons.org/).
