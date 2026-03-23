from flask import Flask, request, jsonify
from flask_cors import CORS
from loss_calculator import get_total_loss

app = Flask(__name__)

# Allow ALL origins — fixes the Vercel → Render connection
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route('/calculate-loss', methods=['POST'])
def calculate_loss():
    data = request.get_json()
    try:
        fiber_type  = data['fiber_type']
        length      = float(data['length'])
        wavelength  = float(data['wavelength'])
        bend_radius = float(data['bend_radius'])
        n_core      = float(data['n_core'])
        n_cladding  = float(data['n_cladding'])
    except (KeyError, ValueError) as e:
        return jsonify({"error": f"Invalid input: {str(e)}"}), 400

    result = get_total_loss(fiber_type, length, wavelength, bend_radius, n_core, n_cladding)
    return jsonify(result)

@app.route('/', methods=['GET'])
def home():
    return jsonify({"status": "FiberVision Backend Running ✅"})

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)