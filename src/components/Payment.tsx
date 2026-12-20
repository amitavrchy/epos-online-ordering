"use client";
import {useEffect,useState} from 'react'
import {API_URL} from '@/lib/api'
export function Payment({id}:{id:string}){
 const [info,setInfo]=useState<{name:string;currency:string;amount:number;description:string}|null>(null)
 const [result,setResult]=useState('')
 const url=API_URL+'/v1/link/'+encodeURIComponent(id)
 useEffect(()=>{void fetch(url).then(async r=>{if(r.ok)setInfo(await r.json());else setResult('Expired or unavailable')}).catch(()=>setResult('Connection failed'))},[url])
 return <main className="page"><h1>Payment simulator</h1><p>No money will be taken.</p>
 {info&&<><h2>{info.name}</h2><p>{info.description} · {info.currency} {(info.amount/100).toFixed(2)}</p>
 <button disabled={!!result} onClick={()=>void fetch(url+'/simulate',{method:'POST'}).then(r=>setResult(r.ok?'Simulation complete':'Expired or used')).catch(()=>setResult('Connection failed'))}>Simulate payment</button></>}
 <p>{result}</p></main>
}