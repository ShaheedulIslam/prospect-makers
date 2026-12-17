import { useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import Stepper from '../components/Stepper'
import { STEPS } from '../steps'
import {DEFAULT_BEDROOMS} from '../bedrooms'

//this is the frame around the whole journey
// it works out which step the user is at
// how far along the steps we are
// lets us control exactly how to go back and forth

// use location returns the current url

// use navigate lets us go to a different url


export default function JourneyLayout() {

    // keep saved stops when the user switches between steps
    const [destinations, setDestinations] = useState([])
    const [furthest, setFurthest] = useState(0)

       // search answers live here so they aren't lost when we change step
    const [budget, setBudget] = useState('')
    const [bedrooms, setBedrooms] = useState(DEFAULT_BEDROOMS)

    const { pathname } = useLocation()
    const navigate = useNavigate()

    // our url should match out steps name
    const current = STEPS.findIndex((s) => s.path === pathname)

    // deleting the last stop should also lock the results link and browser history
    let unlocked = furthest
    if (destinations.length === 0 && furthest === 2) {
        unlocked = 1
    }

    //below prevents skipping ahead if the user types /[STEPNAME] into the url
    if (current > unlocked) return <Navigate to={STEPS[unlocked].path} replace />

    //defining the next and back functionality (i.e. we have to newly define what is the furthest step we are at
    // and we have to ensure a valid move is being made)
    function goNext() {
        //never let it go past the final step
        const next = Math.min(current + 1, STEPS.length - 1)

        //checking in the scenario that we have been going back and are not returning to og position
        setFurthest((f) => Math.max(f, next))

        navigate(STEPS[next].path)

    }

    function goBack() {
        if (current > 0) navigate(STEPS[current - 1].path)
    }

    
    return (
    <>
        <Stepper currentIndex={current} furthestIndex={unlocked} />

        <main className="journey__panel">
        <Outlet
            context={{
                destinations,
                setDestinations,
                goNext,
                goBack,
                isFirst: current === 0,
                isLast: current === STEPS.length - 1,
                budget,
                setBudget,
                bedrooms,
                setBedrooms,
            }}
        />
        </main>
    </>
    )



}