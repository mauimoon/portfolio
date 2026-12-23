# Keyboard lab (temporary)

Fifteen keyboard looks and eight key sounds, for comparing before one is chosen.
Nothing here is linked from the site, and the site itself is unchanged.
**Delete this folder before the branch is merged.**

    python3 keyboard-lab/apply.py /tmp/lab-preview     # a copy of the site with the lab switched on
    python3 -m http.server -d /tmp/lab-preview

- `lab/` what the browser loads: sprites, casings, sounds, `lab.css`, `lab.js`
- `source/` how it was made: Blender materials (`mat3.py`), casings (`case3.py`), sprite packing (`atlas3.py`),
  sound (`sound.py`, `export.py`), typing rhythm (`typing_demo.py`), tests
- Sound credits and licence: `lab/snd/SOUND-CREDITS.txt`
