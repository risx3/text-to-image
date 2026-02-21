import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image

_pipeline = None


def get_pipeline():
    global _pipeline
    if _pipeline is None:
        print("Loading SDXL-Turbo model... (first run downloads ~7GB)")
        _pipeline = AutoPipelineForText2Image.from_pretrained(
            "stabilityai/sdxl-turbo",
            dtype=torch.float16,
            variant="fp16",
        )
        _pipeline = _pipeline.to("mps")
        print("Model loaded successfully.")
    return _pipeline


def is_model_loaded() -> bool:
    return _pipeline is not None


def generate(prompt: str, num_steps: int = 4) -> Image.Image:
    pipe = get_pipeline()
    result = pipe(
        prompt=prompt,
        num_inference_steps=num_steps,
        guidance_scale=0.0,
        height=512,
        width=512,
    )
    return result.images[0]
