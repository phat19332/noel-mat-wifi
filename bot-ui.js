'use strict';
(()=>{
const ui={
vi:{arcade:'⚡ Arcade 30s',code:'⌨ Ca debug',heading:'Debug cứu Noel',kicker:'KHOA IT / PHÒNG MÁY 23:59',intro:'Cây thông có mạng, nhưng bot nộp lab viết sai. Sửa điều kiện để nó tự gửi đúng gói.',levels:['01 · Bắt sóng','02 · Né mạng giả','03 · Cứu deadline'],goals:['Chỉ nộp khi sóng từ 70% trở lên.','Chỉ nộp khi sóng từ 70% trở lên VÀ không phải mạng giả.','Chặn mọi mạng giả. Gói gấp nộp từ 45% sóng; gói thường vẫn từ 70%.'],hints:['“Từ 70%” tính cả 70. Đổi mốc so sánh trong dòng return.','Kết hợp hai điều kiện bằng &&. !fake nghĩa là “không giả”.','Nhánh if xử lý gói gấp trước. Nhớ chặn mạng giả trong nhánh đó và dùng mốc 45.'],variables:['strength = % sóng','fake = mạng giả','urgent = gói gấp'],editor:'Sửa thân hàm',run:'▶ Chạy test',next:'Mở màn tiếp →',hint:'Gợi ý nếu bí',actual:'Bot làm',expected:'Cần làm',send:'Gửi',block:'Giữ',real:'thật',fake:'giả',urgent:'gấp',normal:'thường',queue:'Hàng đợi packet',empty:'Chạy test để xem bot làm gì với từng gói.',pending:'Đang gửi qua cây thông…',good:(p,n)=>p+'/'+n+' test đạt. Lab qua cửa rồi!',bad:(p,n)=>p+'/'+n+' test đạt. Xem dòng có × để biết bot sai ở đâu.',done:'DONE! Cây thông đã merge PR. Chúc Noel vui vẻ 🎄',err:'Bot chưa chạy:',errors:{expected:x=>'Thiếu hoặc đặt sai vị trí '+x,token:x=>'Không hiểu ký hiệu hoặc biến '+x,extra:x=>'Còn lệnh thừa sau return: '+x,long:()=> 'Đoạn code quá dài hoặc lồng quá sâu.',number:x=>'Số ngoài phạm vi: '+x,expression:()=> 'Cần một giá trị hoặc điều kiện ở đây.'}},
en:{arcade:'⚡ 30s arcade',code:'⌨ Debug shift',heading:'Debug to save Christmas',kicker:'IT LAB / 23:59',intro:'The tree has Wi-Fi, but the lab bot is broken. Fix its rules so it sends the right packets.',levels:['01 · Get signal','02 · Spot fake Wi-Fi','03 · Save deadline'],goals:['Submit only when the signal is at least 70%.','Submit only if signal is at least 70% AND the network is not fake.','Block all fake networks. Urgent packets can submit at 45%; regular ones still need 70%.'],hints:['“At least 70%” includes 70. Change the cutoff in the return statement.','Join the two conditions with &&. !fake means “not fake”.','Use if for urgent packets first. Block fake networks in that branch and use the 45 cutoff.'],variables:['strength = signal %','fake = fake network','urgent = urgent packet'],editor:'Edit the function body',run:'▶ Run tests',next:'Next stage →',hint:'Need a hint?',actual:'Bot did',expected:'Expected',send:'Send',block:'Hold',real:'real',fake:'fake',urgent:'urgent',normal:'normal',queue:'Packet queue',empty:'Run tests to see what happens to each packet.',pending:'Sending via the tree…',good:(p,n)=>p+'/'+n+' tests passed. Lab submitted!',bad:(p,n)=>p+'/'+n+' tests passed. Check the rows marked ×.',done:'DONE! The Christmas tree merged your PR. 🎄',err:'Bot could not run:',errors:{expected:x=>'Expected '+x,token:x=>'Unknown symbol or variable '+x,extra:x=>'Unexpected code after return: '+x,long:()=> 'Your code is too long or nested.',number:x=>'Number out of range: '+x,expression:()=> 'Expected a value or condition.'}}
};
const $=id=>document.getElementById(id);
const txt=(id,v)=>{$(id).textContent=v};
const key='noel-lab-progress-v1';
let progress=0;try{progress=Math.min(3,Math.max(0,Number(localStorage.getItem(key))||0));}catch{}
let level=Math.min(2,progress),active=false,outcome=null,err=null,anim=null,count=0;
const drafts=[...LabBot.starters];
const d=()=>document.documentElement.lang==='en'?ui.en:ui.vi;
const program=$('botSource'),tabs=[0,1,2].map(i=>$('labLevel'+i));
function setMode(on){
 active=on;$('lab').hidden=!on;$('card').hidden=on;$('foot').hidden=on;
 $('modeArcade').setAttribute('aria-pressed',String(!on));$('modeCode').setAttribute('aria-pressed',String(on));
 update();
}
function go(i){if(i>progress||anim)return;drafts[level]=program.value;level=i;program.value=drafts[i];count=0;outcome=null;err=null;$('labDetails').open=false;update();}
function queue(){
 const t=d(),root=$('labRows');root.replaceChildren();
 if(!outcome)return;
 for(const r of outcome.rows.slice(0,count)){
   const row=document.createElement('li');row.className=r.want===r.got?'pass':'fail';
   const icon=document.createElement('b');icon.textContent=r.want===r.got?'✓':'×';
   const packet=document.createElement('code');packet.textContent=r.strength+'% · '+(r.fake?t.fake:t.real)+(level===2?' · '+(r.urgent?t.urgent:t.normal):'');
   const decision=document.createElement('small');decision.textContent=t.actual+': '+(r.got?t.send:t.block)+' · '+t.expected+': '+(r.want?t.send:t.block);
   row.append(icon,packet,decision);root.append(row);
 }
}
function update(){
 const t=d();
 const map={modeArcade:t.arcade,modeCode:t.code,labTitle:t.heading,labTag:t.kicker,labIntro:t.intro,labGoal:t.goals[level],labHintLabel:t.hint,labHint:t.hints[level],labLabel:t.editor,labRun:t.run,labNext:t.next,labQueue:t.queue};
 for(const [id,value] of Object.entries(map))txt(id,value);
 t.variables.forEach((v,i)=>txt('labVar'+i,v));
 tabs.forEach((e,i)=>{e.textContent=t.levels[i];e.disabled=i>progress||Boolean(anim);e.setAttribute('aria-pressed',String(i===level));});
 $('labRun').disabled=Boolean(anim);program.readOnly=Boolean(anim);
 $('labNext').hidden=Boolean(anim)||!outcome||outcome.passes!==outcome.total||level===2;
 const status=err?t.err+' '+(t.errors[err.type]??t.errors.expression)(err.arg):anim?t.pending:!outcome?t.empty:
   (outcome.passes===outcome.total?t.good(outcome.passes,outcome.total)+(level===2?' '+t.done:''):t.bad(outcome.passes,outcome.total));
 txt('labStatus',status);queue();
}
function run(){
 if(anim)return;
 drafts[level]=program.value;err=null;outcome=null;count=0;
 try{outcome=LabBot.check(program.value,level);}catch(e){err=e;update();return;}
 const finish=()=>{
   clearInterval(anim);anim=null;
   if(outcome.passes===outcome.total&&progress<=level){progress=level+1;try{localStorage.setItem(key,progress);}catch{}}
   update();
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){count=outcome.rows.length;finish();return;}
 anim=setInterval(()=>{count++;if(count>=outcome.rows.length)finish();else update();},155);update();
}
$('modeArcade').onclick=()=>setMode(false);$('modeCode').onclick=()=>setMode(true);
tabs.forEach((e,i)=>e.onclick=()=>go(i));
$('labRun').onclick=run;$('labNext').onclick=()=>go(Math.min(2,level+1));
$('language').addEventListener('click',update);
program.addEventListener('input',()=>{if(err||outcome){err=null;outcome=null;count=0;update();}});
program.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run();}});
program.value=drafts[level];setMode(false);
})();

