#!/usr/bin/env python3
"""Remove consumer-app chrome and resolve Google AI Mode /goto citation redirects."""
import pathlib,re,urllib.request,urllib.error,concurrent.futures,json,sys,urllib.parse
ROOT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path(__file__).parent/'answers'
BAD_LINK_PARTS=[
 'google.com/intl/','myactivity.google','googletagmanager','w3.org','schema.org','gstatic.com',
 'googleusercontent','support.google.com','policies.google.com','accounts.google.com','chromebook.com/perks'
]

def trusted_google_goto(url):
    try:
        parsed=urllib.parse.urlparse(url)
        host=(parsed.hostname or '').lower()
        return parsed.scheme=='https' and (host=='google.com' or host.endswith('.google.com')) and parsed.path=='/goto' and 'url' in urllib.parse.parse_qs(parsed.query)
    except Exception:
        return False

def resolve(url):
    if not trusted_google_goto(url): return url
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    opener=urllib.request.build_opener(NoRedirect)
    try:
        opener.open(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=12)
    except urllib.error.HTTPError as e:
        return e.headers.get('location') or url
    except Exception:
        return url
    return url

files=list(ROOT.glob('*/*.md'))
urls=set()
for p in files:
    if p.parent.name!='googleai': continue
    urls.update(re.findall(r'\((https?://[^)\s]+)\)',p.read_text(errors='replace')))
urls={u for u in urls if 'goto?url=' in u}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    mapping=dict(zip(urls,ex.map(resolve,urls)))
print('resolved redirect urls',sum(1 for u,v in mapping.items() if u!=v),'of',len(urls))

for p in files:
    s=p.read_text(errors='replace')
    # Trim interface chrome after the model completion notice while retaining the Links section.
    parts=s.split('\n## Links observed',1)
    main=parts[0]
    links=parts[1] if len(parts)>1 else ''
    main=re.sub(r'\nChatGPT is AI and can make mistakes\.\n(?:.|\n)*$', '', main)
    main=re.sub(r'\n(?:Skip to previous prompt\n)?AI Mode response is ready\s*$', '', main)
    main=re.sub(r'\n(?:Plugins|See plans and pricing|Help|Deep research|Settings|Get responses tailored to you)\s*$', '', main)
    # Remove Google navigation residue lines.
    main='\n'.join(line for line in main.splitlines() if line.strip() not in {'Shopping','Maps','Books','Flights','Finance','Skip to main content','Accessibility help'})
    # Rewrite links: resolve redirects and drop platform/noise links.
    outlinks=[]
    for line in links.splitlines():
        m=re.match(r'(- \[[^]]*\]\()(https?://[^)\s]+)(\).*)',line)
        if m:
            url=mapping.get(m.group(2),m.group(2))
            if any(x in url for x in BAD_LINK_PARTS) or 'google.com' in url:
                continue
            label=m.group(1)
            if 'google.com/goto' in label or 'google.com/aclk' in label:
                host=urllib.parse.urlparse(url).netloc.replace('www.','') or 'source'
                label='- ['+host+']('
            line=label+url+m.group(3)
        outlinks.append(line)
    # Drop no-longer-true "none exposed" if links remain.
    nonempty=[x for x in outlinks if x.startswith('- [')]
    if nonempty:
        outlinks=[x for x in outlinks if 'none exposed in the consumer answer surface' not in x]
    s=main.rstrip()+('\n\n## Links observed'+''.join('\n'+x for x in outlinks).rstrip()+'\n' if links else '')
    p.write_text(s)
print('cleaned',len(files),'files')
