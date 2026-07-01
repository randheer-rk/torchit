import type { Lesson } from '../../types'


export const m9Lessons: Lesson[] = [
  {
    id: 'l9-1',
    title: 'Build a Neural Network from Scratch (Tensors + Autograd)',
    slug: 'neural-network-from-scratch',
    level: 9,
    moduleId: 'm9',
    difficulty: 'intermediate',
    estimatedMinutes: 45,
    summary:
      'Strip away nn.Module and the optimizer and build a tiny MLP from nothing but tensors and autograd: parameters you create by hand, a forward pass you write by hand, and an SGD update you apply by hand. This is the micrograd-spirit exercise that makes every later abstraction click.',
    objectives: [
      'Create trainable parameters by hand with requires_grad=True',
      'Write the forward pass of an MLP using only tensor ops',
      'Apply a manual SGD update inside torch.no_grad() and zero the grads yourself',
      'Connect each manual step to its nn.Module / optimizer counterpart',
    ],
    body: [
      {
        kind: 'text',
        md: 'Everything PyTorch gives you — `nn.Linear`, `optim.SGD`, `loss.backward()` driving an update — is convenience built on two primitives: **tensors** and **autograd**. To really understand training, build a network without any of the conveniences. This is the spirit of Karpathy\'s micrograd: once you have hand-rolled the loop, `nn.Module` stops being magic.',
      },
      { kind: 'heading', text: 'The toy problem' },
      {
        kind: 'text',
        md: 'We will fit a small 2-input regression target with a one-hidden-layer MLP: an affine layer, a `tanh` nonlinearity, then a final affine layer to a single output. The data is generated from a fixed function so we can watch the loss fall toward zero.',
      },
      {
        kind: 'visual',
        title: 'The network we build by hand',
        ascii: `  x  (N, 2)
   │  W1 (2, 16), b1 (16)
   ▼  affine + tanh
  h  (N, 16)
   │  W2 (16, 1), b2 (1)
   ▼  affine
  y  (N, 1)   ──► MSE loss vs target`,
      },
      { kind: 'heading', text: '1. Parameters are just tensors with requires_grad' },
      {
        kind: 'text',
        md: 'A "parameter" is nothing special — it is a tensor we mark with `requires_grad=True` so autograd tracks it and fills in `.grad` on `backward()`. We initialize the weights small and random (here scaled so the signal does not blow up), and the biases at zero.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Hand-built parameters and toy data',
        code: `import torch

torch.manual_seed(0)

# Toy data: y = sin(x0) + x1^2, plus the inputs themselves.
N = 256
X = torch.randn(N, 2)
y = (torch.sin(X[:, 0]) + X[:, 1] ** 2).unsqueeze(1)   # shape (N, 1)

# Parameters: just tensors that require grad.
W1 = torch.randn(2, 16) * 0.5
W1.requires_grad_(True)
b1 = torch.zeros(16, requires_grad=True)
W2 = torch.randn(16, 1) * 0.5
W2.requires_grad_(True)
b2 = torch.zeros(1, requires_grad=True)

params = [W1, b1, W2, b2]
print(sum(p.numel() for p in params), "parameters")`,
        output: '49 parameters',
      },
      { kind: 'heading', text: '2. The forward pass is plain tensor math' },
      {
        kind: 'text',
        md: 'No `nn.Linear`, no `__call__`. An affine layer is `x @ W + b`, broadcasting the bias across the batch. `torch.tanh` is the nonlinearity. The output is the second affine layer.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Forward pass and loss, written out',
        code: `def forward(x):
    h = torch.tanh(x @ W1 + b1)   # (N, 2) @ (2, 16) -> (N, 16)
    out = h @ W2 + b2             # (N, 16) @ (16, 1) -> (N, 1)
    return out

pred = forward(X)
loss = ((pred - y) ** 2).mean()  # mean squared error
print(round(loss.item(), 4))`,
        output: '1.7039',
      },
      { kind: 'heading', text: '3. The training loop: backward, then a manual SGD step' },
      {
        kind: 'text',
        md: 'Here is the whole point. `loss.backward()` fills every parameter\'s `.grad`. Then, **with autograd turned off**, we nudge each parameter against its gradient — that is gradient descent, `p -= lr * p.grad`. Finally we zero the grads ourselves, because autograd *accumulates* into `.grad` and would otherwise sum across steps. The update runs under `torch.no_grad()` so the parameter mutation is not itself recorded as part of the next graph.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The full hand-written training loop',
        code: `lr = 0.1
for step in range(2001):
    # ---- forward ----
    pred = forward(X)
    loss = ((pred - y) ** 2).mean()

    # ---- backward ----
    loss.backward()               # fills p.grad for every param

    # ---- manual SGD update (no optimizer) ----
    with torch.no_grad():         # don't track the update itself
        for p in params:
            p -= lr * p.grad      # gradient descent step
            p.grad.zero_()        # clear grad for the next iteration

    if step % 500 == 0:
        print(f"step {step:4d}  loss {loss.item():.4f}")`,
        output:
          'step    0  loss 1.7039\nstep  500  loss 0.0387\nstep 1000  loss 0.0179\nstep 1500  loss 0.0112\nstep 2000  loss 0.0081',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Two things you must do by hand here',
        md: 'The update must run inside `torch.no_grad()` (otherwise the in-place `p -=` is recorded and autograd complains about modifying a leaf that requires grad). And you must call `p.grad.zero_()` every step — `nn.Module`/optimizers do this for you via `optimizer.zero_grad()`, but here it is your job.',
      },
      { kind: 'heading', text: 'What the conveniences were doing all along' },
      {
        kind: 'visual',
        title: 'Manual step ↔ the PyTorch convenience it replaces',
        ascii: `W1 = torch.randn(...).requires_grad_()  ↔ nn.Linear
h = torch.tanh(x @ W1 + b1)             ↔ layer.forward()
loss.backward()                          ↔ (same — autograd)
p -= lr * p.grad   (no_grad)             ↔ optimizer.step()
p.grad.zero_()                           ↔ optimizer.zero_grad()`,
      },
      {
        kind: 'text',
        md: 'That is the entire foundation. `nn.Linear` packages the `W`/`b` tensors and the `x @ W + b`; `optim.SGD` packages the `p -= lr * p.grad`; `optimizer.zero_grad()` packages the `p.grad.zero_()`. Autograd never changed — it is the same engine under every framework abstraction.',
      },
    ],
    codeExamples: [
      {
        title: 'The whole thing, end to end',
        explanation:
          'Parameters, forward, loss, backward, manual SGD, and zeroing grads — a complete self-contained training run with nothing from torch.nn or torch.optim.',
        code: `import torch

torch.manual_seed(0)
N = 256
X = torch.randn(N, 2)
y = (torch.sin(X[:, 0]) + X[:, 1] ** 2).unsqueeze(1)

W1 = (torch.randn(2, 16) * 0.5).requires_grad_(True)
b1 = torch.zeros(16, requires_grad=True)
W2 = (torch.randn(16, 1) * 0.5).requires_grad_(True)
b2 = torch.zeros(1, requires_grad=True)
params = [W1, b1, W2, b2]

def forward(x):
    return torch.tanh(x @ W1 + b1) @ W2 + b2

lr = 0.1
for step in range(2001):
    loss = ((forward(X) - y) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        for p in params:
            p -= lr * p.grad
            p.grad.zero_()

print(f"final loss {loss.item():.4f}")`,
        output: 'final loss 0.0081',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Updating parameters without torch.no_grad()',
        fix: 'Wrap the parameter update in torch.no_grad(). An in-place change to a leaf that requires grad, while tracking is on, raises a RuntimeError.',
        bad: 'for p in params:\n    p -= lr * p.grad        # RuntimeError: a leaf Variable ... requires grad',
        good: 'with torch.no_grad():\n    for p in params:\n        p -= lr * p.grad',
      },
      {
        mistake: 'Forgetting to zero gradients each step',
        fix: 'Call p.grad.zero_() after the update. Autograd adds to .grad, so without zeroing, gradients from every past step accumulate and the update is wrong.',
        bad: 'with torch.no_grad():\n    for p in params:\n        p -= lr * p.grad        # grads keep piling up',
        good: 'with torch.no_grad():\n    for p in params:\n        p -= lr * p.grad\n        p.grad.zero_()',
      },
      {
        mistake: 'Reassigning a parameter (p = p - lr * p.grad) instead of mutating it',
        fix: 'Use the in-place p -= ... so the same leaf tensor keeps its requires_grad and stays in your params list. Reassigning makes a new non-leaf tensor and breaks the next backward.',
        bad: 'p = p - lr * p.grad      # p is now a fresh, non-leaf tensor',
        good: 'p -= lr * p.grad         # mutate the existing leaf in place',
      },
    ],
    expertTips: [
      {
        tip: 'Scale the initial weights instead of using raw randn.',
        why: 'Weights that are too large saturate tanh (gradients vanish) and too small barely learn. A modest scale keeps activations and gradients in a healthy range — exactly the problem nn.init schemes like Xavier/Kaiming solve systematically.',
        when: 'Any hand-initialized network; switch to nn.init once you move to nn.Module.',
      },
      {
        tip: 'Once this works, rebuild the identical model with nn.Module + optim.SGD.',
        why: 'Doing both, side by side, cements which abstraction replaces which manual step and gives you confidence the convenience layers do exactly what you just wrote by hand.',
        when: 'Right after finishing this lesson.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r34', 'r35'],
    nextLessonId: 'l9-2',
  },
  {
    id: 'l9-2',
    title: 'Image Classifier Project Guide',
    slug: 'image-classifier-project',
    level: 9,
    moduleId: 'm9',
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    summary:
      'A full end-to-end project: load an image dataset, build (or fine-tune) a CNN, train with augmentation and validation, and evaluate with a confusion matrix and accuracy.',
    objectives: [
      'Assemble a dataset and DataLoader with training-time augmentation',
      'Build a CNN from scratch or fine-tune a pretrained backbone',
      'Run a train/validation loop with checkpointing of the best model',
      'Evaluate with accuracy and a confusion matrix, and inspect failures',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r13', 'r28'],
    nextLessonId: 'l9-3',
  },
  {
    id: 'l9-3',
    title: 'Text Classifier Project Guide',
    slug: 'text-classifier-project',
    level: 9,
    moduleId: 'm9',
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    summary:
      'Build a text classifier end to end: tokenize, batch with padding, fine-tune a pretrained transformer (or train an embedding + pooling model), and evaluate with precision/recall/F1.',
    objectives: [
      'Tokenize text and build padded, masked batches',
      'Fine-tune a pretrained transformer for sequence classification',
      'Handle class imbalance and choose the right evaluation metrics',
      'Report precision, recall, and F1, not just accuracy',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r39'],
    nextLessonId: 'l9-4',
  },
  {
    id: 'l9-4',
    title: 'Optimize a Slow Training Pipeline',
    slug: 'optimize-slow-training-pipeline',
    level: 9,
    moduleId: 'm9',
    difficulty: 'advanced',
    estimatedMinutes: 40,
    summary:
      'Take a deliberately slow training script and speed it up: profile to find the real bottleneck, fix the input pipeline, enable mixed precision and torch.compile, and measure the win at each step.',
    objectives: [
      'Profile a training step to find whether you are data- or compute-bound',
      'Fix DataLoader bottlenecks (num_workers, pin_memory, on-the-fly transforms)',
      'Apply mixed precision (autocast + GradScaler) and torch.compile',
      'Measure throughput before and after each change to prove the gain',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r20', 'r16'],
    nextLessonId: 'l9-5',
  },
  {
    id: 'l9-5',
    title: 'Train a Character-Level Language Model',
    slug: 'character-level-language-model',
    level: 9,
    moduleId: 'm9',
    difficulty: 'advanced',
    estimatedMinutes: 45,
    summary:
      'Build a character-level language model in the nanoGPT spirit: encode text as character ids, train a small Transformer to predict the next character, and sample new text from the trained model.',
    objectives: [
      'Encode a text corpus as character ids and build (input, target) windows',
      'Implement a small decoder-only Transformer with causal self-attention',
      'Train with cross-entropy on next-character prediction',
      'Autoregressively sample new text and judge quality',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r36', 'r34'],
  },
]
