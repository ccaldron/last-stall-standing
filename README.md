# LAST STALL STANDING

A deeply stupid WebXR game for Meta Quest 3. About 6 minutes a run, hard-capped under 10.

You ate gas-station sushi at a desert music festival. The porta-potty door just fell off.
40,000 people are watching. Defend what's left of your dignity with plunger launchers and
a weaponized fart while a narrator insults you.

## Enemies

- **Turdlings** - they came back
- **Influencers** - floating phones that livestream you
- **Desert seagulls** - don't think about it
- **Trash pandas** - here for your last square of toilet paper
- **The HOA** - a sentient violation notice ($400 fine for unapproved pooping)
- **Lord Skidmark the Unwiped** - final boss

## Controls

| | VR (Quest 3) | Flat screen |
|---|---|---|
| Plungers | Hold either trigger and aim | Hold click / tap |
| Fart bomb (12s cooldown) | Grip, or A / B / X / Y | Space, F, or the button |

Sit down to play. You know why. The fallen door at your feet shows your dignity and fart-bomb status.

## Play it

WebXR needs HTTPS, so host it with GitHub Pages:

1. Repo **Settings -> Pages -> Deploy from a branch -> `main` / root**.
2. Open `https://<user>.github.io/<repo>/` in the Quest Browser and press **ENTER VR**.

No build step. `index.html` + `game.js`, three.js loaded from a CDN. All sound is synthesized in the browser.
