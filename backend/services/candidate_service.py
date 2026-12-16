from repositories.district_repository import find_districts_with_rent

BEDROOM_TYPES = ("room", "studio", "one_bed", "two_bed", "three_bed")


def get_candidates(db, bedrooms):
    if bedrooms not in BEDROOM_TYPES:
        raise ValueError(f"bedrooms must be one of: {', '.join(BEDROOM_TYPES)}")

    return find_districts_with_rent(db, bedrooms)
