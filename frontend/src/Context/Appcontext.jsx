import axios from 'axios'
import { createContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'


export const Appcontext = createContext()


const AppContextProvider=(props)=>{
    const [user, setuser] = useState(false)
    const [showLogin, setshowLogin] = useState(false)
    const [token, settoken] = useState(localStorage.getItem('token'))

    const [credit, setcredit] = useState(false)

    const backendurl = import.meta.env.VITE_API_URL || 'http://localhost:5000'

    const navigate= useNavigate()



    const loadCreaditsData= async () => {
      try {
        if (!token) {
          console.warn('No token available for credits request');
          return;
        }
        
        const {data}= await axios.get(backendurl + '/api/user/credits',{headers:{'token': token}})
        if (data.success) {
          setcredit(data.credits)
          setuser(data.user)
        }
      } catch (error) {
        console.log(error);
        if (error.response?.status === 401) {
          settoken(null);
          localStorage.removeItem('token');
        }
        toast.error(error.message)
        
      }
    }

    const generateimg= async (prompt) => {
      try {
        if (!token) {
          toast.error('Please login to generate images');
          return null;
        }

       const {data }=  await axios.post(backendurl + '/api/image/generateimg',{prompt},{headers:{'token': token}}) 
if (data.success) {
  loadCreaditsData()
  return data.image
}else{
  toast.error(data.message)
  loadCreaditsData()

  if(data.creditBalance === 0){
    navigate('/buy')

  }
}

      } catch (error) {
        console.error('Image generation error:', error);
        if (error.response?.status === 401) {
          settoken(null);
          localStorage.removeItem('token');
          toast.error('Session expired. Please login again');
          return null;
        }
        toast.error(error.response?.data?.message || error.message)
        return null;
      }
    }

    const logOut= ()=>{ 
        localStorage.removeItem('token')
        settoken(null)
        setuser(null)
    }

    useEffect(() => {
      if(token){
        loadCreaditsData()
      }
    
    }, [token])
    
    
    const value={
        user,setuser, showLogin ,setshowLogin,backendurl,token,settoken,credit,setcredit,loadCreaditsData,logOut,generateimg
    }
    return(
        <Appcontext.Provider value={value}>
            {props.children}

        </Appcontext.Provider>
    )
}
export default AppContextProvider;