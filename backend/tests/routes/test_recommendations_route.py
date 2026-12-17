
import pytest

from database import DatabaseConnection


# Same three districts as the last test file. NEAR is closest, FAR is furthest.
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


# Makes the app use the test database instead of the real one
def use_test_database(monkeypatch):
    def open_test_database():
        database = DatabaseConnection(test_mode=True)
        database.connect()
        return database

    monkeypatch.setattr("app.get_db", open_test_database)


def test_valid_search_returns_ranked_districts(client, three_districts, monkeypatch):
    use_test_database(monkeypatch)

    response = client.post("/api/recommendations", json=make_search())

    assert response.status_code == 200
    body = response.get_json()
    assert [d["code"] for d in body["districts"]] == ["NEAR", "MID", "FAR"]
    assert body["districts"][0]["journey_source"] == "estimate"
    assert body["considered"] == 3
    assert body["skipped"] == 0


def test_a_budget_gives_the_same_ranking_as_no_budget(client, three_districts, monkeypatch):
    use_test_database(monkeypatch)

    without_budget = client.post("/api/recommendations", json=make_search())
    with_budget = client.post("/api/recommendations", json=make_search(monthly_rent_budget=1800))

    codes_without = [d["code"] for d in without_budget.get_json()["districts"]]
    codes_with = [d["code"] for d in with_budget.get_json()["districts"]]
    assert with_budget.status_code == 200
    assert codes_with == codes_without


def test_bad_search_gets_errors_for_each_field(client):
    response = client.post("/api/recommendations", json=make_search(bedrooms="castle", destinations=[]))

    assert response.status_code == 400
    errors = response.get_json()["errors"]
    assert "bedrooms" in errors
    assert "destinations" in errors


def test_request_that_is_not_json_is_rejected(client):
    response = client.post("/api/recommendations", data="not json", content_type="application/json")

    assert response.status_code == 400


def test_database_outage_gives_a_safe_error(client, monkeypatch):
    def broken_database():
        raise Exception("could not connect to postgresql://secret-host password=hunter2")

    monkeypatch.setattr("app.get_db", broken_database)

    response = client.post("/api/recommendations", json=make_search())

    assert response.status_code == 503
    assert "error" in response.get_json()
    assert "secret" not in response.get_data(as_text=True)
