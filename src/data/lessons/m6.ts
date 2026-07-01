import type { Lesson } from '../../types'


export const m6Lessons: Lesson[] = [
  {
    id: 'l6-1',
    title: 'Autograd Internals',
    slug: 'autograd-internals',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 40,
    summary:
      'A look under the hood of autograd: how every operation builds a graph of Function nodes, what grad_fn points to, the difference between leaf and non-leaf tensors, and the mechanics of the backward pass — including the in-place-op version-counter trap.',
    objectives: [
      'Explain how the autograd graph of Function nodes is built during the forward pass',
      'Distinguish leaf from non-leaf tensors and read grad_fn',
      'Describe what .backward() does step by step and when retain_graph is needed',
      'Diagnose in-place operation errors caused by version counters',
    ],
    body: [
      {
        kind: 'text',
        md: 'You used `.backward()` in Module 1 without worrying about how it works. Now we open the box. Autograd is a **reverse-mode automatic differentiation** engine: during the forward pass it silently records a graph, and `.backward()` walks that graph in reverse, applying the chain rule. Understanding the graph is the difference between guessing at gradient bugs and knowing exactly where they come from.',
      },
      { kind: 'heading', text: 'The graph is built forward, of Function nodes' },
      {
        kind: 'text',
        md: 'Every differentiable operation on a tensor that `requires_grad` creates a node — a subclass of `torch.autograd.Function` (internally a `Node`). The node knows how to compute the **backward** (the local derivative) and holds references to the inputs it needs. Each output tensor gets a `grad_fn` attribute pointing at the node that produced it. Follow `grad_fn` and you can walk the whole graph by hand.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Reading grad_fn to see the graph',
        code: `import torch

x = torch.tensor(2.0, requires_grad=True)
y = x * 3          # MulBackward
z = y + 1          # AddBackward
loss = z ** 2      # PowBackward

print(loss.grad_fn)                       # PowBackward0
print(loss.grad_fn.next_functions)        # links back to AddBackward`,
        output:
          '<PowBackward0 object at 0x7f...>\n((<AddBackward0 object at 0x7f...>, 0), (None, 0))',
      },
      {
        kind: 'visual',
        title: 'The graph autograd records (forward) and walks (backward)',
        ascii: `   x (leaf, requires_grad=True)
    │  MulBackward   <- grad_fn of y
    ▼
   y = x * 3
    │  AddBackward   <- grad_fn of z
    ▼
   z = y + 1
    │  PowBackward   <- grad_fn of loss
    ▼
   loss = z ** 2
    │
 loss.backward()  ──► walks UP, chain rule at each node`,
        caption: 'next_functions edges point from each node back toward the leaves.',
      },
      { kind: 'heading', text: 'Leaf vs non-leaf tensors' },
      {
        kind: 'text',
        md: 'A **leaf** tensor is one you created directly (it has no `grad_fn`): model parameters, inputs, anything from `torch.tensor(..., requires_grad=True)`. A **non-leaf** tensor is any result of an operation — it has a `grad_fn`. After `.backward()`, only leaf tensors keep their gradient in `.grad`. Non-leaf `.grad` is freed to save memory; ask for it explicitly with `.retain_grad()`.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Leaf vs non-leaf, and is_leaf',
        code: `import torch

w = torch.tensor(2.0, requires_grad=True)   # leaf
y = w * 3                                    # non-leaf (has grad_fn)

print(w.is_leaf, w.grad_fn)   # True  None
print(y.is_leaf, y.grad_fn)   # False MulBackward0

y.retain_grad()               # opt in to keeping y.grad
y.backward()
print(w.grad, y.grad)         # tensor(3.) tensor(1.)`,
        output: 'True None\nFalse <MulBackward0 object at 0x7f...>\ntensor(3.) tensor(1.)',
      },
      { kind: 'heading', text: 'What .backward() actually does' },
      {
        kind: 'text',
        md: 'Calling `loss.backward()` seeds the output node with a gradient of `1.0` (for a scalar) and processes nodes in reverse topological order. At each node it computes local gradients, multiplies by the incoming gradient (chain rule), and accumulates the result into the `.grad` of each leaf it reaches. By default the graph buffers are **freed** as it goes — which is why a second `.backward()` on the same graph raises an error unless you passed `retain_graph=True`.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'retain_graph is usually a workaround, not a fix',
        md: 'If you hit "Trying to backward through the graph a second time," the usual cause is calling `.backward()` twice in a loop without recomputing the forward pass. `retain_graph=True` papers over it and leaks memory. The real fix is almost always to recompute the forward pass each iteration, or to reduce to a single scalar before one `.backward()`.',
      },
      { kind: 'heading', text: 'In-place ops and the version counter' },
      {
        kind: 'text',
        md: 'Every tensor carries a hidden **version counter** that increments on each in-place modification (`x += 1`, `x.relu_()`, `x[0] = 5`). The backward of some operations needs the *original* value of a saved tensor. If that tensor was modified in place after being saved, the saved value is stale — so autograd raises a `RuntimeError` at backward time, naming the version mismatch. This is a feature: it stops you from computing silently-wrong gradients.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'An in-place op that corrupts a saved value',
        code: `import torch

x = torch.tensor([1.0, 2.0, 3.0], requires_grad=True)
y = x ** 2            # PowBackward saves x for its backward
y.add_(1.0)           # in-place modification bumps the version counter

# y.sum().backward()  # RuntimeError: a variable needed for gradient
                      # computation has been modified by an in-place op`,
        output: 'RuntimeError: one of the variables needed for gradient computation\nhas been modified by an inplace operation',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'When in-place is safe',
        md: 'In-place ops are fine when the modified tensor is not needed for any backward (e.g. `relu_` on activations whose backward only needs the *output*). When unsure, use the out-of-place version — the memory savings of in-place are rarely worth a subtle gradient bug.',
      },
    ],
    codeExamples: [
      {
        title: 'Walking the graph manually via next_functions',
        code: `import torch

a = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(3.0, requires_grad=True)
out = (a * b + a) ** 2

node = out.grad_fn
seen = []
stack = [node]
while stack:
    n = stack.pop()
    seen.append(type(n).__name__)
    for nxt, _ in n.next_functions:
        if nxt is not None:
            stack.append(nxt)
print(seen)`,
        explanation:
          'next_functions gives the edges from each node toward its inputs. Walking them reconstructs the same DAG that .backward() traverses, which is a great way to demystify "where did this gradient come from".',
        output: "['PowBackward0', 'AddBackward0', 'MulBackward0', 'AccumulateGrad', 'AccumulateGrad', 'AccumulateGrad']",
      },
    ],
    commonMistakes: [
      {
        mistake: 'Reaching for retain_graph=True to silence a backward-twice error',
        fix: 'Recompute the forward pass each iteration instead. retain_graph keeps the whole graph (and its activations) alive, which leaks memory across steps.',
        bad: 'loss.backward(); loss.backward(retain_graph=True)',
        good: 'for batch in loader:\n    loss = loss_fn(model(batch), y)\n    loss.backward()   # fresh graph each step',
      },
      {
        mistake: 'Expecting .grad on an intermediate (non-leaf) tensor',
        fix: 'Only leaves keep .grad after backward. Call .retain_grad() on the intermediate before backward if you really need it.',
        bad: 'y = x * 2; y.backward(); print(y.grad)   # None + a warning',
        good: 'y = x * 2; y.retain_grad(); y.backward(); print(y.grad)',
      },
    ],
    expertTips: [
      {
        tip: 'Use torch.autograd.set_detect_anomaly(True) to localize a backward error.',
        why: 'It makes autograd record the forward op that produced each tensor, so a NaN or in-place error points to the exact forward line instead of a cryptic backward stack trace. It is slow, so turn it on only while debugging.',
        when: 'When backward raises a NaN/in-place error you cannot trace.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r5', 'r25'],
    nextLessonId: 'l6-2',
  },
  {
    id: 'l6-2',
    title: 'Custom autograd Functions',
    slug: 'custom-autograd-functions',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    summary:
      'When the built-in ops are not enough, you can define your own differentiable operation by subclassing torch.autograd.Function with static forward and backward methods, using ctx.save_for_backward to stash what the backward needs.',
    objectives: [
      'Subclass torch.autograd.Function with static forward and backward methods',
      'Use ctx.save_for_backward and ctx.saved_tensors to pass values to backward',
      'Return one gradient per forward input from backward (or None)',
      'Verify a custom Function with torch.autograd.gradcheck',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r25'],
    nextLessonId: 'l6-3',
  },
  {
    id: 'l6-3',
    title: 'Hooks: Forward and Backward',
    slug: 'hooks-forward-backward',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    summary:
      'Hooks let you tap into a model without editing its forward(): inspect activations with register_forward_hook, modify gradients with register_full_backward_hook, and capture or alter a tensor gradient with register_hook. Essential for feature extraction and gradient debugging.',
    objectives: [
      'Attach a forward hook to inspect or capture a module activation',
      'Attach a backward hook to inspect or modify gradients flowing through a module',
      'Use tensor.register_hook to intercept a single tensor gradient',
      'Remove hooks with the returned handle to avoid leaks',
    ],
    body: [
      {
        kind: 'text',
        md: 'A **hook** is a callback PyTorch runs at a fixed point in the forward or backward pass. Hooks let you observe or modify what flows through a model **without touching its `forward()` code** — invaluable for pre-trained models you do not own, for extracting intermediate features, and for debugging gradients deep inside a network.',
      },
      { kind: 'heading', text: 'Three kinds of hook' },
      {
        kind: 'visual',
        title: 'Where each hook fires',
        ascii: `register_forward_hook   fires AFTER a module's forward
   fn(module, inputs, output)

register_full_backward_hook  fires AFTER a module's backward
   fn(module, grad_input, grad_output)

tensor.register_hook    fires when THIS tensor gets a gradient
   fn(grad) -> optionally a new grad`,
      },
      { kind: 'heading', text: 'Forward hook: capturing an activation' },
      {
        kind: 'text',
        md: 'The most common use is **feature extraction**: grab the output of an intermediate layer (say, the features before a classifier head) for transfer learning, visualization, or probing. A closure that writes into a dict is the standard pattern.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Capturing an intermediate activation with a forward hook',
        code: `import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(4, 8),
    nn.ReLU(),
    nn.Linear(8, 2),
)

activations = {}

def capture(name):
    def hook(module, inputs, output):
        activations[name] = output.detach()
    return hook

handle = model[1].register_forward_hook(capture("relu"))

x = torch.randn(3, 4)
_ = model(x)
print(activations["relu"].shape)   # the ReLU output for the batch

handle.remove()   # always clean up`,
        output: 'torch.Size([3, 8])',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Detach what you capture',
        md: 'In a forward hook, store `output.detach()` (not `output`) unless you genuinely need the captured tensor to carry gradients. Keeping the live tensor pins the whole graph in memory for as long as your dict holds it — the same leak you avoid with `loss.item()`.',
      },
      { kind: 'heading', text: 'Backward hook: inspecting or modifying gradients' },
      {
        kind: 'text',
        md: '`register_full_backward_hook` fires after a module computes its gradients and receives `grad_input` and `grad_output`. Returning a new `grad_input` tuple **replaces** the gradient — the mechanism behind gradient clipping experiments, gradient reversal layers, and debugging vanishing/exploding gradients layer by layer.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A backward hook that reports gradient norms per layer',
        code: `import torch
import torch.nn as nn

model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 1))

def report(name):
    def hook(module, grad_input, grad_output):
        g = grad_output[0]
        print(f"{name}: grad_output norm = {g.norm():.4f}")
    return hook

for i, layer in enumerate(model):
    layer.register_full_backward_hook(report(f"layer{i}"))

loss = model(torch.randn(2, 4)).sum()
loss.backward()`,
        output: 'layer2: grad_output norm = 1.4142\nlayer1: grad_output norm = ...\nlayer0: grad_output norm = ...',
      },
      { kind: 'heading', text: 'Tensor hook: intercept one gradient' },
      {
        kind: 'text',
        md: 'For a single tensor (often a non-leaf you cannot easily reach), `tensor.register_hook(fn)` runs `fn(grad)` when its gradient is computed. Return a value to replace the gradient, or return `None` to leave it unchanged. This is the lightest-weight way to clip, zero, or log one specific gradient.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Doubling a single tensor gradient with register_hook',
        code: `import torch

x = torch.tensor([1.0, 2.0], requires_grad=True)
y = x * 3
y.register_hook(lambda grad: grad * 2)   # modify y's gradient
y.sum().backward()
print(x.grad)   # 3 * 2 = 6 per element`,
        output: 'tensor([6., 6.])',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Hooks leak if you never remove them',
        md: 'Every register_* call returns a handle. If you re-register hooks each epoch (e.g. in a fresh experiment loop) without calling `handle.remove()`, they stack up and run multiple times. Keep handles and remove them, or use a context that cleans up.',
      },
    ],
    codeExamples: [
      {
        title: 'A reusable feature extractor built from forward hooks',
        code: `import torch
import torch.nn as nn

class FeatureExtractor:
    def __init__(self, model, layers):
        self.model = model
        self.features = {}
        self.handles = []
        for name in layers:
            layer = dict(model.named_modules())[name]
            self.handles.append(
                layer.register_forward_hook(self._save(name))
            )

    def _save(self, name):
        def hook(m, i, o):
            self.features[name] = o.detach()
        return hook

    def __call__(self, x):
        self.features.clear()
        self.model(x)
        return self.features

    def close(self):
        for h in self.handles:
            h.remove()

model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
fe = FeatureExtractor(model, ["0", "1"])
feats = fe(torch.randn(5, 4))
print({k: v.shape for k, v in feats.items()})
fe.close()`,
        explanation:
          'Wrapping hooks in a small class keeps the handles together so you can remove them all at once — the idiomatic way to extract features from a frozen pre-trained backbone.',
        output: "{'0': torch.Size([5, 8]), '1': torch.Size([5, 8])}",
      },
    ],
    commonMistakes: [
      {
        mistake: 'Storing the live activation tensor in a forward hook',
        fix: 'Call .detach() (and .cpu() if you are collecting many) so the captured tensor does not keep the graph alive.',
        bad: 'def hook(m, i, o): acts[name] = o',
        good: 'def hook(m, i, o): acts[name] = o.detach()',
      },
      {
        mistake: 'Using the deprecated register_backward_hook',
        fix: 'Use register_full_backward_hook, which reports grad_input/grad_output correctly for modules with multiple inputs.',
      },
    ],
    expertTips: [
      {
        tip: 'Grab modules by name with dict(model.named_modules()).',
        why: 'It lets you attach a hook to any submodule of a pre-trained model by its dotted path (e.g. "layer4.1.conv2") without rewriting the model, which is exactly what you need for Grad-CAM or feature probing.',
        when: 'Extracting features from torchvision or HuggingFace backbones.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l6-4',
  },
  {
    id: 'l6-4',
    title: 'state_dict and Optimizer State',
    slug: 'state-dict-optimizer-state',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'A state_dict is just an ordered dict of tensors. Understanding what lives in a model state_dict versus an optimizer state_dict (momentum buffers, step counts) is the key to correct checkpointing and resuming training exactly where you left off.',
    objectives: [
      'Explain what a state_dict contains and why it is preferred over pickling the whole model',
      'Distinguish model.state_dict() from optimizer.state_dict()',
      'Save and load a full checkpoint (model + optimizer + epoch) to resume training',
      'Use load_state_dict(strict=False) and map_location correctly',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r11'],
    nextLessonId: 'l6-5',
  },
  {
    id: 'l6-5',
    title: 'Parameter Initialization',
    slug: 'parameter-initialization',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Why initialization matters for trainability, what PyTorch layers do by default, and how to apply Kaiming/Xavier initialization with torch.nn.init and model.apply() when the defaults are not right for your activation.',
    objectives: [
      'Explain why poor initialization causes vanishing or exploding activations',
      'Name the default init for nn.Linear and nn.Conv2d',
      'Apply Kaiming (He) and Xavier (Glorot) init with torch.nn.init',
      'Use model.apply(init_fn) to initialize a whole network',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l6-6',
  },
  {
    id: 'l6-6',
    title: 'Custom Layers',
    slug: 'custom-layers',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'How to write your own nn.Module: register learnable tensors with nn.Parameter, use register_buffer for non-learnable state, and compose submodules so that .parameters(), .to(), and state_dict all work automatically.',
    objectives: [
      'Subclass nn.Module with __init__ and forward',
      'Register learnable weights with nn.Parameter',
      'Use register_buffer for non-learnable persistent state (e.g. running stats)',
      'Understand how module registration makes .parameters() and .to() work',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l6-7',
  },
  {
    id: 'l6-7',
    title: 'Memory Management and CUDA Memory Debugging',
    slug: 'cuda-memory-debugging',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 40,
    summary:
      'How the CUDA caching allocator works, the difference between allocated and reserved memory, why empty_cache() rarely helps, how to read a "CUDA out of memory" error, and the classic loss-accumulation leak that quietly fills your GPU.',
    objectives: [
      'Explain the CUDA caching allocator and why freed memory stays reserved',
      'Read torch.cuda.memory_allocated / memory_reserved / max_memory_allocated',
      'Interpret a "CUDA out of memory" message and the reserved-vs-allocated gap',
      'Find and fix the loss-accumulation memory leak',
    ],
    body: [
      {
        kind: 'text',
        md: 'GPU memory is the resource you run out of first, and "CUDA out of memory" is the most common error in deep learning. To debug it you need a correct mental model of how PyTorch manages GPU memory — which is **not** "free returns memory to the GPU."',
      },
      { kind: 'heading', text: 'The caching allocator' },
      {
        kind: 'text',
        md: 'Raw `cudaMalloc`/`cudaFree` calls are slow and synchronize the GPU. To avoid paying that cost every iteration, PyTorch uses a **caching allocator**: when a tensor is freed, its memory is **not** returned to the driver — it is kept in a pool and reused for the next allocation of a similar size. This is why your process appears to hold a large, steady block of GPU memory even as tensors come and go.',
      },
      {
        kind: 'visual',
        title: 'Allocated vs reserved',
        ascii: `  ┌──────────────── reserved (held by PyTorch) ────────────────┐
  │  ███████ allocated ███████ │      free-but-cached          │
  └────────────────────────────┴───────────────────────────────┘
   memory_allocated()  = live tensors right now
   memory_reserved()   = total pool PyTorch holds from the driver
   the gap             = freed tensors kept for reuse`,
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Reading the memory counters',
        code: `import torch

x = torch.randn(1024, 1024, device="cuda")   # 4 MB
print(torch.cuda.memory_allocated() / 1e6, "MB allocated")
print(torch.cuda.memory_reserved() / 1e6,  "MB reserved")

del x
print(torch.cuda.memory_allocated() / 1e6, "MB allocated")  # ~0
print(torch.cuda.memory_reserved() / 1e6,  "MB reserved")   # still ~4 (cached)

print(torch.cuda.max_memory_allocated() / 1e6, "MB peak")`,
        output: '4.194304 MB allocated\n4.194304 MB reserved\n0.0 MB allocated\n4.194304 MB reserved\n4.194304 MB peak',
      },
      {
        kind: 'text',
        md: '`max_memory_allocated()` is the single most useful number for capacity planning: it is the **peak** live memory during the run. If it is comfortably under your card size you have headroom; if it is near the limit, a slightly larger batch will OOM. Reset the peak between phases with `torch.cuda.reset_peak_memory_stats()`.',
      },
      { kind: 'heading', text: 'Why empty_cache() rarely helps' },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'empty_cache() does not fix OOM',
        md: '`torch.cuda.empty_cache()` returns the *cached* (freed-but-reserved) memory to the driver. It does **not** free any tensor you are still holding, so it cannot rescue you from an OOM caused by live tensors. It only helps in the narrow case where another process needs the GPU, and it makes your own training slower by forcing the allocator to re-fetch memory. Reach for it almost never.',
      },
      { kind: 'heading', text: 'Reading a CUDA OOM message' },
      {
        kind: 'code',
        lang: 'text',
        caption: 'A typical OOM error, decoded',
        code: `torch.cuda.OutOfMemoryError: CUDA out of memory.
Tried to allocate 2.00 GiB. GPU 0 has a total capacity of 24.00 GiB
of which 1.50 GiB is free. Process ... has 22.50 GiB memory in use.
Of the allocated memory 20.10 GiB is allocated by PyTorch, and
1.90 GiB is reserved but unallocated.`,
      },
      {
        kind: 'text',
        md: 'Decode it line by line: **Tried to allocate** is the request that failed. **allocated by PyTorch** is your live tensors. **reserved but unallocated** is the cached pool. A large reserved-but-unallocated number alongside frequent OOMs means **fragmentation**, not a leak — try `expandable_segments`. A number that **grows across iterations** means a real leak.',
      },
      { kind: 'heading', text: 'The loss-accumulation leak' },
      {
        kind: 'text',
        md: 'The classic leak: accumulating the **loss tensor** instead of its Python value. `total += loss` keeps every batch\'s entire computational graph alive, because `loss` still has a `grad_fn` referencing all the activations behind it. Memory grows every iteration until you OOM — even though nothing about your model changed.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The leak and the one-character-ish fix',
        code: `# LEAK: total holds a graph per batch
total = 0.0
for x, y in loader:
    loss = loss_fn(model(x), y)
    loss.backward(); optimizer.step(); optimizer.zero_grad()
    total += loss            # keeps the whole graph alive!

# FIX: accumulate the detached scalar value
total = 0.0
for x, y in loader:
    loss = loss_fn(model(x), y)
    loss.backward(); optimizer.step(); optimizer.zero_grad()
    total += loss.item()     # plain float, graph can be freed`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Tools to find a leak fast',
        md: 'Print `torch.cuda.memory_allocated()` at the top of each iteration: a steadily rising number is a leak. For a detailed culprit list, `torch.cuda.memory_summary()` shows allocation breakdowns, and `torch.cuda.memory._record_memory_history()` plus the memory visualizer pinpoints exactly which line keeps tensors alive.',
      },
    ],
    codeExamples: [
      {
        title: 'A reusable peak-memory probe around a training step',
        code: `import torch

def measure_peak(fn, *args):
    torch.cuda.reset_peak_memory_stats()
    torch.cuda.synchronize()
    out = fn(*args)
    torch.cuda.synchronize()
    peak = torch.cuda.max_memory_allocated() / 1e9
    print(f"peak: {peak:.2f} GB")
    return out

# usage: measure_peak(train_one_step, model, batch)`,
        explanation:
          'reset_peak before, synchronize so async kernels finish, then read max_memory_allocated. This tells you the true high-water mark of a step — the number that decides your max batch size.',
        output: 'peak: 3.41 GB',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Sprinkling torch.cuda.empty_cache() to "fix" OOM',
        fix: 'It only frees cached memory, never live tensors. Reduce batch size, use AMP, gradient accumulation, or activation checkpointing instead.',
        bad: 'torch.cuda.empty_cache()   # then re-run, still OOMs',
        good: '# shrink the batch, or enable mixed precision / checkpointing',
      },
      {
        mistake: 'Accumulating loss/metric tensors across the loop',
        fix: 'Detach to a Python scalar with .item() (or .detach()) before accumulating.',
        bad: 'epoch_loss += loss',
        good: 'epoch_loss += loss.item()',
      },
    ],
    expertTips: [
      {
        tip: 'Set PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True when fragmentation causes OOMs.',
        why: 'When reserved memory is large but allocations still fail, the pool is fragmented. Expandable segments let the allocator grow segments instead of needing one contiguous block, often eliminating fragmentation OOMs with no code change.',
        when: 'OOM with a big "reserved but unallocated" gap.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8'],
    nextLessonId: 'l6-8',
  },
  {
    id: 'l6-8',
    title: 'Efficient Data Loading and Avoiding Sync Bottlenecks',
    slug: 'efficient-data-loading',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Keep the GPU fed: parallelize loading with num_workers, speed up host-to-device copies with pin_memory and non_blocking=True, and keep the hot training loop free of hidden CPU-GPU synchronizations like .item() and .cpu().',
    objectives: [
      'Tune num_workers and persistent_workers to overlap loading with compute',
      'Use pin_memory with non_blocking=True for faster async H2D transfers',
      'Identify hidden synchronization points (.item(), .cpu(), print) in the hot loop',
      'Profile to confirm the GPU is the bottleneck, not the dataloader',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8', 'r10'],
    nextLessonId: 'l6-9',
  },
  {
    id: 'l6-9',
    title: 'Profiling PyTorch Code',
    slug: 'profiling-pytorch',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Use torch.profiler to see where time and memory actually go: CPU vs CUDA time per operator, the trace timeline in TensorBoard/Chrome, and how to read the output to find the real bottleneck before optimizing.',
    objectives: [
      'Run torch.profiler.profile with the schedule and activities arguments',
      'Read the operator table sorted by CUDA time',
      'Export and view a trace timeline (Chrome trace / TensorBoard)',
      'Avoid optimizing the wrong thing by profiling before changing code',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r20'],
    nextLessonId: 'l6-10',
  },
  {
    id: 'l6-10',
    title: 'torch.compile, TorchScript, and FX',
    slug: 'torch-compile-torchscript-fx',
    level: 6,
    moduleId: 'm6',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Modern PyTorch graph tooling: torch.compile is the one-liner that speeds up most models via TorchDynamo + TorchInductor. TorchScript (torch.jit) and FX are the older graph-capture tools, still useful for export and graph transforms.',
    objectives: [
      'Wrap a model with torch.compile and explain what it does at a high level',
      'Know when the first compiled call is slow (warmup) and why',
      'Place TorchScript (jit.script/trace) and FX as older graph-capture tooling',
      'Choose torch.compile by default for training/inference speedups',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r19'],
    nextLessonId: 'l7-1',
  },
]
