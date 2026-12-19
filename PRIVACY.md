# MeowMemo Live Privacy

- Live starts only when the user taps a button and grants permission. Camera-only mode does not request microphone access. Normal mode uses the camera and microphone to process images and sound in the browser.
- The application's code does not send audio, video or user-selected files to a server. Live uses a temporary in-memory buffer. The app does not save recording history.
- Recording mode provides a temporary clip for playback. Refresh or close the tab to discard the session. Original files selected from the device remain on the device.
- Optional speech playback uses the browser's speech synthesis service. Depending on the device, guess text may be processed online. Leave this option disabled if you do not want to use the speech service.
- The hosting provider may receive ordinary web request information such as IP addresses. The app does not include its own analytics tracker.
- Stop Live to turn off the camera and microphone. Previously granted permissions may be revoked in the browser's site settings.
- For offline use, the browser caches app code, the model, audio samples, icons and the manifest. This cache does not include the user's recordings.
- The Speak control uses up to four seconds of audio in memory to imitate intonation or play back the user's voice. The four latest entries are displayed until Live ends. Typed messages read aloud may be processed online by the device's speech provider.
