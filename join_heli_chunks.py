from pathlib import Path
import shutil

base=Path(__file__).resolve().parent
target=base/'heliverse-main/assets/models/heli.glb'
parts=sorted(target.parent.glob('heli.glb.chunk*'))
if not parts:
    raise SystemExit('No heli chunks found beside heli.glb')
with target.open('wb') as out:
    for part in parts:
        with part.open('rb') as f: shutil.copyfileobj(f,out)
for part in parts: part.unlink()
print('Rebuilt:', target)
