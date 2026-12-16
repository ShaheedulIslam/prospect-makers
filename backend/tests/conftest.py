import pytest
from app import app as flask_app
from database import DatabaseConnection


@pytest.fixture
def client():
    flask_app.config.update(TESTING=True)
    return flask_app.test_client()


# Gives each test an empty set of tables. Only ever touches prospect_test.
@pytest.fixture
def db():
    database = DatabaseConnection(test_mode=True)  # use prospect_test
    database.connect()
    database.seed("sql/reset.sql")   # drop the old tables
    database.seed("sql/schema.sql")  # create fresh, empty ones
    yield database  # the test runs here
    database.connection.close()  # tidy up after the test
