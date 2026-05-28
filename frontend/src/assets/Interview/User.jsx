import React from 'react'
import { useState,useEffect } from 'react'

const User = () => {
    const [users, setUser] = useState([]);
    useEffect(() => {
        // fetch('https://api.testapi.com/users')
        fetch('https://jsonplaceholder.typicode.com/users')
            .then(response => response.json())
            .then(data => setUser(data))
            .catch(error => console.error('Error fetching user data:', error));
    }, []);
  return (
    <div className='flex flex-col items-center justify-center h-screen'>
        <p className='text-2xl font-semibold underline text-blue-500'>User Names</p>       
        <ul className='mt-2'>
            {users.map((user) => (
                <li className='text-xl font-bold mt-2' key={user.id}>{user.id} . {user.name}</li>
            ))}
        </ul>
    </div>
  )
}

export default User
