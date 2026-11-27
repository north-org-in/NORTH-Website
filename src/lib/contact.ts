export function contactEnabled(){return Boolean(process.env.CONTACT_API_KEY&&process.env.CONTACT_FROM&&process.env.CONTACT_TO&&process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN)}
export async function rateLimit(ip:string):Promise<boolean>{
 const url=process.env.UPSTASH_REDIS_REST_URL!,token=process.env.UPSTASH_REDIS_REST_TOKEN!;
 const key=`north:contact:${ip}:${Math.floor(Date.now()/3600000)}`;
 const response=await fetch(`${url}/pipeline`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify([['INCR',key],['EXPIRE',key,3600]]),signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error('Rate limiter unavailable');
 const result=await response.json() as {result?:number;error?:string}[];
 if(result.some(r=>r.error)||typeof result[0]?.result!=='number')throw new Error('Rate limiter unavailable');
 return result[0].result<=5;
}
