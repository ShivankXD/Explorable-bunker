<p align="center">
  <img src="media/gallery/header.svg" width="100%" alt="Explorable Bunker • B-03 • A WebGL experience by ShivankXD">
</p>

<p align="center">
  <a href="https://shivankxd.github.io/Explorable-bunker/"><img width="43%" src="media/gallery/play.svg" alt="Play in browser"></a>
  &nbsp;
  <a href="https://shivankxd.github.io/Explorable-bunker/tour/"><img width="43%" src="media/gallery/film.svg" alt="Watch in 1080p at 60 FPS"></a>
</p>

[![The starting view of shelter B-03, rendered in the browser](media/gallery/shelter.jpg)](media/screenshots/shelter.jpg)

<p align="center">
  <a href="https://shivankxd.github.io/Explorable-bunker/"><b>Enter the shelter</b></a> ·
  <a href="https://shivankxd.github.io/Explorable-bunker/tour/">Watch the 85-second tour</a> ·
  <a href="https://github.com/ShivankXD/Explorable-bunker/raw/refs/heads/main/media/Explorable-Bunker-1080p.mp4">Download MP4</a> ·
  <a href="media/screenshots">14 images in 4K</a>
</p>

I wanted to know what it would feel like to step inside a single picture of an underground shelter. **B-03** is my answer. You can walk the perimeter, crouch beside the bunks, read the papers on the desk and turn around to see the part of the room the picture never showed.

**A project by [ShivankXD](https://github.com/ShivankXD).** I used **GPT 6.3 Astra** to help build the 3D environment, implement the browser experience and produce the walkthrough.

## The room is still running

[![Animated recording of the radio meter, clock hands and fan blades](media/gallery/mechanisms.gif)](https://shivankxd.github.io/Explorable-bunker/tour/#t=15)

Start at the lantern. Watch the radio needle move under the cyan digits, then follow the floor grate to the desk. Above the steel hatch, the fans turn behind fixed guards. The clock on the right shows your local time as you play.

| Jump into the film | What to look for |
| --- | --- |
| [00:09 · Lantern](https://shivankxd.github.io/Explorable-bunker/tour/#t=9) | A flickering flame behind glass and crossed wire |
| [00:15 · Field radio](https://shivankxd.github.io/Explorable-bunker/tour/#t=15) | The moving tuning needle and signal meter |
| [00:22 · Sleeping quarters](https://shivankxd.github.io/Explorable-bunker/tour/#t=22) | Folded blankets, bags and cases beneath the bunks |
| [00:36 · Monitor](https://shivankxd.github.io/Explorable-bunker/tour/#t=36) | A rotating sweep across the desk display |
| [00:50 · Wall clock](https://shivankxd.github.io/Explorable-bunker/tour/#t=50) | The red second hand crossing the dial |
| [00:57 · Ventilation](https://shivankxd.github.io/Explorable-bunker/tour/#t=57) | Turning blades, concentric guards and worn steel |
| [01:12 · Reverse view](https://shivankxd.github.io/Explorable-bunker/tour/#t=72) | The lockers and service wall behind the starting camera |

## Controls

**On a phone**, turn sideways and tap **Tap to explore**. Drag on the left to walk and swipe on the right to look. Tap Crouch or Zoom to toggle them. Reset returns you to the entrance. If a messaging app blocks 3D graphics, open the link in Safari or Chrome.
 
**On desktop**, use a browser with WebGL 2 and hardware acceleration. Click the scene to capture the mouse and start the sound. The room is open for free exploration. The doors stay closed.

| Input | Action | Input | Action |
| --- | --- | --- | --- |
| **W A S D** | Walk | **Mouse** or **arrows** | Look around |
| **Shift** | Move faster | **C** | Toggle crouch |
| **Hold right click** | Inspect | **R** | Return to the opening shot |
| **Q** | Change quality | **F** | Show FPS and render size |
| **M** | Mute or unmute | **Esc** | Release the mouse |

## Field photographs

Select a frame for the **3840 × 2160** browser capture.

| Sleeping quarters | Map desk |
| :---: | :---: |
| [![Bunks](media/gallery/bunks.jpg)](media/screenshots/bunks.jpg) | [![Map desk](media/gallery/desk.jpg)](media/screenshots/desk.jpg) |
| **Oil lantern** | **Field radio** |
| [![Lantern](media/gallery/lantern.jpg)](media/screenshots/lantern.jpg) | [![Radio](media/gallery/radio.jpg)](media/screenshots/radio.jpg) |
| **Wall clock** | **Ventilation fan** |
| [![Clock](media/gallery/clock.jpg)](media/screenshots/clock.jpg) | [![Fan](media/gallery/fan.jpg)](media/screenshots/fan.jpg) |
| **Kitchen** | **Reverse angle** |
| [![Kitchen](media/gallery/kitchen.jpg)](media/screenshots/kitchen.jpg) | [![Reverse](media/gallery/reverse.jpg)](media/screenshots/reverse.jpg) |

[See all 14 high-resolution captures →](media/screenshots)

## How it works

The room uses Three.js, TypeScript and WebGL 2. I matched the camera to landmarks in the reference, then built out the unseen geometry. Blender-generated fabric meshes give the bedding its folds. An offline Embree lighting pass stores soft shadows and indirect lighting, while the browser handles the changing reflections, normal detail and moving parts.

The film uses the same WebGL scene with a scripted camera, a fixed starting time for the clock and an original stereo soundtrack. Its **60 FPS** is the recording rate. Gameplay speed depends on your hardware and settings.

<details>
<summary><b>Run locally or rebuild the room</b></summary>

With Node.js 22 installed, download the repository and open **Play B-03.cmd** on Windows. You can also serve the included production build on any desktop platform.

```sh
git clone https://github.com/ShivankXD/Explorable-bunker.git
cd Explorable-bunker
npm start
```

Open [localhost on port 5183](http://127.0.0.1:5183/). For development, run `npm ci` and `npm run dev`. The [build notes](docs/BUILD.md) cover geometry, lighting, browser testing and recording.

</details>

## Credit and reuse

**Explorable Bunker by ShivankXD** · https://github.com/ShivankXD/Explorable-bunker

Keep this credit visible when sharing or publishing covered work, including modified versions, screenshots and videos. Retain the [attribution license](LICENSE) in source and build distributions. See [asset credits](CREDITS.txt) for third-party materials and their separate terms.


