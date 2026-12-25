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
import japandi  # noqa: E402
import japandi_pieces  # noqa: E402
import japandi_rooms  # noqa: E402
import dark_luxury  # noqa: E402
import industrial  # noqa: E402
import industrial_bedroom  # noqa: E402
import industrial_bathroom  # noqa: E402
import industrial_kitchen  # noqa: E402

OUT = os.path.abspath(os.path.join(HERE, '..', '..', 'assets-src', 'ceramica'))
os.makedirs(OUT, exist_ok=True)
for picture, file in zip((*textures.teak(), textures.terry(), textures.linen(), *textures.cane(), *textures.oak(), *textures.chunky(), *textures.chunky(512, 24, 7, (128, 120, 110), 1.8)),
                         ('teak', 'teak-n', 'teak-orm', 'terry-n', 'linen-n', 'cane', 'cane-n', 'oak', 'oak-n', 'oak-orm', 'chunky', 'chunky-n', 'charcoal', 'charcoal-n')):
    picture.save(f'{OUT}/{file}.png')
japandi_pieces.pictures(OUT)
dark_luxury.pictures(OUT)

models = {**bathroom.MODELS, **kitchen.MODELS, **bedroom.MODELS, **japandi.MODELS, **japandi_pieces.MODELS, **japandi_rooms.MODELS,
          **dark_luxury.MODELS, **industrial.MODELS, **industrial_bedroom.MODELS, **industrial_kitchen.MODELS, **industrial_bathroom.MODELS}
wanted = sys.argv[1:] or list(models)
for name in wanted:
    start()
    models[name](bathroom.Kit(OUT))
    save(f'{OUT}/{name}.glb')
