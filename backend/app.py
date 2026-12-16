from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

# service import
from services.demo_service import shout_message

load_dotenv()

app = Flask(__name__)

CORS(app) # allows for communication between front and back end


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"}), 200

@app.route('/api/demo', methods=['GET'])
def demo():
    text = request.args.get("text", "hey there, this is a test message!")
    return jsonify({"result": shout_message(text)}), 200


if __name__ == "__main__":
    app.run(debug=True, port=5001)