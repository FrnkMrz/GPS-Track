// Builds the ways around Schnaittach as small PMTiles files for the tests, from the published map of OpenFireMap:
// schnaittach.pmtiles from the base map, schnaittach-wege.pmtiles with the details of the ways (A23).
// Data © OpenStreetMap contributors, ODbL 1.0. Usage: node tests/wege/erzeugen.cjs
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
(async()=>{
  const {PMTiles,zxyToTileId}=await import('pmtiles'),{VectorTile}=await import('@mapbox/vector-tile'),{PbfReader,PbfWriter}=await import('pbf');
  const host='https://pipeline.openfiremap.org/',{file}=await (await fetch(host+'basemap/de.json')).json();
  const source=new PMTiles(host+file),keep=['kind','kind_detail','access','is_bridge','is_tunnel','min_zoom','sort_rank'];
  const tiles=[];
  for(let x=17412;x<=17420;x++)for(let y=11173;y<=11178;y++){
    const tile=await source.getZxy(15,x,y),roads=new VectorTile(new PbfReader(new Uint8Array(tile.data))).layers.roads;
    if(!roads)continue;
    const keys=[],values=[],index=(list,v)=>{const i=list.indexOf(v);return i<0?list.push(v)-1:i};
    const out=new PbfWriter();
    out.writeMessage(3,(_,layer)=>{
      layer.writeVarintField(15,2);layer.writeStringField(1,'roads');
      for(let i=0;i<roads.length;i++){
        const way=roads.feature(i),tags=keep.filter(k=>way.properties[k]!==undefined).flatMap(k=>[index(keys,k),index(values,way.properties[k])]);
        const geometry=[];let px=0,py=0;
        const zig=n=>n<0?-n*2-1:n*2;
        for(const line of way.loadGeometry())line.forEach((p,j)=>{
          if(j===0)geometry.push(9);else if(j===1)geometry.push((line.length-1)<<3|2);
          geometry.push(zig(p.x-px),zig(p.y-py));px=p.x;py=p.y;
        });
        layer.writeMessage(2,(_,f)=>{f.writePackedVarint(2,tags);f.writeVarintField(3,way.type);f.writePackedVarint(4,geometry)},null);
      }
      for(const k of keys)layer.writeStringField(3,k);
      for(const v of values)layer.writeMessage(4,(_,m)=>{typeof v==='string'?m.writeStringField(1,v):typeof v==='boolean'?m.writeBooleanField(7,v):m.writeVarintField(5,v)},null);
      layer.writeVarintField(5,roads.extent);
    },null);
    tiles.push({id:zxyToTileId(15,x,y),data:zlib.gzipSync(out.finish(),{level:9})});
  }
  write('schnaittach.pmtiles',tiles,0,15,file);
  // The details are taken over as they are, only fewer tiles.
  const details=(await (await fetch(host+'basemap/ways.json')).json()).file,from=new PMTiles(host+details),copies=[];
  for(const z of [12,13,14])for(let x=17412>>15-z;x<=17420>>15-z;x++)for(let y=11173>>15-z;y<=11178>>15-z;y++){
    const tile=await from.getZxy(z,x,y);
    if(tile)copies.push({id:zxyToTileId(z,x,y),data:zlib.gzipSync(Buffer.from(tile.data),{level:9})});
  }
  write('schnaittach-wege.pmtiles',copies,12,14,details);

function write(name,tiles,least,most,source){
  tiles.sort((a,b)=>a.id-b.id);
  const varint=n=>{const b=[];for(;n>127;n=Math.floor(n/128))b.push(n%128|128);return [...b,n]};
  const directory=Buffer.from([tiles.length,...tiles.map((t,i)=>i?t.id-tiles[i-1].id:t.id),...tiles.map(()=>1),...tiles.map(t=>t.data.length),...tiles.map((_,i)=>i?0:1)].flatMap(varint));
  const meta=Buffer.from(JSON.stringify({attribution:'© OpenStreetMap contributors, ODbL 1.0',source})),data=Buffer.concat(tiles.map(t=>t.data));
  const head=Buffer.alloc(127);
  head.write('PMTiles');head[7]=3;
  [127,directory.length,127+directory.length,meta.length,0,0,127+directory.length+meta.length,data.length,tiles.length,tiles.length,tiles.length].forEach((n,i)=>head.writeBigUInt64LE(BigInt(n),8+8*i));
  head[96]=1;head[97]=1;head[98]=2;head[99]=1;head[100]=least;head[101]=most;
  // As large as the real map, so that empty tiles count as covered.
  [5,45,18,56].forEach((n,i)=>head.writeInt32LE(n*1e7,102+4*i));
  const target=path.join(__dirname,'../fixtures/'+name);
  fs.writeFileSync(target,Buffer.concat([head,directory,meta,data]));
  console.log(name,tiles.length,'Kacheln,',fs.statSync(target).size,'Byte');
}
})().catch(e=>{console.error(e);process.exit(1)});
