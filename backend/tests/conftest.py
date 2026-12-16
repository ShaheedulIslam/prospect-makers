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
    database = DatabaseConnection(test_mode=True)
    database.connect()
    database.seed("sql/reset.sql")
    database.seed("sql/schema.sql")
    yield database
    database.connection.close()
