# Afshin Zanganeh: portfolio

**[afshin-zanganeh.github.io](https://afshin-zanganeh.github.io/)**

Scroll to drive a tram across Dresden's Augustus Bridge. The ride starts at sunset, passes through the night and arrives in the morning. Every stop is a job, and every stop looks out on a real landmark, in the order you would see them from the river.

[![A yellow tram crosses the Augustus Bridge in front of Dresden's old town at sunset](preview.jpg)](https://afshin-zanganeh.github.io/)

## How it works

- **No images and no libraries.** The city is painted with the Canvas API when the page loads.
- **`js/paint.js`** is the drawing kit: walls, windows, domes, roofs, trees and lamps.
- **`js/dresden.js`** uses it to build the Frauenkirche, the Semperoper, the Zwinger, the bridge and the tram.
- **`js/scene.js`** puts them together in depth layers, with changing daylight, lit windows and a river that mirrors the picture above it.
- **`js/main.js`** connects scrolling to the tram and runs the network demo.

## Accessibility

All content is plain HTML and works without JavaScript. The stops can be reached with the keyboard or the arrow keys, the animation can be paused, and visitors who prefer reduced motion get a still scene.

## Run it locally

```bash
python3 -m http.server 8000
```

The Barlow typeface is used under the [SIL Open Font License](fonts/OFL.txt).
