
from services.recommendation_service import validate_search


# A destination that is valid. Pass in changes to break one part of it.
def make_destination(**changes):
    destination = {
        "name": "Work",
        "latitude": 51.5,
        "longitude": -0.1,
        "visits_per_week": 3,
        "mode": "transit",
        "is_return": True,
    }
    destination.update(changes)
    return destination


# A search that is valid. Pass in changes to break one part of it.
def make_search(**changes):
    search = {
        "bedrooms": "one_bed",
        "destinations": [make_destination()],
    }
    search.update(changes)
    return search


def test_valid_search_has_no_errors():
    assert validate_search(make_search()) == {}


def test_valid_search_with_a_budget_has_no_errors():
    assert validate_search(make_search(monthly_rent_budget=1800)) == {}


def test_budget_can_be_left_out_or_null():
    assert validate_search(make_search(monthly_rent_budget=None)) == {}


def test_unknown_bedroom_type_is_an_error():
    errors = validate_search(make_search(bedrooms="castle"))
    assert "bedrooms" in errors


def test_budget_must_be_a_positive_number():
    for budget in [0, -100, "lots", True]:
        errors = validate_search(make_search(monthly_rent_budget=budget))
        assert "monthly_rent_budget" in errors


def test_destinations_must_not_be_empty_or_missing():
    assert "destinations" in validate_search(make_search(destinations=[]))
    assert "destinations" in validate_search({"bedrooms": "one_bed"})


def test_all_four_travel_modes_are_accepted():
    for mode in ["transit", "walking", "cycling", "driving"]:
        search = make_search(destinations=[make_destination(mode=mode)])
        assert validate_search(search) == {}


def test_unknown_travel_mode_is_an_error():
    search = make_search(destinations=[make_destination(mode="teleport")])
    assert "destinations[0].mode" in validate_search(search)


def test_visits_per_week_must_be_a_whole_number_from_1_to_168():
    for visits in [1, 168]:
        search = make_search(destinations=[make_destination(visits_per_week=visits)])
        assert validate_search(search) == {}

    for visits in [0, 169, 2.5, "3", True]:
        search = make_search(destinations=[make_destination(visits_per_week=visits)])
        assert "destinations[0].visits_per_week" in validate_search(search)


def test_is_return_must_be_true_or_false():
    search = make_search(destinations=[make_destination(is_return="yes")])
    assert "destinations[0].is_return" in validate_search(search)


def test_coordinates_must_be_numbers():
    search = make_search(destinations=[make_destination(latitude="north")])
    assert "destinations[0].latitude" in validate_search(search)

    search = make_search(destinations=[make_destination(longitude=None)])
    assert "destinations[0].longitude" in validate_search(search)


def test_error_points_at_the_right_destination():
    search = make_search(destinations=[make_destination(), make_destination(mode="teleport")])
    errors = validate_search(search)
    assert "destinations[1].mode" in errors
    assert "destinations[0].mode" not in errors


def test_a_request_that_is_not_an_object_is_an_error():
    assert validate_search(None) != {}
    assert validate_search("hello") != {}
