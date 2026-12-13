from pathlib import Path

import joblib
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

MODEL_DIR = Path(__file__).resolve().parents[1] / "models"
model = joblib.load(MODEL_DIR / "best_model.pkl")
vectorizer = joblib.load(MODEL_DIR / "tfidf_vectorizer.pkl")
encoder = joblib.load(MODEL_DIR / "label_encoder.pkl")


@app.route("/")
def home():
    return render_template("index.html")


@app.post("/predict")
def predict():
    data = request.get_json(silent=True)
    text = data.get("text") if isinstance(data, dict) else None
    if not isinstance(text, str) or not text.strip():
        return jsonify(error="Provide a nonempty text field."), 400

    if len(text) > 1000:
        return jsonify(error="Please use 1000 characters or fewer."), 400

    emotion = predict_emotion(text.strip())
    if emotion is None:
        return jsonify(error="No recognized features. Try a longer sentence."), 400
    return jsonify(emotion=emotion)


def predict_emotion(text):
    """Use the same TF-IDF features and class mapping as the training notebook."""
    features = vectorizer.transform([text])
    if features.nnz == 0:
        return None

    encoded = model.predict(features)
    return str(encoder.inverse_transform(encoded)[0])


if __name__ == "__main__":
    app.run()

