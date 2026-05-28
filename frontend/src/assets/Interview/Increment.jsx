import { useState,useEffect } from "react";


const Increment=()=>{

    const [count,setCount]=useState(0);

    const add=()=>{
        setCount((prev)=>prev+1);
    }
      const sub=()=>{
        setCount((prev)=>(prev>0?prev-1:0));
               
    }

    return(
        <>
        
       
        <div className="flex  items-center justify-center gap-5 mt-10">
        <button onClick={()=>add()} className="b-2 bg-amber-200 px-2 py-2 gap-2.5 ">+</button>
         <h1 className="font-bold ">Count : {count}</h1>
        <button onClick={()=>sub()} className="b-2  bg-amber-200 px-2 py-2 ">-</button>
        </div>
        
        </>
    )

}

export default Increment;