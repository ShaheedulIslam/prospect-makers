import pytest
import psycopg
from psycopg.rows import dict_row


# connect to the test database before each test
@pytest.fixture
def db_connection():
    connection = psycopg.connect(
        "postgresql://localhost/prospect_test",
        row_factory=dict_row
    )

    yield connection

    # undo any changes made during the test
    connection.rollback()
    connection.close()


# create a temporary user so we can test their saved searches
@pytest.fixture
def user_id(db_connection):
    result = db_connection.execute(
        """
        INSERT INTO app_user (email, password_hash)
        VALUES (%s, %s)
        RETURNING id
        """,
        ("test@example.com", "test_password_hash")
    )

    return result.fetchone()["id"]

# check that a user can create a valid search
def test_create_valid_search(db_connection, user_id):
    result = db_connection.execute(
        """
        INSERT INTO search (user_id, name, monthly_rent_budget, bedrooms)
        VALUES (%s, %s, %s, %s)
        RETURNING *
        """,
        (user_id, "Near work", 1800, "one_bed")
    )

    search = result.fetchone()

    assert search["user_id"] == user_id
    assert search["name"] == "Near work"
    assert search["monthly_rent_budget"] == 1800
    assert search["bedrooms"] == "one_bed"
    
# check that a default name is given if no name is provided
def test_default_search_name(db_connection, user_id):
    result = db_connection.execute(
        """
        INSERT INTO search (user_id, monthly_rent_budget, bedrooms)
        VALUES (%s, %s, %s)
        RETURNING *
        """,
        (user_id, 1800, "one_bed")
    )

    search = result.fetchone()

    assert search["name"] == "My search"
    
# check that zero and negative budgets are rejected
@pytest.mark.parametrize("budget", [0, -100])
def test_invalid_budget(db_connection, user_id, budget):
    with pytest.raises(psycopg.errors.CheckViolation):
        db_connection.execute(
            """
            INSERT INTO search (user_id, monthly_rent_budget, bedrooms)
            VALUES (%s, %s, %s)
            """,
            (user_id, budget, "one_bed")
        )
        
# check that an invalid bedroom category is rejected
def test_invalid_bedrooms(db_connection, user_id):
    with pytest.raises(psycopg.errors.CheckViolation):
        db_connection.execute(
            """
            INSERT INTO search (user_id, monthly_rent_budget, bedrooms)
            VALUES (%s, %s, %s)
            """,
            (user_id, 1800, "four_plus_bed")
        )
        
# check that deleting a user also deletes their saved searches
def test_delete_user_removes_searches(db_connection, user_id):
    db_connection.execute(
        """
        INSERT INTO search (user_id, monthly_rent_budget, bedrooms)
        VALUES (%s, %s, %s)
        """,
        (user_id, 1800, "one_bed")
    )

    db_connection.execute(
        "DELETE FROM app_user WHERE id = %s", (user_id,)
    )

    result = db_connection.execute(
        "SELECT * FROM search WHERE user_id = %s", (user_id,)
    )

    assert result.fetchall() == []