# db: an open database connection, e.g. to prospect (the app) or prospect_test (tests)
# bedrooms: property type, e.g. "studio" or "one_bed"
# Gets every district with its monthly rent for one property type (None if missing) - see output shape below
def find_districts_with_rent(db, bedrooms): 
    return db.execute(
        """
        SELECT
            district.code,
            COALESCE(district.display_name, district.code) AS display_name,
            district.borough,
            district.latitude,
            district.longitude,
            rent.monthly_rent,
            district_image.image_url,
            district_image.alt_text,
            district_image.credit,
            district_image.licence
        FROM district
        LEFT JOIN rent
            ON rent.district_code = district.code
            AND rent.bedrooms = %s
        LEFT JOIN district_image
            ON district_image.district_code = district.code
        ORDER BY district.code
        """,
        [bedrooms],  # fills the %s above
    )

# Returns one dictionary per district:
# [
#     {
#         "code": "E1",
#         "display_name": "E1 · Whitechapel, Spitalfields",
#         "borough": "City of London",
#         "latitude": Decimal("51.517386"),
#         "longitude": Decimal("-0.059352"),
#         "monthly_rent": 1675,  # None if there is no matching rent
#         "image_url": "/images/london/03.jpg",  # None if the district has no image
#         "alt_text": "Buckingham Palace",
#         "credit": "Diliff",
#         "licence": "CC BY-SA 3.0",
#     },
#     ...
# ]
