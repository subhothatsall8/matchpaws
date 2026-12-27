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
        for cell in nb['cells'][3:]:exec(''.join(cell['source']),{'__name__':'__main__'})
        for name in ['model.json','scenarios.json','real.json','field.json','pet.json','adaptive.json','outreach.json']:
            assert json.load(open(name))==json.load(open(root/name))
    finally:
        os.chdir(root)
print('Notebook matches app')

