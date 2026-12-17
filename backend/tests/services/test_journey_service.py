
from services.journey_service import estimate_journey

HOME = (51.5, -0.1)
NEARBY = (51.509, -0.1)  # about 1 km north
FAR = (51.59, -0.1)  # about 10 km north


def test_same_point_takes_no_time():
    assert estimate_journey(HOME, HOME, "walking")["minutes"] == 0


def test_short_walk():
    journey = estimate_journey(HOME, NEARBY, "walking")

    assert journey == {"minutes": 12, "distance_km": 1.0, "source": "estimate"}


def test_each_mode_on_a_longer_journey():
    assert estimate_journey(HOME, FAR, "walking")["minutes"] == 120
    assert estimate_journey(HOME, FAR, "cycling")["minutes"] == 40
    assert estimate_journey(HOME, FAR, "transit")["minutes"] == 30
    assert estimate_journey(HOME, FAR, "driving")["minutes"] == 24


def test_missing_coordinates():
    assert estimate_journey(HOME, (None, None), "walking") is None


def test_unsupported_mode():
    assert estimate_journey(HOME, FAR, "teleport") is None
    