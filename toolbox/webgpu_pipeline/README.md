# WebGPU video pipeline (first used for video 16, 2026-12-01)
- v16.html: three.js r187 WebGPU scenes (bed, city, track, brain, switch, bar, dial, bulbs, K.O) at 720x1280 + bloom, upscaled and composited with the 2D Stick rig at 1080x1920 (captions, countdown ring, labels).
- drive16.mjs: Chrome 153 (channel chrome) driver; `node drive16.mjs seg <from> <to> out.mp4` renders a frame range; runseg.sh loops 10 s segments (resumable).
- audio16.py: synthesized SFX + pad synced to word times, mixed with the voice, loudnorm.
- Needs /tmp/gputest layout: symlinks three -> toolbox/three, engine -> aitrends-2d-studio/engine, fonts/hb.json (helvetiker_bold from three.js examples), align16.json (words/times), http.server on 8765.
- Speed: ~0.8 s/frame at this setup, 80 s video = ~26 min. Never keep deleted segments until the final splice is verified.
