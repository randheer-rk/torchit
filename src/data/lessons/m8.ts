import type { Lesson } from '../../types'


export const m8Lessons: Lesson[] = [
  {
    id: 'l8-1',
    title: 'Saving Models for Production and Export Formats',
    slug: 'saving-models-export-formats',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Save the state_dict for checkpoints you reload in Python, and pick an export format (torch.export, TorchScript, or ONNX) when you ship to another runtime. Always load with weights_only=True.',
    objectives: [
      'Save and load a state_dict for resumable training checkpoints',
      'Choose between torch.export, TorchScript, and ONNX for deployment',
      'Load checkpoints safely with weights_only=True to avoid pickle execution',
      'Know what a checkpoint should contain beyond just the weights',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r11'],
    nextLessonId: 'l8-2',
  },
  {
    id: 'l8-2',
    title: 'Batch vs Real-Time Inference',
    slug: 'batch-vs-realtime-inference',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Offline batch scoring maximizes throughput on large jobs; online real-time serving minimizes per-request latency. The choice drives your batching, hardware, and SLA design.',
    objectives: [
      'Distinguish throughput-oriented batch jobs from latency-oriented online serving',
      'Decide when to precompute predictions versus serve on demand',
      'Use dynamic/micro-batching to trade a little latency for much more throughput',
      'Match the inference pattern to a latency and cost budget',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r26'],
    nextLessonId: 'l8-3',
  },
  {
    id: 'l8-3',
    title: 'Exporting to ONNX',
    slug: 'exporting-to-onnx',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    summary:
      'ONNX is a portable model format you can run in many runtimes (onnxruntime, TensorRT, mobile, browsers) without PyTorch. Export with torch.onnx.export, mark dynamic axes for variable batch sizes, and always validate the exported graph against the original model.',
    objectives: [
      'Export a trained model to ONNX with torch.onnx.export',
      'Use dynamic_axes so the model accepts variable batch sizes',
      'Validate the exported model by comparing outputs with onnxruntime',
      'Explain why ONNX gives portability across runtimes',
    ],
    body: [
      {
        kind: 'text',
        md: 'A trained PyTorch model is great inside Python, but production often runs somewhere PyTorch is not: a C++ service, a mobile app, a browser, or a high-performance accelerator runtime. **ONNX** (Open Neural Network Exchange) is a vendor-neutral file format that captures your model as a portable computation graph. Many runtimes can load it — `onnxruntime`, TensorRT, OpenVINO, CoreML converters — so you export once and deploy in many places.',
      },
      { kind: 'heading', text: 'Exporting with torch.onnx.export' },
      {
        kind: 'text',
        md: 'Export works by **tracing**: PyTorch runs your model once with a dummy input of the right shape and dtype, records every operation, and writes that graph to a `.onnx` file. Put the model in `eval()` mode first so layers like dropout and batch-norm behave the way they will at inference time.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Export a model to ONNX with a dynamic batch dimension',
        code: `import torch
import torchvision

model = torchvision.models.resnet18(weights="DEFAULT")
model.eval()

# A dummy input with the shape/dtype the model expects (batch of 1).
dummy = torch.randn(1, 3, 224, 224)

torch.onnx.export(
    model,
    dummy,
    "resnet18.onnx",
    input_names=["input"],
    output_names=["logits"],
    # Let the batch dimension (axis 0) vary at run time:
    dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}},
    opset_version=17,
)
print("exported resnet18.onnx")`,
        output: 'exported resnet18.onnx',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'Dynamic axes: why they matter',
        md: 'Tracing fixes every shape to whatever the dummy input had. Without `dynamic_axes`, your ONNX model would only ever accept a batch of exactly 1. Marking axis 0 as dynamic lets the same exported model serve a batch of 1 in real time or a batch of 256 in an offline job.',
      },
      { kind: 'heading', text: 'The newer dynamo-based exporter' },
      {
        kind: 'text',
        md: 'PyTorch 2.x also ships a TorchDynamo-based exporter (`torch.onnx.export(..., dynamo=True)`, formerly `torch.onnx.dynamo_export`). It uses the same graph capture machinery as `torch.compile` and handles more dynamic Python control flow than the classic tracer. The classic exporter remains the most widely supported path; reach for the dynamo path when tracing fails on control flow your model genuinely needs.',
      },
      { kind: 'heading', text: 'Always validate the exported model' },
      {
        kind: 'text',
        md: 'An export can silently differ from your model — a traced branch, an unsupported op approximated differently. Never trust an export you have not checked. Load it in `onnxruntime` and confirm the outputs match the original PyTorch model within a small numerical tolerance.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Validate the ONNX model against PyTorch with onnxruntime',
        code: `import numpy as np
import onnxruntime as ort
import torch

# Reference output from the original model.
x = torch.randn(4, 3, 224, 224)   # batch of 4 thanks to the dynamic axis
with torch.inference_mode():
    torch_out = model(x).numpy()

# Run the exported graph.
sess = ort.InferenceSession("resnet18.onnx", providers=["CPUExecutionProvider"])
onnx_out = sess.run(["logits"], {"input": x.numpy()})[0]

# They should agree to a small tolerance (not bit-exact across runtimes).
np.testing.assert_allclose(torch_out, onnx_out, rtol=1e-3, atol=1e-5)
print("ONNX matches PyTorch:", np.allclose(torch_out, onnx_out, atol=1e-4))`,
        output: 'ONNX matches PyTorch: True',
      },
      {
        kind: 'visual',
        title: 'Export once, run anywhere',
        ascii: `   PyTorch model (.pt)
          │  torch.onnx.export
          ▼
      model.onnx   ◄── portable graph
       │   │   │
       ▼   ▼   ▼
  onnxruntime  TensorRT  CoreML / browser / mobile`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Tracing only sees the path it ran',
        md: 'The classic tracer records the single execution path taken by your dummy input. Data-dependent `if`/`for` over tensor values may be baked in or dropped. Validate with several representative inputs, or use the dynamo exporter for models with real control flow.',
      },
    ],
    codeExamples: [
      {
        title: 'Export and immediately validate in one script',
        explanation:
          'A production-friendly pattern: export, reload in onnxruntime, and assert agreement before you ship the artifact. If the assertion fails, the build fails — not production.',
        code: `import numpy as np
import onnxruntime as ort
import torch
import torchvision

model = torchvision.models.mobilenet_v2(weights="DEFAULT").eval()
dummy = torch.randn(1, 3, 224, 224)

torch.onnx.export(
    model, dummy, "mobilenet.onnx",
    input_names=["input"], output_names=["logits"],
    dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}},
    opset_version=17,
)

sess = ort.InferenceSession("mobilenet.onnx", providers=["CPUExecutionProvider"])
with torch.inference_mode():
    ref = model(dummy).numpy()
got = sess.run(None, {"input": dummy.numpy()})[0]
np.testing.assert_allclose(ref, got, rtol=1e-3, atol=1e-4)
print("export validated")`,
        output: 'export validated',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Exporting without calling model.eval() first',
        fix: 'Switch to eval() before export so dropout is disabled and batch-norm uses running statistics — otherwise the exported graph behaves like a training-mode model.',
        bad: 'torch.onnx.export(model, dummy, "m.onnx")   # model still in train mode',
        good: 'model.eval()\ntorch.onnx.export(model, dummy, "m.onnx")',
      },
      {
        mistake: 'Forgetting dynamic_axes and locking the batch size to the dummy input',
        fix: 'Mark the batch axis (and any variable sequence length) as dynamic so the exported model serves arbitrary batch sizes.',
        bad: 'torch.onnx.export(model, torch.randn(1, 3, 224, 224), "m.onnx")  # batch fixed at 1',
        good: 'torch.onnx.export(model, dummy, "m.onnx",\n    dynamic_axes={"input": {0: "batch"}})',
      },
    ],
    expertTips: [
      {
        tip: 'Make output validation a CI gate, not a one-time manual check.',
        why: 'Models, opsets, and runtime versions drift. An automated allclose check on export turns a future silent accuracy regression into a failed build.',
        when: 'Every time you regenerate an ONNX artifact in a pipeline.',
      },
      {
        tip: 'Pin the opset_version explicitly.',
        why: 'The default opset changes between PyTorch releases, and downstream runtimes support different opset ranges. Pinning it keeps your export reproducible and compatible with your target runtime.',
        when: 'Any export destined for a specific runtime (TensorRT, mobile, older onnxruntime).',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r23'],
    nextLessonId: 'l8-4',
  },
  {
    id: 'l8-4',
    title: 'Serving with TorchServe',
    slug: 'serving-with-torchserve',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'TorchServe is a purpose-built model server: package weights and a handler into a .mar archive, then get REST/gRPC endpoints, dynamic batching, multi-model hosting, and metrics out of the box.',
    objectives: [
      'Package a model into a .mar archive with torch-model-archiver',
      'Write a custom handler for preprocessing and postprocessing',
      'Start the server and hit the inference and management APIs',
      'Use built-in dynamic batching and metrics instead of building your own',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r24'],
    nextLessonId: 'l8-5',
  },
  {
    id: 'l8-5',
    title: 'Serving with FastAPI',
    slug: 'serving-with-fastapi',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    summary:
      'FastAPI is the simplest way to wrap a PyTorch model in an HTTP API. Load the model once at startup, expose an async /predict endpoint, run inference under torch.inference_mode() with the model in eval(), and return JSON. Load checkpoints with weights_only=True.',
    objectives: [
      'Load the model exactly once at startup, not per request',
      'Write an async /predict endpoint with a validated request body',
      'Run inference under torch.inference_mode() with model.eval()',
      'Load checkpoints safely with weights_only=True and return clean JSON',
    ],
    body: [
      {
        kind: 'text',
        md: 'When you do not need the heavy machinery of a dedicated model server, **FastAPI** wraps a PyTorch model in a clean HTTP API in a few dozen lines. The two rules that separate a toy from a real service: load the model **once**, and run every prediction under `torch.inference_mode()` with the model in `eval()`.',
      },
      { kind: 'heading', text: 'Load the model once, at startup' },
      {
        kind: 'text',
        md: 'Loading weights from disk and moving them to the device costs hundreds of milliseconds — far more than the inference itself. Do it **once** when the app starts, using a `lifespan` handler, and keep the model in module state. Loading per request would make every call slow and could exhaust memory under load.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Load checkpoints with weights_only=True',
        md: 'A `.pt`/`.pth` checkpoint is a pickle, and unpickling can execute arbitrary code. Never load an untrusted checkpoint with the default loader. Pass `weights_only=True` so `torch.load` deserializes tensors only and refuses to run code.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A minimal FastAPI inference service',
        code: `from contextlib import asynccontextmanager

import torch
import torch.nn.functional as F
from fastapi import FastAPI
from pydantic import BaseModel

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
STATE = {}   # holds the loaded model


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at startup. Build the architecture, then load weights safely.
    model = build_model()                      # your nn.Module
    # weights_only=True refuses to execute pickled code on load.
    sd = torch.load("model.pt", map_location=DEVICE, weights_only=True)
    model.load_state_dict(sd)
    model.to(DEVICE).eval()                    # eval(): no dropout / fixed BN
    STATE["model"] = model
    yield
    STATE.clear()                              # runs once at shutdown


app = FastAPI(lifespan=lifespan)


class PredictRequest(BaseModel):
    features: list[float]                      # validated by pydantic


@app.post("/predict")
async def predict(req: PredictRequest):
    model = STATE["model"]
    x = torch.tensor(req.features, dtype=torch.float32, device=DEVICE)
    x = x.unsqueeze(0)                         # add the batch dimension

    with torch.inference_mode():               # no autograd graph, faster
        logits = model(x)
        probs = F.softmax(logits, dim=-1)[0]

    top = int(probs.argmax())
    return {"label": top, "confidence": float(probs[top])}`,
      },
      {
        kind: 'text',
        md: 'Run it with `uvicorn app:app` and POST JSON to `/predict`. FastAPI validates the request body against `PredictRequest` automatically and returns a clean JSON response. Because `predict` is `async`, the event loop stays responsive while many requests are in flight.',
      },
      { kind: 'heading', text: 'Why inference_mode and eval together' },
      {
        kind: 'text',
        md: '`model.eval()` switches layers like dropout and batch-norm into inference behavior — forget it and your predictions become noisy and non-deterministic. `torch.inference_mode()` skips building the autograd graph entirely: it is a stricter, faster cousin of `no_grad()` that saves both memory and time. You want both on every serving path.',
      },
      {
        kind: 'visual',
        title: 'Request lifecycle',
        ascii: `  startup ──► load weights (weights_only=True)
              move to device, model.eval()  [ONCE]

  POST /predict ─► validate body (pydantic)
                ─► to tensor, unsqueeze(0)
                ─► inference_mode(): model(x)
                ─► softmax, argmax
                ─► return JSON`,
      },
      { kind: 'heading', text: 'Batching when traffic is high' },
      {
        kind: 'text',
        md: 'A GPU is far more efficient processing many inputs at once than one at a time. Under real load you can collect requests that arrive within a few milliseconds, stack them into one batch tensor, run a single forward pass, and split the results back to each caller. Start with the simple per-request version above and add micro-batching only when a profiler shows you need it.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Set the thread count to avoid CPU thrash',
        md: 'On CPU serving, many concurrent requests each spawning many intra-op threads can oversubscribe cores and slow everything down. Setting `torch.set_num_threads(1)` per worker and scaling out with multiple uvicorn workers is often faster than one worker fighting itself.',
      },
    ],
    codeExamples: [
      {
        title: 'Image classification endpoint with file upload',
        explanation:
          'A variant that accepts an uploaded image, applies the standard preprocessing transform, and returns the predicted class. Same rules: model loaded once, inference under inference_mode(), eval() mode.',
        code: `import io

import torch
from fastapi import FastAPI, UploadFile
from PIL import Image
from torchvision import transforms

app = FastAPI()
preprocess = transforms.Compose([
    transforms.Resize(256), transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])
# Loaded once at import time for brevity; prefer a lifespan handler in prod.
model = torch.load("classifier.pt", weights_only=True)  # full module saved safely
model.eval()


@app.post("/classify")
async def classify(file: UploadFile):
    img = Image.open(io.BytesIO(await file.read())).convert("RGB")
    x = preprocess(img).unsqueeze(0)
    with torch.inference_mode():
        pred = int(model(x).argmax(dim=-1))
    return {"class_id": pred}`,
      },
    ],
    commonMistakes: [
      {
        mistake: 'Loading the model inside the request handler',
        fix: 'Load once at startup (lifespan) and reuse it. Per-request loading adds hundreds of ms and can OOM under concurrency.',
        bad: '@app.post("/predict")\nasync def predict(req):\n    model = torch.load("model.pt", weights_only=True)  # every request!',
        good: '# load once in lifespan, then:\nmodel = STATE["model"]',
      },
      {
        mistake: 'Forgetting eval() or running inference with autograd on',
        fix: 'Call model.eval() at load time and wrap the forward pass in torch.inference_mode().',
        bad: 'logits = model(x)                     # train-mode + autograd graph',
        good: 'model.eval()\nwith torch.inference_mode():\n    logits = model(x)',
      },
      {
        mistake: 'Loading an untrusted checkpoint with the default loader',
        fix: 'Always pass weights_only=True so torch.load cannot execute pickled code.',
        bad: 'sd = torch.load("model.pt")',
        good: 'sd = torch.load("model.pt", weights_only=True)',
      },
    ],
    expertTips: [
      {
        tip: 'Return the model version in every response.',
        why: 'When you roll out a new model, response-level version tags let you trace which prediction came from which weights — essential for debugging regressions and A/B tests.',
        when: 'Any service where the model is updated over time.',
      },
      {
        tip: 'Warm up the model with a dummy forward pass at startup.',
        why: 'The first inference pays one-time costs (CUDA kernel autotuning, lazy allocations). A warm-up call moves that latency out of your first real request.',
        when: 'GPU serving and any latency-sensitive endpoint.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r49'],
    nextLessonId: 'l8-6',
  },
  {
    id: 'l8-6',
    title: 'Model Versioning and Monitoring',
    slug: 'model-versioning-monitoring',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'A deployed model is never done: version every artifact, log predictions, and watch for data and concept drift so you know when accuracy is silently degrading and it is time to retrain.',
    objectives: [
      'Version model artifacts and link each to the data and code that produced it',
      'Log inputs, predictions, and latency for every request',
      'Detect data drift and concept drift in production traffic',
      'Define retraining triggers and rollback procedures',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r47', 'r48'],
    nextLessonId: 'l8-7',
  },
  {
    id: 'l8-7',
    title: 'Testing ML Code and Reproducible Pipelines',
    slug: 'testing-ml-reproducible-pipelines',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'ML code needs tests like any other code: shape and dtype checks, a single-batch overfit test, and deterministic seeding so a pipeline produces the same result every run.',
    objectives: [
      'Write unit tests for data transforms, shapes, and model forward passes',
      'Use an overfit-one-batch test to catch loop and loss bugs early',
      'Seed every source of randomness for reproducible runs',
      'Pin data, code, and config versions so a pipeline is repeatable',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r48', 'r7'],
    nextLessonId: 'l8-8',
  },
  {
    id: 'l8-8',
    title: 'Packaging and Docker for PyTorch',
    slug: 'packaging-docker-pytorch',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Containerize a PyTorch service for reproducible deployment: pick the right base image, pin dependencies, keep images small with multi-stage builds, and match the CUDA build to the host.',
    objectives: [
      'Choose a CPU vs CUDA base image that matches your hardware',
      'Pin PyTorch and dependency versions for reproducible builds',
      'Use multi-stage builds and layer caching to keep images lean',
      'Avoid the CUDA-version mismatch between image and host driver',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r48'],
    nextLessonId: 'l8-9',
  },
  {
    id: 'l8-9',
    title: 'Cloud GPU, Security, and Responsible AI',
    slug: 'cloud-gpu-security-responsible-ai',
    level: 8,
    moduleId: 'm8',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Running models in production means renting GPUs cost-effectively, treating checkpoints as untrusted code (pickle can execute on load — use weights_only=True), and taking responsibility for bias, fairness, and the impact of your predictions.',
    objectives: [
      'Choose and budget cloud GPU instances (spot vs on-demand, right-sizing)',
      'Treat checkpoints as untrusted: load with weights_only=True to block pickle code execution',
      'Audit a model for bias and fairness across subgroups',
      'Apply responsible-AI basics: transparency, accountability, and harm review',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r48', 'r54'],
    nextLessonId: 'l9-1',
  },
]
