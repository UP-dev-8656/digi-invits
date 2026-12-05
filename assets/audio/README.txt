BACKGROUND MUSIC
================

No music file is included (so no copyright problems). The website works
perfectly without one: the music player simply stays hidden.

To add music
------------
1. Pick a song you are allowed to use (your own recording, a licensed track, or
   royalty-free music).
2. Put it in THIS folder, for example:  assets/audio/wedding-music.mp3
3. Open  assets/js/config.js  and set:

       music: {
         src: "assets/audio/wedding-music.mp3",
         volume: 0.6,
         startOnOpen: true
       }

4. Save and re-deploy. The player now appears (bottom corner) with
   Play/Pause, Mute/Unmute and a status indicator.

To replace the music later
--------------------------
Copy the new file here and either keep the same file name, or change the
"src" path in config.js to the new name.

Tips
----
* Format: MP3 (works everywhere) or M4A/AAC. OGG/WebM do not play on iPhones.
* Size: keep it under ~4 MB (about 3 minutes at 128 kbps) so it loads quickly.
* Music never starts by itself. It starts only after the guest taps
  "Open Invitation" (if startOnOpen is true) or presses Play. If "Skip
  animation" is used, music stays off until the guest presses Play.
* If the file is missing or cannot be played, the player shows
  "Music unavailable" and the rest of the site keeps working.
