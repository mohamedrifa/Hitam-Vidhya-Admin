import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../../config/firebase";

const AuthContext = React.createContext();


export function AuthProvider({childern}){

    const [currentUser,setCurentUser]=useState(null)
    const [userLoggedIn, setUserLoggedIn]=useState(false);
    const[loading, setLoading]=useState(true);


    useEffect(()=>{
        const unsubscribe=onAuthStateChanged(auth, initializeUser)

        return unsubscribe;

    },[]);


    async function initializeUser(user) {

        if (user){
            setCurentUser({...user})
            setUserLoggedIn(true)
        }
        else{
            setCurentUser(null);
            setUserLoggedIn(false)

        }
        setLoading(false)
        
    }

    const value={
        currentUser,
        userLoggedIn,
        loading
    }

    return(
        <AuthContext.Provider value={value}>

            {!loading && childern}

        </AuthContext.Provider>
    )

}