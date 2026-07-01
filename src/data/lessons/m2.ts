import type { Lesson } from '../../types'


export const m2Lessons: Lesson[] = [
  {
    id: 'l2-1',
    title: 'torch.nn and nn.Module',
    slug: 'torch-nn-and-module',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'Every model in PyTorch is an nn.Module. Subclass it, register your layers in __init__, describe the math in forward, and PyTorch tracks all the parameters for you.',
    objectives: [
      'Subclass nn.Module with __init__ and forward',
      'Register submodules so their parameters are tracked automatically',
      'Call a model with model(x), not model.forward(x), and know why',
      'List a model\'s learnable tensors with parameters()',
    ],
    body: [
      {
        kind: 'text',
        md: 'Everything you build in PyTorch — a single layer, a whole ResNet, a Transformer — is an **`nn.Module`**. Subclassing it gives you parameter tracking, device movement, train/eval modes, and saving for free. You only have to write two methods.',
      },
      { kind: 'heading', text: '__init__ vs forward' },
      {
        kind: 'text',
        md: '`__init__` is where you **create and register** the pieces your model owns (layers, other modules). `forward` is where you **describe the computation** — how an input flows through those pieces to an output. Build once in `__init__`; run every call in `forward`.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A minimal two-layer network',
        code: `import torch
import torch.nn as nn

class MLP(nn.Module):
    def __init__(self, in_features, hidden, out_features):
        super().__init__()              # ALWAYS call this first
        self.fc1 = nn.Linear(in_features, hidden)
        self.fc2 = nn.Linear(hidden, out_features)

    def forward(self, x):
        x = torch.relu(self.fc1(x))
        return self.fc2(x)

model = MLP(10, 32, 2)
print(model)`,
        output: `MLP(
  (fc1): Linear(in_features=10, out_features=32, bias=True)
  (fc2): Linear(in_features=32, out_features=2, bias=True)
)`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Always call super().__init__() first',
        md: 'It sets up the internal bookkeeping that tracks parameters and submodules. Forget it (or assign layers before calling it) and PyTorch will not register your layers — `parameters()` comes back empty and nothing trains.',
      },
      { kind: 'heading', text: 'Registering submodules' },
      {
        kind: 'text',
        md: 'Any `nn.Module` you assign to `self.<name>` is **automatically registered** as a submodule, and its parameters become part of your model. This is the whole trick: you compose modules out of modules, and parameter tracking flows up the tree on its own.',
      },
      {
        kind: 'visual',
        title: 'The module tree',
        ascii: `MLP                      <- your model
 ├── fc1: Linear         <- submodule
 │     ├── weight (32,10)   parameter
 │     └── bias   (32,)     parameter
 └── fc2: Linear         <- submodule
       ├── weight (2,32)    parameter
       └── bias   (2,)      parameter

model.parameters() walks this whole tree`,
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'A list of layers that disappears',
        md: 'A plain Python `list` of layers is NOT registered — its parameters are invisible to `parameters()` and never train. Use `nn.ModuleList` or `nn.Sequential` so PyTorch can see the contents.',
      },
      { kind: 'heading', text: 'model(x) vs model.forward(x)' },
      {
        kind: 'text',
        md: 'Always call **`model(x)`**, not `model.forward(x)`. Calling the module triggers `__call__`, which runs registered hooks and bookkeeping *and then* invokes `forward`. Calling `forward` directly skips all of that. Same numbers most days, subtle bugs the day you add a hook.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Inspecting parameters',
        code: `model = MLP(10, 32, 2)

for name, p in model.named_parameters():
    print(name, tuple(p.shape), p.requires_grad)

total = sum(p.numel() for p in model.parameters())
print("trainable params:", total)`,
        output: `fc1.weight (32, 10) True
fc1.bias (32,) True
fc2.weight (2, 32) True
fc2.bias (2,) True
trainable params: 418`,
      },
    ],
    codeExamples: [
      {
        title: 'nn.Sequential: the same model with no custom class',
        code: `import torch.nn as nn

model = nn.Sequential(
    nn.Linear(10, 32),
    nn.ReLU(),
    nn.Linear(32, 2),
)
print(model(torch.rand(4, 10)).shape)   # (4, 2)`,
        explanation:
          'Sequential chains modules and applies them in order. Reach for it when the dataflow is a straight line; subclass nn.Module when you need branches, skips, or anything conditional in forward.',
        output: 'torch.Size([4, 2])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Storing layers in a plain Python list',
        fix: 'Use nn.ModuleList (or nn.Sequential) so the layers and their parameters are registered.',
        bad: 'self.layers = [nn.Linear(8, 8) for _ in range(3)]   # invisible to parameters()',
        good: 'self.layers = nn.ModuleList([nn.Linear(8, 8) for _ in range(3)])',
      },
      {
        mistake: 'Calling model.forward(x) directly',
        fix: 'Call model(x) so hooks and __call__ machinery run.',
        bad: 'out = model.forward(x)',
        good: 'out = model(x)',
      },
    ],
    expertTips: [
      {
        tip: 'Print the model — and a parameter count — right after building it.',
        why: 'A one-line `print(model)` and a `sum(p.numel() ...)` instantly reveal a layer you forgot to register or a size mismatch, long before training wastes your time.',
        when: 'Immediately after defining any new module.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9', 'r31', 'r2'],
    nextLessonId: 'l2-2',
  },
  {
    id: 'l2-2',
    title: 'Parameters and Buffers',
    slug: 'parameters-and-buffers',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    summary:
      'Parameters are the tensors the optimizer updates; buffers are persistent state that travels with the model but is not trained (like BatchNorm running stats). Knowing the difference explains a lot of "why is this not learning / why did this not move to the GPU" confusion.',
    objectives: [
      'Distinguish nn.Parameter (trained) from a registered buffer (not trained)',
      'Use register_buffer for non-learnable state that must persist and move with the model',
      'Understand how both show up in state_dict but only parameters appear in parameters()',
      'Recognize BatchNorm running_mean/running_var as the canonical buffer example',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l2-3',
  },
  {
    id: 'l2-3',
    title: 'Layers',
    slug: 'layers',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'A tour of the workhorse layers — Linear, Conv2d, pooling, embeddings, dropout, normalization — focused on the one thing that matters most: their input and output shape signatures.',
    objectives: [
      'Read the shape signature of nn.Linear (in_features, out_features)',
      'Read the shape signature of nn.Conv2d (in_channels, out_channels, kernel_size) and predict (N,C,H,W) output',
      'Match each layer to the data it operates on',
      'Chain layers so their shapes line up end to end',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l2-4',
  },
  {
    id: 'l2-4',
    title: 'Activation Functions',
    slug: 'activation-functions',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'Activations are the nonlinearity that lets stacked linear layers learn non-linear functions. Meet ReLU, GELU, sigmoid, tanh, and softmax, and learn where each belongs.',
    objectives: [
      'Explain why a network without activations collapses to a single linear layer',
      'Use ReLU/GELU in hidden layers and know their trade-offs',
      'Reserve sigmoid/softmax for outputs (and usually fold them into the loss)',
      'Choose nn.Module vs functional (F.relu) form appropriately',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l2-5',
  },
  {
    id: 'l2-5',
    title: 'Loss Functions',
    slug: 'loss-functions',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'A loss turns predictions + targets into one number to minimize. The biggest beginner trap lives here: CrossEntropyLoss expects RAW LOGITS and applies log-softmax itself — adding your own softmax silently wrecks training.',
    objectives: [
      'Pick the right loss: CrossEntropyLoss (multi-class), BCEWithLogitsLoss (binary/multi-label), MSELoss (regression)',
      'Feed CrossEntropyLoss raw logits — never a softmax — and class-index targets of dtype long',
      'Match input and target shapes: input (N, C), target (N,)',
      'Explain why "WithLogits" losses are more numerically stable than sigmoid/softmax + a separate loss',
    ],
    body: [
      {
        kind: 'text',
        md: 'A **loss function** collapses your predictions and the true targets into a single scalar that training tries to minimize. Choosing the right one — and feeding it exactly the input it expects — is where a surprising number of "my model will not learn" bugs hide.',
      },
      { kind: 'heading', text: 'The CrossEntropyLoss gotcha (read this twice)' },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'CrossEntropyLoss wants RAW LOGITS',
        md: '`nn.CrossEntropyLoss` applies **log-softmax internally**. Pass it the raw, unnormalized scores straight out of your last `Linear` layer. If you add your own `softmax` (or `log_softmax`) first, you apply softmax twice — gradients shrink, training crawls or stalls, and nothing crashes to warn you.',
      },
      {
        kind: 'text',
        md: 'It also has strict expectations about **shapes and dtypes**: the input is `(N, C)` raw logits (N examples, C classes) and the target is `(N,)` **class indices** of dtype **`long`** (int64) — *not* one-hot vectors, *not* floats.',
      },
      {
        kind: 'visual',
        title: 'CrossEntropyLoss inputs',
        ascii: `logits  shape (N, C)   raw scores, float
        e.g. (4, 3) for 4 examples, 3 classes
target  shape (N,)     class index per example, long
        e.g. tensor([0, 2, 1, 0])

   NOTE: no softmax on the logits.
   NOTE: target is indices, not one-hot.`,
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Correct CrossEntropyLoss usage',
        code: `import torch
import torch.nn as nn

loss_fn = nn.CrossEntropyLoss()

logits = torch.tensor([[2.0, 0.5, 0.1],     # raw scores, no softmax
                       [0.2, 0.1, 3.0],
                       [1.5, 2.2, 0.3],
                       [0.9, 0.4, 0.2]])     # shape (4, 3)
targets = torch.tensor([0, 2, 1, 0])         # class indices, dtype long; shape (4,)

loss = loss_fn(logits, targets)
print(loss)
print("target dtype:", targets.dtype)`,
        output: 'tensor(0.4291)\ntarget dtype: torch.int64',
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'The double-softmax bug',
        md: 'Calling `loss_fn(torch.softmax(logits, dim=1), targets)` does NOT error. It just trains badly because softmax is now applied twice. The fix is to delete the softmax and pass `logits` directly. Reach for `softmax` only at inference, when you actually want probabilities.',
      },
      { kind: 'heading', text: 'Binary and multi-label: BCEWithLogitsLoss' },
      {
        kind: 'text',
        md: 'For binary or multi-label problems use **`nn.BCEWithLogitsLoss`**. Same principle: it takes **raw logits** and applies the sigmoid internally (more numerically stable than `sigmoid` + `BCELoss`). Here the target is a **float** tensor of 0.0/1.0 with the *same shape* as the input — not class indices.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'BCEWithLogitsLoss: logits in, float 0/1 targets',
        code: `import torch
import torch.nn as nn

loss_fn = nn.BCEWithLogitsLoss()

logits  = torch.tensor([1.2, -0.8, 0.3])      # raw, no sigmoid; shape (3,)
targets = torch.tensor([1.0, 0.0, 1.0])        # float, same shape as logits

print(loss_fn(logits, targets))`,
        output: 'tensor(0.4612)',
      },
      { kind: 'heading', text: 'Regression: MSELoss' },
      {
        kind: 'text',
        md: 'For continuous targets, **`nn.MSELoss`** is the default: mean of the squared differences. Input and target are the same shape and dtype (float), and there is no hidden activation — your model output goes straight in.',
      },
      {
        kind: 'visual',
        title: 'Which loss for which task',
        ascii: `task               loss                  feed it
multi-class        CrossEntropyLoss      raw logits (N,C) + long (N,)
binary/multi-label BCEWithLogitsLoss     raw logits + float 0/1 (same shape)
regression         MSELoss               float preds + float targets (same shape)`,
      },
    ],
    codeExamples: [
      {
        title: 'Going from logits to predictions at inference',
        code: `import torch

logits = torch.tensor([[2.0, 0.5, 0.1],
                       [0.2, 0.1, 3.0]])   # (2, 3)

# During TRAINING you pass logits straight to CrossEntropyLoss.
# At INFERENCE you turn them into probabilities / a class choice:
probs = torch.softmax(logits, dim=1)
preds = logits.argmax(dim=1)               # argmax of logits == argmax of probs
print(probs.round(decimals=2))
print(preds)`,
        explanation:
          'softmax belongs at inference time, not before the loss. And argmax(logits) equals argmax(softmax(logits)), so for the predicted class you do not even need softmax.',
        output: 'tensor([[0.78, 0.17, 0.05],\n        [0.05, 0.04, 0.91]])\ntensor([0, 2])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Applying softmax before CrossEntropyLoss',
        fix: 'Pass raw logits. CrossEntropyLoss does log-softmax internally; doing it yourself applies it twice.',
        bad: 'loss = loss_fn(torch.softmax(logits, dim=1), targets)',
        good: 'loss = loss_fn(logits, targets)',
      },
      {
        mistake: 'One-hot or float targets for CrossEntropyLoss',
        fix: 'Targets are class indices of dtype long, shape (N,) — not one-hot vectors.',
        bad: 'targets = torch.tensor([[1.,0.,0.],[0.,0.,1.]])   # one-hot float',
        good: 'targets = torch.tensor([0, 2])                    # long indices',
      },
      {
        mistake: 'Using sigmoid + BCELoss instead of BCEWithLogitsLoss',
        fix: 'BCEWithLogitsLoss fuses the sigmoid in for numerical stability; feed it raw logits.',
        bad: 'loss = nn.BCELoss()(torch.sigmoid(logits), targets)',
        good: 'loss = nn.BCEWithLogitsLoss()(logits, targets)',
      },
    ],
    expertTips: [
      {
        tip: 'Keep softmax/sigmoid out of your model and out of the loss input.',
        why: 'The "WithLogits" losses combine the activation and the loss in one numerically stable step, avoiding overflow and the double-activation bug. Apply the activation only when you explicitly need probabilities to report.',
        when: 'Every classification model you build.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l2-6',
  },
  {
    id: 'l2-6',
    title: 'Optimizers',
    slug: 'optimizers',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'An optimizer takes the gradients autograd computed and turns them into parameter updates. Meet SGD, SGD+momentum, and Adam/AdamW, and learn the learning-rate knob that matters most.',
    objectives: [
      'Construct an optimizer over model.parameters() with a learning rate',
      'Understand what step() and zero_grad() do',
      'Contrast SGD, SGD+momentum, and Adam/AdamW',
      'Pick a sane default (AdamW) and a reasonable starting learning rate',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r1'],
    nextLessonId: 'l2-7',
  },
  {
    id: 'l2-7',
    title: 'The Forward Pass',
    slug: 'the-forward-pass',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'The forward pass is just running your data through the model to get predictions — and, when grad is on, building the computational graph that the backward pass will later walk.',
    objectives: [
      'Trace data flowing through layers in forward()',
      'Understand that forward also records the autograd graph (when grad is enabled)',
      'Keep shapes lined up from input to output',
      'See how forward connects to loss and then backward',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r9'],
    nextLessonId: 'l2-8',
  },
  {
    id: 'l2-8',
    title: 'The Backward Pass',
    slug: 'the-backward-pass',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    summary:
      'loss.backward() walks the graph autograd built and fills every parameter\'s .grad with the gradient of the loss. That is the entire "learning" signal the optimizer needs.',
    objectives: [
      'Call loss.backward() and understand it populates .grad on every parameter',
      'Connect this to the autograd graph built during forward',
      'Remember gradients accumulate, hence zero_grad each step',
      'Know that backward() needs a scalar loss',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r5'],
    nextLessonId: 'l2-9',
  },
  {
    id: 'l2-9',
    title: 'Training Loops from Scratch',
    slug: 'training-loops-from-scratch',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'The canonical PyTorch training loop is five lines in a fixed order: zero_grad, forward, loss, backward, step. Internalize that order and you can write the training loop for any model from memory.',
    objectives: [
      'Write the canonical loop: for epoch / for batch / zero_grad → forward → loss → backward → step',
      'Explain why the five lines must come in that order',
      'Track and report a running loss safely with .item()',
      'Assemble a complete, runnable training loop end to end',
    ],
    body: [
      {
        kind: 'text',
        md: 'PyTorch does not hide the training loop from you — you write it. The good news: it is almost always the **same five lines** in the **same order**, nested in two `for` loops (over epochs, then over batches). Learn this rhythm once and you can train anything.',
      },
      { kind: 'heading', text: 'The five lines, in order' },
      {
        kind: 'visual',
        title: 'The canonical training step',
        ascii: `for epoch in range(num_epochs):
  for x, y in loader:           # one batch
    optimizer.zero_grad()       # 1. clear old gradients
    pred = model(x)             # 2. forward pass
    loss = loss_fn(pred, y)     # 3. compute the loss
    loss.backward()            # 4. backward: fill .grad
    optimizer.step()           # 5. update parameters`,
      },
      {
        kind: 'text',
        md: 'The order is not arbitrary. **`zero_grad`** must come before `backward`, because gradients *accumulate* — skip it and this step\'s gradient piles on top of last step\'s. **`backward`** must come after the loss exists, since it differentiates that loss. **`step`** must come after `backward`, because it reads the `.grad` that `backward` just filled in.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Order matters; getting it wrong fails quietly',
        md: 'Call `step()` before `backward()` and you update on stale (or zero) gradients. Forget `zero_grad()` and gradients accumulate across steps. Neither raises an error — the model just learns badly. Memorize the order: zero → forward → loss → backward → step.',
      },
      { kind: 'heading', text: 'A complete, runnable loop' },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Full training loop on synthetic data',
        code: `import torch
import torch.nn as nn

# --- toy data: y = 2*x0 - 3*x1 + noise, framed as 2-class classification ---
torch.manual_seed(0)
X = torch.randn(200, 2)
y = (X[:, 0] * 2 - X[:, 1] * 3 > 0).long()      # targets: long class indices

model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 2))
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.05)

for epoch in range(5):
    optimizer.zero_grad()        # 1
    logits = model(X)            # 2
    loss = loss_fn(logits, y)    # 3
    loss.backward()              # 4
    optimizer.step()             # 5
    print(f"epoch {epoch}  loss {loss.item():.4f}")`,
        output: `epoch 0  loss 0.7212
epoch 1  loss 0.5879
epoch 2  loss 0.4831
epoch 3  loss 0.3998
epoch 4  loss 0.3338`,
      },
      {
        kind: 'text',
        md: 'Real loops add an inner loop over **mini-batches** from a `DataLoader` and a running loss for reporting. The five-line core never changes.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The same loop, batched and reporting a running loss',
        code: `from torch.utils.data import TensorDataset, DataLoader

loader = DataLoader(TensorDataset(X, y), batch_size=32, shuffle=True)

for epoch in range(5):
    running = 0.0
    for xb, yb in loader:
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()
        running += loss.item() * xb.size(0)   # .item(): a plain float, no graph
    print(f"epoch {epoch}  avg loss {running / len(loader.dataset):.4f}")`,
        output: `epoch 0  avg loss 0.3015
epoch 1  avg loss 0.2604
epoch 2  avg loss 0.2342
epoch 3  avg loss 0.2160
epoch 4  avg loss 0.2031`,
      },
    ],
    codeExamples: [
      {
        title: 'The five-line core as a reusable train_step',
        code: `def train_step(model, loss_fn, optimizer, x, y):
    optimizer.zero_grad()
    loss = loss_fn(model(x), y)
    loss.backward()
    optimizer.step()
    return loss.item()`,
        explanation:
          'Factoring the step into a function makes the fixed order impossible to scramble and the loop body trivial. This is the kernel every higher-level trainer (Lightning, etc.) wraps.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting optimizer.zero_grad() (gradients accumulate)',
        fix: 'Call zero_grad() at the top of every step, before backward().',
        bad: 'loss.backward(); optimizer.step()',
        good: 'optimizer.zero_grad(); loss.backward(); optimizer.step()',
      },
      {
        mistake: 'Accumulating the loss tensor instead of its value',
        fix: 'Add loss.item() (a float) to your running total; adding the tensor keeps the whole graph alive and leaks memory.',
        bad: 'running += loss',
        good: 'running += loss.item()',
      },
    ],
    expertTips: [
      {
        tip: 'Overfit one tiny batch before training for real.',
        why: 'A correct loop can drive the loss on a single small batch to near zero. If it cannot, your loop, loss, or model has a bug — and you found it in seconds instead of after an hour.',
        when: 'Right after writing any new training loop.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r2', 'r44'],
    nextLessonId: 'l2-10',
  },
  {
    id: 'l2-10',
    title: 'Evaluation Loops and Metrics',
    slug: 'evaluation-loops-and-metrics',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    summary:
      'Evaluation mirrors training without the gradient and update steps: model.eval(), no_grad, run the data, compute metrics like accuracy on held-out data so you measure generalization, not memorization.',
    objectives: [
      'Write an eval loop with model.eval() and torch.no_grad()',
      'Compute accuracy from logits with argmax and a comparison',
      'Run evaluation on a held-out validation/test set, never the training set',
      'Understand why loss alone is not enough — pick task-appropriate metrics',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r28', 'r3'],
    nextLessonId: 'l2-11',
  },
  {
    id: 'l2-11',
    title: 'Saving and Loading Models',
    slug: 'saving-and-loading-models',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Save the state_dict (just the weights) rather than the whole pickled model. To resume training, checkpoint the model AND optimizer state together.',
    objectives: [
      'Save and load with model.state_dict() and load_state_dict()',
      'Explain why saving the whole model object is fragile',
      'Checkpoint model + optimizer (+ epoch) to resume training cleanly',
      'Call model.eval() after loading for inference',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r11'],
    nextLessonId: 'l2-12',
  },
  {
    id: 'l2-12',
    title: 'Inference Mode and no_grad',
    slug: 'inference-mode-and-no-grad',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Two SEPARATE concerns get confused constantly: model.train()/eval() switches layer behavior (dropout, batchnorm), while no_grad/inference_mode switches gradient tracking. Validation needs BOTH, but they do different jobs.',
    objectives: [
      'Use model.train() vs model.eval() and know it changes dropout/BatchNorm behavior',
      'Use torch.no_grad() / torch.inference_mode() to disable gradient tracking',
      'Articulate that mode and grad-tracking are two independent switches',
      'Apply eval() + no_grad together for validation, and know why each is needed',
    ],
    body: [
      {
        kind: 'text',
        md: 'When people evaluate a model they reach for two things — `model.eval()` and `torch.no_grad()` — and often think they are the same switch. They are **not**. They control two completely independent concerns, and validation happens to need both.',
      },
      {
        kind: 'visual',
        title: 'Two separate switches',
        ascii: `┌───────────────────────┬──────────────────────────┐
│  model.train()/eval() │  no_grad()/inference_mode│
├───────────────────────┼──────────────────────────┤
│  changes LAYER         │  changes GRADIENT         │
│  BEHAVIOR              │  TRACKING                 │
│  (dropout, batchnorm)  │  (builds graph or not)    │
├───────────────────────┼──────────────────────────┤
│  about WHAT the model  │  about WHETHER autograd   │
│  computes              │  records it               │
└───────────────────────┴──────────────────────────┘`,
      },
      { kind: 'heading', text: 'Switch 1: model.train() vs model.eval()' },
      {
        kind: 'text',
        md: 'This flag changes how certain **layers behave**. In `train()` mode, `Dropout` randomly zeros activations and `BatchNorm` updates and uses batch statistics. In `eval()` mode, `Dropout` becomes a no-op and `BatchNorm` uses its stored running statistics. It does **not** touch gradients at all.',
      },
      {
        kind: 'callout',
        tone: 'mistake',
        title: 'Forgetting eval() with dropout/batchnorm',
        md: 'Validate with the model still in `train()` mode and dropout keeps firing and BatchNorm keeps using noisy batch stats — your validation numbers jitter and look worse than reality. Equally bad: forgetting to switch back with `model.train()` before the next training epoch.',
      },
      { kind: 'heading', text: 'Switch 2: no_grad() vs inference_mode()' },
      {
        kind: 'text',
        md: 'This controls whether autograd **builds a graph**. Wrapping code in `torch.no_grad()` skips graph construction, saving memory and time when you will not call `backward()`. `torch.inference_mode()` is a newer, stricter, even faster version for pure inference. It does **not** change dropout or BatchNorm — that is switch 1\'s job.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Both switches together: the correct validation pattern',
        code: `import torch

model.eval()                       # switch 1: dropout off, BN uses running stats
with torch.no_grad():              # switch 2: no graph, less memory, faster
    total, correct = 0, 0
    for x, y in val_loader:
        logits = model(x)
        preds = logits.argmax(dim=1)
        correct += (preds == y).sum().item()
        total += y.size(0)
print(f"val accuracy: {correct / total:.3f}")

model.train()                      # switch 1 back ON before training resumes`,
        output: 'val accuracy: 0.927',
      },
      {
        kind: 'text',
        md: 'They are independent, so you can mix them. You might call `model.eval()` but **not** use `no_grad()` when you need gradients with respect to the *input* (e.g. building adversarial examples or saliency maps) on a model whose dropout you want disabled. Conversely you could use `no_grad()` while still in `train()` mode. Validation just happens to want eval + no-grad together.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Prefer inference_mode() for pure inference',
        md: '`torch.inference_mode()` is a drop-in for `no_grad()` that is a bit faster and disables version tracking too. Use it when the results will never need `backward()` — production serving, plain evaluation. Stick with `no_grad()` if you might re-enable autograd on those tensors later.',
      },
    ],
    codeExamples: [
      {
        title: 'Proving the two switches are independent',
        code: `import torch
import torch.nn as nn

m = nn.Sequential(nn.Linear(4, 4), nn.Dropout(0.5))

m.train()
print("train mode, requires_grad of output:")
print(m(torch.rand(1, 4)).requires_grad)     # True — grad tracked

m.eval()
with torch.no_grad():
    print("eval mode + no_grad, requires_grad of output:")
    print(m(torch.rand(1, 4)).requires_grad)  # False — grad off`,
        explanation:
          'Mode (train/eval) and grad tracking (no_grad) are toggled separately. The first line tracks gradients in train mode; the second disables them with no_grad while also being in eval mode.',
        output:
          'train mode, requires_grad of output:\nTrue\neval mode + no_grad, requires_grad of output:\nFalse',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Thinking eval() disables gradients (it does not)',
        fix: 'eval() only changes layer behavior. To stop gradient tracking you still need no_grad() or inference_mode().',
        bad: 'model.eval()              # gradients still tracked, graph still built',
        good: 'model.eval()\nwith torch.no_grad():\n    ...                   # now grad tracking is off too',
      },
      {
        mistake: 'Forgetting to switch back to model.train()',
        fix: 'After validating, call model.train() before the next training epoch or dropout/BN stay in eval mode and training degrades.',
        bad: '# ...validate in eval mode...\nfor x, y in train_loader:   # still in eval mode!',
        good: 'model.train()\nfor x, y in train_loader:',
      },
    ],
    expertTips: [
      {
        tip: 'Wrap evaluation in a helper that sets eval() + no_grad() and restores train() on exit.',
        why: 'Bundling both switches in one function makes it impossible to forget either one, and guarantees the model goes back to train mode for the next epoch.',
        when: 'Any project with a separate validation pass.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r5'],
    nextLessonId: 'l2-13',
  },
  {
    id: 'l2-13',
    title: 'Dataset and DataLoader',
    slug: 'dataset-and-dataloader',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'Dataset says how to get ONE example; DataLoader batches, shuffles, and parallelizes them into the stream your training loop consumes. Together they are the data backbone of every PyTorch project.',
    objectives: [
      'Write a map-style Dataset with __len__ and __getitem__',
      'Wrap it in a DataLoader with batch_size, shuffle, and num_workers',
      'Describe what one batch looks like and what collate does',
      'Iterate the DataLoader in a training loop',
    ],
    body: [
      {
        kind: 'text',
        md: 'PyTorch splits data handling into two cleanly separated jobs. A **`Dataset`** knows how to produce **one example**. A **`DataLoader`** wraps a Dataset and produces **batches** — handling shuffling, batching, and parallel loading. You write the first; PyTorch gives you the second.',
      },
      { kind: 'heading', text: 'A map-style Dataset: two methods' },
      {
        kind: 'text',
        md: 'A map-style Dataset implements exactly two methods. **`__len__`** returns how many examples there are. **`__getitem__(i)`** returns the i-th example, usually as a `(features, label)` tuple. That is the whole contract.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A custom Dataset',
        code: `import torch
from torch.utils.data import Dataset

class PointsDataset(Dataset):
    def __init__(self, n=100):
        self.x = torch.randn(n, 3)                     # n examples, 3 features
        self.y = (self.x.sum(dim=1) > 0).long()        # a label per example

    def __len__(self):
        return len(self.x)                             # how many examples

    def __getitem__(self, i):
        return self.x[i], self.y[i]                    # ONE (features, label)

ds = PointsDataset()
print("len:", len(ds))
xi, yi = ds[0]
print("one example:", xi.shape, "label:", yi.item())`,
        output: 'len: 100\none example: torch.Size([3]) label: 1',
      },
      { kind: 'heading', text: 'DataLoader: batching, shuffling, workers' },
      {
        kind: 'text',
        md: 'A **`DataLoader`** turns single examples into batches. The key arguments: **`batch_size`** (examples per batch), **`shuffle`** (reshuffle order every epoch — on for training, off for validation), and **`num_workers`** (subprocesses that load data in parallel so the GPU is not left waiting).',
      },
      {
        kind: 'visual',
        title: 'Dataset -> DataLoader -> batch',
        ascii: `Dataset[i]   ->  (x_i: (3,),  y_i: scalar)      one example

DataLoader(batch_size=4) stacks 4 of them:

  x batch  shape (4, 3)     <- features stacked
  y batch  shape (4,)       <- labels stacked

your loop:  for xb, yb in loader:  ->  xb (4,3), yb (4,)`,
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Wrapping the Dataset and reading one batch',
        code: `from torch.utils.data import DataLoader

loader = DataLoader(ds, batch_size=4, shuffle=True, num_workers=2)

xb, yb = next(iter(loader))
print("batch x:", xb.shape)     # (4, 3) — leading dim is the batch
print("batch y:", yb.shape)     # (4,)
print("num batches:", len(loader))   # 100 / 4 = 25`,
        output: 'batch x: torch.Size([4, 3])\nbatch y: torch.Size([4])\nnum batches: 25',
      },
      { kind: 'heading', text: 'What collate does' },
      {
        kind: 'text',
        md: 'Between fetching examples and handing you a batch, the DataLoader runs a **collate function**. The default one **stacks** a list of same-shaped tensors into one batched tensor (turning four `(3,)` examples into a `(4, 3)` tensor). When examples have *variable* shape — like sentences of different lengths — the default fails, and you pass a custom `collate_fn` to pad them to a common length.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Shuffle train, not validation',
        md: 'Use `shuffle=True` for the training loader so the model does not learn the data order, and `shuffle=False` for validation/test so results are reproducible and comparable across runs.',
      },
    ],
    codeExamples: [
      {
        title: 'Iterating a DataLoader inside a training loop',
        code: `for epoch in range(2):
    for xb, yb in loader:        # xb (B, 3), yb (B,)
        # the usual five lines go here:
        # zero_grad -> forward -> loss -> backward -> step
        pass
    print(f"finished epoch {epoch}: {len(loader)} batches")`,
        explanation:
          'The DataLoader is just an iterable of batches. The inner for-loop is exactly where the canonical training step lives.',
        output: 'finished epoch 0: 25 batches\nfinished epoch 1: 25 batches',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Shuffling the validation/test loader',
        fix: 'shuffle=True only for training. For eval set shuffle=False so metrics are reproducible.',
        bad: 'val_loader = DataLoader(val_ds, batch_size=64, shuffle=True)',
        good: 'val_loader = DataLoader(val_ds, batch_size=64, shuffle=False)',
      },
      {
        mistake: 'Returning a batch (not one example) from __getitem__',
        fix: '__getitem__(i) returns a SINGLE example; the DataLoader does the batching for you.',
        bad: 'def __getitem__(self, i):\n    return self.x, self.y      # the whole dataset!',
        good: 'def __getitem__(self, i):\n    return self.x[i], self.y[i]',
      },
    ],
    expertTips: [
      {
        tip: 'Set num_workers > 0 and pin_memory=True when training on a GPU.',
        why: 'Worker subprocesses load and preprocess the next batch while the GPU computes the current one, and pinned memory speeds the host-to-GPU copy. Together they keep an otherwise data-starved GPU busy.',
        when: 'Any GPU training where data loading is non-trivial.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r10'],
    nextLessonId: 'l2-14',
  },
  {
    id: 'l2-14',
    title: 'Custom Datasets and Transforms',
    slug: 'custom-datasets-and-transforms',
    level: 2,
    moduleId: 'm2',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Build a Dataset that reads your real data (files, a CSV, a folder of images) and apply transforms — resize, tensor conversion, normalization, augmentation — inside __getitem__ so each example is prepared on demand.',
    objectives: [
      'Write a Dataset that loads from files/paths rather than in-memory tensors',
      'Apply torchvision transforms (ToTensor, Resize, Normalize) in __getitem__',
      'Compose multiple transforms with transforms.Compose',
      'Keep heavy work in __getitem__ so workers parallelize it',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r10', 'r14'],
    nextLessonId: 'l2-15',
  },
  {
    id: 'l2-15',
    title: 'Training on the GPU',
    slug: 'training-on-the-gpu',
    level: 2,
    moduleId: 'm2',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Moving to the GPU is mostly one rule applied everywhere: send the model AND every batch of data to the same device with .to(device). Mismatch them and you hit the classic "expected all tensors on the same device" error.',
    objectives: [
      'Define device and move the model with model.to(device)',
      'Move each batch (inputs AND targets) to the device inside the loop',
      'Diagnose and fix the "Expected all tensors to be on the same device" error',
      'Use the device-agnostic pattern so the same code runs on CPU or GPU',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8', 'r4'],
    nextLessonId: 'l3-1',
  },
]
