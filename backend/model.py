import os

import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image

MODEL_ID = os.environ.get("MODEL_ID", "stabilityai/sdxl-turbo")
IMAGE_HEIGHT = int(os.environ.get("IMAGE_HEIGHT", 512))
IMAGE_WIDTH = int(os.environ.get("IMAGE_WIDTH", 512))

_pipeline = None


def get_pipeline():
    global _pipeline
    if _pipeline is None:
        print(f"Loading model '{MODEL_ID}'... (first run may download several GB)")
        _pipeline = AutoPipelineForText2Image.from_pretrained(
            MODEL_ID,
            torch_dtype=torch.float16,
            variant="fp16",
        )
        device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
        _pipeline = _pipeline.to(device)
        print(f"Model loaded on {device}.")
    return _pipeline


def is_model_loaded() -> bool:
    return _pipeline is not None


def generate(prompt: str, num_steps: int = 4) -> Image.Image:
    pipe = get_pipeline()
    result = pipe(
        prompt=prompt,
        num_inference_steps=num_steps,
        guidance_scale=0.0,
        height=IMAGE_HEIGHT,
        width=IMAGE_WIDTH,
    )
    return result.images[0]
