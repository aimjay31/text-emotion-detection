<div align="center">

# Forma

**What emotion comes through in a sentence?**

Type a sentence, click **Analyze Emotion**, and see which of 20 emotions a trained classifier predicts.

[Try the demo](#guess-the-prediction) · [Run locally](#quick-start) · [Explore results](#model-results) · [Call the API](#prediction-api)

[![Forma desktop interface with a sentence input and a sculptural orange and violet waveform](docs/forma.png)](#quick-start)

**20 emotions** · **74,487 cleaned sentences** · **0.90 test macro F1**

</div>

## Guess the prediction

These examples came from the running Flask app. Pick a label before opening each answer.

<details>
<summary>“I am terrified of spiders” — fear or anxiety?</summary>

**Fear.** Try changing “terrified” to “worried” in the app and compare the two predictions.

</details>

<details>
<summary>“I am furious with you” — anger or frustration?</summary>

**Anger.** The distinction is surprisingly hard. Frustration scored just 0.64 F1 on the held-out test set.

</details>

<details>
<summary>“I am so happy today!” — happiness or gratitude?</summary>

**Gratitude.** A surprising miss. Even an explicit emotion word can be outweighed by other patterns the classifier learned.

</details>

<details>
<summary>Browse all 20 labels</summary>

| | | | |
|---|---|---|---|
| Anger | Anxiety | Confusion | Disappointment |
| Disgust | Embarrassment | Excitement | Fear |
| Frustration | Gratitude | Guilt | Happiness |
| Hope | Jealousy | Loneliness | Love |
| Pride | Relief | Sadness | Surprise |

</details>

## Quick start

Use Python 3.11 and run these commands from the project root. The three trained files in [models](models/) let you run predictions without downloading the training data. Only load model files from a trusted source.

**Windows · PowerShell**

~~~powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r web-app/requirements.txt
.\.venv\Scripts\python.exe -m flask --app web-app/app.py run
~~~

<details>
<summary>macOS and Linux</summary>

~~~bash
python3.11 -m venv .venv
.venv/bin/python -m pip install -r web-app/requirements.txt
.venv/bin/python -m flask --app web-app/app.py run
~~~

</details>

Open [Forma on localhost](http://127.0.0.1:5000/), enter **I love my family**, and click **Analyze Emotion**. The bundled model returned **Love** in testing. Stop the server with **Ctrl+C**.

## From sentence to label

~~~mermaid
flowchart LR
    A["Sentence"] --> B["Flask /predict"]
    B --> C["Word + character TF-IDF"]
    C --> D["Linear SVM"]
    D --> E["Label decoder"]
    E --> F["Emotion"]
~~~

The [browser code](web-app/static/js/app.js) sends JSON to [Flask](web-app/app.py) and displays the result without reloading. The server loads the vectorizer, classifier and label encoder once at startup. Keeping all three together preserves the feature positions and class IDs learned during training.

The [page](web-app/templates/index.html) uses [responsive CSS](web-app/static/css/style.css) and a canvas illustration drawn from overlapping curves. The illustration is decorative. It does not represent confidence.

## Model results

The [training notebook](training/fixed_training.ipynb) compares three algorithms across two feature sets and three parameter values per algorithm. **Linear SVM with word and character TF-IDF** won on validation macro F1 with `C=1.0`. Macro F1 gives every emotion equal weight, even when one class has more examples.

| Best configuration per algorithm | Validation macro F1 | Test macro F1 | Test accuracy |
|---|---:|---:|---:|
| **Linear SVM** | **0.8977** | **0.90** | **90%** |
| Logistic regression | 0.8967 | 0.89 | 90% |
| Multinomial Naive Bayes | 0.8701 | 0.87 | 88% |

The SVM edged out logistic regression by just **0.0010** on validation macro F1. Their test accuracies were identical at the reported precision. The notebook selected the winner before evaluating on the 14,898 test examples.

<details>
<summary>Inspect the split and data cleaning</summary>

The notebook started with 79,595 rows. It removed 956 rows with conflicting labels and 4,152 repeated rows using normalized text keys. It then stratified the remaining examples by emotion with random seed 42.

| Partition | Sentences | Purpose |
|---|---:|---|
| Training | 47,671 | Fit the candidate models |
| Validation | 11,918 | Choose features and parameters |
| Test | 14,898 | Evaluate after refitting on training and validation data |

</details>

<details>
<summary>Retrain with your own CSV</summary>

The dataset CSVs are excluded from Git. Open [fixed_training.ipynb](training/fixed_training.ipynb) in Jupyter or VS Code with the project environment selected. Place your CSV at `dataset/emotion_dataset_v5_clean.csv` or set `DATASET_OVERRIDE` in the notebook. Include an `emotion` column and either `sentence` or `text`.

Run the cells in order. Check `EXPORT_MODELS` before running the export cell. When enabled, it backs up and replaces all three model files. Restart Flask to load the new set. A different dataset will produce different results.

</details>

**Limitations.** Forma predicts one label per input. It can miss sarcasm, mixed emotions and context. On the test set, happiness scored 0.98 F1 while frustration scored 0.64. The overall score cannot tell you how reliable an individual prediction is.

## Prediction API

With Flask running, open a second PowerShell terminal.

~~~powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:5000/predict' -Method Post -ContentType 'application/json' -Body '{"text":"I love my family"}'
~~~

Expected JSON response from `POST /predict`

~~~json
{"emotion":"love"}
~~~

<details>
<summary>Request rules and error responses</summary>

Send an `application/json` object with a nonblank `text` string of up to 1,000 characters. Missing text, invalid JSON, overly long input and sentences without recognized features return HTTP 400.

~~~json
{"error":"Provide a nonempty text field."}
~~~

</details>

[Back to top ↑](#forma)

