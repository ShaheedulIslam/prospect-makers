// checks the budget the user typed, a budget is required
// returns { value, error } so we only ever send a whole number above 0
export function validateBudget(text) {
    const trimmed = String(text ?? '').trim()
    if (trimmed === '') {
        return { value: null, error: 'Enter your monthly rent budget' }
    }

    // accept "£1,800" and "1 800"
    const cleaned = trimmed.replace('£', '').replaceAll(',', '').replaceAll(' ', '')

    if (cleaned.startsWith('-')) {
        return { value: null, error: "Budget can't be negative" }
    }
    if (/^\d+\.\d+$/.test(cleaned)) {
        return { value: null, error: 'Use whole pounds, without pence' }
    }
    if (!/^\d+$/.test(cleaned)) {
        return { value: null, error: 'Enter a number of pounds, like 1800' }
    }

    const value = Number(cleaned)
    if (value === 0) {
        return { value: null, error: 'Budget must be more than £0' }
    }

    return { value, error: null }
}