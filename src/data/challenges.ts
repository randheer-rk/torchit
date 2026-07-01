import type { Challenge } from '../types'

export const challenges: Challenge[] = [
  {
    id: 'c1',
    lessonId: 'l1-7',
    title: 'Tensor Operation: Row-wise Mean',
    difficulty: 'beginner',
    description:
      'Create the 2x3 tensor [[1, 2, 3], [4, 5, 6]] (float) and print the mean of each row. Output should be a 1-D tensor of length 2.',
    starterCode: `import torch

x = torch.tensor([[1., 2., 3.], [4., 5., 6.]])
# TODO: compute the mean along each row (dim=1)
row_means = None
print(row_means)
`,
    expectedOutput: 'tensor([2., 5.])',
    tests: [
      { name: 'reduces over the correct dim', expectedOutput: 'tensor([2., 5.])', hint: 'Row-wise means reducing over columns: dim=1.' },
      { name: 'result is 1-D of length 2', hint: 'Do not pass keepdim=True here.' },
    ],
    hints: [
      'Reductions take a `dim` argument naming the axis to collapse.',
      'Rows are dim=0, columns are dim=1. To average within each row, reduce dim=1.',
      'Use x.mean(dim=1).',
    ],
    solution: `import torch

x = torch.tensor([[1., 2., 3.], [4., 5., 6.]])
row_means = x.mean(dim=1)
print(row_means)
`,
    explanation:
      'A reduction along dim=1 collapses the column axis, leaving one value per row. Row 0 averages to 2.0 and row 1 to 5.0, giving a length-2 vector. Reducing dim=0 instead would average down each column.',
    commonMistakes: [
      'Using dim=0, which averages columns instead of rows.',
      'Calling .mean() with no dim, which returns a single scalar (3.5).',
      'Forgetting floats: an integer tensor cannot take a mean.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c2',
    lessonId: 'l1-4',
    title: 'Predict the Shape: matmul',
    difficulty: 'beginner',
    description:
      'Given A of shape (4, 3) and B of shape (3, 5), compute C = A @ B and print C.shape. Predict the resulting shape before running.',
    starterCode: `import torch

A = torch.ones(4, 3)
B = torch.ones(3, 5)
# TODO: matrix-multiply A and B, then print the shape of the result
C = None
print(C.shape)
`,
    expectedOutput: 'torch.Size([4, 5])',
    tests: [
      { name: 'uses matrix multiply', expectedOutput: 'torch.Size([4, 5])', hint: 'The shared inner dim 3 disappears.' },
      { name: 'prints a torch.Size', hint: 'Print C.shape, not C.' },
    ],
    hints: [
      '(m, k) @ (k, n) -> (m, n): the inner dims must match and cancel.',
      'Here m=4, k=3, n=5.',
      'Use A @ B (or torch.matmul).',
    ],
    solution: `import torch

A = torch.ones(4, 3)
B = torch.ones(3, 5)
C = A @ B
print(C.shape)
`,
    explanation:
      'Matrix multiplication contracts the inner dimension: (4,3)@(3,5) keeps the outer 4 and 5 and removes the shared 3, yielding (4,5). The inner dims must be equal or the op raises a size error.',
    commonMistakes: [
      'Using element-wise * instead of @, which needs identical shapes.',
      'Swapping operands so inner dims (5 vs 4) no longer match.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c3',
    lessonId: 'l1-9',
    title: 'Convert NumPy to PyTorch',
    difficulty: 'beginner',
    description:
      'Rewrite the NumPy snippet using PyTorch. Build a tensor from arange(6), reshape it to (2, 3), and print its sum. The NumPy version computes np.arange(6).reshape(2, 3).sum().',
    starterCode: `import torch
# NumPy original:
#   import numpy as np
#   a = np.arange(6).reshape(2, 3)
#   print(a.sum())
# TODO: port this to PyTorch
a = None
print(a.sum())
`,
    expectedOutput: 'tensor(15)',
    tests: [
      { name: 'matches the NumPy sum', expectedOutput: 'tensor(15)', hint: '0+1+2+3+4+5 = 15.' },
      { name: 'uses torch APIs only', hint: 'torch.arange and .reshape mirror NumPy.' },
    ],
    hints: [
      'torch.arange mirrors np.arange.',
      'Tensors have .reshape just like ndarrays.',
      'torch.arange(6).reshape(2, 3).sum() returns a scalar tensor.',
    ],
    solution: `import torch

a = torch.arange(6).reshape(2, 3)
print(a.sum())
`,
    explanation:
      'The PyTorch API deliberately mirrors NumPy: arange, reshape and sum behave the same. The values 0..5 sum to 15. PyTorch wraps the scalar in a 0-D tensor, so it prints as tensor(15) rather than a bare 15.',
    commonMistakes: [
      'Expecting a bare Python int; PyTorch returns a 0-D tensor.',
      'Using np.* functions still, which defeats the conversion.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c4',
    lessonId: 'l1-6',
    title: 'Broadcasting: Add a Bias Vector',
    difficulty: 'beginner',
    description:
      'You have a (2, 3) matrix of zeros and a length-3 bias [1, 2, 3]. Add the bias to every row using broadcasting (no loops) and print the result.',
    starterCode: `import torch

x = torch.zeros(2, 3)
bias = torch.tensor([1., 2., 3.])
# TODO: add bias to every row via broadcasting
out = None
print(out)
`,
    expectedOutput: 'tensor([[1., 2., 3.],\n        [1., 2., 3.]])',
    tests: [
      { name: 'broadcasts the bias over rows', expectedOutput: 'tensor([[1., 2., 3.],\n        [1., 2., 3.]])', hint: 'No reshape needed.' },
      { name: 'no Python loop used', hint: 'A single + does it.' },
    ],
    hints: [
      'Broadcasting aligns shapes from the right: (2,3) vs (3,) -> (3,) becomes (1,3).',
      'A length-3 vector already aligns with the 3 columns.',
      'Just write x + bias.',
    ],
    solution: `import torch

x = torch.zeros(2, 3)
bias = torch.tensor([1., 2., 3.])
out = x + bias
print(out)
`,
    explanation:
      'Broadcasting pads the bias shape on the left to (1, 3), then stretches it across both rows so each row receives [1, 2, 3]. This is exactly how a linear layer adds its bias to a batch of activations.',
    commonMistakes: [
      'Looping over rows manually instead of letting broadcasting work.',
      'Making bias length 2 (matching rows) which fails to align with 3 columns.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c5',
    lessonId: 'l1-8',
    title: 'Fix the Shape Mismatch',
    difficulty: 'beginner',
    description:
      'This code tries to feed a (32, 1, 28, 28) image batch into a Linear(784, 10) layer and crashes with a shape error. Flatten the images correctly so the matmul works, then print the output shape.',
    starterCode: `import torch
import torch.nn as nn

x = torch.randn(32, 1, 28, 28)
layer = nn.Linear(784, 10)
# BUG: Linear expects (batch, 784) but x is 4-D. Fix it.
out = layer(x)
print(out.shape)
`,
    expectedOutput: 'torch.Size([32, 10])',
    tests: [
      { name: 'flattens to (32, 784)', expectedOutput: 'torch.Size([32, 10])', hint: '1*28*28 = 784.' },
      { name: 'keeps the batch dim', hint: 'Flatten from dim=1 onward, not dim=0.' },
    ],
    hints: [
      'Linear multiplies the last dim, so the input must be (batch, in_features).',
      'Collapse the channel/height/width dims into one of size 784.',
      'Use x.flatten(1) or x.view(32, -1) before the layer.',
    ],
    solution: `import torch
import torch.nn as nn

x = torch.randn(32, 1, 28, 28)
layer = nn.Linear(784, 10)
out = layer(x.flatten(1))
print(out.shape)
`,
    explanation:
      'flatten(1) merges all dimensions from index 1 onward (1*28*28 = 784) while preserving the batch dim, producing (32, 784). Linear then maps 784 -> 10, giving (32, 10). Flattening from dim 0 would wrongly fold the batch away.',
    commonMistakes: [
      'Using flatten() with no arg, which collapses the batch dim too.',
      'Computing the wrong feature count (forgetting the channel of 1).',
    ],
    tags: ['neural-networks', 'tensors'],
  },
  {
    id: 'c6',
    lessonId: 'l1-12',
    title: 'Gradient Descent by Hand with Autograd',
    difficulty: 'intermediate',
    description:
      'Minimize f(w) = (w - 3)^2 starting from w = 0 using plain autograd (no optimizer). Run 1 step of gradient descent with learning rate 0.1 and print w rounded to 2 decimals after the update.',
    starterCode: `import torch

w = torch.tensor(0.0, requires_grad=True)
lr = 0.1
# TODO: compute loss = (w - 3)**2, backprop, and update w by hand
# Remember: the update must not be tracked by autograd.
loss = None
# ... backward, then update w in place ...
print(round(w.item(), 2))
`,
    expectedOutput: '0.6',
    tests: [
      { name: 'one correct GD step', expectedOutput: '0.6', hint: 'grad at w=0 is 2*(0-3) = -6, so w -= 0.1*(-6) = +0.6.' },
      { name: 'update is detached', hint: 'Wrap the update in torch.no_grad().' },
    ],
    hints: [
      'd/dw (w-3)^2 = 2(w-3). At w=0 that is -6.',
      'Call loss.backward(), then read w.grad.',
      'Update inside torch.no_grad(): w -= lr * w.grad.',
    ],
    solution: `import torch

w = torch.tensor(0.0, requires_grad=True)
lr = 0.1
loss = (w - 3) ** 2
loss.backward()
with torch.no_grad():
    w -= lr * w.grad
print(round(w.item(), 2))
`,
    explanation:
      'Autograd computes dloss/dw = 2(w-3) = -6 at w=0. Gradient descent steps opposite the gradient: w_new = 0 - 0.1*(-6) = 0.6, moving toward the minimum at 3. The update must run under torch.no_grad() so it is not recorded in the graph.',
    commonMistakes: [
      'Updating w without torch.no_grad(), which raises a leaf-modification error.',
      'Adding the gradient instead of subtracting it (wrong direction).',
      'Forgetting to call backward() so w.grad is None.',
    ],
    tags: ['autograd', 'training'],
  },
  {
    id: 'c7',
    lessonId: 'l2-7',
    title: 'Fix the Broken Training Loop (missing zero_grad)',
    difficulty: 'intermediate',
    description:
      'This loop forgets to clear gradients, so they accumulate across steps and the model diverges. Add the one missing line. Print the number of training steps completed (5).',
    starterCode: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(4, 1)
opt = torch.optim.SGD(model.parameters(), lr=0.01)
x = torch.randn(8, 4)
y = torch.randn(8, 1)

steps = 0
for _ in range(5):
    pred = model(x)
    loss = ((pred - y) ** 2).mean()
    # BUG: gradients from previous steps are never cleared
    loss.backward()
    opt.step()
    steps += 1
print(steps)
`,
    expectedOutput: '5',
    tests: [
      { name: 'gradients are cleared each step', expectedOutput: '5', hint: 'opt.zero_grad() before backward().' },
      { name: 'loop runs to completion', hint: 'All 5 steps should run.' },
    ],
    hints: [
      'PyTorch accumulates gradients by default; backward() adds to .grad.',
      'Reset gradients at the start of each step.',
      'Add opt.zero_grad() before loss.backward().',
    ],
    solution: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(4, 1)
opt = torch.optim.SGD(model.parameters(), lr=0.01)
x = torch.randn(8, 4)
y = torch.randn(8, 1)

steps = 0
for _ in range(5):
    opt.zero_grad()
    pred = model(x)
    loss = ((pred - y) ** 2).mean()
    loss.backward()
    opt.step()
    steps += 1
print(steps)
`,
    explanation:
      'PyTorch sums gradients into .grad on every backward() call so RNNs can share state. In a normal loop you must reset them with opt.zero_grad() each iteration; otherwise gradients from all prior steps pile up and the optimizer takes wildly oversized steps.',
    commonMistakes: [
      'Placing zero_grad() after step(), which still leaks the first batch.',
      'Calling model.zero_grad() and opt.zero_grad() on mismatched params.',
    ],
    tags: ['training'],
  },
  {
    id: 'c8',
    lessonId: 'l3-2',
    title: 'Implement a Custom Dataset',
    difficulty: 'intermediate',
    description:
      'Implement a torch.utils.data.Dataset called SquaresDataset that holds n samples where item i is (i, i*i) as float tensors. Implement __len__ and __getitem__. Build it with n=5 and print len(ds) and ds[3].',
    starterCode: `import torch
from torch.utils.data import Dataset

class SquaresDataset(Dataset):
    def __init__(self, n):
        self.n = n
    def __len__(self):
        # TODO
        pass
    def __getitem__(self, i):
        # TODO: return (i, i*i) as float tensors
        pass

ds = SquaresDataset(5)
print(len(ds))
print(ds[3])
`,
    expectedOutput: '5\n(tensor(3.), tensor(9.))',
    tests: [
      { name: '__len__ returns n', expectedOutput: '5', hint: 'Return self.n.' },
      { name: '__getitem__ returns (i, i*i)', expectedOutput: '(tensor(3.), tensor(9.))', hint: 'Wrap both in torch.tensor(..., dtype=torch.float).' },
    ],
    hints: [
      'A Dataset only needs __len__ and __getitem__.',
      '__len__ should return the sample count; __getitem__ maps an index to one sample.',
      'Return torch.tensor(float(i)) and torch.tensor(float(i * i)).',
    ],
    solution: `import torch
from torch.utils.data import Dataset

class SquaresDataset(Dataset):
    def __init__(self, n):
        self.n = n
    def __len__(self):
        return self.n
    def __getitem__(self, i):
        return torch.tensor(float(i)), torch.tensor(float(i * i))

ds = SquaresDataset(5)
print(len(ds))
print(ds[3])
`,
    explanation:
      'A map-style Dataset is defined entirely by __len__ (how many samples) and __getitem__ (index -> sample). A DataLoader uses these to shuffle and batch. Here index 3 maps to (3.0, 9.0). Returning floats keeps the data ready for model math.',
    commonMistakes: [
      'Forgetting to subclass Dataset, breaking DataLoader integration.',
      'Returning Python ints, which collate into long tensors unexpectedly.',
      'Off-by-one in __len__ causing IndexError during iteration.',
    ],
    tags: ['data'],
  },
  {
    id: 'c9',
    lessonId: 'l2-3',
    title: 'Build an nn.Module (MLP)',
    difficulty: 'intermediate',
    description:
      'Build a two-layer MLP as an nn.Module: Linear(8 -> 16), ReLU, Linear(16 -> 2). Instantiate it, pass a (4, 8) input through it, and print the output shape.',
    starterCode: `import torch
import torch.nn as nn

class MLP(nn.Module):
    def __init__(self):
        super().__init__()
        # TODO: define two Linear layers
    def forward(self, x):
        # TODO: linear -> relu -> linear
        return x

model = MLP()
out = model(torch.randn(4, 8))
print(out.shape)
`,
    expectedOutput: 'torch.Size([4, 2])',
    tests: [
      { name: 'output shape is (4, 2)', expectedOutput: 'torch.Size([4, 2])', hint: 'Final layer maps 16 -> 2.' },
      { name: 'has a hidden ReLU', hint: 'Apply a nonlinearity between the two Linears.' },
    ],
    hints: [
      'Register layers in __init__ as self.fc1, self.fc2.',
      'In forward, apply fc1, then torch.relu, then fc2.',
      'Call super().__init__() first so parameters register.',
    ],
    solution: `import torch
import torch.nn as nn

class MLP(nn.Module):
    def __init__(self):
        super().__init__()
        self.fc1 = nn.Linear(8, 16)
        self.fc2 = nn.Linear(16, 2)
    def forward(self, x):
        return self.fc2(torch.relu(self.fc1(x)))

model = MLP()
out = model(torch.randn(4, 8))
print(out.shape)
`,
    explanation:
      'Layers assigned to self in __init__ are auto-registered as parameters. forward chains them: 8 -> 16, a ReLU nonlinearity, then 16 -> 2. The batch dim of 4 passes through untouched, so the output is (4, 2). Without the ReLU the two Linears collapse into one linear map.',
    commonMistakes: [
      'Forgetting super().__init__(), so no parameters are tracked.',
      'Omitting the nonlinearity, making the network purely linear.',
      'Mismatched hidden dims between fc1 output and fc2 input.',
    ],
    tags: ['neural-networks'],
  },
  {
    id: 'c10',
    lessonId: 'l2-9',
    title: 'Train a Tiny Model to a Target',
    difficulty: 'intermediate',
    description:
      'Fit a single scalar parameter w so that w * 2.0 approaches 10.0 (i.e. learn w=5). Train with SGD for 200 steps on the loss (w*2 - 10)^2, then print round(w.item(), 1). It should reach 5.0.',
    starterCode: `import torch

w = torch.tensor(0.0, requires_grad=True)
opt = torch.optim.SGD([w], lr=0.1)
target = 10.0
for _ in range(200):
    opt.zero_grad()
    pred = w * 2.0
    loss = (pred - target) ** 2
    # TODO: backprop and step
    pass
print(round(w.item(), 1))
`,
    expectedOutput: '5.0',
    tests: [
      { name: 'converges to w=5', expectedOutput: '5.0', hint: 'w*2 = 10 means w = 5.' },
      { name: 'full train loop', hint: 'loss.backward() then opt.step() each iteration.' },
    ],
    hints: [
      'The loss is minimized when w*2 == 10, i.e. w == 5.',
      'Each step needs backward() then step().',
      'Add loss.backward(); opt.step() inside the loop.',
    ],
    solution: `import torch

w = torch.tensor(0.0, requires_grad=True)
opt = torch.optim.SGD([w], lr=0.1)
target = 10.0
for _ in range(200):
    opt.zero_grad()
    pred = w * 2.0
    loss = (pred - target) ** 2
    loss.backward()
    opt.step()
print(round(w.item(), 1))
`,
    explanation:
      'This is the full optimization triad per step: zero_grad, backward, step. The convex loss (2w-10)^2 has a single minimum at w=5, and SGD with lr=0.1 converges there well within 200 steps. Rounding to one decimal yields 5.0.',
    commonMistakes: [
      'Omitting opt.step(), so w never updates.',
      'Too-large lr causing the loss to explode instead of converge.',
      'Reading w.grad instead of w.item() for the final value.',
    ],
    tags: ['training'],
  },
  {
    id: 'c11',
    lessonId: 'l2-5',
    title: 'One-hot vs CrossEntropyLoss',
    difficulty: 'intermediate',
    description:
      'A learner one-hot-encoded the labels and passed them to nn.CrossEntropyLoss, which errors. Fix it: CrossEntropyLoss wants raw logits and integer class indices. Use logits and class-index targets, then print the loss rounded to 4 decimals.',
    starterCode: `import torch
import torch.nn as nn

logits = torch.tensor([[2.0, 0.5, 0.1], [0.2, 1.5, 0.3]])
# BUG: labels were one-hot encoded; CrossEntropyLoss expects class indices
targets = torch.tensor([[1., 0., 0.], [0., 1., 0.]])
loss_fn = nn.CrossEntropyLoss()
loss = loss_fn(logits, targets)
print(round(loss.item(), 4))
`,
    expectedOutput: '0.3851',
    tests: [
      { name: 'uses class-index targets', expectedOutput: '0.3851', hint: 'Targets should be tensor([0, 1]).' },
      { name: 'passes raw logits (no softmax)', hint: 'CrossEntropyLoss applies log-softmax internally.' },
    ],
    hints: [
      'nn.CrossEntropyLoss expects targets of dtype long holding class indices, not one-hot rows.',
      'The argmax of each one-hot row gives the class index: row 0 -> 0, row 1 -> 1.',
      'Replace targets with torch.tensor([0, 1]).',
    ],
    solution: `import torch
import torch.nn as nn

logits = torch.tensor([[2.0, 0.5, 0.1], [0.2, 1.5, 0.3]])
targets = torch.tensor([0, 1])
loss_fn = nn.CrossEntropyLoss()
loss = loss_fn(logits, targets)
print(round(loss.item(), 4))
`,
    explanation:
      'nn.CrossEntropyLoss fuses log_softmax and NLL loss, so it takes raw logits and a 1-D long tensor of class indices. Each one-hot row identifies its class by argmax: [1,0,0]->0, [0,1,0]->1. The averaged negative log-probability of the correct classes is 0.3851.',
    commonMistakes: [
      'Passing one-hot float targets (CrossEntropyLoss expects indices).',
      'Applying softmax to logits first, double-counting the normalization.',
      'Using float dtype for index targets instead of long.',
    ],
    tags: ['training', 'neural-networks'],
  },
  {
    id: 'c12',
    lessonId: 'l4-3',
    title: 'Build a Tiny CNN',
    difficulty: 'intermediate',
    description:
      'Build a small CNN for 1x28x28 images: Conv2d(1->8, kernel 3, padding 1), ReLU, MaxPool2d(2), then flatten and Linear to 10 classes. Pass a (1, 1, 28, 28) input and print the output shape.',
    starterCode: `import torch
import torch.nn as nn

class TinyCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv = nn.Conv2d(1, 8, kernel_size=3, padding=1)
        self.pool = nn.MaxPool2d(2)
        # TODO: after conv+pool the map is 8 x 14 x 14; add the classifier Linear
        self.fc = None
    def forward(self, x):
        # TODO: conv -> relu -> pool -> flatten -> fc
        return x

model = TinyCNN()
print(model(torch.randn(1, 1, 28, 28)).shape)
`,
    expectedOutput: 'torch.Size([1, 10])',
    tests: [
      { name: 'output is (1, 10)', expectedOutput: 'torch.Size([1, 10])', hint: 'Final Linear maps to 10 classes.' },
      { name: 'flattened size is 8*14*14', hint: 'padding=1 keeps 28x28; pool halves to 14x14.' },
    ],
    hints: [
      'padding=1 with a 3x3 kernel keeps spatial size at 28x28.',
      'MaxPool2d(2) halves each spatial dim: 28 -> 14.',
      'Flattened features = 8 * 14 * 14 = 1568, so use nn.Linear(1568, 10).',
    ],
    solution: `import torch
import torch.nn as nn

class TinyCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv = nn.Conv2d(1, 8, kernel_size=3, padding=1)
        self.pool = nn.MaxPool2d(2)
        self.fc = nn.Linear(8 * 14 * 14, 10)
    def forward(self, x):
        x = self.pool(torch.relu(self.conv(x)))
        x = x.flatten(1)
        return self.fc(x)

model = TinyCNN()
print(model(torch.randn(1, 1, 28, 28)).shape)
`,
    explanation:
      'Same-padding (padding=1, kernel 3) preserves 28x28 while expanding channels to 8. MaxPool2d(2) halves spatial dims to 14x14, so flattening yields 8*14*14 = 1568 features. The Linear maps those to 10 class logits, giving output (1, 10).',
    commonMistakes: [
      'Wrong flattened feature count (forgetting the pool halves dims).',
      'Calling flatten() with no dim, collapsing the batch.',
      'Forgetting padding, which shrinks the feature map and changes the count.',
    ],
    tags: ['computer-vision', 'neural-networks'],
  },
  {
    id: 'c13',
    lessonId: 'l1-11',
    title: 'Fix the Device-Mismatch Bug',
    difficulty: 'intermediate',
    description:
      'This code creates a tensor on a chosen device but leaves the model on CPU, which would crash on GPU with a device-mismatch error. Move the model to the same device before the forward pass. Print the device-string of the output (use CPU-safe code so it runs anywhere) — expected "cpu".',
    starterCode: `import torch
import torch.nn as nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
model = nn.Linear(3, 1)
x = torch.randn(2, 3, device=device)
# BUG: model is on CPU but x may be on cuda -> RuntimeError on GPU
out = model(x)
print(out.device.type)
`,
    expectedOutput: 'cpu',
    tests: [
      { name: 'model moved to x.device', expectedOutput: 'cpu', hint: 'model.to(device) before the forward pass.' },
      { name: 'runs on CPU-only machines too', hint: 'The device string falls back to cpu.' },
    ],
    hints: [
      'A forward pass requires the model and input on the same device.',
      'nn.Module.to(device) moves all parameters in place.',
      'Add model = model.to(device) (or model.to(device)) before calling it.',
    ],
    solution: `import torch
import torch.nn as nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
model = nn.Linear(3, 1).to(device)
x = torch.randn(2, 3, device=device)
out = model(x)
print(out.device.type)
`,
    explanation:
      'Every tensor in an op must share a device. The model weights start on CPU while x is created on `device`; on a GPU box that mismatch raises a RuntimeError. Calling .to(device) on the module moves its parameters so the matmul is consistent. On CPU-only machines device is "cpu" and the output device type is "cpu".',
    commonMistakes: [
      'Moving only the input or only the model, not both.',
      'Assuming .to(device) on a tensor is in place (it returns a copy; reassign).',
      'Hard-coding "cuda" so the code breaks on CPU-only machines.',
    ],
    tags: ['tensors', 'performance'],
  },
  {
    id: 'c14',
    lessonId: 'l2-13',
    title: 'Implement Checkpoint Save/Load',
    difficulty: 'intermediate',
    description:
      'Save a model state_dict to a file, build a fresh model, load the weights back, and verify the first weight value matches. Print "match" if the loaded weight equals the saved one.',
    starterCode: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(4, 2)
before = model.weight[0, 0].item()

# TODO: save model.state_dict() to 'ckpt.pt'

new_model = nn.Linear(4, 2)
# TODO: load the state_dict into new_model

after = new_model.weight[0, 0].item()
print('match' if before == after else 'mismatch')
`,
    expectedOutput: 'match',
    tests: [
      { name: 'saves and loads state_dict', expectedOutput: 'match', hint: 'torch.save(model.state_dict(), path) then load_state_dict.' },
      { name: 'weights are identical after load', hint: 'Load into the new model before reading the weight.' },
    ],
    hints: [
      'Persist parameters with torch.save(model.state_dict(), "ckpt.pt").',
      'Restore with new_model.load_state_dict(torch.load("ckpt.pt")).',
      'state_dict is a plain dict of tensors; loading copies them in.',
    ],
    solution: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(4, 2)
before = model.weight[0, 0].item()

torch.save(model.state_dict(), 'ckpt.pt')

new_model = nn.Linear(4, 2)
new_model.load_state_dict(torch.load('ckpt.pt'))

after = new_model.weight[0, 0].item()
print('match' if before == after else 'mismatch')
`,
    explanation:
      'The recommended checkpoint format is the state_dict: a mapping of parameter names to tensors. torch.save serializes it and load_state_dict copies the values into an architecturally identical model. Because the exact weights are restored, before and after match.',
    commonMistakes: [
      'Saving the whole model object instead of its state_dict (fragile across refactors).',
      'Forgetting load_state_dict, so the new model keeps random init.',
      'Loading into a model whose architecture differs from the saved one.',
    ],
    tags: ['training', 'mlops'],
  },
  {
    id: 'c15',
    lessonId: 'l7-3',
    title: 'Add Mixed Precision (AMP) to a Loop',
    difficulty: 'advanced',
    description:
      'Wrap a training step in automatic mixed precision using torch.amp.autocast and a GradScaler. Make it run on CPU or GPU. Print the number of steps completed (3).',
    starterCode: `import torch
import torch.nn as nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
model = nn.Linear(4, 1).to(device)
opt = torch.optim.SGD(model.parameters(), lr=0.01)
scaler = torch.amp.GradScaler(device, enabled=(device == 'cuda'))
x = torch.randn(8, 4, device=device)
y = torch.randn(8, 1, device=device)

steps = 0
for _ in range(3):
    opt.zero_grad()
    # TODO: run forward+loss under autocast, then use the scaler for backward+step
    loss = ((model(x) - y) ** 2).mean()
    loss.backward()
    opt.step()
    steps += 1
print(steps)
`,
    expectedOutput: '3',
    tests: [
      { name: 'forward under autocast', expectedOutput: '3', hint: 'with torch.amp.autocast(device): ...' },
      { name: 'scaler wraps backward and step', hint: 'scaler.scale(loss).backward(); scaler.step(opt); scaler.update().' },
    ],
    hints: [
      'autocast(device_type) runs ops in lower precision where safe.',
      'A GradScaler prevents fp16 gradient underflow on GPU.',
      'Pattern: with autocast: compute loss; then scaler.scale(loss).backward(); scaler.step(opt); scaler.update().',
    ],
    solution: `import torch
import torch.nn as nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
model = nn.Linear(4, 1).to(device)
opt = torch.optim.SGD(model.parameters(), lr=0.01)
scaler = torch.amp.GradScaler(device, enabled=(device == 'cuda'))
x = torch.randn(8, 4, device=device)
y = torch.randn(8, 1, device=device)

steps = 0
for _ in range(3):
    opt.zero_grad()
    with torch.amp.autocast(device):
        loss = ((model(x) - y) ** 2).mean()
    scaler.scale(loss).backward()
    scaler.step(opt)
    scaler.update()
    steps += 1
print(steps)
`,
    explanation:
      'autocast picks fp16/bf16 for ops that tolerate it (matmuls) while keeping reductions in fp32, cutting memory and speeding up GPU math. The GradScaler scales the loss up before backward to avoid fp16 gradient underflow, then unscales inside scaler.step. On CPU the scaler is disabled and the loop still runs, so 3 steps complete.',
    commonMistakes: [
      'Calling loss.backward() directly instead of scaler.scale(loss).backward().',
      'Forgetting scaler.update(), which adjusts the scale factor.',
      'Using the deprecated torch.cuda.amp.autocast() signature.',
    ],
    tags: ['performance', 'training'],
  },
  {
    id: 'c16',
    lessonId: 'l7-2',
    title: 'Reduce GPU Memory: Accumulate loss.item()',
    difficulty: 'intermediate',
    description:
      'This loop accumulates the loss tensor itself, keeping the whole computation graph alive and leaking memory. Fix it by accumulating loss.item() (a Python float). Print the total rounded to 1 decimal. With losses 1.0, 2.0, 3.0 the total is 6.0.',
    starterCode: `import torch

losses = [torch.tensor(1.0, requires_grad=True),
          torch.tensor(2.0, requires_grad=True),
          torch.tensor(3.0, requires_grad=True)]

total = 0
for loss in losses:
    # BUG: adding the tensor keeps its graph in memory across iterations
    total += loss
print(round(total, 1))
`,
    expectedOutput: '6.0',
    tests: [
      { name: 'accumulates a float, not a tensor', expectedOutput: '6.0', hint: 'Add loss.item() so the graph is freed.' },
      { name: 'no graph retained', hint: 'round() needs a Python float, not a tensor.' },
    ],
    hints: [
      'Adding a graph-tracked tensor to a running total keeps every graph alive.',
      'loss.item() detaches and returns a plain Python float.',
      'Change total += loss to total += loss.item().',
    ],
    solution: `import torch

losses = [torch.tensor(1.0, requires_grad=True),
          torch.tensor(2.0, requires_grad=True),
          torch.tensor(3.0, requires_grad=True)]

total = 0
for loss in losses:
    total += loss.item()
print(round(total, 1))
`,
    explanation:
      'A tensor that requires grad carries its autograd graph. Summing such tensors keeps every graph referenced, so memory grows each iteration. .item() pulls out the scalar as a Python float, releasing the graph. The numeric total is 1+2+3 = 6.0, and round() now works on a real float.',
    commonMistakes: [
      'Accumulating the tensor directly, the classic training-loop memory leak.',
      'Using .detach() but keeping a tensor, which still holds device memory.',
      'Calling round() on a tensor, which round() cannot handle.',
    ],
    tags: ['performance', 'training'],
  },
  {
    id: 'c17',
    lessonId: 'l1-6',
    title: 'Broadcasting: Outer Product',
    difficulty: 'intermediate',
    description:
      'Without using torch.outer, compute the outer product of a = [1, 2, 3] and b = [10, 20] using broadcasting, producing a (3, 2) matrix. Print the result.',
    starterCode: `import torch

a = torch.tensor([1., 2., 3.])
b = torch.tensor([10., 20.])
# TODO: reshape a to a column and b to a row, then multiply (broadcasting)
out = None
print(out)
`,
    expectedOutput:
      'tensor([[10., 20.],\n        [20., 40.],\n        [30., 60.]])',
    tests: [
      { name: 'result shape is (3, 2)', expectedOutput: 'tensor([[10., 20.],\n        [20., 40.],\n        [30., 60.]])', hint: 'Column (3,1) times row (1,2) broadcasts to (3,2).' },
      { name: 'no torch.outer used', hint: 'Reshape and multiply.' },
    ],
    hints: [
      'Make a a column vector of shape (3, 1) and b a row of shape (1, 2).',
      'a[:, None] adds a trailing dim; b[None, :] adds a leading dim.',
      'Multiply them: a[:, None] * b[None, :].',
    ],
    solution: `import torch

a = torch.tensor([1., 2., 3.])
b = torch.tensor([10., 20.])
out = a[:, None] * b[None, :]
print(out)
`,
    explanation:
      'Broadcasting stretches a (3,1) column and a (1,2) row to a common (3,2) shape, multiplying element-wise to form every pairwise product, i.e. the outer product. Entry (i,j) is a[i]*b[j], so row 0 is [10,20], row 1 [20,40], row 2 [30,60].',
    commonMistakes: [
      'Multiplying the two 1-D vectors directly, which fails on mismatched lengths.',
      'Reshaping both to rows, producing element-wise rather than outer behavior.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c18',
    lessonId: 'l5-6',
    title: 'Implement an Attention Score',
    difficulty: 'advanced',
    description:
      'Implement scaled dot-product attention scores for a single head: given Q and K of shape (seq, d), compute scores = (Q @ K^T) / sqrt(d), then softmax over the last dim. Use seq=2, d=4 with fixed inputs and print the output shape and that each row of weights sums to 1.0.',
    starterCode: `import torch
import torch.nn.functional as F
import math

Q = torch.ones(2, 4)
K = torch.ones(2, 4)
d = Q.shape[-1]
# TODO: scaled dot-product scores then softmax over the last dim
scores = None
weights = None
print(weights.shape)
print(round(weights.sum(dim=-1)[0].item(), 1))
`,
    expectedOutput: 'torch.Size([2, 2])\n1.0',
    tests: [
      { name: 'weights shape is (2, 2)', expectedOutput: 'torch.Size([2, 2])', hint: 'Q@K^T is (seq, seq).' },
      { name: 'each attention row sums to 1', expectedOutput: '1.0', hint: 'softmax over dim=-1 normalizes each row.' },
    ],
    hints: [
      'Attention scores are Q @ K.transpose(-2, -1).',
      'Scale by 1/sqrt(d) to keep the dot products from growing with dimension.',
      'Apply F.softmax(scores, dim=-1) so each query row becomes a probability distribution.',
    ],
    solution: `import torch
import torch.nn.functional as F
import math

Q = torch.ones(2, 4)
K = torch.ones(2, 4)
d = Q.shape[-1]
scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d)
weights = F.softmax(scores, dim=-1)
print(weights.shape)
print(round(weights.sum(dim=-1)[0].item(), 1))
`,
    explanation:
      'Scaled dot-product attention measures query-key similarity with Q@K^T, divides by sqrt(d) to stabilize gradients as d grows, then softmaxes over the keys so each query distributes attention as a probability vector summing to 1. With seq=2 the score matrix is (2,2) and every row normalizes to 1.0.',
    commonMistakes: [
      'Forgetting the 1/sqrt(d) scaling, which saturates softmax for large d.',
      'Softmaxing over the wrong dim (queries instead of keys).',
      'Transposing the wrong axes for batched/multi-head tensors.',
    ],
    tags: ['transformers', 'nlp'],
  },
  {
    id: 'c19',
    lessonId: 'l8-7',
    title: 'Serve/Predict Skeleton',
    difficulty: 'intermediate',
    description:
      'Write a predict(model, x) function for inference: set the model to eval mode, run under torch.inference_mode(), and return the predicted class index (argmax over logits). The model below is wired so its 3 logits equal the 3 inputs. Test it on a fixed 1x3 input [1, 2, 3] and print the predicted class (the largest, index 2).',
    starterCode: `import torch
import torch.nn as nn

# Deterministic model: logits == inputs (identity weights, zero bias)
model = nn.Linear(3, 3)
with torch.no_grad():
    model.weight.copy_(torch.eye(3))
    model.bias.zero_()

def predict(model, x):
    # TODO: eval mode + inference_mode, return argmax class index
    pass

logits_input = torch.tensor([[1.0, 2.0, 3.0]])
print(predict(model, logits_input))
`,
    expectedOutput: 'tensor([2])',
    tests: [
      { name: 'returns argmax class index', expectedOutput: 'tensor([2])', hint: 'Use logits.argmax(dim=1).' },
      { name: 'runs without tracking gradients', hint: 'Wrap the forward pass in torch.inference_mode().' },
    ],
    hints: [
      'Inference should call model.eval() to disable dropout/batchnorm updates.',
      'Wrap the forward pass in torch.inference_mode() to skip autograd.',
      'Return logits.argmax(dim=1) for the predicted class per row.',
    ],
    solution: `import torch
import torch.nn as nn

model = nn.Linear(3, 3)
with torch.no_grad():
    model.weight.copy_(torch.eye(3))
    model.bias.zero_()

def predict(model, x):
    model.eval()
    with torch.inference_mode():
        logits = model(x)
    return logits.argmax(dim=1)

logits_input = torch.tensor([[1.0, 2.0, 3.0]])
print(predict(model, logits_input))
`,
    explanation:
      'A serving path differs from training: model.eval() switches dropout/batchnorm into inference behavior, and torch.inference_mode() skips graph bookkeeping for speed and lower memory. With identity weights the logits equal the inputs [1, 2, 3], so argmax over the logit dimension returns index 2, the largest.',
    commonMistakes: [
      'Leaving the model in train mode, changing batchnorm/dropout behavior.',
      'Forgetting inference_mode/no_grad, wasting memory building a graph.',
      'Returning raw logits instead of the argmax class index.',
    ],
    tags: ['deployment', 'mlops'],
  },
  {
    id: 'c20',
    lessonId: 'l1-5',
    title: 'Tensor Operation: Boolean Masking',
    difficulty: 'beginner',
    description:
      'Given x = [1, -2, 3, -4, 5], replace every negative value with 0 using a boolean mask (no loops) and print the result.',
    starterCode: `import torch

x = torch.tensor([1., -2., 3., -4., 5.])
# TODO: set negatives to 0 using a boolean mask
x[x < 0] = 0
print(x)
`,
    expectedOutput: 'tensor([1., 0., 3., 0., 5.])',
    tests: [
      { name: 'negatives become zero', expectedOutput: 'tensor([1., 0., 3., 0., 5.])', hint: 'x < 0 builds the mask.' },
      { name: 'positives unchanged', hint: 'Only masked entries are assigned.' },
    ],
    hints: [
      'A comparison like x < 0 yields a boolean tensor.',
      'Indexing with a boolean mask selects the matching elements.',
      'Assign 0 to x[x < 0] (this is essentially a manual ReLU).',
    ],
    solution: `import torch

x = torch.tensor([1., -2., 3., -4., 5.])
x[x < 0] = 0
print(x)
`,
    explanation:
      'x < 0 produces a boolean mask, and indexing a tensor with that mask addresses exactly the negative entries. Assigning 0 to them clamps negatives to zero, leaving positives intact, which is precisely what ReLU does element-wise.',
    commonMistakes: [
      'Looping element by element instead of vectorizing with a mask.',
      'Using x[x < 0] == 0 (comparison) instead of assignment.',
    ],
    tags: ['tensors'],
  },
  {
    id: 'c21',
    lessonId: 'l1-8',
    title: 'Predict the Shape: permute',
    difficulty: 'beginner',
    description:
      'An image tensor is in NHWC layout with shape (1, 28, 28, 3). Permute it to NCHW (1, 3, 28, 28), as conv layers expect, and print the new shape.',
    starterCode: `import torch

x = torch.randn(1, 28, 28, 3)  # NHWC
# TODO: permute axes to NCHW (batch, channels, height, width)
y = None
print(y.shape)
`,
    expectedOutput: 'torch.Size([1, 3, 28, 28])',
    tests: [
      { name: 'reorders to NCHW', expectedOutput: 'torch.Size([1, 3, 28, 28])', hint: 'Move axis 3 (channels) to position 1.' },
      { name: 'no data copied implicitly required', hint: 'permute returns a view with new strides.' },
    ],
    hints: [
      'permute takes the new order of the existing axis indices.',
      'NHWC axes are 0,1,2,3 = N,H,W,C; you want N,C,H,W = 0,3,1,2.',
      'Use x.permute(0, 3, 1, 2).',
    ],
    solution: `import torch

x = torch.randn(1, 28, 28, 3)  # NHWC
y = x.permute(0, 3, 1, 2)
print(y.shape)
`,
    explanation:
      'permute reorders axes by listing their original indices in the target order. NHWC indices (0,1,2,3) become NCHW by selecting (0,3,1,2): batch stays, channels (axis 3) move to position 1, and height/width follow. The result is a view with rearranged strides, no data copy.',
    commonMistakes: [
      'Confusing permute with reshape/view, which reinterpret memory rather than reorder axes.',
      'Getting the index order wrong and producing a garbled layout.',
    ],
    tags: ['tensors', 'computer-vision'],
  },
  {
    id: 'c22',
    lessonId: 'l1-9',
    title: 'Convert NumPy Normalization to PyTorch',
    difficulty: 'intermediate',
    description:
      'Port a NumPy standardization to PyTorch: given data [[2, 4], [6, 8]] (float), subtract the per-column mean and divide by the per-column std (population, unbiased=False). Print the result rounded with torch.round to 4 decimals via formatting; expected the standardized tensor.',
    starterCode: `import torch
# NumPy original:
#   x = np.array([[2., 4.], [6., 8.]])
#   x = (x - x.mean(0)) / x.std(0)   # population std
# TODO: port to PyTorch (use unbiased=False to match numpy default)
x = torch.tensor([[2., 4.], [6., 8.]])
out = None
print(out)
`,
    expectedOutput: 'tensor([[-1., -1.],\n        [ 1.,  1.]])',
    tests: [
      { name: 'per-column standardization', expectedOutput: 'tensor([[-1., -1.],\n        [ 1.,  1.]])', hint: 'Reduce over dim=0 for column stats.' },
      { name: 'matches numpy population std', hint: 'Pass unbiased=False to .std.' },
    ],
    hints: [
      'Column statistics reduce over rows: dim=0.',
      "NumPy's std defaults to population (divides by N); PyTorch defaults to sample (N-1).",
      'Use (x - x.mean(0)) / x.std(0, unbiased=False).',
    ],
    solution: `import torch

x = torch.tensor([[2., 4.], [6., 8.]])
out = (x - x.mean(0)) / x.std(0, unbiased=False)
print(out)
`,
    explanation:
      'Each column has mean 4 and 6 and population std 2 for both. Standardizing maps the smaller value to -1 and the larger to +1 per column. The key portability detail: NumPy std uses the population formula (divide by N) while PyTorch defaults to the unbiased sample std (N-1), so unbiased=False is required to match.',
    commonMistakes: [
      'Forgetting unbiased=False, giving a different (sample-std) result than NumPy.',
      'Reducing over dim=1 (rows) instead of columns.',
    ],
    tags: ['tensors', 'math'],
  },
  {
    id: 'c23',
    lessonId: 'l1-13',
    title: 'Fix the Detach Bug (item vs tensor logging)',
    difficulty: 'intermediate',
    description:
      'A training loop stores predictions for later metrics but keeps them attached to the graph, blocking memory release. Fix it by detaching before storing. Print the number of stored predictions (3) and confirm the stored tensor does not require grad.',
    starterCode: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(2, 1)
stored = []
for _ in range(3):
    x = torch.randn(1, 2)
    pred = model(x)
    # BUG: storing the graph-attached pred retains the whole graph
    stored.append(pred)
print(len(stored))
print(stored[0].requires_grad)
`,
    expectedOutput: '3\nFalse',
    tests: [
      { name: 'stores 3 predictions', expectedOutput: '3', hint: 'Loop runs 3 times.' },
      { name: 'stored tensor is detached', expectedOutput: 'False', hint: 'Use pred.detach() before appending.' },
    ],
    hints: [
      'Appending a grad-tracked tensor keeps its autograd graph alive.',
      '.detach() returns a tensor sharing data but cut from the graph.',
      'Store pred.detach() instead of pred.',
    ],
    solution: `import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Linear(2, 1)
stored = []
for _ in range(3):
    x = torch.randn(1, 2)
    pred = model(x)
    stored.append(pred.detach())
print(len(stored))
print(stored[0].requires_grad)
`,
    explanation:
      'Predictions produced by a model require grad, so retaining them in a list keeps every iteration’s graph in memory. .detach() returns a view that shares the underlying data but is severed from autograd, so requires_grad is False and the graphs can be freed. Use detach (or .item()) whenever you log values you will not backprop through.',
    commonMistakes: [
      'Storing the live tensor and slowly leaking memory over training.',
      'Using .data instead of .detach() (legacy and unsafe for autograd).',
    ],
    tags: ['autograd', 'performance'],
  },
  {
    id: 'c24',
    lessonId: 'l2-1',
    title: 'Tensor Operation: Manual Sigmoid',
    difficulty: 'beginner',
    description:
      'Implement the sigmoid function 1 / (1 + exp(-x)) on a tensor without torch.sigmoid, evaluate it at x=0, and print the result rounded to 4 decimals (should be 0.5).',
    starterCode: `import torch

x = torch.tensor(0.0)
# TODO: compute sigmoid manually using torch.exp
y = None
print(round(y.item(), 4))
`,
    expectedOutput: '0.5',
    tests: [
      { name: 'sigmoid(0) == 0.5', expectedOutput: '0.5', hint: 'exp(0) = 1, so 1/(1+1) = 0.5.' },
      { name: 'no torch.sigmoid used', hint: 'Build it from torch.exp.' },
    ],
    hints: [
      'Sigmoid is 1 / (1 + e^{-x}).',
      'Use torch.exp(-x) for the exponential term.',
      'At x=0, exp(0)=1, giving 1/(1+1) = 0.5.',
    ],
    solution: `import torch

x = torch.tensor(0.0)
y = 1 / (1 + torch.exp(-x))
print(round(y.item(), 4))
`,
    explanation:
      'Sigmoid squashes any real input into (0, 1). At x=0 the exponent term exp(-0)=1, so the value is 1/(1+1)=0.5 exactly, the function’s symmetric midpoint. Building it from torch.exp shows the formula behind torch.sigmoid.',
    commonMistakes: [
      'Writing exp(x) instead of exp(-x) in the denominator.',
      'Using math.exp on a tensor instead of torch.exp.',
    ],
    tags: ['tensors', 'neural-networks'],
  },
  {
    id: 'c25',
    lessonId: 'l1-1',
    title: 'Predict/Produce: Cumulative Sum Shape and Value',
    difficulty: 'beginner',
    description:
      'Given x = [1, 2, 3, 4], compute the cumulative sum along dim 0 and print both the result tensor and its shape (which equals the input shape).',
    starterCode: `import torch

x = torch.tensor([1, 2, 3, 4])
# TODO: cumulative sum along dim 0
c = None
print(c)
print(c.shape)
`,
    expectedOutput: 'tensor([ 1,  3,  6, 10])\ntorch.Size([4])',
    tests: [
      { name: 'cumulative sum is correct', expectedOutput: 'tensor([ 1,  3,  6, 10])', hint: 'Each entry is the running total.' },
      { name: 'shape is unchanged', expectedOutput: 'torch.Size([4])', hint: 'cumsum keeps the input shape.' },
    ],
    hints: [
      'cumsum produces a running total, not a single reduction.',
      'Pass dim=0 to accumulate along the only axis.',
      'Use torch.cumsum(x, dim=0) or x.cumsum(0).',
    ],
    solution: `import torch

x = torch.tensor([1, 2, 3, 4])
c = torch.cumsum(x, dim=0)
print(c)
print(c.shape)
`,
    explanation:
      'cumsum returns the running totals [1, 1+2, 1+2+3, 1+2+3+4] = [1, 3, 6, 10]. Unlike sum, it does not reduce: each position holds the prefix total, so the output keeps the input shape (4,).',
    commonMistakes: [
      'Confusing cumsum with sum, which collapses to a single scalar.',
      'Forgetting the dim argument on higher-rank tensors.',
    ],
    tags: ['tensors'],
  },
]
