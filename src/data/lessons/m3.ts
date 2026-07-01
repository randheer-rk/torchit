import type { Lesson } from '../../types'


export const m3Lessons: Lesson[] = [
  {
    id: 'l3-1',
    title: 'An End-to-End Image Classification Workflow',
    slug: 'end-to-end-image-classification',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'Tie everything together into one real pipeline: load and split data, define a model, train with a validation loop, evaluate, and report accuracy — the skeleton every vision project reuses.',
    objectives: [
      'Assemble data, model, loss, optimizer, and loops into one pipeline',
      'Split data into train/validation and track both losses',
      'Evaluate on a held-out set and report accuracy',
      'Recognize the reusable structure shared by all classification projects',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r13', 'r28'],
    nextLessonId: 'l3-2',
  },
  {
    id: 'l3-2',
    title: 'Data Augmentation and Imbalanced Datasets',
    slug: 'augmentation-and-imbalanced-data',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Augmentation (flips, crops, color jitter) multiplies your effective data and fights overfitting; class weights and weighted sampling stop a majority class from drowning out the rest.',
    objectives: [
      'Apply training-time augmentations and keep validation transforms deterministic',
      'Explain how augmentation regularizes by increasing data diversity',
      'Handle class imbalance with class weights in the loss or a WeightedRandomSampler',
      'Choose metrics (precision/recall/F1) that survive imbalance better than accuracy',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r14'],
    nextLessonId: 'l3-3',
  },
  {
    id: 'l3-3',
    title: 'Transfer Learning and Fine-Tuning',
    slug: 'transfer-learning-and-fine-tuning',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'Start from a network already trained on millions of images and adapt it to your task. Two flavors: feature extraction (freeze the backbone, train a new head) and fine-tuning (unfreeze and train with a low learning rate).',
    objectives: [
      'Load a pretrained torchvision model with its weights',
      'Feature-extract: freeze the backbone (requires_grad=False) and replace the classification head',
      'Fine-tune: unfreeze layers and train with a low learning rate',
      'Choose between the two based on dataset size and similarity to the source task',
    ],
    body: [
      {
        kind: 'text',
        md: 'Training a big vision model from scratch needs huge data and compute. **Transfer learning** skips that: you take a model already trained on a giant dataset (ImageNet) and reuse its learned features for your own, usually much smaller, task. It is the default starting point for almost every real image project.',
      },
      { kind: 'heading', text: 'Two flavors' },
      {
        kind: 'visual',
        title: 'Feature extraction vs fine-tuning',
        ascii: `FEATURE EXTRACTION          FINE-TUNING
┌──────────────┐            ┌──────────────┐
│  backbone    │ FROZEN     │  backbone    │ TRAINS
│ (conv layers)│ no grad    │ (conv layers)│ low LR
├──────────────┤            ├──────────────┤
│  new head    │ TRAINS     │  new head    │ TRAINS
└──────────────┘            └──────────────┘
small / similar data        more data, or
                            different domain`,
      },
      {
        kind: 'text',
        md: '**Feature extraction**: freeze the pretrained backbone so its weights never change, and train only a fresh classification head. Fast, little data needed, hard to overfit. **Fine-tuning**: unfreeze some or all of the backbone and keep training it at a **low learning rate**, so you nudge the pretrained features toward your task without destroying them.',
      },
      { kind: 'heading', text: 'Load a pretrained model and replace the head' },
      {
        kind: 'text',
        md: 'Torchvision ships pretrained models. Load one with its `weights`, then swap its final layer (for ResNet that is `model.fc`) for a new `Linear` sized to *your* number of classes. The new head starts with random weights and is the part you must train.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Feature extraction: freeze backbone, replace model.fc',
        code: `import torch
import torch.nn as nn
from torchvision import models

# 1. load a model pretrained on ImageNet
weights = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=weights)

# 2. FREEZE the backbone: no gradients for any existing parameter
for param in model.parameters():
    param.requires_grad = False

# 3. REPLACE the head. resnet18's classifier is model.fc (in_features=512).
#    A freshly created Linear has requires_grad=True by default,
#    so only the new head will train.
num_classes = 10
model.fc = nn.Linear(model.fc.in_features, num_classes)

trainable = [n for n, p in model.named_parameters() if p.requires_grad]
print("trainable params:", trainable)`,
        output: "trainable params: ['fc.weight', 'fc.bias']",
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Only pass trainable params to the optimizer',
        md: 'Give the optimizer just the parameters that require grad: `optim.Adam((p for p in model.parameters() if p.requires_grad), lr=1e-3)`. Frozen params have no gradient, so handing them to the optimizer is wasted bookkeeping.',
      },
      { kind: 'heading', text: 'Switching to fine-tuning' },
      {
        kind: 'text',
        md: 'When you have enough data, unfreeze the backbone and continue with a **small** learning rate (often 10–100× smaller than the head\'s). Big steps would wreck the carefully learned ImageNet features — the whole reason you started from a pretrained model.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Fine-tuning: unfreeze and use a low learning rate',
        code: `# unfreeze everything (or just the last block)
for param in model.parameters():
    param.requires_grad = True

# low LR so pretrained features are nudged, not destroyed
optimizer = torch.optim.Adam(model.parameters(), lr=1e-5)
print("fine-tuning with lr =", optimizer.param_groups[0]["lr"])`,
        output: 'fine-tuning with lr = 1e-05',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Match the model\'s expected preprocessing',
        md: 'A pretrained model expects inputs normalized exactly as during its training. Use the transforms that ship with the weights — `weights.transforms()` — or your inputs will be on the wrong scale and accuracy collapses.',
      },
    ],
    codeExamples: [
      {
        title: 'Use the weights\' own preprocessing transform',
        code: `from torchvision import models

weights = models.ResNet18_Weights.DEFAULT
preprocess = weights.transforms()   # exact resize/crop/normalize used in pretraining
# apply preprocess to every input image before the model sees it
print(preprocess)`,
        explanation:
          'Each pretrained weight set carries the transform pipeline it was trained with. Reusing it guarantees your inputs are scaled and normalized the way the network expects.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Fine-tuning the whole network at the default (high) learning rate',
        fix: 'Use a low LR (e.g. 1e-5) when unfreezing pretrained layers; large steps erase the learned features.',
        bad: 'optim.Adam(model.parameters(), lr=1e-3)   # too high for a pretrained backbone',
        good: 'optim.Adam(model.parameters(), lr=1e-5)',
      },
      {
        mistake: 'Replacing the head but forgetting to freeze the backbone (for feature extraction)',
        fix: 'Set requires_grad=False on the backbone BEFORE creating the new head, so only the head trains.',
        bad: 'model.fc = nn.Linear(512, 10)   # backbone still trains -> overfits small data',
        good: 'for p in model.parameters():\n    p.requires_grad = False\nmodel.fc = nn.Linear(512, 10)',
      },
    ],
    expertTips: [
      {
        tip: 'Start with feature extraction; only fine-tune if it plateaus.',
        why: 'Feature extraction is fast, needs little data, and rarely overfits. If validation accuracy stalls below your target, then unfreeze and fine-tune at a low LR for the extra few points.',
        when: 'Small or medium datasets similar to ImageNet.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r12', 'r37'],
    nextLessonId: 'l3-4',
  },
  {
    id: 'l3-4',
    title: 'LR Scheduling, Early Stopping, and Checkpointing',
    slug: 'lr-scheduling-early-stopping-checkpointing',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Three habits that make training converge better and waste less time: decay the learning rate on a schedule, stop when validation stops improving, and always save the best checkpoint.',
    objectives: [
      'Attach an LR scheduler (StepLR, CosineAnnealingLR) and call scheduler.step() correctly',
      'Implement early stopping with a patience counter on validation loss',
      'Save the best-so-far model based on a validation metric',
      'Combine all three into a robust training loop',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r11', 'r46'],
    nextLessonId: 'l3-5',
  },
  {
    id: 'l3-5',
    title: 'Experiment Tracking: TensorBoard and W&B',
    slug: 'experiment-tracking',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    summary:
      'Once you run more than a couple of experiments, your memory is not a logging system. TensorBoard and Weights & Biases record losses, metrics, and hyperparameters so you can compare runs honestly.',
    objectives: [
      'Log scalars (loss, accuracy) with TensorBoard SummaryWriter',
      'Track runs, configs, and metrics with Weights & Biases',
      'Compare multiple runs to see which hyperparameters helped',
      'Log enough to reproduce and explain any result later',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r15', 'r47'],
    nextLessonId: 'l3-6',
  },
  {
    id: 'l3-6',
    title: 'Overfitting, Underfitting, and Regularization',
    slug: 'overfitting-underfitting-regularization',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Read the gap between training and validation curves to diagnose overfitting vs underfitting, then close it with the right tool: dropout, weight decay, batchnorm, more data, or a bigger model.',
    objectives: [
      'Diagnose overfitting (low train loss, high val loss) vs underfitting (both high) from the curves',
      'Apply dropout and weight decay to combat overfitting',
      'Understand how batchnorm stabilizes and lightly regularizes training',
      'Decide when the fix is more data/regularization vs more model capacity',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r38'],
    nextLessonId: 'l3-7',
  },
  {
    id: 'l3-7',
    title: 'Training Instability: Gradient Clipping and Mixed Precision',
    slug: 'gradient-clipping-and-mixed-precision',
    level: 3,
    moduleId: 'm3',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'When loss goes NaN or explodes, the usual cures are gradient clipping (cap the gradient norm) and, for fast float16 training, a correctly ordered autocast + GradScaler loop.',
    objectives: [
      'Diagnose exploding loss / NaN and trace it to large gradients or bad numerics',
      'Clip gradients with clip_grad_norm_ between backward() and step()',
      'Write a correct torch.amp autocast + GradScaler training loop',
      'Get the AMP step order right: scale → backward → (unscale + clip) → scaler.step → update',
    ],
    body: [
      {
        kind: 'text',
        md: 'Two failure modes dominate unstable training: the **loss explodes** (shoots up, then becomes `inf`/`NaN`), and **float16 numerics** underflow when you train in mixed precision for speed. Both have standard, well-understood fixes.',
      },
      { kind: 'heading', text: 'Diagnosing NaN / exploding loss' },
      {
        kind: 'text',
        md: 'When the loss prints `nan` or rockets upward, suspect, in order: a **learning rate that is too high**, **exploding gradients** (common in RNNs and deep nets), bad input data (un-normalized, contains NaN), or a numerically unstable op (a `log(0)`, a manual softmax). The quickest probe is to print the **gradient norm** each step and watch it climb.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Watch the gradient norm to confirm explosion',
        code: `import torch

total_norm = torch.nn.utils.clip_grad_norm_(
    model.parameters(), max_norm=float("inf")   # inf = measure, do not clip
)
print(f"grad norm: {total_norm:.2f}")
# a norm that grows into the hundreds/thousands across steps == exploding`,
        output: 'grad norm: 4127.83',
      },
      { kind: 'heading', text: 'Gradient clipping' },
      {
        kind: 'text',
        md: 'Gradient clipping caps how big the update can be. **`clip_grad_norm_`** rescales all gradients so their combined L2 norm is at most `max_norm`, preserving direction while bounding magnitude. It goes **after `backward()`** (the gradients must exist) and **before `optimizer.step()`** (so the clipped values are what gets applied).',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Clipping in the loop: after backward, before step',
        code: `for x, y in loader:
    optimizer.zero_grad()
    loss = loss_fn(model(x), y)
    loss.backward()                                    # gradients now exist
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()                                   # applies clipped grads`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Clip in the right place',
        md: 'Clip strictly between `backward()` and `step()`. Clip before `backward()` and there are no gradients to clip; clip after `step()` and the unclipped gradients were already applied. Either way the clip does nothing.',
      },
      { kind: 'heading', text: 'Mixed precision: autocast + GradScaler' },
      {
        kind: 'text',
        md: 'Mixed precision runs most ops in fast 16-bit float and keeps a 32-bit copy of the weights. **`autocast`** picks the right precision per op automatically. The catch: tiny float16 gradients can **underflow to zero**. A **`GradScaler`** fixes this by multiplying the loss by a large factor before `backward()` (scaling the gradients up out of the underflow zone), then unscaling before the update.',
      },
      {
        kind: 'visual',
        title: 'The AMP step order',
        ascii: `with autocast('cuda'):
    forward + loss            <- run in fp16/bf16

scaler.scale(loss).backward() <- scale up, then backward
scaler.unscale_(optimizer)    <- (optional) unscale to clip
clip_grad_norm_(...)          <- clip on TRUE-scale grads
scaler.step(optimizer)        <- unscales (if needed) + step
scaler.update()               <- adjust scale for next iter
optimizer.zero_grad()`,
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A correct AMP training loop with clipping',
        code: `import torch

device = "cuda"
scaler = torch.amp.GradScaler(device)

for x, y in loader:
    x, y = x.to(device), y.to(device)
    optimizer.zero_grad()

    with torch.amp.autocast(device):          # 1. mixed-precision forward
        loss = loss_fn(model(x), y)

    scaler.scale(loss).backward()             # 2. scale loss, then backward
    scaler.unscale_(optimizer)                # 3. unscale grads before clipping
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # 4. clip true-scale
    scaler.step(optimizer)                    # 5. unscales (if needed) + step
    scaler.update()                           # 6. update the scale factor`,
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'Clipping scaled gradients',
        md: 'If you clip without calling `scaler.unscale_(optimizer)` first, you are clipping gradients still multiplied by the scale factor — so `max_norm=1.0` is effectively wrong by orders of magnitude. Always `unscale_` before `clip_grad_norm_`.',
      },
    ],
    codeExamples: [
      {
        title: 'Minimal AMP loop (no clipping) — the common case',
        code: `import torch

scaler = torch.amp.GradScaler("cuda")

for x, y in loader:
    x, y = x.to("cuda"), y.to("cuda")
    optimizer.zero_grad()
    with torch.amp.autocast("cuda"):
        loss = loss_fn(model(x), y)
    scaler.scale(loss).backward()
    scaler.step(optimizer)
    scaler.update()`,
        explanation:
          'Without gradient clipping the loop is just scale -> backward -> step -> update; scaler.step internally unscales before applying the optimizer. Add unscale_ + clip only when you actually need clipping.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Clipping gradients while they are still scaled by the GradScaler',
        fix: 'Call scaler.unscale_(optimizer) before clip_grad_norm_ so you clip the true gradients.',
        bad: 'scaler.scale(loss).backward()\nclip_grad_norm_(model.parameters(), 1.0)   # grads still scaled!',
        good: 'scaler.scale(loss).backward()\nscaler.unscale_(optimizer)\nclip_grad_norm_(model.parameters(), 1.0)',
      },
      {
        mistake: 'Calling optimizer.step() directly under AMP instead of scaler.step()',
        fix: 'Use scaler.step(optimizer) so gradients are unscaled and inf/NaN steps are skipped, then scaler.update().',
        bad: 'scaler.scale(loss).backward()\noptimizer.step()',
        good: 'scaler.scale(loss).backward()\nscaler.step(optimizer)\nscaler.update()',
      },
    ],
    expertTips: [
      {
        tip: 'Reach for gradient clipping by default in RNNs/Transformers and any time loss spikes.',
        why: 'A single bad batch can blow up gradients and corrupt the weights irreversibly. A norm clip (e.g. 1.0) is cheap insurance that costs nothing when gradients are already small.',
        when: 'Recurrent and transformer training, or whenever you see loss spikes.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r16'],
    nextLessonId: 'l4-1',
  },
]
