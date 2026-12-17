import StepNavigation from "../components/StepNavigation";
import { useOutletContext } from "react-router";
import BudgetInput from '../components/BudgetInput';
import BedroomPicker from '../components/BedroomPicker';
import {validateBudget} from '../utils/budget'

export default function FinancesPage() {
    // values come from journey layout
    const { budget, setBudget, bedrooms, setBedrooms } = useOutletContext()

    // continue stays disabled until there's a valid budget
    const canContinue = validateBudget(budget).error === null

    return (
        <section>
            <h1>FINANCES WOULD GO HERE</h1>
                        <BudgetInput value={budget} onChange={setBudget} />
            <BedroomPicker value={bedrooms} onChange={setBedrooms} />
            <StepNavigation canContinue={canContinue} />
        </section>
    )
}