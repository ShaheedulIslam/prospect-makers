import pytest

from services.candidate_service import get_candidates


@pytest.fixture
def two_districts(db):
    db.execute(
        """
        INSERT INTO district (code, display_name, borough, latitude, longitude)
        VALUES ('BR1', 'BR1 · Bromley', 'Bromley', 51.41, 0.02),
               ('BR2', NULL, 'Bromley', 51.38, 0.02)
        """
    )
    # BR1 has three sizes. BR2 has a rent, but not for a studio.
    db.execute(
        """
        INSERT INTO rent (district_code, bedrooms, monthly_rent)
        VALUES ('BR1', 'room', 775),
               ('BR1', 'studio', 1050),
               ('BR1', 'one_bed', 1396),
               ('BR2', 'one_bed', 1400)
        """
    )
    return db


def test_keeps_district_with_no_matching_rent(two_districts):
    candidates = get_candidates(two_districts, "studio")

    rents = {c["code"]: c["monthly_rent"] for c in candidates}
    assert len(candidates) == 2
    assert rents == {"BR1": 1050, "BR2": None}


def test_uses_code_when_display_name_is_missing(two_districts):
    candidates = get_candidates(two_districts, "studio")

    names = {c["code"]: c["display_name"] for c in candidates}
    assert names == {"BR1": "BR1 · Bromley", "BR2": "BR2"}


def test_rejects_invalid_bedrooms(db):
    with pytest.raises(ValueError):
        get_candidates(db, "castle")


def test_expensive_districts_are_kept(two_districts):
    two_districts.execute(
        "UPDATE rent SET monthly_rent = 99999 WHERE district_code = 'BR1'"
    )

    candidates = get_candidates(two_districts, "studio")

    assert "BR1" in [c["code"] for c in candidates]
