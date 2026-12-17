
import math

# Rough average speeds in km per hour (not live routing)
SPEEDS = {"walking": 5, "cycling": 15, "transit": 20, "driving": 25}


def estimate_journey(start, end, mode):
    if mode not in SPEEDS or None in start or None in end:
        return None  # journey unavailable

    # In London, 1 degree of latitude is about 111 km and 1 of longitude about 69 km
    north = (float(end[0]) - float(start[0])) * 111
    east = (float(end[1]) - float(start[1])) * 69
    distance = math.hypot(north, east)  # straight line between the two points

    return {
        "minutes": round(distance / SPEEDS[mode] * 60),
        "distance_km": round(distance, 2),
        "source": "estimate",
    }
