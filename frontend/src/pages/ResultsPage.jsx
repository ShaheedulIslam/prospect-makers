
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import StepNavigation from '../components/StepNavigation'
import ResultsList from '../components/ResultsList'
import { buildSearch } from '../utils/buildSearch'
import { getRecommendations } from '../services/recommendations'

export default function ResultsPage() {
    // the answers the user gave on the earlier steps
    const { destinations, bedrooms, budget } = useOutletContext()

    const [districts, setDistricts] = useState([])
    const [status, setStatus] = useState('loading')   // 'loading', 'done' or 'error'
    const [errorMessage, setErrorMessage] = useState('')
    const [attempt, setAttempt] = useState(0)         // goes up by one each time Retry is clicked

    useEffect(() => {
        // if the user leaves this page before the answer comes back, we ignore that answer
        let ignore = false

        getRecommendations(buildSearch({ bedrooms, budget, destinations }))
            .then((data) => {
                if (ignore) return
                setDistricts(data.districts)
                setStatus('done')
            })
            .catch((error) => {
                if (ignore) return
                setErrorMessage(error.message)
                setStatus('error')
            })

        return () => {
            ignore = true
        }
    }, [attempt, bedrooms, budget, destinations])

    function retry() {
        // the Retry button disappears while loading, so it can't be clicked twice
        setStatus('loading')
        setAttempt(attempt + 1)
    }

    return (
        <section>
            {status === 'loading' && <p role="status">Finding your areas…</p>}

            {status === 'error' && (
                <div role="alert">
                    <p>{errorMessage}</p>
                    <button type="button" onClick={retry}>Retry</button>
                    <p>Or use Back to change your answers.</p>
                </div>
            )}

            {status === 'done' && districts.length === 0 && (
                <p>We couldn't find any areas for these answers. Use Back to change them and try again.</p>
            )}

            {status === 'done' && districts.length > 0 && <ResultsList districts={districts} />}

            <StepNavigation />
        </section>
    )
}
