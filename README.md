# Climate Action: how it works

An interactive website about UN Goal 13, climate action.

## Open it

- **Quick look:** double-click `index.html`.
- **While editing:** open this folder in VS Code, right-click `index.html` and choose **Open with Live Server**.

You need the internet for the 3D Earth, live world map and city weather.

## What each file does

| File | Job |
|---|---|
| `index.html` | The words, buttons and photos, in page order |
| `css/style.css` | How it looks: colours, sizes, layout |
| `images/` | The six photos |
| `js/01-data.js` | **Model.** Temperatures, cities, futures, pledges, and `state` |
| `js/02-text.js` | **View.** Helpers for text, colour and buttons |
| `js/03-scroll.js` | **Controller.** Turns scrolling into camera moves and animation |
| `js/04-sound.js` | A sound for each chapter |
| `js/05-choices.js` | City weather, 2100 choices, problem and solution, saved pledge |
| `js/06-honeycomb.js` | Honeycomb background |
| `js/07-lake.js` to `js/10-city.js` | Lake, forest, icebergs and city, drawn by the graphics card |
| `js/11-scenes.js` | Runs those four scenes |
| `js/12-tunnel.js` | Time tunnel |
| `js/13-chart.js` | Data animation, one mark per year |
| `js/14-live.js` | Live world map: sun and wind in 16 cities |
| `js/15-earth.js` | The Earth, using Three.js |
| `js/16-start.js` | Starts everything. Must load last |

The files load in number order because later ones use things made in earlier ones.

## Learn these four ideas first

**1. `state` remembers what's happening** (`01-data.js`)
It holds things like the current year and which future you chose. Other files read `state` to decide what to draw.

**2. Scrolling drives everything** (`03-scroll.js`, find `onScroll`)
Each scroll works out `p`, which chapter you're in. `p = 1.5` means halfway between chapters 1 and 2. The code uses `p` to place the camera and fade scenes in and out.

**3. Live data arrives in steps** (`14-live.js`)
1. `loadWorld` shows "Fetching live data…"
2. `fetchWorld` asks the API for numbers, using `fetch()` and `await`
3. The answer becomes a tidy object called `world` (the model)
4. `showWorld` puts it on the page (the view)
5. If it fails, the page uses a real saved reading and says so

**4. A function redraws the picture many times a second** (`15-earth.js`, find `frame`)
Each time, things move a tiny bit, which looks like animation. `requestAnimationFrame` asks the browser to run it again.

## Change these yourself

Save after each one and check it still works. Write down what you changed and why.

| Try this | Where |
|---|---|
| Add a city that matters to you | `01-data.js`, find `CITIES` (name, latitude, longitude) |
| Write your own pledges | `01-data.js`, find `PLEDGES` |
| Change the orange | `css/style.css`, find `--hot` (some scenes set their own orange in their files) |
| Add a year to the tunnel, with a source | `12-tunnel.js`, find `GATES` |
| Add a city to the live world map (also add a reading to `SAVED`) | `14-live.js`, find `PLACES16` |

## Questions a tutor might ask

Try answering out loud, then check the file.

1. What does `state` do, and why keep it in one place? (`01-data.js`)
2. What does `await` wait for? (`14-live.js`)
3. What happens if the live data fails? (`14-live.js`)
4. How does the page know which chapter you're in? (`03-scroll.js`)
5. Where is Three.js used, and what happens if it can't load? (`15-earth.js`)
6. Why does the site compare decades instead of today's weather? (`05-choices.js`)
7. How does the pledge stay saved after closing the page? (`05-choices.js`)
8. What did AI write, what did you decide, and what did you change?

## Credits

The code was written with AI assistance (Claude). Data, photo and library credits are in the Sources section of the site.
