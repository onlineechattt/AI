# Render the piano reel

Start with the project prepared by this skill. Set `PIANO_SOUNDFONT` and replace `<WORKDIR>` with your output folder.

2. **Synthesize Yamaha C5 Concert Grand Audio:**
   ```bash
   fluidsynth -ni -g 0.85 -R 1 -C 0 \
     -o synth.polyphony=256 -o synth.reverb.room-size=0.72 \
     -o synth.reverb.damp=0.42 -o synth.reverb.width=0.88 -o synth.reverb.level=0.40 \
     -F "<WORKDIR>/raw.wav" -r 48000 \
     "$PIANO_SOUNDFONT" \
     "<WORKDIR>/project/prepared.mid"
   ```
3. **Master Audio (`-15 LUFS`, 48 kHz):**
   ```bash
   ffmpeg -y -i "<WORKDIR>/raw.wav" \
     -af "highpass=f=28,equalizer=f=180:t=q:w=1.1:g=1.4,equalizer=f=4200:t=q:w=1.3:g=0.9,loudnorm=I=-15:TP=-1.5:LRA=11" \
     -ar 48000 -ac 2 -c:a pcm_s16le "<WORKDIR>/master.wav"
   ```
4. **Render 60fps Video via HyperFrames & Mux:**
   ```bash
   npx --yes hyperframes render "<WORKDIR>/project" -o "<WORKDIR>/silent.mp4" --fps 60 --quality high
   ffmpeg -y -i "<WORKDIR>/silent.mp4" -i "<WORKDIR>/master.wav" \
     -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 \
     -shortest -movflags +faststart "<WORKDIR>/final_60fps.mp4"
   ```
