import {useState, useEffect} from 'react';

export default function Timer() {
  const [seconds, setSeconds] = useState(0);
    useEffect(() => {   
    const interval = setInterval(() => {
      setSeconds(prevSeconds => prevSeconds + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);


return(
    <div className='flex flex-col items-center justify-center h-screen'>
    <p className='mt-5 text-lg font-bold text-blue-500'>The Timer Function</p>
    <h1 className=' mt-5 text-2xl font-bold'>Seconds: {seconds}</h1>
    </div>
)

}