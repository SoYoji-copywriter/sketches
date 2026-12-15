export const options=[
 ['Утро','Молочный','Дуб','#ede4d3','#bc8651','oak','film','profile'],
 ['Тишина','Олива','Светлый кварц','#808971','#f4f0e9','quartz','enamel','bar'],
 ['Вечер','Орех','Графит','#835538','#393534','stone','wood','none']
]
export function make(f,t,h,len=3.6){
 const a=options[f],b=options[t]
 return {layout:'straight',lengths:[len],facade:{color:a[3],finish:a[6]},top:{color:b[4],kind:b[5]},handles:options[h][7],mezz:h===1,talls:h===2?2:1,hood:h===0,upper:h===2?{color:'#5c534e',finish:'film'}:null}
}