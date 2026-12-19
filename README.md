# MeowMemo Live

[**Open MeowMemo Live**](https://ahmadfadli07.github.io/meowmemo-live/) · [Privacy](PRIVACY.md) · [Model, sources and data licence](MODEL.md)

An English-language web app that compares cat sounds with three situations in the CatMeows dataset. The camera observes changes around the eyes and mouth. Displayed phrases are creative guesses based on audio, not literal translations.

## Install on your phone

Open the public link in your browser and tap **Install app**. On Android, use Chrome → menu → Add to Home screen → Install. On iPhone, use Safari → Share → Add to Home Screen → Open as Web App → Add.

Open the app once with an internet connection after installation and wait for **Ready for offline use**. If browser storage is cleared, open it online again. Speech playback may require a connection.

## Reply during Live

Tap **Start Live** with the microphone enabled. Select **Meow tone** to imitate intonation using synthetic sound, or **Your voice** to play back your own voice. Tap **Speak**, then **Finish & play**, or wait four seconds. Keep the volume low. For short messages, type and tap **Speak**. Speech synthesis depends on device support.

Audio classification pauses during your turn and for 550 ms after playback. The app then monitors activity for eight seconds and continues listening. The four most recent entries appear during the session. Sounds and movements after a call do not establish the cat's intent or understanding. Camera-only mode does not show reply controls.

## Visual cues during Live

Enable **Camera only (no microphone)** to observe a silent cat. Make sure its face and chest are visible. The green box indicates the face. The orange box starts below the face. Tap the chest or side of the body if the box drifts. If the camera moves, steady the phone and select the region again.

The app compares changes near both eyes and the mouth with movement in a body region within a 1.1-second interval. Cues are displayed for approximately two seconds. This is image-region tracking, not validated anatomical body tracking, blink detection or intent recognition. Recording mode retains face and audio analysis.

## Try it on your phone

1. Open the [public app](https://ahmadfadli07.github.io/meowmemo-live/) in Chrome or Safari and tap **Start Live**.
2. Allow camera and microphone access. Keep the cat's face upright, centered and well lit.
3. Wait for the sound to subside. A guess appears automatically. Enable **Read guesses aloud** to hear it if the device supports speech playback.
4. Tap **Stop Live** to release the camera and microphone.

To try without a camera, tap one of the three sample audio buttons. These are real training samples. No manual training is required.

| Mode | How it works |
| --- | --- |
| Live | Analyzes audio continuously in memory. The model evaluates after about 256 ms of silence or when its 3.07-second window fills. Processing time depends on the device. |
| Record 6 sec | Records one clip for analysis and playback. You can stop early. |
| Choose file | Analyzes video or audio up to 15 seconds and 32 MB. Try WebM with Opus or WAV if a format cannot be read. |

## What do the results mean?

The three training situations are being brushed, waiting for food and being alone in an unfamiliar place. If two matches are too close or the score is too low, the app displays **Not sure**. Human or background sounds may also generate guesses.

In leave-one-cat-out testing, the model selected the correct situation in approximately **54%** of cases before abstention. Always selecting the most frequent situation gives 50.3%. See the [test breakdown](MODEL.md).

Image changes may be caused by head motion or lighting. Visual readings are displayed separately and do not affect the phrase. The app does not validate the cat's emotions, intentions or health.

## Troubleshooting Live

- If the address begins with `content://`, open the public HTTPS link above in your browser.
- Check camera and microphone permissions for the browser and this site. Close other apps using the camera.
- Live stops when the tab is hidden. Tap **Start Live** again.
- If the camera does not detect a face, try a frontal angle. Audio analysis can still work.

## For developers

The `index.html` file contains the application itself. No API key is required. For local testing on a computer, run the command below and open [localhost](http://localhost:8000).

```sh
python3 -m http.server 8000
```

Edit `page` for the interface, `app.js` for Live and recording, `features.js` for audio, `face.js` for the camera, `motion.js` for visual cues and `reply.js` for two-way interaction. Run `python3 build.py` after changes and commit the rebuilt `index.html` and `sw.js`. For PWA support, host both files with `manifest.webmanifest` and all PNG icons in the same HTTPS directory. See the [training guide](MODEL.md) to rebuild the model.

For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root).
