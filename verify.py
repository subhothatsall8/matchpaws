import json, pathlib, tempfile, os
root=pathlib.Path.cwd()
nb=json.loads((root/'MatchPaws.ipynb').read_text())
nb['cells'][0]['source']=(root/'Writeup.md').read_text().splitlines(True)
src=''.join(nb['cells'][2]['source'])
assert src==(root/'experiment.py').read_text()
with tempfile.TemporaryDirectory() as folder:
    try:
        os.chdir(folder)
        exec(''.join(nb['cells'][1]['source']),{})
        exec(src,{})
        for name in ['model.json','scenarios.json','real.json']:
            assert json.load(open(name))==json.load(open(root/name))
    finally:
        os.chdir(root)
print('Notebook matches app')

