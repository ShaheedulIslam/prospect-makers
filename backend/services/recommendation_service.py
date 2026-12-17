
from services.candidate_service import BEDROOM_TYPES, get_candidates
from services.ranking_service import rank_districts

MODES = ("transit", "walking", "cycling", "driving")


# True for a normal number (True and False don't count as numbers here)
def is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool)


# Checks a search request. Gives back a dictionary of errors.
# An empty dictionary {} means the search is fine.
def validate_search(data):
    errors = {}

    if not isinstance(data, dict):
        errors["request"] = "Send the search as a JSON object"
        return errors

    if data.get("bedrooms") not in BEDROOM_TYPES:
        errors["bedrooms"] = "Must be one of: " + ", ".join(BEDROOM_TYPES)

    # the budget is optional, but if it's there it must be a number above 0
    budget = data.get("monthly_rent_budget")
    if budget is not None and (not is_number(budget) or budget <= 0):
        errors["monthly_rent_budget"] = "Must be a number above 0"

    destinations = data.get("destinations")
    if not isinstance(destinations, list) or len(destinations) == 0:
        errors["destinations"] = "Add at least one destination"
        return errors

    # check each destination, and use its position in the error (like destinations[1].mode)
    for position, destination in enumerate(destinations):
        name = f"destinations[{position}]"

        if not isinstance(destination, dict):
            errors[name] = "Must be an object"
            continue

        if destination.get("mode") not in MODES:
            errors[name + ".mode"] = "Must be one of: " + ", ".join(MODES)

        visits = destination.get("visits_per_week")
        if not isinstance(visits, int) or isinstance(visits, bool) or visits < 1 or visits > 168:
            errors[name + ".visits_per_week"] = "Must be a whole number from 1 to 168"

        if not isinstance(destination.get("is_return"), bool):
            errors[name + ".is_return"] = "Must be true or false"

        for field in ("latitude", "longitude"):
            if not is_number(destination.get(field)):
                errors[name + "." + field] = "Must be a number"

    return errors


# Takes a search that has already been checked with validate_search.
# Gets the districts, ranks them, and tidies them up ready to send as JSON.
# The budget isn't used here, because it doesn't change the ranking.
def get_recommendations(db, data):
    candidates = get_candidates(db, data["bedrooms"])
    ranked = rank_districts(candidates, data["destinations"])

    # the database gives coordinates as Decimals, so turn them into normal numbers
    for district in ranked["districts"]:
        district["latitude"] = float(district["latitude"])
        district["longitude"] = float(district["longitude"])

    return {
        "districts": ranked["districts"],
        "skipped": ranked["skipped"],
        "considered": len(candidates),
    }
