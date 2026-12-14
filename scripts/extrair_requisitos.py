import re,json,unicodedata
from pathlib import Path

def clean(s):
 return re.sub(r'\s+',' ',s).strip()
def clean_name(s):
 return clean(re.sub(r'\b(?:CIN|IF|MA|FI|EL|LE|IN)\s*\d{3,4}\s*[-–:]?\s*', '', s, flags=re.I))
def norm(s):
 return re.sub('[^A-Z0-9]+',' ',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().upper()).strip()
ids=['1sfFibExh-Zc-diRYIG0oVkxfEO-uuTKW','1OviaeY9QZGlXYxiH2yVQYeG26Izttj-L','1KYUK-4yrrAE0JQ8XmepuczVVvAnVLlLh']
result={}
for i,course in enumerate(['CC','EC','IA']):
 text=Path('/tmp/ppc%d.txt'%i).read_text(); rows={}
 for m in re.finditer(r'Teórica\s+Prática\s+(.*?)Pré-requisitos\s*(.*?)Co-Requisitos\s*(.*?)Requisitos\s+C\.H\.\s*(.*?)EMENTA',text,re.S):
  header=clean(m[1]); header=re.sub(r'^(?:[A-Z]{2,4}\d*\s+)','',header)
  name=re.sub(r'\s+\d+(?:\s+\d+){2,}\s*\|?\s*$','',header).strip()
  if len(name)>130 or name==header: continue
  rows[norm(name)]={'nome':name,'pre':clean_name(m[2]),'co':clean_name(m[3]),'ch':clean(m[4])}
 result[course]={'fonte':'https://drive.google.com/file/d/'+ids[i]+'/view','disciplinas':rows}
 print(course,len(rows))
Path('data/requisitos.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
