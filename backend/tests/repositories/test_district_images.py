from repositories.district_repository import find_districts_with_rent


def test_returns_image_for_district_that_has_one_and_none_for_one_that_does_not(db):
    db.execute(
        """
        INSERT INTO district (code, display_name, borough, latitude, longitude)
        VALUES ('E1', 'E1 · Whitechapel', 'Tower Hamlets', 51.5, -0.06),
               ('E2', 'E2 · Bethnal Green', 'Tower Hamlets', 51.53, -0.06)
        """
    )
    db.execute(
        """
        INSERT INTO district_image (district_code, image_url, alt_text, credit, licence, source_url)
        VALUES ('E1', '/images/london/03.jpg', 'Buckingham Palace', 'Diliff', 'CC BY-SA 3.0', 'https://example.com')
        """
    )

    rows = {r["code"]: r for r in find_districts_with_rent(db, "studio")}

    assert rows["E1"]["image_url"] == "/images/london/03.jpg"
    assert rows["E1"]["alt_text"] == "Buckingham Palace"
    assert rows["E1"]["credit"] == "Diliff"
    assert rows["E1"]["licence"] == "CC BY-SA 3.0"
    assert rows["E2"]["image_url"] is None  # still listed, just with no photo
