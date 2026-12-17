from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from database import DatabaseConnection


# service imports
from services.demo_service import shout_message
from services.recommendation_service import validate_search, get_recommendations

load_dotenv()

app = Flask(__name__)

CORS(app) # allows for communication between front and back end


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"}), 200

@app.route('/api/demo', methods=['GET'])
def demo():
    text = request.args.get("text", "the default message")
    return jsonify({"result": shout_message(text)}), 200


# Opens a connection to the database (the tests swap this for the test database)
def get_db():
    db = DatabaseConnection()
    db.connect()
    return db


@app.route("/api/recommendations", methods=["POST"])
def recommendations():
    data = request.get_json(silent=True)  # None if it isn't valid JSON

    errors = validate_search(data)
    if errors:
        return jsonify({"errors": errors}), 400

    db = None
    try:
        db = get_db()
        result = get_recommendations(db, data)
    except Exception as error:
        # only log the type of error, never the search or the database details
        app.logger.error("Recommendations failed: %s", type(error).__name__)
        return jsonify({"error": "Something went wrong on our side. Please try again."}), 503
    finally:
        if db is not None:
            db.connection.close()

    return jsonify(result), 200


if __name__ == "__main__":
    app.run(debug=True, port=5001)


