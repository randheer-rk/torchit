import type { Quiz } from '../types'

export const quizzes: Quiz[] = [
  {
    id: 'q1',
    lessonId: 'l1-2',
    type: 'code-output',
    question: 'What does this print?',
    code: `import torch
x = torch.arange(12).reshape(3, 4)
print(x.shape)`,
    options: ['torch.Size([12])', 'torch.Size([3, 4])', 'torch.Size([4, 3])', '(3, 4)'],
    answer: 1,
    explanation:
      'arange(12) makes a 1-D tensor of 12 elements; reshape(3, 4) lays them out as 3 rows of 4. .shape returns a torch.Size, which prints as torch.Size([3, 4]) — rows first, then columns.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q2',
    lessonId: 'l1-3',
    type: 'code-output',
    question: 'What is the shape of the result of this batched matrix multiply?',
    code: `import torch
a = torch.randn(8, 3, 4)
b = torch.randn(8, 4, 5)
print((a @ b).shape)`,
    options: ['torch.Size([8, 3, 5])', 'torch.Size([8, 4, 4])', 'torch.Size([3, 5])', 'Error: shape mismatch'],
    answer: 0,
    explanation:
      'The @ operator does batched matmul: the leading dim 8 is the batch, and each (3,4) @ (4,5) yields (3,5). The inner dims (4 and 4) must match and are contracted away, leaving (8, 3, 5).',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q3',
    lessonId: 'l1-4',
    type: 'code-output',
    question: 'Broadcasting: what shape comes out?',
    code: `import torch
a = torch.randn(4, 1, 3)
b = torch.randn(   5, 3)
print((a + b).shape)`,
    options: ['torch.Size([4, 5, 3])', 'torch.Size([4, 1, 3])', 'torch.Size([5, 3])', 'Error'],
    answer: 0,
    explanation:
      'Broadcasting aligns shapes from the right: (4,1,3) and (5,3) -> b is treated as (1,5,3). Dim sizes are compatible when equal or one of them is 1, so 1 vs 5 stretches to 5, giving (4, 5, 3).',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q4',
    lessonId: 'l1-4',
    type: 'debug',
    question:
      'This code runs without error but the loss looks wrong — the per-sample errors got mixed together. What is the silent broadcasting bug?',
    code: `import torch
pred   = torch.randn(32)      # one prediction per sample
target = torch.randn(32, 1)   # column vector of targets
err = pred - target           # intended: shape (32,)
print(err.shape)`,
    options: [
      'pred - target broadcasts to (32, 32), comparing every prediction with every target',
      'It raises a shape-mismatch error',
      'err is (32,), the code is correct',
      'target must be float for subtraction to work',
    ],
    answer: 0,
    explanation:
      'pred is (32,) and target is (32,1). Aligning from the right, (32,) becomes (1,32), and (32,1) vs (1,32) broadcasts to (32,32) — a full outer difference, not element-wise. Fix it by making shapes match: use target.squeeze() or target.view(-1) so both are (32,). Silent broadcasting like this is a top source of training bugs.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q5',
    lessonId: 'l1-2',
    type: 'fill-in-the-blank',
    question:
      'To turn a (1, 3, 224, 224) tensor into (3, 224, 224) by dropping the size-1 batch dim, call x.____(0).',
    answer: 'squeeze',
    explanation:
      'squeeze(0) removes the dimension at index 0 only if its size is 1, giving (3, 224, 224). The inverse is unsqueeze(0), which inserts a size-1 dim. Calling squeeze() with no argument removes ALL size-1 dims, which can surprise you.',
    difficulty: 'beginner',
    resourceId: 'r1',
  },
  {
    id: 'q6',
    lessonId: 'l1-5',
    type: 'true-false',
    question: 'A NumPy array created with torch_tensor.numpy() shares memory with the original CPU tensor.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'On CPU, .numpy() returns a view that shares the same memory buffer — modifying one changes the other. This is zero-copy and fast, but a common trap: clone() first if you need an independent copy. (GPU tensors must be moved to CPU first with .cpu().)',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q7',
    lessonId: 'l1-6',
    type: 'fill-in-the-blank',
    question:
      'You have a contiguous tensor x of shape (2, 3, 4) and want to flatten it to (2, 12) without copying data. The cheapest call is x.____(2, -1).',
    answer: 'view',
    explanation:
      'view returns a new shape over the SAME underlying storage with no copy, but it requires the tensor to be contiguous. -1 lets PyTorch infer that dimension (3*4 = 12). reshape would also work and falls back to a copy when needed; view fails loudly on non-contiguous tensors.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q8',
    lessonId: 'l1-6',
    type: 'multiple-choice',
    question: 'Which statement best captures the difference between view, reshape, and permute?',
    options: [
      'view needs contiguous memory (no copy); reshape returns a view if possible else copies; permute only reorders dimensions and produces a non-contiguous view',
      'They are aliases and behave identically',
      'permute copies data; view and reshape never copy',
      'reshape changes values; view and permute only change metadata',
    ],
    answer: 0,
    explanation:
      'view is a zero-copy reinterpretation that demands contiguous storage. reshape is the safe choice: it views when it can and copies when it cannot. permute swaps the order of existing dimensions by changing strides — the result is a non-contiguous view, which is exactly why a later view() can fail.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q9',
    lessonId: 'l1-6',
    type: 'debug',
    question: 'Why does this raise a runtime error, and what is the fix?',
    code: `import torch
x = torch.randn(2, 3, 4)
y = x.permute(0, 2, 1)     # now (2, 4, 3), non-contiguous
z = y.view(2, 12)          # boom`,
    options: [
      'permute made y non-contiguous, so view fails — use y.reshape(2, 12) or y.contiguous().view(2, 12)',
      'permute arguments are invalid',
      '2*12 does not equal the number of elements',
      'view cannot take two arguments',
    ],
    answer: 0,
    explanation:
      'permute only reorders strides; it does not move data, so y is non-contiguous. view requires contiguous memory and raises "view size is not compatible with input tensor\'s size and stride". Either call y.contiguous().view(2, 12) to materialize a contiguous copy first, or just use y.reshape(2, 12), which handles the copy for you.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q10',
    lessonId: 'l1-7',
    type: 'fill-in-the-blank',
    question:
      'To move a tensor x onto the GPU you write x = x.____("cuda"). (single method name)',
    answer: 'to',
    explanation:
      'x.to("cuda") (or x.to(device)) returns a copy on the target device; assign it back because tensor moves are not in place. .cuda() also works but .to(device) is preferred since it handles CPU/GPU/MPS uniformly with one code path.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q11',
    lessonId: 'l1-7',
    type: 'debug',
    question: 'This raises "Expected all tensors to be on the same device". What is the cause?',
    code: `import torch
model = torch.nn.Linear(10, 1).cuda()
x = torch.randn(4, 10)          # still on CPU
out = model(x)`,
    options: [
      'The model lives on the GPU but x is on the CPU — move x with x = x.to("cuda") (or x.cuda())',
      'Linear cannot take a batch dimension',
      'randn produces the wrong dtype',
      'model must be wrapped in no_grad first',
    ],
    answer: 0,
    explanation:
      'Every tensor in an operation must sit on the same device. The Linear layer\'s weights were moved to CUDA, but x stayed on CPU, so the matmul has one CPU and one GPU operand. Move the input with x = x.to(device) (or x.cuda()) — and remember inputs are not moved automatically when you move the model.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q12',
    lessonId: 'l1-2',
    type: 'multiple-choice',
    question: 'What dtype does torch.tensor([1, 2, 3]) have by default?',
    options: ['torch.int64', 'torch.float32', 'torch.int32', 'torch.float64'],
    answer: 0,
    explanation:
      'A list of Python ints produces an int64 tensor; a list with any float produces float32 (PyTorch\'s default float). This matters because many layers and losses require float inputs — call .float() if you fed integers where reals were expected.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q13',
    lessonId: 'l1-3',
    type: 'code-output',
    question: 'What does reducing over a dimension produce here?',
    code: `import torch
x = torch.ones(3, 5)
print(x.sum(dim=0).shape)`,
    options: ['torch.Size([5])', 'torch.Size([3])', 'torch.Size([3, 5])', 'torch.Size([])'],
    answer: 0,
    explanation:
      'sum(dim=0) collapses the rows (dimension 0), leaving one value per column: shape (5,). A handy rule: reducing over dim d removes dim d (unless keepdim=True). Pass keepdim=True to keep it as (1, 5) for broadcasting.',
    difficulty: 'beginner',
    resourceId: 'r1',
  },
  {
    id: 'q14',
    lessonId: 'l1-1',
    type: 'matching',
    question: 'Match each tensor creation helper to what it produces.',
    options: [
      'torch.zeros(2, 2) :: a 2x2 tensor filled with 0.0',
      'torch.eye(3) :: a 3x3 identity matrix',
      'torch.arange(0, 6, 2) :: tensor([0, 2, 4])',
      'torch.linspace(0, 1, 5) :: 5 evenly spaced points from 0 to 1 inclusive',
    ],
    answer: '',
    explanation:
      'zeros/ones take a shape; eye(n) builds the identity; arange(start, end, step) is half-open like Python\'s range (end excluded); linspace(start, end, steps) includes BOTH endpoints and gives you exactly that many points. Mixing up arange and linspace (count vs step, inclusive vs exclusive) is a frequent off-by-one source.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },

  {
    id: 'q15',
    lessonId: 'l2-1',
    type: 'true-false',
    question: 'Setting requires_grad=True on a tensor is what tells autograd to track operations on it and build a graph.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'requires_grad=True marks a leaf tensor as something to differentiate. Every op on it records a node in the dynamic computation graph, so a later .backward() can flow gradients back to it. Layer parameters (nn.Parameter) get this set automatically.',
    difficulty: 'beginner',
    resourceId: 'r5',
  },
  {
    id: 'q16',
    lessonId: 'l2-2',
    type: 'multiple-choice',
    question: 'After loss.backward(), you check x.grad and it is None. The most likely reason is:',
    options: [
      'x was created with requires_grad=False (or is a non-leaf), so no gradient was accumulated for it',
      'backward() always clears grads to None',
      'gradients are only stored on the loss tensor',
      'x.grad is only populated after optimizer.step()',
    ],
    answer: 0,
    explanation:
      'autograd only fills .grad on leaf tensors that have requires_grad=True. If x was created without it (the default), nothing is tracked and .grad stays None. Intermediate (non-leaf) results also have .grad = None unless you call .retain_grad(). Check x.requires_grad and x.is_leaf when a gradient goes missing.',
    difficulty: 'intermediate',
    resourceId: 'r5',
  },
  {
    id: 'q17',
    lessonId: 'l2-3',
    type: 'code-output',
    question: 'Gradients accumulate. What does the second print show?',
    code: `import torch
x = torch.tensor(2.0, requires_grad=True)
(x ** 2).backward()
(x ** 2).backward()   # called twice, no zeroing
print(x.grad)`,
    options: ['tensor(8.)', 'tensor(4.)', 'tensor(16.)', 'None'],
    answer: 0,
    explanation:
      'd/dx of x^2 at x=2 is 2x = 4. autograd ADDS each backward pass into .grad rather than overwriting, so two passes give 4 + 4 = 8. This is exactly why training loops must call optimizer.zero_grad() (or x.grad = None) each step — otherwise gradients from every batch pile up.',
    difficulty: 'intermediate',
    resourceId: 'r5',
  },
  {
    id: 'q18',
    lessonId: 'l2-4',
    type: 'multiple-choice',
    question: 'Why must a training loop call optimizer.zero_grad() each iteration?',
    options: [
      'Because .backward() accumulates (adds to) existing gradients; without zeroing, each step uses the sum of all previous batches\' gradients',
      'To free GPU memory between batches',
      'To reset the model weights to their initial values',
      'It is optional and only affects logging',
    ],
    answer: 0,
    explanation:
      'PyTorch accumulates gradients by design (useful for gradient accumulation across micro-batches). In a normal loop you do NOT want that, so you zero the grads before each backward. Forget it and your effective gradient is a running sum, producing huge, unstable steps. The canonical order is: zero_grad -> forward -> loss -> backward -> step.',
    difficulty: 'intermediate',
    resourceId: 'r2',
  },
  {
    id: 'q19',
    lessonId: 'l2-4',
    type: 'fill-in-the-blank',
    question:
      'The optimizer method that clears accumulated gradients before each backward pass is optimizer.________().',
    answer: 'zero_grad',
    explanation:
      'optimizer.zero_grad() resets the .grad of every parameter it manages to zero (or to None with set_to_none=True, the modern default, which is slightly faster). Call it at the top of each training step so gradients from prior batches do not accumulate.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q20',
    lessonId: 'l2-6',
    type: 'multiple-choice',
    question: 'What is the practical difference between torch.no_grad() and torch.inference_mode()?',
    options: [
      'Both disable gradient tracking, but inference_mode is stricter and faster — it also skips version counter / view bookkeeping, so its tensors cannot later be used in autograd',
      'no_grad disables grads; inference_mode disables dropout',
      'They are identical aliases',
      'inference_mode keeps gradients but hides them from the optimizer',
    ],
    answer: 0,
    explanation:
      'no_grad turns off graph building so no gradients are tracked. inference_mode goes further: it also drops view tracking and version counters, giving a bit more speed and memory savings — at the cost that tensors made inside it are flagged and cannot be used in an autograd computation afterward. Use inference_mode for pure eval/serving; use no_grad when you might still need those tensors in a grad context.',
    difficulty: 'intermediate',
    resourceId: 'r1',
  },
  {
    id: 'q21',
    lessonId: 'l2-7',
    type: 'code-output',
    question: 'What does this print about the detached tensor?',
    code: `import torch
x = torch.tensor(3.0, requires_grad=True)
y = x.detach()
print(y.requires_grad)`,
    options: ['False', 'True', 'None', 'RuntimeError'],
    answer: 0,
    explanation:
      'detach() returns a new tensor sharing the same data but cut out of the graph, so requires_grad is False and no gradients flow through it. Use it when you want to use a value (e.g. for logging or as a constant target) without backprop tracking it.',
    difficulty: 'intermediate',
    resourceId: 'r5',
  },
  {
    id: 'q22',
    lessonId: 'l2-3',
    type: 'short-answer',
    question:
      'In one or two sentences, explain why calling .backward() twice on the same graph without retain_graph raises an error.',
    answer:
      'By default PyTorch frees the intermediate buffers of the computation graph as soon as backward() finishes, to save memory. A second backward() then has nothing to traverse and errors out. If you genuinely need to backprop through the same graph twice, call the first backward with retain_graph=True (but usually the real fix is to recompute the forward pass for each backward).',
    explanation:
      'The graph\'s saved activations are released after the first backward for memory efficiency. retain_graph=True keeps them, but is rarely the right answer — most "backward twice" errors mean you accidentally reused a stale loss tensor instead of recomputing the forward pass.',
    difficulty: 'advanced',
    resourceId: 'r5',
  },

  {
    id: 'q23',
    lessonId: 'l3-1',
    type: 'fill-in-the-blank',
    question:
      'Every custom nn.Module must define its computation in the ________ method, which PyTorch calls when you do model(x).',
    answer: 'forward',
    explanation:
      'You implement forward(self, x); you then call the module as model(x), NOT model.forward(x). The __call__ wrapper runs registered hooks and bookkeeping before dispatching to forward — calling forward directly skips that and can break hooks.',
    difficulty: 'beginner',
    resourceId: 'r9',
  },
  {
    id: 'q24',
    lessonId: 'l3-2',
    type: 'multiple-choice',
    question: 'What is the difference between a model parameter and a buffer?',
    options: [
      'Parameters are learnable (updated by the optimizer, returned by model.parameters()); buffers are persistent state that is saved and moved with the model but NOT optimized — e.g. BatchNorm running mean/var',
      'Buffers are learnable; parameters are constants',
      'There is no difference; both are trained',
      'Parameters live on CPU, buffers on GPU',
    ],
    answer: 0,
    explanation:
      'nn.Parameter shows up in model.parameters(), gets gradients, and is updated by the optimizer. A buffer (registered with register_buffer) is non-learnable but still part of the model\'s state_dict and moves with .to(device) — BatchNorm\'s running statistics are the classic example. Register running state as a buffer so it saves and transfers, but never gets a gradient step.',
    difficulty: 'intermediate',
    resourceId: 'r9',
  },
  {
    id: 'q25',
    lessonId: 'l3-2',
    type: 'matching',
    question: 'Match each nn building block to its role.',
    options: [
      'nn.Linear :: fully-connected affine layer y = xW^T + b',
      'nn.ReLU :: elementwise nonlinearity max(0, x)',
      'nn.Sequential :: container that chains modules in order',
      'nn.Parameter :: a learnable tensor auto-registered on a Module',
    ],
    answer: '',
    explanation:
      'These are the four pieces you reach for constantly. Linear holds learnable weight + bias; ReLU adds the nonlinearity that lets stacked layers model nonlinear functions; Sequential wires modules into a pipeline; Parameter is how you expose a raw tensor as something the optimizer will train.',
    difficulty: 'beginner',
    resourceId: 'r9',
  },
  {
    id: 'q26',
    lessonId: 'l3-3',
    type: 'code-output',
    question: 'What output shape does this Linear layer produce?',
    code: `import torch, torch.nn as nn
layer = nn.Linear(in_features=128, out_features=10)
x = torch.randn(64, 128)   # batch of 64
print(layer(x).shape)`,
    options: ['torch.Size([64, 10])', 'torch.Size([10, 64])', 'torch.Size([64, 128])', 'torch.Size([128, 10])'],
    answer: 0,
    explanation:
      'Linear maps the LAST dimension from in_features (128) to out_features (10) and leaves all leading dims untouched. So a (64, 128) batch becomes (64, 10). Only the feature dim changes; the batch dim 64 passes straight through.',
    difficulty: 'beginner',
    resourceId: 'r9',
  },
  {
    id: 'q27',
    lessonId: 'l3-4',
    type: 'true-false',
    question: 'Without a nonlinear activation between them, stacking two nn.Linear layers is mathematically equivalent to a single Linear layer.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'A composition of affine maps is itself an affine map: W2(W1 x + b1) + b2 = (W2 W1) x + (W2 b1 + b2). Without a nonlinearity in between, depth buys you nothing. That is precisely why activations like ReLU exist — they break linearity so deep nets can represent complex functions.',
    difficulty: 'intermediate',
    resourceId: 'r9',
  },

  {
    id: 'q28',
    lessonId: 'l4-1',
    type: 'multiple-choice',
    question: 'nn.CrossEntropyLoss expects which inputs for a classification batch?',
    options: [
      'Raw logits of shape (N, C) and integer class indices of shape (N,) with dtype long — do NOT apply softmax and do NOT one-hot encode the targets',
      'Softmax probabilities and one-hot targets',
      'Log-probabilities and float targets',
      'Sigmoid outputs and integer targets',
    ],
    answer: 0,
    explanation:
      'CrossEntropyLoss = LogSoftmax + NLLLoss internally, so you feed it RAW logits, not softmax outputs (applying softmax twice flattens the gradients). Targets are class indices (dtype long) of shape (N,), not one-hot vectors. Feeding probabilities or one-hot labels is one of the most common beginner mistakes.',
    difficulty: 'intermediate',
    resourceId: 'r9',
  },
  {
    id: 'q29',
    lessonId: 'l4-1',
    type: 'debug',
    question: 'This classifier training step misuses the loss. What is wrong?',
    code: `import torch, torch.nn as nn
logits = torch.randn(16, 5)            # 16 samples, 5 classes
targets = torch.randint(0, 5, (16,))
criterion = nn.CrossEntropyLoss()
probs = torch.softmax(logits, dim=1)
loss = criterion(probs, targets)`,
    options: [
      'softmax is applied before CrossEntropyLoss, which already does LogSoftmax internally — pass the raw logits instead',
      'targets must be one-hot encoded',
      'logits should be float64',
      'CrossEntropyLoss does not accept a batch',
    ],
    answer: 0,
    explanation:
      'CrossEntropyLoss expects raw logits because it applies LogSoftmax itself. By pre-softmaxing, you effectively softmax twice, which squashes gradients and hurts training. Fix: loss = criterion(logits, targets). Reserve softmax for when you actually need probabilities at inference time.',
    difficulty: 'intermediate',
    resourceId: 'r9',
  },
  {
    id: 'q30',
    lessonId: 'l4-2',
    type: 'fill-in-the-blank',
    question:
      'In the standard loop, after loss.backward() computes gradients, you apply them to the weights by calling optimizer.____().',
    answer: 'step',
    explanation:
      'optimizer.step() reads each parameter\'s .grad and updates the parameter in place according to the optimizer rule (SGD, Adam, etc.). The full cycle is: optimizer.zero_grad() -> output = model(x) -> loss = criterion(...) -> loss.backward() -> optimizer.step().',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q31',
    lessonId: 'l4-2',
    type: 'matching',
    question: 'Match each training-step call to what it does (in order).',
    options: [
      'optimizer.zero_grad() :: clear gradients accumulated from the previous step',
      'output = model(x) :: forward pass to produce predictions',
      'loss.backward() :: backpropagate to fill each parameter.grad',
      'optimizer.step() :: update parameters using their gradients',
    ],
    answer: '',
    explanation:
      'This four-step rhythm is the heartbeat of PyTorch training. Order matters: zero the old grads, run forward, backprop to compute new grads, then step the weights. Swapping or omitting any step (especially zero_grad) silently corrupts training.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },
  {
    id: 'q32',
    lessonId: 'l4-3',
    type: 'multiple-choice',
    question: 'For binary classification with a single output neuron, which loss takes raw logits directly and is numerically stable?',
    options: ['nn.BCEWithLogitsLoss', 'nn.BCELoss', 'nn.CrossEntropyLoss', 'nn.MSELoss'],
    answer: 0,
    explanation:
      'BCEWithLogitsLoss combines a sigmoid and binary cross-entropy in one numerically stable operation (using the log-sum-exp trick), so you pass raw logits. Plain BCELoss expects probabilities, forcing you to apply sigmoid yourself and risking overflow. Prefer the WithLogits variant.',
    difficulty: 'intermediate',
    resourceId: 'r9',
  },

  {
    id: 'q33',
    lessonId: 'l4-4',
    type: 'multiple-choice',
    question: 'What do model.train() and model.eval() actually change?',
    options: [
      'They flip a mode flag that affects layers which behave differently in training vs inference — notably Dropout (active vs off) and BatchNorm (uses batch stats + updates running stats vs uses fixed running stats)',
      'They enable and disable gradient tracking',
      'They move the model between CPU and GPU',
      'They start and stop the optimizer',
    ],
    answer: 0,
    explanation:
      'train()/eval() set self.training, which Dropout and BatchNorm read. In train mode Dropout zeros random activations and BatchNorm normalizes with the current batch\'s statistics (and updates its running averages). In eval mode Dropout is a no-op and BatchNorm uses its stored running mean/var. They do NOT touch autograd — that is what no_grad/inference_mode are for, so you typically use both together during evaluation.',
    difficulty: 'intermediate',
    resourceId: 'r2',
  },
  {
    id: 'q34',
    lessonId: 'l4-4',
    type: 'debug',
    question: 'Evaluation accuracy is unstable and lower than training. The eval code is below. What is missing?',
    code: `model = build_model()   # contains Dropout and BatchNorm
# ... training ...
with torch.no_grad():
    for x, y in val_loader:
        preds = model(x)        # model still in training mode!`,
    options: [
      'model.eval() was never called, so Dropout still drops activations and BatchNorm uses noisy per-batch statistics during validation',
      'no_grad should be inference_mode',
      'the val_loader needs shuffle=True',
      'preds need a softmax before comparison',
    ],
    answer: 0,
    explanation:
      'no_grad only disables gradient tracking; it does NOT switch off Dropout or freeze BatchNorm. Without model.eval(), validation runs with dropout noise and batch-dependent normalization, giving unstable, depressed numbers. Always call model.eval() before evaluating (and model.train() before resuming training).',
    difficulty: 'intermediate',
    resourceId: 'r2',
  },
  {
    id: 'q35',
    lessonId: 'l4-4',
    type: 'fill-in-the-blank',
    question:
      'Before computing validation metrics, switch the model out of training mode by calling model.____().',
    answer: 'eval',
    explanation:
      'model.eval() puts Dropout and BatchNorm into inference behavior. Pair it with torch.no_grad() (or inference_mode) for speed, and remember to call model.train() again when you go back to training.',
    difficulty: 'beginner',
    resourceId: 'r2',
  },

  {
    id: 'q36',
    lessonId: 'l5-1',
    type: 'multiple-choice',
    question: 'A custom map-style Dataset must implement which two methods?',
    options: [
      '__len__ (number of samples) and __getitem__ (return the sample at an index)',
      '__iter__ and __next__',
      'forward and backward',
      'collate and sample',
    ],
    answer: 0,
    explanation:
      'A map-style Dataset defines __len__ so the DataLoader knows how many samples there are, and __getitem__(idx) so it can fetch one sample (typically a (features, label) tuple). The DataLoader then handles shuffling, batching, and parallel loading on top of those two methods.',
    difficulty: 'beginner',
    resourceId: 'r10',
  },
  {
    id: 'q37',
    lessonId: 'l5-2',
    type: 'multiple-choice',
    question: 'Which DataLoader statement is correct?',
    options: [
      'shuffle=True reshuffles the data every epoch and should be on for training but off for validation/test; num_workers>0 loads batches in parallel subprocesses',
      'shuffle=True shuffles within each batch only',
      'num_workers controls the batch size',
      'You should set shuffle=True for the test set to get fair metrics',
    ],
    answer: 0,
    explanation:
      'shuffle=True draws a fresh random order each epoch, which decorrelates batches and helps SGD generalize — use it for training, but leave it off for val/test so results are deterministic and comparable. num_workers spawns that many subprocesses to prefetch batches in parallel, hiding data-loading latency behind GPU compute.',
    difficulty: 'intermediate',
    resourceId: 'r10',
  },
  {
    id: 'q38',
    lessonId: 'l5-2',
    type: 'true-false',
    question: 'With drop_last=False, the final batch of an epoch may be smaller than batch_size when the dataset size is not divisible by it.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'If you have 100 samples and batch_size=32, you get batches of 32, 32, 32, and a final 4. That ragged last batch can break code that assumes a fixed batch size (and destabilizes BatchNorm with tiny batches). Set drop_last=True during training to discard it when that matters.',
    difficulty: 'intermediate',
    resourceId: 'r10',
  },
  {
    id: 'q39',
    lessonId: 'l5-3',
    type: 'short-answer',
    question:
      'Why is it usually wrong to fit your normalization statistics (mean/std) on the entire dataset before splitting into train/test?',
    answer:
      'Computing stats over the full dataset leaks information from the test set into preprocessing — the model indirectly "sees" test data. You should compute mean/std (and any other fitted transform) on the TRAINING split only, then apply those same fixed statistics to the validation and test splits.',
    explanation:
      'Data leakage inflates your reported metrics and makes them unrepresentative of real generalization. The discipline is: split first, fit any statistics or learned transforms on train alone, then reuse them unchanged on val/test.',
    difficulty: 'advanced',
    resourceId: 'r10',
  },

  {
    id: 'q40',
    lessonId: 'l6-1',
    type: 'code-output',
    question: 'What spatial output size does this conv produce?',
    code: `import torch, torch.nn as nn
conv = nn.Conv2d(in_channels=3, out_channels=16,
                 kernel_size=3, stride=1, padding=1)
x = torch.randn(8, 3, 32, 32)
print(conv(x).shape)`,
    options: ['torch.Size([8, 16, 32, 32])', 'torch.Size([8, 16, 30, 30])', 'torch.Size([8, 3, 32, 32])', 'torch.Size([8, 16, 34, 34])'],
    answer: 0,
    explanation:
      'Output H/W = (H + 2*pad - kernel)/stride + 1 = (32 + 2 - 3)/1 + 1 = 32. With kernel 3, stride 1, padding 1 ("same" padding) the spatial size is preserved. The channel dim changes from 3 to out_channels=16, and the batch dim 8 is untouched, giving (8, 16, 32, 32).',
    difficulty: 'intermediate',
    resourceId: 'r13',
  },
  {
    id: 'q41',
    lessonId: 'l6-2',
    type: 'fill-in-the-blank',
    question:
      'A convolutional layer reuses the same small filter across all spatial positions. This property — far fewer weights than a dense layer and translation tolerance — is called weight ________.',
    answer: 'sharing',
    explanation:
      'Weight sharing means one set of kernel weights slides over the whole image, so a feature detector works wherever the pattern appears (translation equivariance) and the parameter count stays small regardless of input size. This is the key efficiency win of CNNs over fully-connected layers on images.',
    difficulty: 'intermediate',
    resourceId: 'r38',
  },
  {
    id: 'q42',
    lessonId: 'l6-3',
    type: 'multiple-choice',
    question: 'In PyTorch, what does the channels dimension represent in the standard image tensor layout (N, C, H, W)?',
    options: [
      'C is the number of feature channels (e.g. 3 for RGB input, or the conv out_channels for hidden layers)',
      'C is the batch size',
      'C is the number of classes',
      'C is the kernel size',
    ],
    answer: 0,
    explanation:
      'PyTorch uses NCHW: N = batch, C = channels, H = height, W = width. An RGB image starts at C=3; each conv layer changes C to its out_channels. Remembering channels-first (unlike TensorFlow\'s default NHWC) prevents many shape bugs when wiring layers together.',
    difficulty: 'beginner',
    resourceId: 'r13',
  },

  {
    id: 'q43',
    lessonId: 'l6-7',
    type: 'multiple-choice',
    question: 'In transfer learning, what is the difference between freezing layers and fine-tuning?',
    options: [
      'Freezing sets requires_grad=False on pretrained layers so only the new head trains; fine-tuning unfreezes some or all pretrained layers (usually with a small learning rate) so they adapt to the new task',
      'Freezing deletes the pretrained weights; fine-tuning keeps them',
      'They are the same thing',
      'Freezing trains faster because it uses a larger learning rate on every layer',
    ],
    answer: 0,
    explanation:
      'Freezing (requires_grad=False) keeps the pretrained feature extractor fixed and trains only the freshly added classifier head — fast, low-data-friendly, less overfitting. Fine-tuning later unfreezes some layers and continues training them, typically at a much smaller learning rate so you nudge rather than destroy the pretrained features. A common recipe is: freeze, train the head, then unfreeze and fine-tune.',
    difficulty: 'advanced',
    resourceId: 'r12',
  },
  {
    id: 'q44',
    lessonId: 'l6-7',
    type: 'fill-in-the-blank',
    question:
      'To freeze a pretrained parameter so the optimizer never updates it, set param.____________ = False. (attribute name)',
    answer: 'requires_grad',
    explanation:
      'Setting param.requires_grad = False stops autograd from computing a gradient for it, so optimizer.step() leaves it unchanged. Loop over model.parameters() (or a submodule\'s) to freeze a feature extractor, then add a trainable head whose params keep requires_grad=True.',
    difficulty: 'intermediate',
    resourceId: 'r12',
  },

  {
    id: 'q45',
    lessonId: 'l7-1',
    type: 'multiple-choice',
    question: 'Why is saving model.state_dict() preferred over saving the whole model object with torch.save(model, ...)?',
    options: [
      'state_dict saves only the learned tensors (weights/buffers) as a portable dict; saving the whole model pickles the class definition and file paths, which breaks when your code or directory structure changes',
      'state_dict is faster to load but loses the weights',
      'Saving the whole model is always safe and recommended',
      'state_dict can only be saved on GPU',
    ],
    answer: 0,
    explanation:
      'The recommended pattern is torch.save(model.state_dict(), path), then load by constructing the model and calling model.load_state_dict(torch.load(path)). It stores just the parameter tensors, so it is robust to refactors. Pickling the entire model ties the file to the exact class path and project layout, and tends to break on the next code change or environment.',
    difficulty: 'intermediate',
    resourceId: 'r11',
  },
  {
    id: 'q46',
    lessonId: 'l7-1',
    type: 'fill-in-the-blank',
    question:
      'After torch.load, you copy weights back into a freshly constructed model with model.________(checkpoint). (method name)',
    answer: 'load_state_dict',
    explanation:
      'model.load_state_dict(state_dict) copies the saved tensors into the model\'s matching parameters and buffers by name. The model architecture must be defined first and match the saved keys; pass strict=False to tolerate missing/extra keys (handy for transfer learning).',
    difficulty: 'beginner',
    resourceId: 'r11',
  },
  {
    id: 'q47',
    lessonId: 'l7-1',
    type: 'true-false',
    question: 'A saved state_dict is just an ordered dictionary mapping parameter/buffer names to their tensors.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'state_dict() returns an OrderedDict like {"layer1.weight": tensor, "layer1.bias": tensor, ...}, including registered buffers (e.g. BatchNorm running stats). Because it is plain name->tensor data, you can inspect it, remap keys, or partially load it — which is why it is the portable, robust way to persist a model.',
    difficulty: 'beginner',
    resourceId: 'r11',
  },

  {
    id: 'q48',
    lessonId: 'l8-1',
    type: 'multiple-choice',
    question: 'When does automatic mixed precision (AMP) help the most, and what does it do?',
    options: [
      'On modern NVIDIA GPUs with Tensor Cores it runs many ops in float16/bfloat16 while keeping a float32 master copy — cutting memory and speeding up large matmuls/convs, with a GradScaler to avoid float16 gradient underflow',
      'It converts the entire model to int8 for deployment',
      'It only helps on CPUs',
      'It improves accuracy by using float64 throughout',
    ],
    answer: 0,
    explanation:
      'AMP (torch.autocast plus torch.amp.GradScaler for float16) keeps numerically sensitive ops in float32 while casting the heavy matmuls and convolutions to half precision. On Tensor-Core GPUs that roughly halves memory and noticeably speeds up training of large models. The GradScaler scales the loss so tiny float16 gradients do not underflow to zero. It pays off most for big, compute-bound models; tiny models on CPU see little benefit.',
    difficulty: 'advanced',
    resourceId: 'r16',
  },
  {
    id: 'q49',
    lessonId: 'l8-2',
    type: 'short-answer',
    question:
      'You added num_workers=8 and pin_memory=True to your DataLoader but GPU utilization is still low and spiky. Name two things you would investigate.',
    answer:
      'Check whether the bottleneck is actually data loading (profile it) — slow disk/decoding, too few workers, or heavy per-sample transforms can starve the GPU. Also check the host-to-device transfer path: use pin_memory with non_blocking=True copies, ensure batches are large enough to keep the GPU busy, and confirm the model itself is not the bottleneck. Tools like the PyTorch profiler or simply timing the dataloader vs the forward/backward isolate the cause.',
    explanation:
      'Spiky low GPU utilization almost always means the GPU is waiting on data. Profile to confirm before optimizing: increase/decrease num_workers, move augmentation to GPU, prefetch, use pinned memory with non_blocking transfers, or cache decoded data. Guessing wastes time — measure where the stall is first.',
    difficulty: 'advanced',
    resourceId: 'r20',
  },
  {
    id: 'q50',
    lessonId: 'l8-3',
    type: 'fill-in-the-blank',
    question:
      'In PyTorch 2.x, the one-line call that JIT-compiles a model into optimized fused kernels for faster execution is torch.________(model). (function name)',
    answer: 'compile',
    explanation:
      'torch.compile(model) traces the model with TorchDynamo and lowers it through TorchInductor into fused, optimized kernels, often giving a solid speedup with no code changes beyond that wrapper. The first call pays a compilation cost; subsequent calls reuse the compiled graph. It is the headline performance feature of PyTorch 2.',
    difficulty: 'advanced',
    resourceId: 'r19',
  },
]
