
from services.journey_service import estimate_journey


# candidates: the districts from get_candidates
# destinations: the places the user travels to (with visits per week, mode, return or not)
# get_journey: the function that works out a journey time (tests swap this for a fake one)
def rank_districts(candidates, destinations, get_journey=estimate_journey):
    ranked = []
    skipped = 0

    for district in candidates:
        total_minutes = 0
        total_km = 0
        sources = []  # new: where each journey time came from
        complete = True

        for destination in destinations:
            journey = get_journey(
                (district["latitude"], district["longitude"]),
                (destination["latitude"], destination["longitude"]),
                destination["mode"],
            )

            # no journey time means we can't rank this district fairly, so leave it out
            if journey is None:
                complete = False
                break

            sources.append(journey["source"])  # new

            # a return trip counts twice (there and back)
            trips = destination["visits_per_week"]
            if destination["is_return"]:
                trips = trips * 2

            total_minutes = total_minutes + journey["minutes"] * trips
            total_km = total_km + journey["distance_km"] * trips

        if not complete:
            skipped = skipped + 1
            continue

        # copy the district details and add the weekly totals
        result = dict(district)
        result["weekly_minutes"] = total_minutes
        result["weekly_distance_km"] = round(total_km, 2)

        # new: if every journey came from the same place, say so. Otherwise say "mixed"
        if len(set(sources)) == 1:
            result["journey_source"] = sources[0]
        else:
            result["journey_source"] = "mixed"

        ranked.append(result)

    # fewest minutes first, then shortest distance, then district code
    ranked.sort(key=lambda d: (d["weekly_minutes"], d["weekly_distance_km"], d["code"]))

    # only the best 10, plus how many districts we had to skip
    return {"districts": ranked[:10], "skipped": skipped}
