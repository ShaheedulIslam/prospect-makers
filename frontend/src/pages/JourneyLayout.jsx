import { useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import Stepper from '../components/Stepper'
import { STEPS } from '../journey/steps'

//this is the frame around the whole journey
// it works out which step the user is at
// how far along the steps we are
// lets us control exactly how to go back and forth

// use location returns the current url

// use navigate lets us go to a different url


export default function JourneyLayout() {

    const [furthest, setFurthest] = useState(0)
    const { pathname } = useLocation()
    const navigate = useNavigate()

    
}