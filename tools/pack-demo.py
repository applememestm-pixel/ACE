from pathlib import Path
import base64, re, sys
public=Path(sys.argv[1])
out=Path(sys.argv[3])
def data(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
fonts=public/'assets/medeo'
css=re.sub(r'url\("(\./[^"]+)"\)',lambda m:'url("'+data(fonts/m[1],'font/woff2')+'")',(fonts/'medeo.css').read_text())
css+='\n'+(public/'style.css').read_text().split('\n',1)[1]+'\n'+(public/'social.css').read_text()
page=(public/'appearance.html').read_text().replace('/assets/icon.svg',data(public/'assets/icon.svg','image/svg+xml'))
page=page.replace('<link rel="stylesheet" href="/style.css">','<style>\n'+css+'\n</style>').replace('  <link rel="stylesheet" href="/social.css">\n','')
page=page.replace('<script src="/theme.js"></script>','<script>\n'+(public/'theme.js').read_text()+'\n</script>').replace('  <script type="module" src="/app.js"></script>\n','')
bundle=re.sub(r'</script',lambda m:'<\\/script',Path(sys.argv[2]).read_text(),flags=re.I)
page=page.replace('</body>','<script>\n'+bundle+'\n</script>\n</body>').replace('<body data-appearance-only>','<body data-appearance-only data-appearance-offline>')
out.write_text(page.replace("<title>Оформление CeZeOs</title>", "<title>ACE · Редактор оформления</title>").replace("<span>CeZeOs</span>", "<span>ACE</span>"))
