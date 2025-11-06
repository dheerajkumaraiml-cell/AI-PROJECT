from flask import Flask, render_template, jsonify, request
import mysql.connector
import random

app = Flask(__name__)

# -------------------- DATABASE CONNECTION --------------------
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",       # default XAMPP username
        password="",       # leave blank unless you set one
        database="disease_db"
    )

# -------------------- ROUTES --------------------
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/symptoms')
def get_symptoms():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT symptom_name FROM symptoms")
    symptoms = [row[0] for row in cur.fetchall()]
    conn.close()
    return jsonify(symptoms)

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.get_json()
    selected = [s.lower() for s in data.get("selected", [])]
    if not selected:
        return jsonify({"error": "No symptoms provided"}), 400

    conn = get_db_connection()
    cur = conn.cursor(dictionary=True)
    query = """
    SELECT d.disease_name, d.description, COUNT(*) AS matches
    FROM diseases d
    JOIN disease_symptoms ds ON d.id = ds.disease_id
    JOIN symptoms s ON ds.symptom_id = s.id
    WHERE s.symptom_name IN (%s)
    GROUP BY d.id
    ORDER BY matches DESC
    """ % (",".join(["%s"] * len(selected)))
    cur.execute(query, selected)
    results = cur.fetchall()
    conn.close()

    if results:
        best = results[0]
        return jsonify({
            "diagnosis": f"{best['disease_name']} — {best['description']}"
        })
    else:
        return jsonify({
            "diagnosis": random.choice([
                "No specific match found. Monitor your symptoms.",
                "Mild symptoms detected. Stay hydrated.",
                "Consult a doctor if symptoms persist."
            ])
        })

if __name__ == "__main__":
    app.run(debug=True)
