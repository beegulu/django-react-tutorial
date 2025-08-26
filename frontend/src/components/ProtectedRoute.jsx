// we need a authorization token befire we access the Protected Route
import {Navigate} from "react-router-dom"
import {jwtDecode} from "jwt-decode"
import api from "../api"
import { REFRESH_TOKEN, ACCESS_TOKEN } from "../constants"
import { useState, useEffect } from "react"


function ProtectedRoute({children}){
    const[isAuthorized, setIsAuthorized]= useState(null)

    useEffect(()=> {
        auth().catch(() => setIsAuthorized(false))
    } , [])
    const refreshToken = async() =>{ //automatically refreshes the token
        const refreshToken =localStorage.getItem(REFRESH_TOKEN)
        try{
            const res = await api.post("/api/token/refresh/",{refresh: refreshToken,});
            if (res.status===200){
                localStorage.setItem(ACCESS_TOKEN, res.data.access)
                setIsAuthorized(true)
            } else {
                setIsAuthorized(false)
            }
        }

        catch(error){
            console.log(error);
            setIsAuthorized(false)
        }

    }

    const auth = async() => { //if we need to refresh the token or if we are good to go
        const token = localStorage.getItem(ACCESS_TOKEN)
        if(!token){
            setIsAuthorized(false)
            return
        }
        const decoded = jwtDecode(token) //gives the value and the expiration date
        const tokenExpiration = decoded.exp
        const now=Date.now()/1000

        if(tokenExpiration <now){
            await refreshToken()
        }
        else{
            setIsAuthorized(true)
        }

    }

    if(isAuthorized===null){
        return <div>Loading...</div>
    }
    return isAuthorized ? children : <Navigate to="/login"/>
}

export default ProtectedRoute