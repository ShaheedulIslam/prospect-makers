import StepNavigation from "../components/StepNavigation";
import ResultsList from "../components/ResultsList";
import { districts } from "../test/fixtures/districts";

export default function ResultsPage() {
    return (
        <section>
            <ResultsList districts={districts} />
            <StepNavigation />
        </section>
    )

}