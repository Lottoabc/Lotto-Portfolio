// Inline vector diagrams explain each project without needing a poster or an external library.
function diagram(id, step) {
  const box = (x,y,w,h,depth,accent=false) => {
    const points = [x-w,y, x,y-depth, x+w,y, x,y+depth].join(' ');
    return '<g class="'+(accent?'focus-box':'')+'"><path class="face" d="M'+(x-w)+' '+y+'l'+w+' '+depth+'v'+h+'l-'+w+' -'+depth+'Z"/>'+
      '<path class="shade" d="M'+x+' '+(y+depth)+'l'+w+' -'+depth+'v'+h+'l-'+w+' '+depth+'Z"/>'+
      '<polygon class="top" points="'+points+'"/></g>';
  };
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const grid='<path class="guides" d="M14 80H226M120 2V160"/>'+
    '<g class="guides"><path d="M28 32 212 128M28 128 212 32M28 66 156 132M85 29 212 95M28 95 155 29M85 132 212 66"/></g>';
  const base = box(120,109,82,6,39);
  const axes='<path class="guides" d="M48 82v44m144-44v44M40 111 120 151 200 111"/>';
  const ring=(x,y,r)=>'<circle class="paper" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const socket=box(120,105,63,10,32)+
    '<path class="shade" d="m120 83 42 22-42 22-42-22Z"/><path class="top" d="m120 91 34 18-34 18-34-18Z"/>';
  const svg = {
    dunhuang: [
      base + box(120,100,60,8,29)+box(120,95,48,5,23)+
      '<path class="dash" d="m120 75 34 17-34 17-34-17zM86 46V92M154 46V92M120 63v46"/>'+
      box(120,33,34,20,17,true)+'<path class="accent" d="M175 46v34m-5-6 5 6 5-6"/><path d="m102 37 15 8 20-10-15-8Z"/>',
      '<path class="guides" d="M120 0V158M80 15v130m80-130v130M45 145h150M45 12h150"/>'+
      box(120,128,43,6,19)+box(120,117,36,8,16)+
      '<path class="face" d="M93 105q-16-4-9-12t28-7l16 1q23-4 29 7t-16 13q-27 6-48-2Z"/>'+
      '<path class="shade" d="M98 98q13-10 35-9m-26 16q21-10 40-8"/>'+
      '<path class="face" d="M101 75q7-10 6-15-6-12-1-15l10-4h8l10 4q5 4-1 15-1 5 6 15c-10 6-28 6-38 0Z"/>'+
      '<path d="M109 47q8 11 23 15m-24 4q17-4 22-19m-23 26q11-1 25-8"/>'+
      '<path class="ink" d="M85 49q-9 0-12 12l-6 14q-2 7 5 7l15-4 4-5-12-1 8-16q2-5-2-7Zm70 0q9 0 12 12l6 14q2 7-5 7l-15-4-4-5 12-1-8-16q-2-5 2-7Z"/>'+
      '<path class="face" d="M110 18q-1-10 10-10t10 10l-1 9-7 7h-4l-7-7Z"/><path class="shade" d="M109 19q-1-13 8-13V3h6v3q9 0 8 13l-5-5h-12Z"/>'+
      '<path class="dash" d="M116 24H65M132 52h66M120 129h75"/>'+ring(65,24,3)+ring(198,52,3)+ring(195,129,3),
      '<g transform="matrix(1 -.29 0 1 72 50)"><rect class="shade" x="6" y="5" width="104" height="99" rx="3"/><rect class="paper" width="104" height="99" rx="3"/>'+
      '<path class="accent" d="M12 14h46M12 19h22"/><path d="M58 34h34m-34 8h34m-34 8h26m-26 8h34m-34 8h30M12 78h80m-80 8h53"/>'+
      '<rect class="face" x="12" y="29" width="38" height="40" rx="1"/><path class="ink" d="m17 63 4-4v-3l-2-1 4-3v-3l-2-1 4-3v-3l-2-1 8-6 8 6-2 1v3l4 3-2 1v3l4 3-2 1v3l4 4Z"/><path d="M26 42h10m-12 7h14m-16 7h18"/></g>'+
      '<path class="dash" d="M55 67v35m-5-5 5 5 5-5M199 50v35m-5-5 5 5 5-5"/>'
    ],
    twin:[
      '<circle cx="105" cy="58" r="24" class="ink"/>'+range(12,i=>'<path transform="rotate('+i*30+' 105 58)" d="M105 25V17"/>')+
      '<path class="paper" d="M77 96a16 16 0 0 1-1-32 20 20 0 0 1 26-11 33 33 0 0 1 61 13 15 15 0 1 1 4 30Z"/>'+
      '<path class="accent" d="M85 106l-5 10m19-10-8 16m22-16-4 8m18-8-9 18m23-18-5 10m19-10-10 20"/>'+
      '<path class="dash" d="M52 137h138M42 96h20m125 0h15"/>',
      '<path class="dash" d="M58 67Q120 -45 184 67"/>'+ring(165,39,5)+
      base+box(120,32,22,64,11,true)+
      range(6,i=>'<path d="M102 '+(42+9*i)+'l14 7m8 0 14-7"/>')+
      box(81,68,16,39,8)+range(3,i=>'<path d="M69 '+(78+9*i)+'l9 4.5m6 0 9-4.5"/>')+
      box(158,77,17,30,8.5)+range(2,i=>'<path d="M145 '+(87+9*i)+'l10 5m6 0 10-5"/>')+
      box(119,103,17,24,8.5,true)+'<path d="M107 113l9 4.5m6 0 9-4.5"/>',
      '<g transform="matrix(1 -.26 0 1 51 52)"><path class="face" d="M0 0h100v58H30L13 74V58H0Z"/><path class="accent" d="M16 17h60m-60 10h70m-70 10h42"/></g>'+
      '<g transform="matrix(1 -.26 0 1 98 94)"><path class="ink" d="M0 0h86v46h-9v12L60 46H0Z"/><circle cx="27" cy="24" r="3"/><circle cx="43" cy="24" r="3"/><circle cx="59" cy="24" r="3"/></g>'
    ],
    pico:[
      '<g transform="translate(45 57) rotate(-26 38 38)"><path class="shade" d="M17 25q-7 18 0 26l8 43q4 10 18 2l3-52 10-13Z"/>'+
      '<ellipse class="paper" cx="35" cy="26" rx="24" ry="18"/><ellipse class="face" cx="35" cy="22" rx="35" ry="20"/>'+
      '<ellipse class="paper" cx="35" cy="22" rx="28" ry="14"/><ellipse class="ink" cx="28" cy="23" rx="8" ry="6"/><circle cx="46" cy="23" r="3"/><circle cx="42" cy="15" r="2"/></g>'+
      '<path class="dash" d="M93 65 165 37"/>'+box(169,33,24,27,12,true)+ring(154,50,3),
      axes+socket+'<path class="dash" d="M87 51v51M153 51v51m-33-41v59"/>'+box(120,31,33,37,17,true)+
      '<path class="accent" d="M169 54v29m-5-5 5 5 5-5M71 54v29m-5-5 5 5 5-5"/>',
      '<g transform="matrix(1 -.18 0 1 102 29)"><rect class="face" x="0" y="0" width="93" height="75" rx="4"/><rect class="paper" x="-6" y="-6" width="93" height="75" rx="4"/><path d="M-6 10h93M8 24h63M8 39h63M8 54h63"/>'+ring(26,24,4)+ring(58,39,4)+ring(38,54,4)+'</g>'+
      box(91,117,48,6,24)+box(91,90,27,27,14,true)
    ]
  };
  return '<svg aria-hidden="true" viewBox="0 0 240 160">'+grid+svg[id][step]+'</svg>';
}
