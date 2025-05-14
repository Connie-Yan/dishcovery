from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__)

# Serve static files
@app.route('/style_final.css')
def serve_css():
    return send_from_directory('.', 'style_final.css')

@app.route('/script_final.js')
def serve_js():
    return send_from_directory('.', 'script_final.js')

# Main route
@app.route('/')
def home():
    return render_template('index_final.html')

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    if not os.path.exists('templates'):
        os.makedirs('templates')
    
    # Move HTML file to templates directory
    if os.path.exists('index_final.html'):
        with open('index_final.html', 'r') as f:
            content = f.read()
        with open('templates/index_final.html', 'w') as f:
            f.write(content)
    
    app.run(debug=True, port=5000) 