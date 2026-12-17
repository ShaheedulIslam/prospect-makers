
from services.ranking_service import rank_districts


# A district like the ones get_candidates gives back (only the parts we need)
def make_district(code, latitude=51.5, rent=1500):
    return {
        "code": code,
        "display_name": code,
        "borough": "Test borough",
        "latitude": latitude,
        "longitude": -0.1,
        "monthly_rent": rent,
    }


# A destination like the ones the search form will send
def make_destination(mode="transit", visits=1, is_return=False):
    return {
        "name": "Work",
        "latitude": 51.5,
        "longitude": -0.1,
        "visits_per_week": visits,
        "mode": mode,
        "is_return": is_return,
    }


# Fake journey: transit always takes 20 minutes, walking always takes 15
def fake_journey(start, end, mode):
    minutes = {"transit": 20, "walking": 15}[mode]
    return {"minutes": minutes, "distance_km": 1, "source": "estimate"}


# Fake journey: always 10 minutes, but the distance is the district's latitude
# (so we can give districts different distances)
def same_minutes_different_distance(start, end, mode):
    return {"minutes": 10, "distance_km": start[0], "source": "estimate"}


def test_weekly_minutes_add_up_with_returns_and_one_way():
    destinations = [
        make_destination(mode="transit", visits=3, is_return=True),  # 20 x 3 x 2 = 120
        make_destination(mode="walking", visits=2, is_return=False),  # 15 x 2 = 30
    ]

    result = rank_districts([make_district("E1")], destinations, get_journey=fake_journey)

    assert result["districts"][0]["weekly_minutes"] == 150


def test_one_way_trip_counts_once_not_twice():
    destinations = [
        make_destination(mode="transit", visits=3, is_return=False),  # 20 x 3 = 60
        make_destination(mode="walking", visits=2, is_return=False),  # 15 x 2 = 30
    ]

    result = rank_districts([make_district("E1")], destinations, get_journey=fake_journey)

    assert result["districts"][0]["weekly_minutes"] == 90


def test_closest_district_comes_first():
    # these use the real journey function, so closer to the destination = quicker
    districts = [
        make_district("FAR", latitude=51.58),
        make_district("NEAR", latitude=51.51),
        make_district("MID", latitude=51.54),
    ]
    destinations = [make_destination(mode="walking")]

    result = rank_districts(districts, destinations)

    codes = [d["code"] for d in result["districts"]]
    assert codes == ["NEAR", "MID", "FAR"]


def test_same_time_and_distance_sorts_by_district_code():
    districts = [make_district("N1"), make_district("E1")]
    destinations = [make_destination()]

    result = rank_districts(districts, destinations)

    codes = [d["code"] for d in result["districts"]]
    assert codes == ["E1", "N1"]


def test_same_time_sorts_by_distance_before_district_code():
    # "A1" comes first alphabetically, but "Z9" is the shorter distance
    districts = [make_district("A1", latitude=5), make_district("Z9", latitude=2)]
    destinations = [make_destination()]

    result = rank_districts(districts, destinations, get_journey=same_minutes_different_distance)

    codes = [d["code"] for d in result["districts"]]
    assert codes == ["Z9", "A1"]


def test_returns_at_most_ten_districts():
    districts = [make_district(f"D{number}") for number in range(1, 13)]  # 12 districts

    result = rank_districts(districts, [make_destination()])

    assert len(result["districts"]) == 10


def test_returns_fewer_than_ten_when_there_are_fewer_districts():
    districts = [make_district(f"D{number}") for number in range(1, 8)]  # 7 districts

    result = rank_districts(districts, [make_destination()])

    assert len(result["districts"]) == 7


def test_no_districts_gives_an_empty_result():
    result = rank_districts([], [make_destination()])

    assert result == {"districts": [], "skipped": 0}


def test_district_with_a_missing_journey_is_skipped_and_counted():
    districts = [make_district("E1"), make_district("N1", latitude=None)]  # N1 has no coordinates

    result = rank_districts(districts, [make_destination()])

    codes = [d["code"] for d in result["districts"]]
    assert codes == ["E1"]
    assert result["skipped"] == 1


def test_rent_does_not_change_the_order():
    destinations = [make_destination(mode="walking")]

    near_is_expensive = [
        make_district("NEAR", latitude=51.51, rent=3000),
        make_district("FAR", latitude=51.58, rent=500),
    ]
    near_is_cheap = [
        make_district("NEAR", latitude=51.51, rent=500),
        make_district("FAR", latitude=51.58, rent=3000),
    ]

    first = rank_districts(near_is_expensive, destinations)
    second = rank_districts(near_is_cheap, destinations)

    assert [d["code"] for d in first["districts"]] == ["NEAR", "FAR"]
    assert [d["code"] for d in second["districts"]] == ["NEAR", "FAR"]


def test_results_keep_the_rent_and_district_details():
    result = rank_districts([make_district("E1", rent=1450)], [make_destination()])

    assert result["districts"][0]["monthly_rent"] == 1450
    assert result["districts"][0]["display_name"] == "E1"


def test_results_say_where_the_journey_times_came_from():
    result = rank_districts([make_district("E1")], [make_destination()], fake_journey)

    assert result["districts"][0]["journey_source"] == "estimate"
