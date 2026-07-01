import type { Lesson } from '../../types'


export const m1Lessons: Lesson[] = [
  {
    id: 'l1-1',
    title: "What PyTorch Is and Why It's Used",
    slug: 'what-pytorch-is',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'PyTorch is two things at once: a GPU-accelerated array library (like NumPy) and an automatic differentiation engine. That combination is what makes training neural networks practical.',
    objectives: [
      'State the two core capabilities PyTorch provides',
      'Explain "define-by-run" and why it makes debugging easy',
      'Know where PyTorch fits among NumPy, TensorFlow, and JAX',
      'Run your first tensor operation',
    ],
    body: [
      {
        kind: 'text',
        md: 'PyTorch is an open-source deep learning framework maintained under the Linux Foundation. At its core it does **two** things, and almost everything else is built on top of them.',
      },
      { kind: 'heading', text: '1. A GPU-accelerated array library' },
      {
        kind: 'text',
        md: 'PyTorch tensors are multi-dimensional arrays, much like NumPy arrays, but they can live on a **GPU** and run operations there in parallel. For the matrix-heavy math of neural networks, that is often 10–100× faster than a CPU.',
      },
      { kind: 'heading', text: '2. An automatic differentiation engine (autograd)' },
      {
        kind: 'text',
        md: "As you compute with tensors, PyTorch can record what you did and then compute exact gradients of any output with respect to any input — automatically. Training is just \"compute a loss, get its gradients, nudge the parameters,\" and autograd handles the hard part.",
      },
      {
        kind: 'visual',
        title: 'What PyTorch gives you',
        ascii: `   ┌─────────────────────────────────────────┐
   │              PyTorch                      │
   ├──────────────────┬────────────────────────┤
   │  Tensors         │   Autograd             │
   │  (NumPy + GPU)    │   (auto gradients)     │
   └──────────────────┴────────────────────────┘
              │                   │
              └──────► Train neural networks ◄──┘`,
      },
      {
        kind: 'text',
        md: "PyTorch is **define-by-run** (\"eager\"): your model is ordinary Python that executes line by line. You can drop a `print()` or a breakpoint anywhere. This is the main reason researchers and learners love it — it behaves like normal code.",
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Your first PyTorch program',
        code: `import torch

x = torch.tensor([1.0, 2.0, 3.0])
y = torch.tensor([10.0, 20.0, 30.0])
print(x + y)
print((x * y).sum())`,
        output: 'tensor([11., 22., 33.])\ntensor(140.)',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'PyTorch vs the others',
        md: 'NumPy: arrays, no GPU, no autograd. **PyTorch**: arrays + GPU + autograd, eager and Pythonic. JAX: similar powers with a functional style. TensorFlow/Keras: a strong alternative ecosystem. For learning and research, PyTorch is the most common starting point.',
      },
    ],
    expertTips: [
      {
        tip: 'Pin your PyTorch version per project.',
        why: 'APIs and defaults shift between major versions. A pinned version in your environment file means a tutorial that worked last month still works today.',
        when: 'At the start of every project.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r2', 'r44', 'r28'],
    nextLessonId: 'l1-2',
  },
  {
    id: 'l1-2',
    title: 'Installation, Devices, and Setup',
    slug: 'installation-and-setup',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'Install the right PyTorch build for your hardware (CPU or a specific CUDA version) and learn the device-detection pattern you will copy into every script.',
    objectives: [
      'Use the official install selector to get the correct command',
      'Verify your install and whether CUDA is available',
      'Write the standard device = "cuda" if available else "cpu" pattern',
      'Avoid the most common install mistake: a CUDA/build mismatch',
    ],
    body: [
      {
        kind: 'text',
        md: 'Always get your install command from the official **Start Locally** selector — it asks your OS, package manager, and CUDA version and prints the exact command. Guessing the CUDA build is the #1 setup failure.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The device pattern you will reuse forever',
        code: `import torch

print(torch.__version__)
print("CUDA available:", torch.cuda.is_available())

device = "cuda" if torch.cuda.is_available() else "cpu"
print("Using:", device)`,
        output: "2.x.x\nCUDA available: True\nUsing: cuda",
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r4', 'r54'],
    nextLessonId: 'l1-3',
  },
  {
    id: 'l1-3',
    title: 'Creating Tensors',
    slug: 'creating-tensors',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'The many ways to make a tensor: from data, from shapes (zeros/ones/rand), from ranges, and from NumPy — plus how to set dtype and device at creation time.',
    objectives: [
      'Create tensors with torch.tensor, zeros, ones, arange, and rand',
      'Set dtype and device at creation',
      'Convert between NumPy arrays and tensors',
      'Choose the right creation function for the job',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r2', 'r1'],
    nextLessonId: 'l1-4',
  },
  {
    id: 'l1-4',
    title: 'Shapes, Ranks, and Dimensions',
    slug: 'shapes-ranks-dimensions',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'Shape is the single most important property of a tensor. If you can read and predict shapes, most "errors" stop being mysterious.',
    objectives: [
      'Read .shape, .ndim, and .numel() and say what each means',
      'Map vocabulary: scalar/vector/matrix/tensor ↔ rank 0/1/2/n',
      'Predict the shape of a batch of images or a batch of token sequences',
      'Make checking shapes a reflex while debugging',
    ],
    body: [
      {
        kind: 'text',
        md: "A tensor's **shape** is the size along each dimension. Its **rank** (or `ndim`) is how many dimensions it has. Nearly every PyTorch bug is, at bottom, a shape you did not expect — so learning to read shapes fluently is the highest-leverage skill in this whole module.",
      },
      {
        kind: 'visual',
        title: 'Rank vocabulary',
        ascii: `rank 0  scalar   3.14            shape ()
rank 1  vector   [a, b, c]       shape (3,)
rank 2  matrix   [[a, b],        shape (2, 2)
                  [c, d]]
rank 3  tensor   a cube of nums  shape (2, 2, 2)`,
      },
      {
        kind: 'code',
        lang: 'python',
        code: `import torch

t = torch.rand(2, 3, 4)
print(t.shape)    # torch.Size([2, 3, 4])
print(t.ndim)     # 3
print(t.numel())  # 24  (2*3*4 total elements)`,
        output: 'torch.Size([2, 3, 4])\n3\n24',
      },
      { kind: 'heading', text: 'Reading real-world shapes' },
      {
        kind: 'text',
        md: 'Conventions you will see constantly:',
      },
      {
        kind: 'visual',
        title: 'Common shape conventions',
        ascii: `images   (N, C, H, W)  = (batch, channels, height, width)
              e.g. (32, 3, 224, 224)
sequences (N, L)        = (batch, sequence length)  -> token ids
              e.g. (16, 128)
features (N, F)         = (batch, num features)
              e.g. (64, 10)`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'The first dimension is almost always the batch',
        md: 'When you see a leading dimension you did not expect, ask "is that the batch size?" first. Models process many examples at once; the batch dimension comes along for the ride through every layer.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Confusing a single example with a batch of one',
        fix: 'Most layers expect a batch dimension. A single image of shape (3, 224, 224) usually needs to become (1, 3, 224, 224) with unsqueeze(0).',
        bad: 'model(image)            # image.shape == (3, 224, 224) -> error',
        good: 'model(image.unsqueeze(0))   # now (1, 3, 224, 224)',
      },
    ],
    expertTips: [
      {
        tip: 'Print or assert shapes liberally while building a model.',
        why: 'A wrong shape that does not crash (thanks to broadcasting) is far more dangerous than one that does. `assert x.shape == (N, C)` turns a silent bug into a loud one.',
        when: 'Every time you write a new forward pass.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r28', 'r2'],
    nextLessonId: 'l1-5',
  },
  {
    id: 'l1-5',
    title: 'Indexing and Slicing',
    slug: 'indexing-and-slicing',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Pull out elements, rows, columns, and sub-tensors with NumPy-style indexing, boolean masks, and fancy indexing.',
    objectives: [
      'Index single elements and slices across multiple dimensions',
      'Use boolean masks to select elements by condition',
      'Use integer (fancy) indexing to gather specific entries',
      'Understand that basic slices are views, not copies',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r1'],
    nextLessonId: 'l1-6',
  },
  {
    id: 'l1-6',
    title: 'Broadcasting',
    slug: 'broadcasting',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'Broadcasting lets PyTorch combine tensors of different shapes without copying data. It is powerful and convenient — and the source of some of the nastiest silent bugs.',
    objectives: [
      'State the broadcasting rules (align from the right; sizes must be equal or 1)',
      'Predict the output shape of a broadcasted operation',
      'Use broadcasting to add a bias vector to a batch',
      'Spot a "silent broadcast" bug where shapes combine in a way you did not intend',
    ],
    body: [
      {
        kind: 'text',
        md: 'Broadcasting is how PyTorch performs elementwise operations on tensors whose shapes do not match exactly. Instead of copying data to make shapes equal, it *virtually* stretches size-1 dimensions. This is both a huge convenience and a classic footgun.',
      },
      { kind: 'heading', text: 'The rules' },
      {
        kind: 'text',
        md: 'Compare shapes **from the right**. Two dimensions are compatible when they are **equal**, or **one of them is 1**. A missing leading dimension is treated as 1.',
      },
      {
        kind: 'visual',
        title: 'Broadcasting a bias across a batch',
        ascii: `  x      shape (4, 3)     # 4 examples, 3 features
  b      shape    (3,)     # one bias per feature
  ----------------------
  align from right:
  x:  4   3
  b:      3   -> b is stretched to (4, 3)
  ----------------------
  x + b  shape (4, 3)      # each row gets the same bias added`,
      },
      {
        kind: 'code',
        lang: 'python',
        code: `import torch

x = torch.ones(4, 3)
b = torch.tensor([10.0, 20.0, 30.0])   # shape (3,)
print((x + b))
print((x + b).shape)`,
        output: 'tensor([[11., 21., 31.],\n        [11., 21., 31.],\n        [11., 21., 31.],\n        [11., 21., 31.]])\ntorch.Size([4, 3])',
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'The silent broadcast bug',
        md: 'Subtracting a `(N,)` prediction from a `(N, 1)` target broadcasts to an `(N, N)` matrix — no error, completely wrong loss. The fix is to keep shapes explicit and assert them.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A bug that does NOT crash',
        code: `import torch

pred   = torch.rand(5)        # shape (5,)
target = torch.rand(5, 1)     # shape (5, 1)  <-- oops

err = pred - target           # broadcasts to (5, 5)!
print(err.shape)              # torch.Size([5, 5])  -- not what we wanted`,
        output: 'torch.Size([5, 5])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Mixing (N,) and (N, 1) shapes in a loss computation',
        fix: 'Use .squeeze()/.unsqueeze() or reshape so both operands have the same shape, and assert it.',
        bad: 'loss = ((pred - target) ** 2).mean()   # pred (N,), target (N,1) -> (N,N)',
        good: 'loss = ((pred - target.squeeze(1)) ** 2).mean()   # both (N,)',
      },
    ],
    expertTips: [
      {
        tip: 'When a number looks wrong but nothing crashed, suspect broadcasting first.',
        why: 'Broadcasting turns shape mismatches into silently-wrong results instead of errors. A quick `print(a.shape, b.shape)` before the operation usually reveals it.',
        when: 'Any time a loss or metric is suspiciously large, small, or NaN.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r6'],
    nextLessonId: 'l1-7',
  },
  {
    id: 'l1-7',
    title: 'Tensor Operations',
    slug: 'tensor-operations',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'Elementwise math, reductions (sum/mean/max), and matrix multiplication (@ / matmul) — the operations that make up every layer.',
    objectives: [
      'Apply elementwise operations and understand they preserve shape',
      'Use reductions with the dim and keepdim arguments',
      'Multiply matrices with @ and predict the output shape',
      'Prefer vectorized operations over Python loops',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r1'],
    nextLessonId: 'l1-8',
  },
  {
    id: 'l1-8',
    title: 'Reshaping: view, reshape, permute, transpose, squeeze, unsqueeze',
    slug: 'reshaping-views-permute',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 35,
    summary:
      'Six operations that rearrange a tensor without changing its data — and the contiguity rule that explains when view fails and reshape saves you.',
    objectives: [
      'Use view/reshape to change shape while preserving element order',
      'Use permute/transpose to reorder dimensions',
      'Use squeeze/unsqueeze to remove/add size-1 dimensions',
      'Explain when view fails (non-contiguous) and why reshape or .contiguous() fixes it',
    ],
    body: [
      {
        kind: 'text',
        md: 'These operations all rearrange how you *view* the same underlying numbers. Knowing which one to reach for — and the contiguity gotcha — eliminates a whole category of errors.',
      },
      {
        kind: 'visual',
        title: 'What each operation does',
        ascii: `view / reshape   change the shape       (2,3) -> (3,2) or (6,)
permute          reorder ALL dims       (N,H,W,C) -> (N,C,H,W)
transpose        swap TWO dims          (N, A, B) -> (N, B, A)
squeeze(d)       remove a size-1 dim    (N,1,H) -> (N,H)
unsqueeze(d)     add a size-1 dim       (N,H) -> (N,1,H)`,
      },
      {
        kind: 'code',
        lang: 'python',
        code: `import torch

t = torch.arange(6)          # shape (6,)
print(t.view(2, 3))          # reshape to 2x3 (same data)

img = torch.rand(8, 224, 224, 3)   # (N, H, W, C) from some library
img = img.permute(0, 3, 1, 2)      # -> (N, C, H, W) for PyTorch convs
print(img.shape)

x = torch.rand(4, 1, 10)
print(x.squeeze(1).shape)    # (4, 10)
print(x.squeeze(1).unsqueeze(0).shape)  # (1, 4, 10)`,
        output: 'tensor([[0, 1, 2],\n        [3, 4, 5]])\ntorch.Size([8, 3, 224, 224])\ntorch.Size([4, 10])\ntorch.Size([1, 4, 10])',
      },
      { kind: 'heading', text: 'The contiguity rule' },
      {
        kind: 'text',
        md: '`view` requires the tensor to be **contiguous** in memory. Operations like `permute` and `transpose` return a non-contiguous view, so a following `view` raises an error. You have two fixes: call `.contiguous()` first, or just use `reshape`, which copies only if needed.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The classic "view after permute" error and its fixes',
        code: `import torch

x = torch.rand(2, 3, 4).permute(0, 2, 1)   # non-contiguous
# x.view(-1)            # RuntimeError: view size is not compatible...
print(x.reshape(-1).shape)         # works: reshape copies if needed
print(x.contiguous().view(-1).shape)  # works: make contiguous first`,
        output: 'torch.Size([24])\ntorch.Size([24])',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'view vs reshape, in one line',
        md: 'Use `view` when you know the tensor is contiguous and want a guaranteed no-copy. Use `reshape` when you just want it to work. `permute`/`transpose` only reorder dimensions; they do not move data until something forces contiguity.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Calling .view() right after .permute()/.transpose()',
        fix: 'Use .reshape(), or insert .contiguous() before .view().',
        bad: 'x.permute(0, 2, 1).view(-1)',
        good: 'x.permute(0, 2, 1).reshape(-1)',
      },
      {
        mistake: 'Using reshape when you meant permute (or vice versa)',
        fix: 'reshape keeps element order and just regroups; permute reorders axes. They produce different numbers — choose deliberately.',
      },
    ],
    expertTips: [
      {
        tip: 'Name your dimensions in comments at every reshape.',
        why: 'A comment like `# (N, C, H, W)` next to a permute is the cheapest documentation you will ever write and saves the next reader (often you) minutes of confusion.',
        when: 'Any non-obvious reshape or permute.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r1'],
    nextLessonId: 'l1-9',
  },
  {
    id: 'l1-9',
    title: 'PyTorch vs NumPy',
    slug: 'pytorch-vs-numpy',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'What transfers directly from NumPy, what is different (GPU, autograd, in-place semantics), and how to move data between the two worlds safely.',
    objectives: [
      'List what is identical and what differs between ndarray and Tensor',
      'Convert with .numpy() and torch.from_numpy() and know when they share memory',
      'Understand why tensors add GPU and autograd on top of NumPy',
      'Avoid the shared-memory surprise when converting',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r50'],
    nextLessonId: 'l1-10',
  },
  {
    id: 'l1-10',
    title: 'Random Seeds and Reproducibility',
    slug: 'random-seeds-reproducibility',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'How to seed PyTorch, NumPy, and Python for repeatable experiments — and an honest account of why "fully deterministic" is harder than setting one seed.',
    objectives: [
      'Seed torch, numpy, and random for reproducible runs',
      'Understand DataLoader worker seeding',
      'Know the limits: cuDNN nondeterminism and float accumulation order',
      'Decide when bit-exact reproducibility is worth the speed cost',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r7'],
    nextLessonId: 'l1-11',
  },
  {
    id: 'l1-11',
    title: 'Devices, dtype, and Memory Layout',
    slug: 'devices-dtype-memory',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Where a tensor lives (cpu/cuda), what type its numbers are (float32/float16/int64), and how .to() moves and casts — the trio behind most beginner runtime errors.',
    objectives: [
      'Move tensors between devices with .to(device)',
      'Cast dtypes and understand float32 vs float16 vs int64 (long)',
      'Explain the "expected all tensors on the same device" error',
      'Know that CrossEntropyLoss targets must be long (int64)',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8', 'r1'],
    nextLessonId: 'l1-12',
  },
  {
    id: 'l1-12',
    title: 'Autograd Basics and Computational Graphs',
    slug: 'autograd-basics',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 35,
    summary:
      'How PyTorch records your operations into a graph and walks it backward to compute gradients. This is the engine behind every training loop you will ever write.',
    objectives: [
      'Set requires_grad and understand what gets tracked',
      'Call .backward() and read .grad',
      'Explain the dynamic computational graph and when it is freed',
      'Use .detach() and no_grad() to stop tracking on purpose',
    ],
    body: [
      {
        kind: 'text',
        md: 'Autograd is the reason PyTorch can train models. As you operate on tensors that have `requires_grad=True`, PyTorch builds a **computational graph** recording every operation. Calling `.backward()` walks that graph in reverse, applying the chain rule to fill in `.grad` for every leaf tensor.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A complete gradient computation',
        code: `import torch

w = torch.tensor(2.0, requires_grad=True)
x = torch.tensor(3.0)

y = w * x          # y = 6
z = y ** 2         # z = 36, and dz/dw = 2*y*x = 2*6*3 = 36

z.backward()       # populate gradients
print(w.grad)      # tensor(36.)`,
        output: 'tensor(36.)',
      },
      {
        kind: 'visual',
        title: 'The graph autograd builds',
        ascii: `   w (leaf, requires_grad)
    │
    ▼  multiply by x
   y = w * x
    │
    ▼  square
   z = y ** 2
    │
 z.backward()  ──► walks UP the graph, filling w.grad`,
      },
      { kind: 'heading', text: 'The graph is dynamic and gets freed' },
      {
        kind: 'text',
        md: 'The graph is rebuilt every forward pass (define-by-run), and freed after `.backward()` by default. That is why you cannot call `.backward()` twice on the same graph without `retain_graph=True` — and why you do not need to "reset" the graph between iterations.',
      },
      { kind: 'heading', text: 'Turning tracking off' },
      {
        kind: 'text',
        md: 'During evaluation or inference you do not need gradients. Wrapping code in `torch.no_grad()` (or `torch.inference_mode()`) skips graph construction, saving memory and time. `.detach()` returns a tensor cut out of the graph.',
      },
      {
        kind: 'code',
        lang: 'python',
        code: `import torch

x = torch.tensor(1.0, requires_grad=True)
with torch.no_grad():
    y = x * 2            # no graph built; y.requires_grad is False
print(y.requires_grad)   # False`,
        output: 'False',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Gradients accumulate',
        md: '`.grad` is **added to**, not overwritten, on each `.backward()`. In a training loop you must call `optimizer.zero_grad()` (or `model.zero_grad()`) each step, or gradients from previous steps pile up and corrupt your updates.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Calling .backward() on a non-scalar tensor',
        fix: 'backward() needs a scalar (e.g. a loss). Reduce with .sum() or .mean(), or pass a gradient argument.',
        bad: 'y = x * 2; y.backward()        # y is a vector -> error',
        good: 'y = x * 2; y.sum().backward()  # scalar -> ok',
      },
      {
        mistake: 'Expecting .grad on a non-leaf or non-requires_grad tensor',
        fix: 'Only leaf tensors with requires_grad=True accumulate .grad. Intermediate results do not, unless you call .retain_grad().',
      },
    ],
    expertTips: [
      {
        tip: 'Use inference_mode() over no_grad() for pure inference.',
        why: 'inference_mode() is a stricter, faster version of no_grad() that also disables version counting. Use it when you will never call backward on the results.',
        when: 'Evaluation loops and production inference.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r5', 'r34', 'r3'],
    nextLessonId: 'l1-13',
  },
  {
    id: 'l1-13',
    title: 'Gradients and Common Beginner Mistakes',
    slug: 'gradients-common-mistakes',
    level: 1,
    moduleId: 'm1',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'A tour of the gradient-related mistakes that trip up almost everyone: forgetting zero_grad, breaking the graph, leaf vs non-leaf, and accidental no_grad.',
    objectives: [
      'Diagnose "why is my gradient None / zero / wrong?"',
      'Avoid accidentally detaching tensors you need gradients for',
      'Understand why .item() and .detach() are safe ways to read values',
      'Build a mental checklist for gradient bugs',
    ],
    body: [
      {
        kind: 'text',
        md: 'Most "my model is not learning" reports come down to a handful of gradient mistakes. Here they are, in roughly the order you will hit them.',
      },
      { kind: 'heading', text: '1. Forgetting to zero gradients' },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The single most common training bug',
        code: `# WRONG: gradients accumulate across steps
for x, y in loader:
    loss = loss_fn(model(x), y)
    loss.backward()
    optimizer.step()        # uses gradient summed over ALL past steps!

# RIGHT:
for x, y in loader:
    optimizer.zero_grad()   # clear last step's gradients
    loss = loss_fn(model(x), y)
    loss.backward()
    optimizer.step()`,
      },
      { kind: 'heading', text: '2. Breaking the graph by accident' },
      {
        kind: 'text',
        md: 'Converting to NumPy, calling `.item()`, indexing with `.data`, or running under `no_grad()` all cut tensors out of the autograd graph. Do these only on values you are *reporting*, never on tensors that must carry gradients.',
      },
      {
        kind: 'code',
        lang: 'python',
        code: `# Reporting the loss value: detach so you don't keep the graph alive
running_loss += loss.item()        # .item() returns a plain float — safe

# DON'T accidentally do math that needs grad under no_grad():
# with torch.no_grad():
#     loss = loss_fn(model(x), y)   # then loss.backward() will fail`,
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'Accumulating the loss tensor instead of its value',
        md: '`running_loss += loss` (without `.item()`) keeps the entire computational graph of every batch alive, leaking memory until you OOM. Always accumulate `loss.item()`.',
      },
      {
        kind: 'visual',
        title: 'Gradient debugging checklist',
        ascii: `grad is None?      -> requires_grad=True set? is it a leaf?
grad is zero?      -> did you forget to call .backward()?
loss not dropping? -> did you forget optimizer.zero_grad()?
                       did you forget optimizer.step()?
memory grows?      -> are you storing loss instead of loss.item()?
backward fails?    -> are you inside no_grad()? double backward?`,
      },
    ],
    commonMistakes: [
      {
        mistake: 'optimizer.step() without optimizer.zero_grad()',
        fix: 'Zero gradients every iteration before backward().',
        bad: 'loss.backward(); optimizer.step()',
        good: 'optimizer.zero_grad(); loss.backward(); optimizer.step()',
      },
      {
        mistake: 'running_loss += loss (keeps the graph)',
        fix: 'Accumulate the Python float with .item().',
        bad: 'running_loss += loss',
        good: 'running_loss += loss.item()',
      },
    ],
    expertTips: [
      {
        tip: 'Overfit a single batch before training for real.',
        why: 'If your model+loss+loop are correct, they can drive the loss on one tiny batch to near zero. If they cannot, you have a bug — and you found it in seconds instead of after an hour of full training.',
        when: 'Immediately after writing any new training loop.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r3', 'r5'],
    nextLessonId: 'l2-1',
  },
]
