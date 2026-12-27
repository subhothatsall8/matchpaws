import json
from pathlib import Path
def cell(name,path,kind='code'):
    c=dict(id=name,cell_type=kind,metadata={},source=Path(path).read_text(encoding='utf-8-sig').splitlines(True))
    if kind=='code':
        c.update(outputs=[],execution_count=None)
        exec(''.join(c['source']),{'__name__':'__main__'})
    return c
nb=dict(nbformat=4,nbformat_minor=5,metadata=dict(kernelspec=dict(name='python3',display_name='Python 3',language='python')),cells=[cell('intro','Writeup.md','markdown'),cell('field','real.py'),cell('stress','experiment.py'),*[cell(k,k+'.py') for k in ('pet','field','outreach','adaptive')]])
Path('MatchPaws.ipynb').write_text(json.dumps(nb,indent=1))
