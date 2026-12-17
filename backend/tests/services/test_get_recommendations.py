
import pytest

from services.recommendation_service import get_recommendations


# Three districts in a line going north. NEAR is closest to the destination, FAR is furthest.
# FAR has no one-bed rent.
@pytest.fixture
def three_districts(db):
    db.execute(
        """
        INSERT INTO district (code, display_name, borough, latitude, longitude)
        VALUES ('NEAR', 'Near', 'Test borough', 51.51, -0.1),
               ('MID', 'Mid', 'Test borough', 51.54, -0.1),
               ('FAR', 'Far', 'Test borough', 51.58, -0.1)
        """
    )
    db.execute(
        """
        INSERT INTO rent (district_code, bedrooms, monthly_rent)
        VALUES ('NEAR', 'one_bed', 2000),
               ('MID', 'one_bed', 1500)
        """
    )
    return db


# A valid search. Pass in changes to alter it.
def make_search(**changes):
    search = {
        "bedrooms": "one_bed",
        "destinations": [
            {
                "name": "Work",
                "latitude": 51.5,
                "longitude": -0.1,
                "visits_per_week": 5,
                "mode": "walking",
                "is_return": True,
            }
        ],
    }
    search.update(changes)
    return search


def count_rows(db, table):
    return db.execute(f"SELECT COUNT(*) AS total FROM {table}")[0]["total"]


def test_districts_come_back_closest_first(three_districts):
    result = get_recommendations(three_districts, make_search())

    codes = [d["code"] for d in result["districts"]]
    assert codes == ["NEAR", "MID", "FAR"]


def test_each_district_has_its_rent_or_none(three_districts):
    result = get_recommendations(three_districts, make_search())

    rents = {d["code"]: d["monthly_rent"] for d in result["districts"]}
    assert rents == {"NEAR": 2000, "MID": 1500, "FAR": None}


def test_each_district_has_weekly_minutes_and_journey_source(three_districts):
    result = get_recommendations(three_districts, make_search())

    first = result["districts"][0]
    assert first["weekly_minutes"] > 0
    assert first["journey_source"] == "estimate"


def test_coordinates_are_plain_numbers_ready_for_json(three_districts):
    result = get_recommendations(three_districts, make_search())

    first = result["districts"][0]
    assert isinstance(first["latitude"], float)
    assert isinstance(first["longitude"], float)


def test_result_says_how_many_districts_were_looked_at_and_skipped(three_districts):
    result = get_recommendations(three_districts, make_search())

    assert result["considered"] == 3
    assert result["skipped"] == 0


def test_a_budget_does_not_change_the_ranking(three_districts):
    without_budget = get_recommendations(three_districts, make_search())
    with_budget = get_recommendations(three_districts, make_search(monthly_rent_budget=1000))

    codes_without = [d["code"] for d in without_budget["districts"]]
    codes_with = [d["code"] for d in with_budget["districts"]]
    assert codes_with == codes_without


def test_a_search_does_not_save_anything(three_districts):
    tables = ["app_user", "search", "destination"]
    before = [count_rows(three_districts, table) for table in tables]

    get_recommendations(three_districts, make_search())

    after = [count_rows(three_districts, table) for table in tables]
    assert after == before
