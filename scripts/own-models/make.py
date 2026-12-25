"""Builds our own models into assets-src/ceramica/.

    pip install bpy pillow numpy        (Python 3.13)
    python scripts/own-models/make.py            every model
    python scripts/own-models/make.py toilet     just that one
    npm run own-models                           then packs them for the web
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import textures  # noqa: E402
from shapes import save, start  # noqa: E402
import bathroom  # noqa: E402
import kitchen  # noqa: E402
import bedroom  # noqa: E402

OUT = os.path.abspath(os.path.join(HERE, '..', '..', 'assets-src', 'ceramica'))
os.makedirs(OUT, exist_ok=True)
for picture, file in zip((*textures.teak(), textures.terry(), textures.linen(), *textures.cane()), ('teak', 'teak-n', 'teak-orm', 'terry-n', 'linen-n', 'cane', 'cane-n')):
    picture.save(f'{OUT}/{file}.png')

models = {**bathroom.MODELS, **kitchen.MODELS, **bedroom.MODELS}
wanted = sys.argv[1:] or list(models)
for name in wanted:
    start()
    models[name](bathroom.Kit(OUT))
    save(f'{OUT}/{name}.glb')
