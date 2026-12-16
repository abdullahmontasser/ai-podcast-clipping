# Backend

## Overview

Python processing engine for AI Podcast Clipper running on Modal serverless GPUs. It downloads source podcast video from AWS S3, performs WhisperX transcription, identifies viral clips with Gemini, applies active speaker detection, and renders vertical clips with burned subtitles.

## Key files

| File | Owns |
|---|---|
| `main.py` | Modal application entrypoint and vertical video rendering pipeline |
| `requirements.txt` | Python library dependencies for GPU and computer vision tasks |
| `asd/ASD.py` | Active speaker detection model evaluation and audio visual sync |
| `asd/model/Model.py` | PyTorch neural network definition combining speech and face features |
| `asd/weight/` | Pretrained model weights for face detection and talk set classification |

## Commands

```bash
# Install local dependencies
pip install -r requirements.txt

# Run Modal function remotely
modal run main.py

# Deploy service to Modal
modal deploy main.py
```

## Conventions

- Annotate heavy functions with Modal decorators specifying GPU configuration like L40S
- Cache heavy model weights inside Modal volumes to prevent repeated downloads
- Process video frames using `ffmpegcv` and OpenCV for optimal throughput
- Burn word level subtitles into video frames using `pysubs2` with Anton font

## Gotchas

- GPU processing requires compatible NVIDIA CUDA drivers and PyTorch installations
- Active speaker detector requires weights present under `asd/weight/`
- Output clips must match 9:16 aspect ratio (1080x1920) for vertical social platforms

## Agent skills

MCP servers: AWS S3 (recommended)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
