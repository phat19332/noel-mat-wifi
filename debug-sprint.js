'use strict';
const DebugSprint=(()=>{
 const normal=[
  {code:'return strength > 70;',vi:'Mạng từ 70% trở lên được nộp, kể cả đúng 70%.',en:'Send at 70% signal or higher, including exactly 70%.',want:e=>e.strength>=70},
  {code:'return strength >= 70 && fake;',vi:'Mạng thật, sóng từ 70%. Mạng giả phải chặn.',en:'Send on real networks at 70% or higher. Block fake Wi-Fi.',want:e=>e.strength>=70&&!e.fake},
  {code:'return urgent || strength >= 60;',vi:'Chỉ nộp gói gấp có sóng từ 60%. Hai điều kiện phải đúng cùng lúc.',en:'Send urgent packets only, at 60% or higher. Both conditions must hold.',want:e=>e.urgent&&e.strength>=60},
  {code:'return strength >= 90;',vi:'Gói này cần sóng lớn hơn 90%, không tính đúng 90%.',en:'Send above 90% only, not exactly 90%.',want:e=>e.strength>90},
  {code:'return !fake || urgent;',vi:'Chỉ nộp gói gấp qua mạng thật. Đừng gửi gói thường.',en:'Send urgent packets over real Wi-Fi only. Do not send regular packets.',want:e=>!e.fake&&e.urgent},
  {code:'return strength <= 45 && !fake;',vi:'Nộp qua mạng thật nếu sóng từ 45% trở lên.',en:'Use real Wi-Fi at 45% signal or higher.',want:e=>e.strength>=45&&!e.fake}
 ];
 const bosses=[
  {code:'if (urgent || fake) return strength >= 45;\nreturn strength >= 70 || !fake;',vi:'Chặn mọi mạng giả. Mạng thật: gói gấp nộp từ 45%, gói thường nộp từ 70%. Sửa cả hai nhánh.',en:'Block all fake Wi-Fi. On real Wi-Fi, urgent packets need 45%; regular packets need 70%. Fix both branches.',want:e=>!e.fake&&e.strength>=(e.urgent?45:70)},
  {code:'if (fake) return urgent || strength >= 95;\nreturn strength >= 65 && !urgent;',vi:'Router dự phòng: mạng giả chỉ được nộp gói gấp có sóng ít nhất 95%. Mạng thật nộp mọi gói từ 65%.',en:'Fallback router: fake Wi-Fi can send urgent packets only at 95% or more. Real Wi-Fi can send any packet at 65% or more.',want:e=>e.fake?e.urgent&&e.strength>=95:e.strength>=65}
 ];
 function choose(n,rnd=Math.random){const boss=n>=3&&rnd()<.23;return {boss,j:(n-1)%(boss?bosses.length:normal.length),left:boss?25:15};}
 function get(q){return (q.boss?bosses:normal)[q.j];}
 function check(q,src,compile){
  const f=compile(src),{want}=get(q);
  const signals=[0,15,44,45,59,60,64,65,69,70,71,89,90,91,94,95,96,100];
  for(const strength of [...signals,...Array.from({length:101},(_,n)=>n)]){
    for(const fake of [false,true])for(const urgent of [false,true]){
      const e={strength,fake,urgent},expected=want(e),actual=f(e);
      if(expected!==actual)return {...e,expected,actual};
    }
  }
  return null;
 }
 return {choose,get,check};
})();
if(typeof module==='object'&&module.exports)module.exports=DebugSprint;

