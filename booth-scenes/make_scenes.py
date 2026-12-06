import sys, os, io, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenelib import Scene

out = sys.argv[1]
only = [int(a) for a in sys.argv[2:]]
os.makedirs(out, exist_ok=True)
SC = {}
for mod in ('scenes_a', 'scenes_b', 'scenes_c'):
    try:
        m = importlib.import_module(mod)
    except ModuleNotFoundError:
        continue
    SC.update(m.SCENES)
done = []
for n in sorted(SC):
    if only and n not in only:
        continue
    sc = Scene(n * 7 + 3)
    SC[n](sc)
    io.open(os.path.join(out, 'booth-%02d.svg' % n), 'w', encoding='utf-8').write(sc.svg())
    done.append(n)

cards = ''
for n in sorted(SC):
    fn = 'booth-%02d.svg' % n
    cards += ('<div class="c"><div class="pc"><img src="%s?t=%d"><b>%d</b></div>'
              '<div class="sm"><i class="po"><img src="%s"></i><i class="ci"><img src="%s"></i><i class="pl"><img src="%s"></i></div></div>') % (fn, len(done), n, fn, fn, fn)
html = '''<!doctype html><meta charset="utf-8"><title>scenes</title><style>
body{margin:0;background:#E9ECF4;font:12px sans-serif}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;padding:12px}
.pc{position:relative;aspect-ratio:4/3;border-radius:12px;overflow:hidden}.pc img{width:100%;height:100%;object-fit:cover;display:block}
.pc::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(8,10,30,.42) 0,rgba(8,10,30,0) 24%,rgba(8,10,30,0) 36%,rgba(8,10,30,.72) 64%,rgba(8,10,30,.9) 100%)}
.pc b{position:absolute;left:8px;top:6px;z-index:2;color:#fff;font-size:15px}
.sm{display:flex;gap:8px;align-items:center;margin-top:6px}.sm i{display:block;overflow:hidden}.sm img{width:100%;height:100%;object-fit:cover;display:block}
.po{width:86px;height:114px;border:3px solid #fff}.ci{width:40px;height:40px;border-radius:50%}.pl{width:46px;height:36px;border-radius:8px}
</style><div class="g">''' + cards + '</div>'
io.open(os.path.join(out, 'sheet.html'), 'w', encoding='utf-8').write(html)
print('ok', done)
