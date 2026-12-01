Heliverse split archive instructions

1. Extract ALL numbered ZIP parts into the same folder, merging folders when prompted.
2. Run join_heli_chunks.py from that extracted folder with Python 3.
   It rebuilds assets/models/heli.glb from the chunk files and removes the chunks.
3. The project should then be complete.

Note: heli.glb was split only to keep every ZIP below 25 MB.
