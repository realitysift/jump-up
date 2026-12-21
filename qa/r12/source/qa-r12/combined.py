from test import sections,run,here,need,Path,sys
def combined(raw):
    p=sections(raw)
    src=(here/'gestures.js').read_text().split(' const faults={}')[0]
    src=src.replace('return {parent,window,document,values,page,run,',(here/'combined.js').read_text()+'\n  return {platter,parent,window,document,values,page,run,')
    src+=(here/'combo-tests.js').read_text()+'\n}'
    return run('gestures.js',dict(SOURCE='\n'.join((p['lifecycle'],p['mixer'],p['dial'])),transport=p['transport'],platter=p['platter']),src)
if __name__=='__main__':
    data=combined(Path(sys.argv[1]).read_bytes())
    print(data['total'],'checks,',len(data['failures']),'failures',data['failures'][:4])
    need(data['total']==108 and not data['failures'],'mixed input failure')
