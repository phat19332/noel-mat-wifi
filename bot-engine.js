'use strict';
const LabBot=(()=>{
 const fail=(type,arg='')=>{const e=new Error(type);e.type=type;e.arg=arg;throw e;};
 const envs=['strength','fake','urgent'];
 const ops={
   '||':(a,b)=>Boolean(a)||Boolean(b()),'&&':(a,b)=>Boolean(a)&&Boolean(b()),
   '==':(a,b)=>Number(a)===Number(b()),'!=':(a,b)=>Number(a)!==Number(b()),
   '>':(a,b)=>a>b(),'<':(a,b)=>a<b(),'>=':(a,b)=>a>=b(),'<=':(a,b)=>a<=b()
 };
 const prec={'||':1,'&&':2,'==':3,'!=':3,'>':4,'<':4,'>=':4,'<=':4};
 function compile(src){
   if(src.length>400)fail('long');
   const source=src.replace(/\/\/[^\n]*/g,'');
   const items=source.match(/\s+|&&|\|\||==|!=|>=|<=|[a-zA-Z_]\w*|\d+|./gu)||[];
   const ts=items.filter(x=>!(/^\s+$/).test(x));let i=0;
   const peek=()=>ts[i],take=()=>ts[i++];
   function need(x){if(peek()!==x)fail('expected',x);i++;}
   function atom(depth){
     if(depth>24)fail('long');
     const x=take();
     if(x==='('){const f=expr(1,depth+1);need(')');return f;}
     if(x==='!'){const f=atom(depth+1);return e=>!f(e);}
     if(x==='true'||x==='false')return ()=>x==='true';
     if(x&&/^\d+$/.test(x)){const n=Number(x);if(n>1000)fail('number',x);return ()=>n;}
     if(envs.includes(x))return e=>e[x];
     if(!x||x===';'||x===')')fail('expression');
     fail('token',x);
   }
   function expr(min,depth){
     let a=atom(depth);
     while(Object.hasOwn(prec,peek())&&prec[peek()]>=min){const op=take(), b=expr(prec[op]+1,depth+1), old=a;a=e=>ops[op](old(e),()=>b(e));}
     return a;
   }
   function ret(){need('return');const f=expr(1,0);need(';');return f;}
   let check=null,yes=null;
   if(peek()==='if'){
     take();need('(');check=expr(1,0);need(')');
     const braces=peek()==='{';if(braces)take();yes=ret();if(braces)need('}');
   }
   const no=ret();
   if(i!==ts.length)fail('extra',peek());
   return input=>Boolean(check&&check(input)?yes(input):no(input));
 }
 const starters=[
   'return strength >= 80;',
   'return strength >= 70;',
   'if (urgent) return strength >= 70;\nreturn strength >= 70 && !fake;'
 ];
 const closed=[
   e=>e.strength>=70,
   e=>e.strength>=70&&!e.fake,
   e=>!e.fake&&e.strength>=(e.urgent?45:70)
 ];
 const entries=[
   [[85,0,0],[70,0,0],[69,0,0],[15,0,0],[100,0,0]],
   [[71,0,0],[92,1,0],[69,0,0],[70,0,0],[15,1,0],[100,1,0]],
   [[65,0,1],[45,0,1],[44,0,1],[93,1,1],[69,0,0],[70,0,0],[95,1,0]]
 ];
 function check(src,level){
   const f=compile(src),truth=closed[level];
   const make=([strength,flag,prio])=>{const e={strength,fake:!!flag,urgent:!!prio};return {...e,want:truth(e),got:f(e)}};
   const rows=entries[level].map(make);let total=0,passes=0,extra=null;
   for(let strength=0;strength<=100;strength++){
      for(const fake of level?[0,1]:[0])for(const urgent of level===2?[0,1]:[0]){
         const test=make([strength,fake,urgent]);total++;if(test.got===test.want)passes++;else if(!extra)extra=test;
      }
   }
   if(extra&&rows.every(e=>e.got===e.want))rows.push(extra);
   return {rows,passes,total};
 }
 return {compile,check,starters};
})();
if(typeof module==='object'&&module.exports)module.exports=LabBot;


