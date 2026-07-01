import type { Module } from '../types'


export const modules: Module[] = [
  {
    id: 'm0',
    title: 'Prerequisites',
    level: 0,
    description:
      'The Python, math, and tooling foundation you need before touching PyTorch. Skip the lessons you already know, but make sure shapes, gradients, and environments feel comfortable.',
    prerequisites: [],
    lessonIds: ['l0-1', 'l0-2', 'l0-3', 'l0-4', 'l0-5', 'l0-6', 'l0-7', 'l0-8'],
    estimatedHours: 8,
    projectIds: [],
    topics: ['prerequisites', 'math'],
  },
  {
    id: 'm1',
    title: 'PyTorch Fundamentals',
    level: 1,
    description:
      'Tensors are the atom of everything in PyTorch. Master creating, shaping, indexing, and operating on them — then meet autograd, the engine that powers all training.',
    prerequisites: ['m0'],
    lessonIds: [
      'l1-1', 'l1-2', 'l1-3', 'l1-4', 'l1-5', 'l1-6', 'l1-7',
      'l1-8', 'l1-9', 'l1-10', 'l1-11', 'l1-12', 'l1-13',
    ],
    estimatedHours: 10,
    projectIds: ['p1'],
    topics: ['tensors', 'autograd'],
  },
  {
    id: 'm2',
    title: 'Building Neural Networks',
    level: 2,
    description:
      'Assemble layers into models with torch.nn, then write the training and evaluation loops by hand so you understand every line before frameworks hide them.',
    prerequisites: ['m1'],
    lessonIds: [
      'l2-1', 'l2-2', 'l2-3', 'l2-4', 'l2-5', 'l2-6', 'l2-7', 'l2-8',
      'l2-9', 'l2-10', 'l2-11', 'l2-12', 'l2-13', 'l2-14', 'l2-15',
    ],
    estimatedHours: 12,
    projectIds: ['p2'],
    topics: ['neural-networks', 'training', 'data'],
  },
  {
    id: 'm3',
    title: 'Practical Deep Learning',
    level: 3,
    description:
      'Turn a working loop into a reliable workflow: augmentation, transfer learning, scheduling, checkpointing, experiment tracking, and taming unstable training.',
    prerequisites: ['m2'],
    lessonIds: ['l3-1', 'l3-2', 'l3-3', 'l3-4', 'l3-5', 'l3-6', 'l3-7'],
    estimatedHours: 12,
    projectIds: ['p3', 'p6'],
    topics: ['training', 'computer-vision', 'mlops'],
  },
  {
    id: 'm4',
    title: 'Computer Vision',
    level: 4,
    description:
      'Convolutions from first principles, modern CNN architectures, transfer learning with torchvision, and how to evaluate and interpret vision models.',
    prerequisites: ['m3'],
    lessonIds: ['l4-1', 'l4-2', 'l4-3', 'l4-4', 'l4-5', 'l4-6', 'l4-7'],
    estimatedHours: 12,
    projectIds: ['p3', 'p4'],
    topics: ['computer-vision', 'neural-networks'],
  },
  {
    id: 'm5',
    title: 'NLP and Sequence Models',
    level: 5,
    description:
      'From tokenization and embeddings through RNNs to attention and transformers — building the sequence models that power modern language AI.',
    prerequisites: ['m3'],
    lessonIds: ['l5-1', 'l5-2', 'l5-3', 'l5-4', 'l5-5', 'l5-6', 'l5-7', 'l5-8', 'l5-9'],
    estimatedHours: 14,
    projectIds: ['p5', 'p8'],
    topics: ['nlp', 'transformers', 'neural-networks'],
  },
  {
    id: 'm6',
    title: 'Advanced PyTorch Internals',
    level: 6,
    description:
      'Look under the hood: autograd internals, custom functions, hooks, state management, memory, profiling, and the PyTorch 2 compiler stack.',
    prerequisites: ['m2'],
    lessonIds: ['l6-1', 'l6-2', 'l6-3', 'l6-4', 'l6-5', 'l6-6', 'l6-7', 'l6-8', 'l6-9', 'l6-10'],
    estimatedHours: 14,
    projectIds: ['p7'],
    topics: ['internals', 'autograd', 'performance'],
  },
  {
    id: 'm7',
    title: 'Scaling and Performance',
    level: 7,
    description:
      'Train bigger and faster: mixed precision, gradient accumulation, DDP and FSDP, activation checkpointing, and inference-time optimization.',
    prerequisites: ['m6'],
    lessonIds: ['l7-1', 'l7-2', 'l7-3', 'l7-4', 'l7-5', 'l7-6', 'l7-7', 'l7-8', 'l7-9', 'l7-10'],
    estimatedHours: 14,
    projectIds: ['p7'],
    topics: ['performance', 'distributed'],
  },
  {
    id: 'm8',
    title: 'Deployment and Production',
    level: 8,
    description:
      'Ship models reliably: export formats, ONNX, serving with TorchServe and FastAPI, versioning, monitoring, testing, packaging, and responsible AI.',
    prerequisites: ['m3'],
    lessonIds: ['l8-1', 'l8-2', 'l8-3', 'l8-4', 'l8-5', 'l8-6', 'l8-7', 'l8-8', 'l8-9'],
    estimatedHours: 12,
    projectIds: ['p9', 'p10'],
    topics: ['deployment', 'mlops'],
  },
  {
    id: 'm9',
    title: 'Capstone Projects',
    level: 9,
    description:
      'Put it all together. Guided and open-ended projects that take you from a blank notebook to a trained, evaluated, and served model.',
    prerequisites: ['m2'],
    lessonIds: ['l9-1', 'l9-2', 'l9-3', 'l9-4', 'l9-5'],
    estimatedHours: 20,
    projectIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'],
    topics: ['projects'],
  },
]
