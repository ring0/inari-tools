function inspectCSV(s){
 if(!s.trim())return 'Paste a header and at least one data row.'
 let widths=[],n=1,quoted=false,start=true,end=false
 for(let i=0;i<s.length;i++){
  let c=s[i]
  if(quoted){if(c==='"'){if(s[i+1]==='"')i++;else{quoted=false;end=true}}continue}
  if(c==='\n'||c===','){
   if(c==='\n'){widths.push(n);n=1}else n++
   start=true;end=false
  }else if(end||(!start&&c==='"'))return 'Unexpected character or quote in record '+(widths.length+1)+'.'
  else{quoted=c==='"';start=false}
 }
 if(quoted)return 'Unclosed quote in record '+(widths.length+1)+'.'
 if(!s.endsWith('\n'))widths.push(n)
 let bad=widths.flatMap((w,i)=>w===widths[0]?[]:[i+1])
 return widths[0]+' columns · '+(widths.length-1)+' data rows\n'+(bad.length?'Uneven records (header = 1): '+bad.slice(0,20).join(', ')+(bad.length>20?' …':''):widths.length===1?'Header only':'All rows match the header width.')
}
const form=document.querySelector('form')
if(form){
 const kind=form.dataset.tool, out=form.querySelector('output'), area=form.querySelector('textarea')
 function recalc(){
  if(area){out.textContent=(area.value.length>=area.maxLength?'Only the first '+area.maxLength.toLocaleString('en-US')+' characters are here. The last record may be cut off.\n':'')+inspectCSV(area.value);return}
  const v=Array.from(form.querySelectorAll('input'),e=>e.valueAsNumber),[a,b,c]=v
  if(v.some((x,i)=>!Number.isFinite(x)||x>1e7||x<0||(x===0&&kind!=='reorder')||((kind==='reorder'||kind==='print-size'&&i<2)&&!Number.isInteger(x)))){out.textContent='Check each field. Use positive dimensions or whole inventory counts.';return}
  if(kind==='print-size') out.textContent=(a/c).toFixed(2)+' × '+(b/c).toFixed(2)+' inches\n'+(a/c*2.54).toFixed(2)+' × '+(b/c*2.54).toFixed(2)+' cm'
  if(kind==='reorder')out.textContent='Order '+Math.max(0,c-a-b)+' units\nProjected stock before reorder: '+(a+b)
  if(kind==='icon-size')out.textContent=(b*c/a).toFixed(2)+' px on screen\n'+(a/c).toFixed(2)+' source units per pixel'
 }
 form.oninput=recalc;form.onreset=()=>setTimeout(recalc,0);form.onsubmit=e=>e.preventDefault()
 if(area)document.querySelector('#fix').onclick=()=>{area.value=area.defaultValue.replace('Mug, blue','"Mug, blue"');recalc()}
 document.querySelector('#share').onclick=async e=>{
  const url=location.origin+location.pathname
  try{await navigator.clipboard.writeText(url);e.target.textContent='Link copied'}catch{prompt('Copy this link',url)}
 }
 recalc()
}
