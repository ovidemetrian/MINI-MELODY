# Little Melody

**A phone-first music sequencer.** Add instruments, tap a small melody, and take it out as MIDI or WAV.

**Open it:** https://ovidemetrian.github.io/MINI-MELODY/ · installs from the home screen and works offline.

## What it does

- **Melody:** a 16-step grid over 1, 2 or 4 bars, locked to the key you choose. Tap for a note, drag right to make it longer, tap it again to remove it.
- **One handheld:** the app always opens on its side, with a note screen on the left and three round rubber keys on the right. It shows close to two octaves, and one, two or four bars at a time.
- **The name is a key:** press *Little Melody* and it plays one, a note for every letter, in your key.
- **Sounds:** up to twelve instruments, from rolling bass, synth lead, warm pad, bell, piano, guitar, cimbalom, accordion, organ, strings, brass, pan flute and drums. Load a sample or record one with the microphone: the app trims the silence and finds its note.
- **Song:** four parts, A to D, put in any order and repeated into a full piece.
- **Sing:** a karaoke page. The words light up syllable by syllable, your voice is recorded over the band and mixed with it into one WAV. *Clap test* measures the delay of the phone.
- **Hum:** hum or whistle, and the app writes the notes for the instrument you chose.
- **Style:** three starting points (Rolling 77, Slow climb, Oravița), six scales including Romanian minor, speed, swing and space.
- **Climb:** the instruments join one at a time until the full band is playing.
- **Idea:** writes a new part for the instrument you are on.
- **Send:** save MIDI, save WAV, open a MIDI file, or copy a note that carries the whole melody as a short code.

Every built-in sound is synthesized live in the browser. Samples and recordings stay on your own device.

## The melody code

*Copy note for Claude* puts the notes in the text itself. `code2mid.py` turns that code back into a MIDI file, with a check number that catches any character lost on the way:

```
python3 code2mid.py code.txt song.mid
```

## Next

- Volume and brightness that move over the length of a song
- Songs shared from one phone to another by link

## Made with

Plain HTML, CSS and Web Audio, no libraries. Background, badge and info page come from the [Ovi Style kit](https://ovidemetrian.github.io/Ovi-Style-/). Typeface: Space Grotesk (SIL Open Font License, see `fonts/OFL.txt`).

---

**Design by Ovi Demetrian** · Media Content Delivery LLC, Phoenix · built with Claude
