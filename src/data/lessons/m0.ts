import type { Lesson } from '../../types'


export const m0Lessons: Lesson[] = [
  {
    id: 'l0-1',
    title: 'Python Essentials for PyTorch',
    slug: 'python-essentials-for-pytorch',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 35,
    summary:
      'The specific Python features you lean on constantly in PyTorch code: classes, decorators, context managers, list/dict comprehensions, *args/**kwargs, and f-strings.',
    objectives: [
      'Write a class with __init__ and methods (you will subclass nn.Module constantly)',
      'Read and use decorators and context managers like @torch.no_grad() and with blocks',
      'Use comprehensions and unpacking to write compact, readable data code',
      'Recognize the Python idioms that appear in nearly every PyTorch example',
    ],
    body: [
      {
        kind: 'text',
        md: 'You do not need to be a Python expert to learn PyTorch, but a handful of language features show up in almost every script. Being fluent in these means you spend your energy on the deep learning, not on decoding the syntax.',
      },
      { kind: 'heading', text: 'Classes — because every model is one' },
      {
        kind: 'text',
        md: 'A PyTorch model is a Python **class** that subclasses `nn.Module`. If you understand `__init__` (the constructor) and how methods receive `self`, you understand the skeleton of every model you will ever write.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A plain Python class — the same shape every nn.Module follows',
        code: `class Counter:
    def __init__(self, start=0):
        self.value = start          # attribute set on the instance

    def increment(self, by=1):
        self.value += by
        return self.value

c = Counter(start=10)
print(c.increment())   # 11
print(c.increment(5))  # 16`,
        output: '11\n16',
      },
      { kind: 'heading', text: 'Decorators and context managers' },
      {
        kind: 'text',
        md: 'A **decorator** wraps a function to change its behavior; a **context manager** (`with ...:`) runs setup/teardown code around a block. PyTorch uses both: `@torch.no_grad()` decorates a function to disable gradient tracking, and `with torch.no_grad():` does the same around a block.',
      },
      {
        kind: 'code',
        lang: 'python',
        code: `import torch

# As a context manager
with torch.no_grad():
    y = torch.tensor([1.0]) * 2   # no autograd graph is built here

# As a decorator
@torch.no_grad()
def predict(model, x):
    return model(x)`,
      },
      { kind: 'heading', text: 'Comprehensions, unpacking, and f-strings' },
      {
        kind: 'code',
        lang: 'python',
        code: `squares = [n * n for n in range(5)]        # [0, 1, 4, 9, 16]
params = {"lr": 1e-3, "epochs": 10}
def train(*, lr, epochs): ...
train(**params)                            # unpack dict into keyword args

loss = 0.1234
print(f"loss={loss:.3f}")                  # loss=0.123`,
        output: 'loss=0.123',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'You learn these by reading',
        md: 'You do not need to memorize this. Open any official PyTorch tutorial and you will see classes, `with` blocks, comprehensions, and f-strings on nearly every page. Recognizing them is enough to start.',
      },
    ],
    codeExamples: [
      {
        title: 'Subclassing — a preview of nn.Module',
        explanation:
          'Every model you build follows this exact pattern: a class, attributes created in __init__, and a method that does the work.',
        code: `class LinearModel:
    def __init__(self, w, b):
        self.w = w
        self.b = b

    def forward(self, x):
        return self.w * x + self.b

model = LinearModel(w=2.0, b=1.0)
print(model.forward(3.0))   # 7.0`,
        output: '7.0',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting `self` as the first parameter of a method',
        fix: 'Every instance method takes `self` first. Omitting it causes a TypeError about arguments.',
        bad: 'def forward(x):\n    return self.w * x',
        good: 'def forward(self, x):\n    return self.w * x',
      },
      {
        mistake: 'Mutating a default argument (e.g. `def f(x, items=[])`)',
        fix: 'Default mutable arguments are shared across calls. Use `None` and create inside.',
        bad: 'def add(x, items=[]):\n    items.append(x); return items',
        good: 'def add(x, items=None):\n    items = items or []\n    items.append(x); return items',
      },
    ],
    expertTips: [
      {
        tip: 'Read PyTorch source when an API confuses you.',
        why: 'nn.Module and the optimizers are surprisingly readable Python. Reading the actual class clears up most "what does this argument do?" questions faster than searching.',
        when: 'Whenever a docstring is ambiguous and you have 5 minutes.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: [],
    nextLessonId: 'l0-2',
  },
  {
    id: 'l0-2',
    title: 'NumPy Basics',
    slug: 'numpy-basics',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'NumPy arrays are the direct ancestor of PyTorch tensors. Learn array creation, shapes, dtypes, indexing, and broadcasting here and most of it transfers verbatim.',
    objectives: [
      'Create arrays and inspect .shape and .dtype',
      'Index, slice, and reshape arrays',
      'Understand vectorized operations vs Python loops',
      'See how broadcasting combines arrays of different shapes',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r50'],
    nextLessonId: 'l0-3',
  },
  {
    id: 'l0-3',
    title: 'Linear Algebra Essentials',
    slug: 'linear-algebra-essentials',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 40,
    summary:
      'Vectors, matrices, dot products, and matrix multiplication — the operations that define how data flows through a neural network layer.',
    objectives: [
      'Interpret a vector and a matrix geometrically and as data',
      'Compute dot products and matrix multiplication, and predict output shapes',
      'Connect "a linear layer" to the matrix multiply y = xWᵀ + b',
      'Reason about which dimensions must match for a matmul to be valid',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r52', 'r33'],
    nextLessonId: 'l0-4',
  },
  {
    id: 'l0-4',
    title: 'Calculus Intuition for Gradients',
    slug: 'calculus-intuition-for-gradients',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 40,
    summary:
      'You do not need to compute derivatives by hand — autograd does that. But you do need the intuition: a gradient points uphill, and training walks downhill.',
    objectives: [
      'Explain a derivative as "how much the output changes when the input nudges"',
      'Describe the gradient as the vector of partial derivatives',
      'Explain why gradient descent subtracts the gradient times a learning rate',
      'Connect the chain rule to backpropagation through layers',
    ],
    body: [
      {
        kind: 'text',
        md: 'Training a neural network is an optimization problem: find the parameters that make a **loss** as small as possible. Calculus gives us the tool to do this without guessing — the gradient.',
      },
      { kind: 'heading', text: 'A derivative is a slope' },
      {
        kind: 'text',
        md: 'The derivative of a function at a point answers: *if I nudge the input a tiny bit, how much does the output change, and in which direction?* A positive slope means the output rises as the input rises; a negative slope means it falls.',
      },
      {
        kind: 'visual',
        title: 'Gradient descent on a 1-D loss',
        ascii: `loss
 |        .                      .
 |          .                  .
 |            .   step  ↓    .
 |              .   ←——   .
 |                . . . .
 |                  ★ minimum
 +-------------------------------- weight
        we move OPPOSITE the slope`,
        caption: 'The slope tells us which way is downhill. We step against it, scaled by the learning rate.',
      },
      { kind: 'heading', text: 'The gradient generalizes the slope' },
      {
        kind: 'text',
        md: 'With many parameters, the **gradient** is the vector of partial derivatives — one slope per parameter. It points in the direction of *steepest increase* of the loss. To reduce the loss we step in the opposite direction:',
      },
      {
        kind: 'code',
        lang: 'text',
        code: `new_weight = old_weight - learning_rate * gradient`,
        caption: 'This single line is the heart of every optimizer.',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'The chain rule = backpropagation',
        md: 'A network is functions composed of functions. The **chain rule** says the derivative of a composition is the product of the inner derivatives. Backpropagation is just the chain rule applied efficiently, layer by layer, from the loss backward to every parameter.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Autograd computes the slope for you',
        code: `import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2                 # y = x^2, so dy/dx = 2x = 6 at x=3
y.backward()               # ask autograd for the gradient
print(x.grad)              # tensor(6.)`,
        output: 'tensor(6.)',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Thinking you must derive gradients by hand to use PyTorch',
        fix: 'Autograd computes exact gradients automatically. You only need the intuition of which way is downhill.',
      },
    ],
    expertTips: [
      {
        tip: 'When loss explodes, suspect the learning rate before the math.',
        why: 'Too large a learning rate overshoots the minimum and diverges. It is the single most common cause of NaN loss, and it is a one-number fix.',
        when: 'First thing to try when training is unstable.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r51', 'r33'],
    nextLessonId: 'l0-5',
  },
  {
    id: 'l0-5',
    title: 'Probability Basics',
    slug: 'probability-basics',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 30,
    summary:
      'Distributions, expectation, and likelihood — the language classification models speak when they output probabilities and we score them with cross-entropy.',
    objectives: [
      'Read a probability distribution over classes (a softmax output)',
      'Understand expectation and why we average a loss over a batch',
      'Connect maximizing likelihood to minimizing cross-entropy loss',
      'Explain what a "logit" is versus a probability',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r33'],
    nextLessonId: 'l0-6',
  },
  {
    id: 'l0-6',
    title: 'Machine Learning Basics',
    slug: 'machine-learning-basics',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 35,
    summary:
      'Train/validation/test splits, features and labels, generalization, overfitting, and the supervised-learning loop that every PyTorch project instantiates.',
    objectives: [
      'Distinguish training, validation, and test sets and why each exists',
      'Define overfitting and underfitting in terms of the gap between train and val performance',
      'Describe the supervised learning loop: predict → measure loss → update',
      'Explain why we never tune on the test set',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r53'],
    nextLessonId: 'l0-7',
  },
  {
    id: 'l0-7',
    title: 'GPU and CUDA Basics',
    slug: 'gpu-and-cuda-basics',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Why GPUs accelerate deep learning, what CUDA is, and the mental model of moving data and models between CPU and GPU memory.',
    objectives: [
      'Explain why GPUs are fast for the matrix math in neural networks',
      'Understand that CPU and GPU have separate memory and data must be moved between them',
      'Know what CUDA is and how it relates to PyTorch',
      'Anticipate the "tensors on different devices" error before you hit it',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8', 'r54'],
    nextLessonId: 'l0-8',
  },
  {
    id: 'l0-8',
    title: 'Jupyter Notebooks and Python Environments',
    slug: 'jupyter-and-environments',
    level: 0,
    moduleId: 'm0',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    summary:
      'Notebooks, virtual environments, and free GPU runtimes like Google Colab — the practical tooling that keeps your experiments reproducible and your dependencies sane.',
    objectives: [
      'Run code in Jupyter/Colab cells and understand execution order',
      'Create an isolated environment (venv or conda) for a project',
      'Use Google Colab to get a free GPU with zero local setup',
      'Avoid the "works on my machine" trap with pinned dependencies',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r54'],
    nextLessonId: 'l1-1',
  },
]
