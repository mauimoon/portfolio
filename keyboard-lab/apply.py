"""Copy the site somewhere else and switch the keyboard lab on in the copy. The site in this repository is never changed."""
import shutil,sys
from pathlib import Path
here=Path(__file__).resolve().parent;site=here.parent;out=Path(sys.argv[1]).resolve()
if out==site or site in out.parents:sys.exit('Choose a folder outside the repository.')
shutil.copytree(site,out,dirs_exist_ok=True,ignore=shutil.ignore_patterns('.git','keyboard-lab','CNAME'))
shutil.copytree(here/'lab',out/'lab',dirs_exist_ok=True)
html=(out/'index.html').read_text();(out/'index.html').write_text(html.replace('</head>',(here/'head.html').read_text()+'</head>',1))
js=(out/'site.js').read_text()
# the lab replaces these four voices and reads other names from the same block, so it is placed inside it
for name in('sHover','sHoverUp','sDown','sUp'):
    assert f'const {name}=' in js,name
    js=js.replace(f'const {name}=',f'let {name}=')
mark="else body.classList.remove('arrive');\n";at=js.index(mark)+len(mark)
(out/'site.js').write_text(js[:at]+(here/'lab'/'lab.js').read_text()+js[at:]);print('Lab ready in',out)
