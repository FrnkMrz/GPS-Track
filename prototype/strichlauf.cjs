// Takes over a new state of the story: node prototype/strichlauf.cjs <dist of strichlauf> <commit>
// Used by hand and by .github/workflows/strichlauf.yml. Copies four files, renews the sums and names the state in README.md. Does nothing if the story is the same.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
function takeOver(from,commit,here=__dirname){
  if(!/^[0-9a-f]{40}$/.test(commit))throw Error('Der Stand muss die volle Nummer eines Commits sein');
  const to=path.join(here,'vendor/strichlauf'),notes=path.join(here,'README.md'),code=['strichlauf.js','strichlauf.css'],files=[...code,'LICENSE','LICENSE-ZEICHNUNGEN.txt'];
  const fresh=Object.fromEntries(files.map(name=>[name,fs.readFileSync(path.join(from,name))]));
  if(files.every(name=>fs.existsSync(path.join(to,name))&&fresh[name].equals(fs.readFileSync(path.join(to,name)))))return false;
  const version=fresh['strichlauf.js'].toString('utf8',0,200).match(/^\/\*! Strichlauf (\d+\.\d+\.\d+),/)?.[1];
  if(!version)throw Error('strichlauf.js nennt keine Version');
  if(!/^Attribution-NonCommercial 4\.0 International/.test(fresh['LICENSE-ZEICHNUNGEN.txt']))throw Error('Die Zeichnungen haben eine andere Lizenz, das muss ein Mensch ansehen');
  const text=fs.readFileSync(notes,'utf8'),line=/Strichlauf \d+\.\d+\.\d+ (aus \[FrnkMrz\/strichlauf\]\(https:\/\/github\.com\/FrnkMrz\/strichlauf\), Stand )[0-9a-f]{7,40},/;
  if(!line.test(text))throw Error('README.md nennt den Stand nicht mehr');
  for(const name of files)fs.writeFileSync(path.join(to,name),fresh[name]);
  fs.writeFileSync(path.join(to,'SHA256SUMS'),code.map(name=>createHash('sha256').update(fresh[name]).digest('hex')+'  '+name+'\n').join(''));
  fs.writeFileSync(notes,text.replace(line,`Strichlauf ${version} $1${commit.slice(0,7)},`));
  return true;
}
module.exports=takeOver;
if(require.main===module){
  try{console.log(takeOver(path.resolve(process.argv[2]||''),process.argv[3]||'')?'neu':'gleich')}
  catch(e){console.error(e.message);process.exit(1)}
}
