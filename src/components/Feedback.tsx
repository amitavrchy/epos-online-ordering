"use client"
import {useState} from 'react'
import {API_URL} from '@/lib/api'
export function Feedback({token}:{token:string}){
 const [stars,setStars]=useState(0)
 const [review,setReview]=useState('')
 const [message,setMessage]=useState('')
 const [url,setUrl]=useState('')
 const [done,setDone]=useState(false)
 async function submit(){
 try{
 const r=await fetch(API_URL+'/v1/feedback/'+encodeURIComponent(token),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stars,review})})
 const result=await r.json()
 if(!r.ok)throw Error(result.message)
 setMessage('Thanks for sharing your experience.')
 setUrl(result.url??'');setDone(true)
 }catch(e){setMessage((e as Error).message)}
 }
 return <main className="basket" style={{maxWidth:500,margin:'40px auto'}}><h1>Rate your visit</h1>
 {!done&&<form onSubmit={e=>{e.preventDefault();void submit()}}>
 <div>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-pressed={n===stars} aria-label={n+' stars'} onClick={()=>setStars(n)} style={{fontSize:26,color:n<=stars?'#a26508':'#7a858e'}}>{n<=stars?'★':'☆'}</button>)}</div>
 <label>Comments (optional)<textarea value={review} maxLength={500} onChange={e=>setReview(e.target.value)}/></label>
 <button disabled={!stars} className="checkout">Submit feedback</button></form>}
 <p role="status">{message}</p>{url&&<a href={url} rel="noreferrer">Leave a public review</a>}</main>
}
