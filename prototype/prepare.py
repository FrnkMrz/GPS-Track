"""Generate network.js from the Schnaittach Overpass JSON (see README)."""
import json, sys
from pathlib import Path
ways = []
for way in json.load(open(sys.argv[1]))['elements']:
    t = way['tags']
    if t['highway'] not in 'path footway pedestrian track residential living_street service unclassified steps cycleway tertiary tertiary_link secondary secondary_link primary primary_link trunk trunk_link'.split():
        continue
    if t.get('foot',t.get('access')) in ['private','no','customers','agricultural','forestry','delivery'] or t.get('area')=='yes' or t.get('motorroad')=='yes':
        continue
    if t['highway']=='cycleway' and t.get('foot') not in ['yes','designated']:
        continue
    line = []
    for node,p in zip(way['nodes'],way['geometry']):
        lat,lon = p['lat'],p['lon']
        if 49.54<=lat<=49.57 and 11.33<=lon<=11.38:
            line.append([node,lat,lon])
        else:
            if len(line)>1: ways.append(line)
            line=[]
    if len(line)>1: ways.append(line)
Path(__file__).with_name('network.js').write_text('// © OpenStreetMap contributors · ODbL 1.0\nconst ways='+json.dumps(ways,separators=(',',':'))+';\n')
