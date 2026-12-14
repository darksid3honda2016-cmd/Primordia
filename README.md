# Primordia
Single-player voxel survival prototype. Open `index.html` (needs internet for Three.js).

## Chunk engine
16×16 chunks streamed around the player (radius 3, 2 loads per frame), greedy meshing with hidden-face removal, seeded generation, voxel collision, save format v3 (reads older saves). Choose "Endless" for unbounded worlds.

Test: `node tests/engine.test.js`
