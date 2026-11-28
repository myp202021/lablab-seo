// 28 nov 2026 (M&P): segmenta el HTML de un post en oraciones por bloque y ubica cada oración con % (o «X años» de LabLab) en el HTML.
// Lo usan scripts/correcciones-cifras-2026-11-28.js (corrección) y su modo verificar (barrido).
var BLOCK=/^<\/?(p|li|td|th|tr|h[1-6]|div|ul|ol|table|tbody|thead|blockquote|section|figure|figcaption|summary|details|br|hr)\b/i
var KW=/INE|Dirección del Trabajo|\bDT\b|SENCE|OCDE|estudio|informe|reporte|encuesta/i
function textMap(html){ // devuelve segmentos [{text, map:[htmlIdx por char]}]
  var segs=[],cur={t:'',m:[]},i=0
  html=html
  while(i<html.length){
    if(html[i]==='<'){var j=html.indexOf('>',i);if(j<0)j=html.length-1;var tag=html.slice(i,j+1)
      if(/^<script/i.test(tag)){var k=html.indexOf('</script>',i);j=k<0?html.length-1:k+8}
      if(/^<!--/.test(tag)){var k2=html.indexOf('-->',i);j=k2<0?html.length-1:k2+2}
      if(BLOCK.test(tag)||/^<!--|^<script/i.test(tag)){if(cur.t.trim())segs.push(cur);cur={t:'',m:[]}}
      else {cur.t+=' ';cur.m.push(i)} // inline tag -> espacio
      i=j+1;continue}
    cur.t+=html[i];cur.m.push(i);i++}
  if(cur.t.trim())segs.push(cur);return segs}
function oraciones(html){var out=[];textMap(html).forEach(function(s){
  var re=/[^.!?]*?(?:\d[.,]\d[^.!?]*?)*(?:[.!?](?=\s|$)|$)/g // separa en ". " no entre dígitos
  var t=s.t,a=0
  // corte manual: punto/!/? seguido de espacio o fin
  for(var k=0;k<=t.length;k++){ if(k===t.length||(/[.!?]/.test(t[k])&&(k+1===t.length||/\s/.test(t[k+1])))){
      var e=Math.min(k+1,t.length),raw=t.slice(a,e);var lead=raw.length-raw.replace(/^\s+/,'').length;var st=a+lead
      var txt=t.slice(st,e).replace(/\s+/g,' ').trim()
      if(txt){var hs=s.m[st],he=s.m[e-1]+1
        // extender he hasta cierres de tags inline inmediatamente posteriores? no
        out.push({txt:txt,hs:hs,he:he})}
      a=e}}
});return out}
function marcada(o){return /\d\s?%/.test(o.txt)&&KW.test(o.txt)&&!/Cadem/i.test(o.txt)}

function spanFix(h,o){var hs=o.hs,txt=o.txt;var mo=h.slice(0,hs).match(/<(a|strong|em|b|span)\b[^>]*>$/);if(mo)hs-=mo[0].length
 var m0=h.slice(hs,o.he).match(/^([^<]*)<\/(strong|b|em)>\s*/);if(m0){hs+=m0[0].length;txt=txt.slice(m0[1].trim().length).trim()}
 var he=o.he;var mc=h.slice(he).match(/^<\/(a|strong|em|b|span)>/);var span=h.slice(hs,he)
 var op=(span.match(/<(a|strong|em|b|span)\b/gi)||[]).length,cl=(span.match(/<\/(a|strong|em|b|span)>/gi)||[]).length
 if(op>cl&&mc){he+=mc[0].length;span=h.slice(hs,he);cl++}
 return {hs:hs,he:he,txt:txt,bal:op===cl}}
function unidades(p){var h=p.content.raw,segs=textMap(h),us=[]
 oraciones(h).forEach(function(o){var esB=marcada(o),pc=/\d\s?%/.test(o.txt),ae=/LabLab[^.]{0,40}(más de|\+)\s?\d+ años|\d+ años de experiencia en outplacement|senior con más de \d+ años/i.test(o.txt)
  if(!pc&&!ae)return;var f=spanFix(h,o);var seg=segs.find(s=>s.m[0]<=o.hs&&s.m[s.m.length-1]>=o.hs);
  us.push({k:us.length,tipo:esB?'barrido':(pc?'porcentaje':'anios'),txt:f.txt,ctx:seg?seg.t.replace(/\s+/g,' ').trim().slice(0,700):'',hs:f.hs,he:f.he,bal:f.bal,celda:/<t[dh][^>]*>\s*$/.test(h.slice(Math.max(0,f.hs-200),f.hs))})})
 return us}

// Atribuciones a INE/DT/SENCE con un número que no es porcentaje (p. ej. «según el INE, 5,2 meses»): k = 'a0', 'a1'…
var ATR=/(según|de acuerdo (a|con)|datos del?|estudios? (del?|de la|reciente)|informe|encuesta|reporte)[^.]{0,40}(INE|DT\b|SENCE|Dirección del Trabajo|OCDE)|(INE|SENCE|\bDT\b|Dirección del Trabajo)[^.]{0,30}(indica|muestra|reporta|revela|señala|estima)/i
function atribuciones(p){var h=p.content.raw,us=[]
 oraciones(h).forEach(function(o){if(/\d\s?%/.test(o.txt)||!ATR.test(o.txt)||!/\d/.test(o.txt.replace(/20\d\d/g,'')))return
  var f=spanFix(h,o);us.push({k:'a'+us.length,tipo:'atribucion',txt:f.txt,hs:f.hs,he:f.he,bal:f.bal})})
 return us}

// Atribuciones SIN número a INE/DT/SENCE/OCDE o a «estudios/encuestas/informes» genéricos (2.ª pasada 28 nov): k = 'b0', 'b1'…
var ATR2=/(según|de acuerdo (a|con)|conforme a)[^.]{0,60}(INE|\bDT\b|SENCE|Dirección del Trabajo|OCDE|Instituto Nacional de Estad|estudios?|encuestas?|informes?|reportes?|datos|estadísticas|investigaci)|(INE|SENCE|\bDT\b|Dirección del Trabajo|OCDE|estudios?|encuestas?|informes?|investigaciones|datos)( recientes?| del? [^.]{0,40})? (indican|indica|muestran|muestra|reportan|reporta|revelan|revela|señalan|señala|estiman|estima|sugieren|sugiere|demuestran|demuestra|confirman|destacan)/i
function atribucionesSinNumero(p){var h=p.content.raw,us=[]
 oraciones(h).forEach(function(o){if(/\d\s?%/.test(o.txt)||/Cadem/i.test(o.txt)||!ATR2.test(o.txt))return
  if(ATR.test(o.txt)&&/\d/.test(o.txt.replace(/20\d\d/g,'')))return
  var f=spanFix(h,o);us.push({k:'b'+us.length,tipo:'atribucion-sin-numero',txt:f.txt,hs:f.hs,he:f.he,bal:f.bal})})
 return us}
module.exports={atribucionesSinNumero:atribucionesSinNumero,textMap:textMap,oraciones:oraciones,marcada:marcada,unidades:unidades,atribuciones:atribuciones,KW:KW}
