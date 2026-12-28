// A21: QR code of a link whose end consists of digits. Digits are packed closest, so the page address and the track are two sections.
// Compared with OpenFireMapV2, src/js/ortsplan/qr.js (MIT): uqr there writes the whole text in one kind. Nothing was taken over.
import qrcode from 'qrcode-generator';
// Rows of dark (true) and light cells, or null if more than "most" cells per side were needed.
export function qrCells(address,digits,most){
  let type=0;
  const make=(level,wanted)=>{
    const code=qrcode(wanted,level);
    code.addData(address,'Byte');code.addData(digits,'Numeric');
    code.make();
    return code;
  };
  let code;
  try{code=make('L',0)}catch{return null}
  const size=code.getModuleCount();
  if(size>most)return null;
  type=(size-17)/4;
  // Where cells are left over, the same size bears more damage.
  for(const level of ['H','Q','M'])try{code=make(level,type);break}catch{}
  return Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>code.isDark(y,x)));
}
