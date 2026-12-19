from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlparse
import json,subprocess,xml.etree.ElementTree as ET
root=Path('site')
origin='https://everqube.com'
pages={};links=[];scripts=[]
class Audit(HTMLParser):
 def handle_starttag(self,tag,pairs):
  a=dict(pairs)
  if 'id' in a:
   assert a['id'] not in ids,(path,a['id'])
   ids.add(a['id'])
  if tag=='link' and a.get('rel')=='canonical':meta['canonical']=a['href']
  if tag=='meta' and a.get('name')=='robots':meta['robots']=a.get('content','')
  if tag=='img':assert 'alt' in a,(path,a)
  if tag=='script':self.script=a.get('type','') in ('','text/javascript','module') and 'src' not in a
  if tag in ('a','script','img','link'):
   dest=a.get('src') or a.get('href')
   if dest:links.append((url,urlparse(urljoin(url,dest))))
 def handle_data(self,data):
  if getattr(self,'script',False):scripts.append(data)
 def handle_endtag(self,t):
  if t=='script':self.script=False
for path in root.rglob('index.html'):
 url=origin+'/'+str(path.parent.relative_to(root)).replace('.','').strip('/')
 if not url.endswith('/'):url+='/'
 ids=set();meta={};Audit().feed(path.read_text());pages[url]=(ids,meta)
for source,dest in links:
 if dest.hostname!='everqube.com':continue
 target=root/dest.path.lstrip('/')
 assert target.is_file() or (target/'index.html').is_file(),(source,dest)
 if dest.fragment and dest.path!='/app/':assert dest.fragment in pages[origin+dest.path][0],(source,dest)
listed=[x.text for x in ET.parse(root/'sitemap.xml').iterfind('.//{*}loc')]
assert len(set(listed))==len(listed)
assert set(listed)=={url for url,(_,m) in pages.items() if 'noindex' not in m.get('robots','')},(listed,pages)
for url in listed:assert pages[url][1]['canonical']==url,url
assert 'Sitemap: '+origin+'/sitemap.xml' in (root/'robots.txt').read_text()
for i in json.loads((root/'app/manifest.webmanifest').read_text())['icons']:assert (root/'app'/i['src']).is_file()
for src in scripts+[file.read_text() for file in root.rglob('*.js')]:
 subprocess.run(['node','--check'],input=src,text=True,check=True)
print(len(pages),'pages,',len(links),'references scanned,',len(listed),'sitemap entries,',len(scripts),'inline scripts passed')
