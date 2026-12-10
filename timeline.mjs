export const CUT=2.587667, DURATION=7.129333;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function stateAt(t){
 const time=Math.max(0,Math.min(DURATION,Number.isFinite(t)?t:0));
 return {time,shot:time<CUT?'exterior':'bedroom',progress:time<CUT?time/CUT:(time-CUT)/(DURATION-CUT),wake:smooth((time-3.8)/2.3),breath:Math.sin(time*1.7)*0.006};
}
