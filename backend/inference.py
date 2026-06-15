import os
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, Dropout
from tensorflow.keras.models import Model
import numpy as np
from PIL import Image

def build_anemia_model(weights_path=None):
    """
    Builds the MobileNetV2 architecture with the custom top layers used for anemia detection.
    Loading weights this way bypasses the serialization issues in recent TensorFlow/Keras versions
    (like the `Unrecognized keyword arguments passed to DepthwiseConv2D: {'groups': 1}` error).
    """
    # Build the architecture exactly as in the original notebook
    pretrained_model = MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights=None, # We load custom weights below
        pooling='avg'
    )

    inputs = pretrained_model.input
    x = Dense(256, activation='relu')(pretrained_model.output)
    x = Dropout(0.2)(x)
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.2)(x)
    outputs = Dense(2, activation='softmax')(x)

    model = Model(inputs=inputs, outputs=outputs)

    if weights_path and os.path.exists(weights_path):
        model.load_weights(weights_path)
        print(f"Successfully loaded weights from {weights_path}")
    else:
        print("Warning: weights_path not found or not provided. Model is uninitialized.")

    return model

def predict_image(model, image_path):
    """
    Loads an image, preprocesses it, and uses the model to make a prediction.
    """
    img = Image.open(image_path).convert('RGB')
    return predict_from_pil(model, img)


def predict_from_pil(model, pil_image):
    """
    Accepts a PIL Image, preprocesses it, and returns prediction results.
    Uses / 224.0 normalization to match the original training pipeline.
    """
    img = pil_image.resize((224, 224))
    img_array = np.array(img, dtype=np.float32)
    img_array = img_array / 224.0  # Must match original training normalization
    img_array = np.expand_dims(img_array, axis=0)

    prediction = model.predict(img_array, verbose=0)
    class_idx = np.argmax(prediction, axis=1)[0]
    confidence = float(prediction[0][class_idx])

    classes = ['Normal', 'Anemia']

    return classes[class_idx], confidence, prediction[0].tolist()

if __name__ == "__main__":
    # Example usage:
    model_path = "MobileNet_model94.h5"
    
    # 1. Build model and load weights
    model = build_anemia_model(model_path)
    
    # Optional: test with a dummy image if no real image provided
    dummy_input = np.zeros((1, 224, 224, 3), dtype=np.float32)
    pred = model.predict(dummy_input)
    print("Dummy prediction (to verify execution):", pred)
