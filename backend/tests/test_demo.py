from services.demo_service import shout_message

def test_shout_message_uppercases():
    assert shout_message("hello") == "HELLO"


def test_demo_route_returns_shouted_text(client):
    response = client.get("/api/demo?text=hi")
    assert response.status_code == 200
    assert response.get_json() == {"result": "HI"}
