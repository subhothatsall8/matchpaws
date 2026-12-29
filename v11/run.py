from pathlib import Path
for f in ['policy','worlds']:exec(Path('v11/'+f+'.py').read_text(encoding='utf-8-sig'))
