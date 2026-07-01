import type { Lesson } from '../../types'


export const m4Lessons: Lesson[] = [
  {
    id: 'l4-1',
    title: 'CNNs from Scratch: Convolution, Stride, Padding, Pooling',
    slug: 'cnns-from-scratch',
    level: 4,
    moduleId: 'm4',
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    summary:
      'A convolution slides a small kernel across an image, reusing the same weights everywhere. That weight sharing plus local connectivity is what makes CNNs efficient at vision. This lesson covers convolution, stride, padding, the output-size formula, and pooling.',
    objectives: [
      'Explain convolution as a sliding kernel with shared weights and a local receptive field',
      'Apply the output-size formula (W - K + 2P)/S + 1 to predict feature-map shapes',
      'Choose stride and padding to control output size (e.g. "same" padding)',
      'Use nn.Conv2d and pooling, and read the shape at every layer',
    ],
    body: [
      {
        kind: 'text',
        md: 'A fully-connected layer connects every input pixel to every output unit. For a 224×224 RGB image that is ~150k inputs per unit — wasteful, because a pixel in the top-left rarely needs its own weight to a pixel in the bottom-right. A **convolution** exploits two facts about images: features are **local** (an edge is defined by nearby pixels) and **translation-invariant** (an edge looks the same anywhere). So we learn one small **kernel** and slide it across the whole image.',
      },
      { kind: 'heading', text: 'What a convolution actually does' },
      {
        kind: 'text',
        md: 'A kernel is a small grid of weights (say 3×3). You place it over a patch of the image, multiply element-wise, sum the results into one output number, then slide the kernel over by `stride` pixels and repeat. The **same** kernel weights are reused at every position — that is **weight sharing**, and it is why a conv layer has so few parameters. Each output pixel "sees" only the small patch under the kernel: its **local receptive field**.',
      },
      {
        kind: 'visual',
        title: 'A 3×3 kernel sliding over a 5×5 input (stride 1)',
        ascii: `input 5x5            kernel 3x3
┌─┬─┬─┬─┬─┐          ┌─┬─┬─┐
│▓│▓│▓│ │ │          │w│w│w│
├─┼─┼─┼─┼─┤          ├─┼─┼─┤
│▓│▓│▓│ │ │   ☉ →    │w│w│w│
├─┼─┼─┼─┼─┤          ├─┼─┼─┤
│▓│▓│▓│ │ │          │w│w│w│
├─┼─┼─┼─┼─┤          └─┴─┴─┘
│ │ │ │ │ │
├─┼─┼─┼─┼─┤   ▓ = patch under kernel now
│ │ │ │ │ │   sum(patch * kernel) -> 1 output px
└─┴─┴─┴─┴─┘   slide right by stride, repeat`,
        caption: 'Same 9 weights reused at every position. Output here is 3×3.',
      },
      { kind: 'heading', text: 'Stride and padding' },
      {
        kind: 'text',
        md: '**Stride** is how far the kernel jumps each step. Stride 1 visits every position; stride 2 skips every other one, roughly halving the output size. **Padding** adds a border of zeros around the input so the kernel can sit centered on edge pixels — without it, every conv shrinks the feature map and corners get under-sampled.',
      },
      { kind: 'heading', text: 'The output-size formula' },
      {
        kind: 'text',
        md: 'For an input of width `W`, kernel size `K`, padding `P`, and stride `S`, the output width is:\n\n`out = (W - K + 2P) / S + 1` (floor the division).\n\nHeight works the same way. Memorize this — it answers "what shape comes out of this layer?" without running anything. A common recipe for **"same" output size** (with stride 1) is `K=3, P=1`, which gives `(W - 3 + 2)/1 + 1 = W`.',
      },
      {
        kind: 'visual',
        title: 'Output-size formula worked out',
        ascii: `out = floor((W - K + 2P) / S) + 1

W=32, K=3, P=1, S=1  -> (32-3+2)/1 + 1 = 32  (same)
W=32, K=3, P=0, S=1  -> (32-3+0)/1 + 1 = 30  (shrinks)
W=32, K=3, P=1, S=2  -> (32-3+2)/2 + 1 = 16  (halved)
W=28, K=5, P=2, S=1  -> (28-5+4)/1 + 1 = 28  (same)`,
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'nn.Conv2d with a shape walkthrough',
        code: `import torch
import torch.nn as nn

# Input: a batch of 8 RGB images, 32x32
x = torch.randn(8, 3, 32, 32)   # (N, C_in, H, W)

# 16 filters, 3x3 kernel, padding 1 -> "same" spatial size
conv = nn.Conv2d(in_channels=3, out_channels=16,
                 kernel_size=3, stride=1, padding=1)

out = conv(x)
print(out.shape)                 # (8, 16, 32, 32)

# Each of the 16 output channels has its own 3x3x3 kernel + 1 bias
print(conv.weight.shape)         # (16, 3, 3, 3)
print(conv.bias.shape)           # (16,)

# Stride 2 halves H and W
conv2 = nn.Conv2d(16, 32, kernel_size=3, stride=2, padding=1)
print(conv2(out).shape)          # (8, 32, 16, 16)`,
        output:
          'torch.Size([8, 16, 32, 32])\ntorch.Size([16, 3, 3, 3])\ntorch.Size([16])\ntorch.Size([8, 32, 16, 16])',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'in_channels must match the incoming tensor',
        md: 'The first conv on an RGB image has `in_channels=3`. The next conv\'s `in_channels` must equal the previous layer\'s `out_channels` (16 above). Mismatches here are the most common shape error when building a CNN by hand.',
      },
      { kind: 'heading', text: 'Pooling: downsample, summarize' },
      {
        kind: 'text',
        md: 'Pooling shrinks the spatial dimensions to make the network cheaper and to build a little translation tolerance. **Max pooling** takes the largest value in each window (keeps the strongest activation); **average pooling** takes the mean. A 2×2 max-pool with stride 2 halves height and width and has **no learnable parameters**.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Max pooling halves the spatial size',
        code: `import torch
import torch.nn as nn

x = torch.randn(8, 16, 32, 32)
pool = nn.MaxPool2d(kernel_size=2, stride=2)
print(pool(x).shape)             # (8, 16, 16, 16)

# Adaptive pooling forces a target output size regardless of input —
# handy right before a classifier head:
gap = nn.AdaptiveAvgPool2d((1, 1))
print(gap(x).shape)              # (8, 16, 1, 1)`,
        output: 'torch.Size([8, 16, 16, 16])\ntorch.Size([8, 16, 1, 1])',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'The classic CNN rhythm',
        md: 'A standard block is **Conv → activation (ReLU) → optionally Pool**, stacked several times: channels grow (3 → 16 → 32 → 64) while H and W shrink. Then flatten or global-average-pool and finish with a linear classifier. Channels-up, resolution-down.',
      },
    ],
    codeExamples: [
      {
        title: 'A small CNN block with shapes annotated',
        explanation:
          'Two conv-pool blocks turn a 1×28×28 MNIST image into a flat feature vector, which a linear head maps to 10 class scores. Note how each layer\'s in_channels matches the previous out_channels, and how pooling halves the spatial size each time.',
        code: `import torch
import torch.nn as nn

class SmallCNN(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 16, 3, padding=1),  # (N,16,28,28)
            nn.ReLU(),
            nn.MaxPool2d(2),                 # (N,16,14,14)
            nn.Conv2d(16, 32, 3, padding=1), # (N,32,14,14)
            nn.ReLU(),
            nn.MaxPool2d(2),                 # (N,32, 7, 7)
        )
        self.classifier = nn.Linear(32 * 7 * 7, num_classes)

    def forward(self, x):
        x = self.features(x)
        x = torch.flatten(x, 1)              # (N, 32*7*7)
        return self.classifier(x)

model = SmallCNN()
out = model(torch.randn(4, 1, 28, 28))
print(out.shape)                             # (4, 10)`,
        output: 'torch.Size([4, 10])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Hardcoding the flattened size wrong before the Linear layer',
        fix: 'Compute it from the output-size formula, or print the shape after the conv stack once. For SmallCNN above, 32 channels × 7 × 7 = 1568.',
        bad: 'self.classifier = nn.Linear(32 * 28 * 28, 10)  # forgot the two poolings',
        good: 'self.classifier = nn.Linear(32 * 7 * 7, 10)    # 28 -> 14 -> 7',
      },
      {
        mistake: 'Passing a single image without a batch dimension to a Conv2d',
        fix: 'Conv2d expects (N, C, H, W). A lone (C, H, W) image needs unsqueeze(0).',
        bad: 'model(img)                 # img.shape == (1, 28, 28) -> error',
        good: 'model(img.unsqueeze(0))    # (1, 1, 28, 28)',
      },
    ],
    expertTips: [
      {
        tip: 'Reach for AdaptiveAvgPool2d before the classifier instead of hardcoding spatial dims.',
        why: 'It forces a fixed output size regardless of input resolution, so your model accepts varying image sizes and you never have to recompute the flatten dimension by hand.',
        when: 'Any time input image size might vary, or you want a clean global-average-pool head.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r38', 'r31'],
    nextLessonId: 'l4-2',
  },
  {
    id: 'l4-2',
    title: 'Building and Training a CNN',
    slug: 'building-training-a-cnn',
    level: 4,
    moduleId: 'm4',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'Assemble the conv blocks from the previous lesson into a full classifier and train it on a real dataset (CIFAR-10), reusing the training-loop pattern from earlier modules.',
    objectives: [
      'Compose conv, activation, and pooling layers into a complete classification model',
      'Load CIFAR-10 with torchvision and normalize it correctly',
      'Train the CNN with a standard loop, optimizer, and CrossEntropyLoss',
      'Track training and validation accuracy to spot overfitting',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r13', 'r38'],
    nextLessonId: 'l4-3',
  },
  {
    id: 'l4-3',
    title: 'ResNet-Style Architectures and torchvision Transfer Learning',
    slug: 'resnet-and-transfer-learning',
    level: 4,
    moduleId: 'm4',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    summary:
      'Residual (skip) connections let networks go very deep without their gradients vanishing. torchvision ships pretrained ResNets you can adapt to your own task in a few lines using the modern weights= API.',
    objectives: [
      'Explain a residual block and why skip connections ease training deep nets',
      'Load a pretrained ResNet from torchvision with the modern weights= API',
      'Replace the final layer to fit your number of classes',
      'Choose between feature extraction (freeze backbone) and fine-tuning',
    ],
    body: [
      {
        kind: 'text',
        md: 'Stacking more layers should make a network strictly more expressive — yet in practice very deep plain CNNs trained *worse* than shallower ones. The problem was optimization: gradients had to flow back through dozens of layers, shrinking at each step (**vanishing gradients**), so early layers barely learned. **ResNet** fixed this with a tiny structural change that became one of the most important ideas in deep learning.',
      },
      { kind: 'heading', text: 'The residual (skip) connection' },
      {
        kind: 'text',
        md: 'Instead of asking a block to learn a full transformation `H(x)`, a residual block learns only the **change** `F(x)`, then adds the input back: `output = F(x) + x`. The `+ x` is the **skip connection** (or shortcut). If the best thing a block can do is nothing, it just learns `F(x) ≈ 0` — the identity is free. Crucially, the skip gives gradients a direct path backward, so they no longer vanish through deep stacks.',
      },
      {
        kind: 'visual',
        title: 'A residual block',
        ascii: `        x ───────────────┐  (identity shortcut)
        │                  │
        ▼                  │
   ┌─────────┐             │
   │ conv 3x3│             │
   │  BN, ReLU│            │
   │ conv 3x3│             │
   │   BN     │            │
   └─────────┘             │
        │  F(x)            │
        ▼                  │
       (+) ◄───────────────┘
        │
        ▼  ReLU
   output = F(x) + x`,
        caption: 'The kernel learns F(x); the shortcut carries x forward unchanged.',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'Why the gradient does not vanish',
        md: 'Because `output = F(x) + x`, the gradient w.r.t. `x` is `(dF/dx) + 1`. That `+ 1` term means gradient always flows straight through the shortcut, even if `dF/dx` is tiny. This is the whole trick behind training 50-, 101-, and 152-layer networks.',
      },
      { kind: 'heading', text: 'Transfer learning with torchvision' },
      {
        kind: 'text',
        md: 'You rarely need to train a ResNet from scratch. torchvision ships models pretrained on ImageNet; their early layers already detect edges, textures, and shapes that transfer to almost any vision task. **Transfer learning** means starting from those weights and adapting the model to your data — far faster and more accurate than random initialization, especially with a small dataset.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Load a pretrained ResNet-18 (modern weights= API)',
        code: `import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

# Modern API: pass a weights enum, NOT pretrained=True (deprecated)
weights = ResNet18_Weights.DEFAULT
model = resnet18(weights=weights)

# The matching preprocessing comes bundled with the weights:
preprocess = weights.transforms()   # resize, center-crop, normalize

print(model.fc)   # the original 1000-class ImageNet head`,
        output: 'Linear(in_features=512, out_features=1000, bias=True)',
      },
      {
        kind: 'text',
        md: 'The pretrained model ends in a `fc` (fully-connected) layer with 1000 outputs for ImageNet. For your own task you replace it with a fresh `Linear` that has *your* number of classes. The new layer starts with random weights and is what you train.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Two strategies: feature extraction vs fine-tuning',
        code: `import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

num_classes = 10
model = resnet18(weights=ResNet18_Weights.DEFAULT)

# --- Strategy A: feature extraction (freeze the backbone) ---
for param in model.parameters():
    param.requires_grad = False           # freeze everything
model.fc = nn.Linear(model.fc.in_features, num_classes)
# Only model.fc.parameters() now require grad -> train just the head.

# --- Strategy B: fine-tuning (train everything, small LR) ---
# model = resnet18(weights=ResNet18_Weights.DEFAULT)
# model.fc = nn.Linear(model.fc.in_features, num_classes)
# all params trainable; use a small learning rate like 1e-4.

# Pass only the trainable params to the optimizer:
import torch
params = [p for p in model.parameters() if p.requires_grad]
optimizer = torch.optim.Adam(params, lr=1e-3)
print(sum(p.numel() for p in params), "trainable params")`,
        output: '5130 trainable params',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Which strategy?',
        md: '**Feature extraction** (freeze backbone, train only the new head) is fast and works well when your data resembles ImageNet or is small. **Fine-tuning** (unfreeze, small learning rate) squeezes out more accuracy when you have more data or a domain shift. Start with feature extraction; fine-tune if you need more.',
      },
    ],
    codeExamples: [
      {
        title: 'Always use the weights bundled transforms for inference',
        explanation:
          'A pretrained model only behaves well if you preprocess inputs the same way its training data was preprocessed (the right resize, crop, and normalization stats). The weights enum carries the exact transform, so you never have to copy magic numbers.',
        code: `import torch
from torchvision.models import resnet18, ResNet18_Weights
from PIL import Image

weights = ResNet18_Weights.DEFAULT
model = resnet18(weights=weights).eval()
preprocess = weights.transforms()

img = Image.open("dog.jpg").convert("RGB")
x = preprocess(img).unsqueeze(0)          # (1, 3, 224, 224)

with torch.inference_mode():
    logits = model(x)
    pred = logits.argmax(1).item()

print(weights.meta["categories"][pred])`,
        output: 'Labrador retriever',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using the deprecated pretrained=True argument',
        fix: 'Pass a weights enum instead. pretrained=True still works but is deprecated and gives no choice of weight version or bundled transforms.',
        bad: 'model = resnet18(pretrained=True)',
        good: 'model = resnet18(weights=ResNet18_Weights.DEFAULT)',
      },
      {
        mistake: 'Forgetting to replace the final layer for your number of classes',
        fix: 'The pretrained fc outputs 1000 (ImageNet) classes. Swap in a new Linear with in_features=model.fc.in_features and out_features=your classes.',
        bad: 'model = resnet18(weights=...)  # then train on 10-class data -> wrong output size',
        good: 'model.fc = nn.Linear(model.fc.in_features, 10)',
      },
    ],
    expertTips: [
      {
        tip: 'When freezing the backbone, give the optimizer only the parameters that require grad.',
        why: 'Passing frozen parameters wastes nothing if requires_grad is False, but filtering keeps the optimizer state small and makes your intent explicit. It also avoids surprises if a later edit accidentally unfreezes something.',
        when: 'Feature-extraction transfer learning.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r12', 'r14'],
    nextLessonId: 'l4-4',
  },
  {
    id: 'l4-4',
    title: 'Object Detection and Segmentation Overview',
    slug: 'detection-segmentation-overview',
    level: 4,
    moduleId: 'm4',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Beyond "what is in this image?": detection locates objects with bounding boxes, and segmentation labels every pixel. A tour of the task definitions, common architectures, and the torchvision models that implement them.',
    objectives: [
      'Distinguish classification, detection, semantic segmentation, and instance segmentation',
      'Understand bounding boxes, IoU, and the role of anchors/proposals',
      'Name representative model families (Faster R-CNN, Mask R-CNN, one-stage detectors)',
      'Load a pretrained detection model from torchvision and read its outputs',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r14'],
    nextLessonId: 'l4-5',
  },
  {
    id: 'l4-5',
    title: 'Vision Transformers Overview',
    slug: 'vision-transformers-overview',
    level: 4,
    moduleId: 'm4',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Vision Transformers (ViT) split an image into patches, treat each patch as a token, and apply the same transformer machinery used in NLP. A conceptual overview of how attention competes with convolution for vision.',
    objectives: [
      'Explain image patchification and the patch-embedding + position-embedding setup',
      'Contrast the inductive biases of CNNs (locality) and ViTs (global attention)',
      'Understand the role of the [CLS] token and large-scale pretraining for ViTs',
      'Know when a ViT is a sensible choice versus a CNN',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r43'],
    nextLessonId: 'l4-6',
  },
  {
    id: 'l4-6',
    title: 'Custom Image Datasets and Practical Augmentation',
    slug: 'custom-datasets-augmentation',
    level: 4,
    moduleId: 'm4',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Wrap your own images in a Dataset, wire it to a DataLoader, and apply data augmentation (flips, crops, color jitter) to fight overfitting — with the crucial train-vs-eval transform distinction.',
    objectives: [
      'Write a custom Dataset that loads images and labels from disk',
      'Compose torchvision transforms and apply them in the Dataset',
      'Use augmentation on the training set but only deterministic transforms at eval',
      'Normalize inputs with the right mean/std for your model',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r14', 'r10'],
    nextLessonId: 'l4-7',
  },
  {
    id: 'l4-7',
    title: 'Vision Evaluation: Confusion Matrix, Precision/Recall/F1, Grad-CAM',
    slug: 'vision-evaluation-gradcam',
    level: 4,
    moduleId: 'm4',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Accuracy alone hides where a classifier fails. Read a confusion matrix, compute precision/recall/F1 per class, and use Grad-CAM to see which pixels drove a prediction.',
    objectives: [
      'Build and interpret a confusion matrix for multi-class classification',
      'Compute precision, recall, and F1, and explain when each matters',
      'Understand why accuracy misleads on imbalanced data',
      'Use Grad-CAM to visualize which regions a CNN attended to',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r38'],
    nextLessonId: 'l5-1',
  },
]
