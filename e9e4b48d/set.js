export const options=[
 ['Утро','Молочный','Дуб','#ede4d3','#bc8651','oak','film','profile'],
 ['Тишина','Олива','Светлый кварц','#68714f','#efe2cc','quartz','film','bar'],
 ['Вечер','Орех','Графит','#7f5238','#393534','stone','wood','none']
]
export function make(f,t,h,len=3.6){
 const a=options[f],b=options[t]
 return {layout:'straight',lengths:[len],facade:{color:a[3],finish:a[6]},top:{color:b[4],kind:b[5]},apron:{kind:'stone',color:f===2?'#5a4739':'#e5d0b1'},handles:a[7],mezz:h===1?.36:0,hood:h===0,upper:h===2?{color:'#453128',finish:'film'}:null}
}