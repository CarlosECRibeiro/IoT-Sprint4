from flask import Flask, request, jsonify
import cv2
import numpy as np
import base64

app = Flask(__name__)

# Carrega o classificador HaarCascade
face_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')

# Imagem de referência (do usuário treinado)
reference_image = cv2.imread('usuario_treinado.jpg', 0)

def reconhece_rosto(img_bytes):
    nparr = np.frombuffer(img_bytes, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    faces = face_cascade.detectMultiScale(gray, 1.3, 5)
    if len(faces) == 0:
        return False

    ref_hist = cv2.calcHist([reference_image], [0], None, [256], [0, 256])
    hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
    score = cv2.compareHist(ref_hist, hist, cv2.HISTCMP_CORREL)

    return score > 0.8


@app.route('/recognize', methods=['POST'])
def recognize():
    data = request.get_json()
    image_b64 = data.get('image')

    if not image_b64:
        return jsonify({'success': False, 'message': 'Imagem não recebida'}), 400

    img_bytes = base64.b64decode(image_b64.split(',')[1])
    result = reconhece_rosto(img_bytes)

    return jsonify({'success': result})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
