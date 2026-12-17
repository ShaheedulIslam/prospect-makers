import { validateBudget } from '../utils/budget'

it('rejects a blank budget', () => {
    expect(validateBudget('')).toEqual({ value: null, error: 'Enter your monthly rent budget' })
    expect(validateBudget('   ').error).toBe('Enter your monthly rent budget')
})

it('turns a whole number of pounds into a number', () => {
    expect(validateBudget('1800')).toEqual({ value: 1800, error: null })
    expect(validateBudget('1')).toEqual({ value: 1, error: null })
})

it('accepts a pound sign, commas and spaces', () => {
    expect(validateBudget('£1,800').value).toBe(1800)
    expect(validateBudget(' 1 800 ').value).toBe(1800)
})

it('rejects zero', () => {
    expect(validateBudget('0')).toEqual({ value: null, error: 'Budget must be more than £0' })
})

it('rejects a negative budget', () => {
    expect(validateBudget('-500').error).toBe("Budget can't be negative")
})

it('rejects pence', () => {
    expect(validateBudget('1800.50').error).toBe('Use whole pounds, without pence')
})

it('rejects text', () => {
    expect(validateBudget('abc').error).toBe('Enter a number of pounds, like 1800')
    expect(validateBudget('18OO').error).toBe('Enter a number of pounds, like 1800')
})