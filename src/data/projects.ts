import type { Project } from '../types'

export const projects: Project[] = [
  {
    id: 'p1',
    title: 'Neural Network from Scratch (Autograd)',
    difficulty: 'beginner',
    level: 1,
    useCase:
      'Understand what every deep-learning framework does under the hood by training a tiny network on toy data with nothing but tensors and autograd.',
    description:
      'Build a 2-layer MLP that fits a synthetic dataset (e.g. a noisy sine wave or a two-class spiral). You will define the forward pass by hand using tensor ops, let autograd compute gradients, and write your own training loop with manual parameter updates before graduating to torch.optim. The goal is intuition, not accuracy: by the end you should be able to explain forward pass, loss, backward, and gradient descent without any magic.',
    concepts: [
      'tensors and requires_grad',
      'autograd and the backward pass',
      'manual gradient descent',
      'mean squared error / loss functions',
      'the canonical training loop',
    ],
    dataset:
      'Synthetic toy data generated in-code (e.g. y = sin(x) + noise, or sklearn-style two-moons recreated with torch). No download needed.',
    steps: [
      {
        title: 'Generate toy data',
        detail:
          'Create x with torch.linspace and y = torch.sin(x) plus small Gaussian noise. Reshape to (N, 1). Print x.shape and y.shape so you internalize that everything is a 2D tensor.',
      },
      {
        title: 'Initialize parameters by hand',
        detail:
          'Create weight and bias tensors for two layers with torch.randn(..., requires_grad=True). Use a small hidden size (e.g. 16). These leaf tensors are what autograd will track.',
      },
      {
        title: 'Write the forward pass',
        detail:
          'Compute h = torch.tanh(x @ W1 + b1) then out = h @ W2 + b2. No nn.Module yet — just tensor ops so you see exactly which math produces the prediction.',
      },
      {
        title: 'Compute the loss',
        detail:
          'Use loss = ((out - y) ** 2).mean() for MSE. Confirm loss is a scalar tensor (loss.shape is torch.Size([])).',
      },
      {
        title: 'Backward and manual update',
        detail:
          'Call loss.backward(), then inside torch.no_grad() update each param: p -= lr * p.grad. Critically, zero the grads afterward with p.grad.zero_() or they accumulate.',
      },
      {
        title: 'Loop and watch loss fall',
        detail:
          'Wrap steps 3–5 in a for-loop for ~1000 iterations, printing loss every 100 steps. The loss should decrease monotonically-ish toward a small value.',
      },
      {
        title: 'Refactor to torch.optim',
        detail:
          'Once it works, replace the manual update with an optim.SGD or optim.Adam optimizer and optimizer.zero_grad() / optimizer.step(). Confirm you get the same behavior with less code.',
      },
    ],
    starterCode: `import torch

torch.manual_seed(0)

# 1. Toy data: noisy sine wave
N = 256
x = torch.linspace(-3, 3, N).unsqueeze(1)          # (N, 1)
y = torch.sin(x) + 0.1 * torch.randn(N, 1)         # (N, 1)

# 2. Parameters (leaf tensors autograd will track)
hidden = 16
W1 = torch.randn(1, hidden, requires_grad=True)
b1 = torch.zeros(hidden, requires_grad=True)
W2 = torch.randn(hidden, 1, requires_grad=True)
b2 = torch.zeros(1, requires_grad=True)
params = [W1, b1, W2, b2]

lr = 0.05
for step in range(1000):
    # 3. Forward pass (pure tensor ops)
    h = torch.tanh(x @ W1 + b1)
    out = h @ W2 + b2

    # 4. Loss
    loss = ((out - y) ** 2).mean()

    # 5. Backward + manual gradient descent
    loss.backward()
    with torch.no_grad():
        for p in params:
            p -= lr * p.grad
            p.grad.zero_()        # CRITICAL: grads accumulate otherwise

    if step % 100 == 0:
        print(f"step {step:4d}  loss {loss.item():.4f}")

# TODO: refactor the update block to torch.optim.Adam(params, lr=1e-2)
`,
    expectedResult:
      'A printed loss curve that drops from ~0.6 toward ~0.01, and a model whose predictions trace the sine wave. You should be able to articulate exactly what backward() computed and why zeroing grads matters.',
    evaluation: [
      'Loss decreases steadily over training and ends well below its starting value.',
      'You can explain why each parameter needs requires_grad=True.',
      'You correctly zero gradients each step (removing the zero causes loss to blow up).',
      'The torch.optim refactor produces equivalent results with no manual grad bookkeeping.',
    ],
    extensions: [
      'Swap the toy target for a 2-class spiral and add a sigmoid + BCE loss.',
      'Add a third layer and observe whether deeper helps on this tiny problem.',
      'Plot predictions vs targets with matplotlib to see the fit visually.',
      'Replace the hand-written params with nn.Sequential and compare line counts.',
    ],
    reflection: [
      'What would happen to the gradients if you forgot to zero them, and why?',
      'Why must the parameter update happen inside torch.no_grad()?',
      'Where, conceptually, did torch.optim.Adam hide the work you were doing by hand?',
    ],
    resourceIds: ['r34', 'r35'],
    guided: true,
  },
  {
    id: 'p2',
    title: 'MNIST Digit Classifier',
    difficulty: 'beginner',
    level: 2,
    useCase:
      'The "hello world" of deep learning: classify handwritten digits, the same task behind early bank check and postal code readers.',
    description:
      'Train a simple feed-forward (or tiny CNN) classifier on the MNIST dataset to recognize digits 0–9. You will use torchvision datasets and DataLoader for batching, nn.Module to define the network, CrossEntropyLoss for multi-class classification, and a standard train/eval loop with accuracy reporting on a held-out test set. This project cements the full supervised-learning workflow end to end.',
    concepts: [
      'Dataset and DataLoader',
      'nn.Module and nn.Linear / nn.ReLU',
      'CrossEntropyLoss on raw logits',
      'train() vs eval() modes',
      'accuracy evaluation under no_grad',
    ],
    dataset:
      'MNIST via torchvision.datasets.MNIST (auto-downloads ~12MB). 60k train / 10k test grayscale 28x28 images.',
    steps: [
      {
        title: 'Load MNIST with transforms',
        detail:
          'Use torchvision.datasets.MNIST with transforms.ToTensor(). Wrap train and test sets in DataLoader with batch_size=64 and shuffle=True for training only.',
      },
      {
        title: 'Inspect a batch',
        detail:
          'Pull one batch and print images.shape (expect (64, 1, 28, 28)) and labels.shape. Confirming shapes early prevents hours of debugging later.',
      },
      {
        title: 'Define the model',
        detail:
          'Build a small nn.Module: flatten 28x28 to 784, then Linear(784,128) -> ReLU -> Linear(128,10). Output raw logits — no softmax.',
      },
      {
        title: 'Set up loss, optimizer, device',
        detail:
          'Use nn.CrossEntropyLoss() and optim.Adam(lr=1e-3). Pick device = "cuda" if available else "cpu" and move the model to it.',
      },
      {
        title: 'Write the training loop',
        detail:
          'For each epoch call model.train(), iterate batches, move data to device, zero grads, forward, loss, backward, step. Track running loss.',
      },
      {
        title: 'Evaluate accuracy',
        detail:
          'Call model.eval() and wrap evaluation in torch.no_grad(). Use logits.argmax(dim=1) to predict and compare against labels to compute test accuracy.',
      },
      {
        title: 'Train a few epochs and report',
        detail:
          'Run 3–5 epochs. You should comfortably exceed 97% test accuracy with this simple MLP.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

device = "cuda" if torch.cuda.is_available() else "cpu"

tfm = transforms.ToTensor()
train_ds = datasets.MNIST(root="data", train=True, download=True, transform=tfm)
test_ds = datasets.MNIST(root="data", train=False, download=True, transform=tfm)
train_dl = DataLoader(train_ds, batch_size=64, shuffle=True)
test_dl = DataLoader(test_ds, batch_size=256)

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Flatten(),
            nn.Linear(28 * 28, 128), nn.ReLU(),
            nn.Linear(128, 10),          # raw logits, no softmax
        )
    def forward(self, x):
        return self.net(x)

model = Net().to(device)
loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(5):
    model.train()
    for images, labels in train_dl:
        images, labels = images.to(device), labels.to(device)
        opt.zero_grad()
        logits = model(images)
        loss = loss_fn(logits, labels)
        loss.backward()
        opt.step()

    model.eval()
    correct = 0
    with torch.no_grad():
        for images, labels in test_dl:
            images, labels = images.to(device), labels.to(device)
            preds = model(images).argmax(dim=1)
            correct += (preds == labels).sum().item()
    print(f"epoch {epoch}  test acc {correct / len(test_ds):.4f}")
`,
    expectedResult:
      'After ~5 epochs the model reports >97% test accuracy. Printed per-epoch accuracy climbs and plateaus.',
    evaluation: [
      'Test accuracy exceeds 97%.',
      'Model uses CrossEntropyLoss on raw logits (no softmax layer).',
      'Evaluation uses model.eval() and torch.no_grad().',
      'All tensors and the model live on the same device.',
    ],
    extensions: [
      'Replace the MLP with a small CNN (Conv2d + MaxPool) and beat 99%.',
      'Add a normalization transform and measure the effect.',
      'Plot the misclassified digits to see where the model fails.',
      'Save the trained state_dict and reload it in a fresh script.',
    ],
    reflection: [
      'Why does CrossEntropyLoss expect raw logits rather than probabilities?',
      'What changes in the loop between train() and eval() mode?',
      'What would happen to test accuracy if you forgot shuffle=True on the train loader?',
    ],
    resourceIds: ['r2', 'r28'],
    guided: true,
  },
  {
    id: 'p3',
    title: 'CIFAR-10 Image Classifier (CNN)',
    difficulty: 'intermediate',
    level: 4,
    useCase:
      'Recognize objects (planes, cars, cats, dogs...) in small natural images — the core building block of any computer-vision pipeline.',
    description:
      'Build and train a convolutional neural network from scratch on CIFAR-10. You will design a stack of Conv2d / BatchNorm / ReLU / MaxPool blocks, add data augmentation to fight overfitting, use a learning-rate schedule, and track both training and validation accuracy. This is the project where you feel the difference between an MLP and a CNN on real images.',
    concepts: [
      'Conv2d, MaxPool2d, BatchNorm2d',
      'data augmentation (RandomCrop, RandomHorizontalFlip)',
      'normalization with dataset statistics',
      'overfitting and the train/val gap',
      'learning-rate scheduling',
    ],
    dataset:
      'CIFAR-10 via torchvision.datasets.CIFAR10 (auto-downloads ~170MB). 50k train / 10k test color 32x32 images, 10 classes.',
    steps: [
      {
        title: 'Load CIFAR-10 with augmentation',
        detail:
          'Use separate train/test transforms. Train: RandomCrop(32, padding=4) + RandomHorizontalFlip + ToTensor + Normalize. Test: just ToTensor + Normalize with the same mean/std.',
      },
      {
        title: 'Verify input shape',
        detail:
          'Pull a batch and assert images.shape == (B, 3, 32, 32). The 3 channels (RGB) vs MNIST 1 channel is the key difference for your first Conv2d.',
      },
      {
        title: 'Design the CNN',
        detail:
          'Stack 2–3 blocks of Conv2d -> BatchNorm2d -> ReLU -> MaxPool2d, doubling channels each block (32 -> 64 -> 128), then Flatten and Linear to 10 logits.',
      },
      {
        title: 'Set up training',
        detail:
          'CrossEntropyLoss + SGD(lr=0.1, momentum=0.9, weight_decay=5e-4) or Adam. Add a CosineAnnealingLR or StepLR scheduler stepped once per epoch.',
      },
      {
        title: 'Train and track both splits',
        detail:
          'For ~20–30 epochs record train and test accuracy each epoch. Watch the gap between them — a widening gap signals overfitting.',
      },
      {
        title: 'Step the scheduler',
        detail:
          'Call scheduler.step() at the end of each epoch (after the optimizer steps within the epoch). Print the current LR to confirm it decays.',
      },
      {
        title: 'Report final accuracy',
        detail:
          'A solid from-scratch CNN with augmentation reaches ~85–90% test accuracy on CIFAR-10.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

device = "cuda" if torch.cuda.is_available() else "cpu"
MEAN, STD = (0.4914, 0.4822, 0.4465), (0.247, 0.243, 0.261)

train_tfm = transforms.Compose([
    transforms.RandomCrop(32, padding=4),
    transforms.RandomHorizontalFlip(),
    transforms.ToTensor(),
    transforms.Normalize(MEAN, STD),
])
test_tfm = transforms.Compose([transforms.ToTensor(), transforms.Normalize(MEAN, STD)])

train_ds = datasets.CIFAR10("data", train=True, download=True, transform=train_tfm)
test_ds = datasets.CIFAR10("data", train=False, download=True, transform=test_tfm)
train_dl = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=2)
test_dl = DataLoader(test_ds, batch_size=256, num_workers=2)

def block(cin, cout):
    return nn.Sequential(
        nn.Conv2d(cin, cout, 3, padding=1), nn.BatchNorm2d(cout), nn.ReLU(),
        nn.MaxPool2d(2),
    )

model = nn.Sequential(
    block(3, 32), block(32, 64), block(64, 128),
    nn.Flatten(), nn.Linear(128 * 4 * 4, 10),
).to(device)

loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=30)

def accuracy(dl):
    model.eval()
    correct = 0
    with torch.no_grad():
        for x, y in dl:
            x, y = x.to(device), y.to(device)
            correct += (model(x).argmax(1) == y).sum().item()
    return correct / len(dl.dataset)

for epoch in range(30):
    model.train()
    for x, y in train_dl:
        x, y = x.to(device), y.to(device)
        opt.zero_grad()
        loss = loss_fn(model(x), y)
        loss.backward()
        opt.step()
    sched.step()
    print(f"epoch {epoch:2d}  lr {sched.get_last_lr()[0]:.4f}  test acc {accuracy(test_dl):.4f}")
`,
    expectedResult:
      'Test accuracy climbs to roughly 85–90% over ~30 epochs. The LR visibly decays each epoch and training accuracy stays close to (but above) test accuracy.',
    evaluation: [
      'Final test accuracy is in the 85–90% range.',
      'Train transforms include augmentation; test transforms do not.',
      'A scheduler is stepped once per epoch and the LR demonstrably decays.',
      'The train/test accuracy gap is monitored and discussed.',
    ],
    extensions: [
      'Add Dropout or more weight decay and measure the effect on the train/val gap.',
      'Implement a residual (skip) connection and compare to the plain stack.',
      'Try mixed-precision training with torch.amp to speed up each epoch.',
      'Visualize the first-layer Conv filters.',
    ],
    reflection: [
      'Why apply augmentation only to the training set and never the test set?',
      'How does BatchNorm behave differently in train() vs eval() mode?',
      'What does a large gap between train and test accuracy tell you, and how would you close it?',
    ],
    resourceIds: ['r13', 'r38'],
    guided: true,
  },
  {
    id: 'p4',
    title: 'Transfer Learning for a Custom Image Dataset',
    difficulty: 'intermediate',
    level: 4,
    useCase:
      'Get a high-accuracy image classifier on YOUR data (e.g. product photos, plant species, defect detection) with only a few hundred images by standing on the shoulders of a pretrained backbone.',
    description:
      'Use a pretrained ResNet from torchvision, freeze its convolutional backbone, and train only a new classification head on a small custom dataset organized as folders-per-class. You will learn the practical transfer-learning recipe: load pretrained weights, swap the final layer for your number of classes, use the model\'s own preprocessing transforms, and optionally unfreeze and fine-tune at a lower learning rate.',
    concepts: [
      'pretrained models and torchvision.models weights API',
      'freezing parameters (requires_grad=False)',
      'replacing the classification head',
      'ImageFolder for custom datasets',
      'fine-tuning vs feature extraction',
    ],
    dataset:
      'Any small custom image dataset arranged as data/train/<class>/*.jpg and data/val/<class>/*.jpg, loaded with torchvision.datasets.ImageFolder. Hymenoptera (ants vs bees) or Flowers are good free starters.',
    steps: [
      {
        title: 'Organize data as folders-per-class',
        detail:
          'Arrange images so ImageFolder can infer labels from directory names. Build the model\'s recommended transforms from weights.transforms() so preprocessing matches pretraining.',
      },
      {
        title: 'Load a pretrained backbone',
        detail:
          'Use models.resnet18(weights=ResNet18_Weights.DEFAULT). The weights enum gives you both the parameters and the exact preprocessing transform.',
      },
      {
        title: 'Freeze the backbone',
        detail:
          'Set requires_grad=False on all parameters so the convolutional features stay fixed and you only train the new head.',
      },
      {
        title: 'Replace the head',
        detail:
          'Swap model.fc for a new nn.Linear(in_features, num_classes). Its parameters default to requires_grad=True, so only they will update.',
      },
      {
        title: 'Train the head',
        detail:
          'Pass only the head parameters (or just rely on the frozen grads) to the optimizer. A few epochs at lr=1e-3 usually suffice for strong accuracy on small data.',
      },
      {
        title: 'Optionally fine-tune',
        detail:
          'Unfreeze the whole network and continue training at a much smaller LR (e.g. 1e-5) to squeeze out extra accuracy without catastrophic forgetting.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models
from torchvision.models import ResNet18_Weights

device = "cuda" if torch.cuda.is_available() else "cpu"

weights = ResNet18_Weights.DEFAULT
tfm = weights.transforms()          # exact preprocessing used at pretraining

train_ds = datasets.ImageFolder("data/train", transform=tfm)
val_ds = datasets.ImageFolder("data/val", transform=tfm)
train_dl = DataLoader(train_ds, batch_size=32, shuffle=True, num_workers=2)
val_dl = DataLoader(val_ds, batch_size=64, num_workers=2)
num_classes = len(train_ds.classes)

model = models.resnet18(weights=weights)
for p in model.parameters():        # freeze the backbone
    p.requires_grad = False
model.fc = nn.Linear(model.fc.in_features, num_classes)   # new trainable head
model = model.to(device)

loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.Adam(model.fc.parameters(), lr=1e-3)   # only head params

for epoch in range(5):
    model.train()
    for x, y in train_dl:
        x, y = x.to(device), y.to(device)
        opt.zero_grad()
        loss = loss_fn(model(x), y)
        loss.backward()
        opt.step()

    model.eval()
    correct = 0
    with torch.no_grad():
        for x, y in val_dl:
            x, y = x.to(device), y.to(device)
            correct += (model(x).argmax(1) == y).sum().item()
    print(f"epoch {epoch}  val acc {correct / len(val_ds):.4f}")
`,
    expectedResult:
      'With only a few hundred images and 5 epochs of head-only training, validation accuracy reaches the high 80s to 90s% — far beyond what training from scratch on such little data could achieve.',
    evaluation: [
      'Backbone parameters are frozen and only the new head trains initially.',
      'Preprocessing uses the pretrained weights\' own transforms.',
      'The final layer matches the dataset\'s number of classes.',
      'Optional fine-tuning uses a clearly smaller learning rate than head training.',
    ],
    extensions: [
      'Unfreeze the last residual block and fine-tune it together with the head.',
      'Swap ResNet18 for a larger backbone (ResNet50, EfficientNet) and compare.',
      'Add class-balanced sampling if your dataset is imbalanced.',
      'Export the final model and run inference on a single new image.',
    ],
    reflection: [
      'Why does transfer learning work so well on tiny datasets compared to training from scratch?',
      'What goes wrong if you fine-tune the whole network at the same high LR you used for the head?',
      'Why is it important to use the pretrained model\'s exact preprocessing transforms?',
    ],
    resourceIds: ['r12', 'r14'],
    guided: true,
  },
  {
    id: 'p5',
    title: 'Sentiment Analysis (Text Classifier)',
    difficulty: 'intermediate',
    level: 5,
    useCase:
      'Automatically judge whether a movie review, support ticket, or tweet is positive or negative — a foundational NLP task behind brand monitoring and feedback triage.',
    description:
      'Build a binary sentiment classifier on the IMDB movie-review dataset. You will tokenize text into integer ids, build a vocabulary, pad variable-length sequences into batches, embed tokens with nn.Embedding, and pool them (mean pooling or a small LSTM) into a sentence representation fed to a linear classifier. This project teaches the unique challenges of text: tokenization, padding, and variable-length sequences.',
    concepts: [
      'tokenization and vocabulary building',
      'nn.Embedding',
      'padding and a custom collate_fn',
      'pooling variable-length sequences',
      'BCEWithLogitsLoss for binary classification',
    ],
    dataset:
      'IMDB sentiment dataset (50k labeled movie reviews, binary positive/negative). Available free via Hugging Face datasets (load_dataset("imdb")) or torchtext.',
    steps: [
      {
        title: 'Load and tokenize reviews',
        detail:
          'Load IMDB and split into train/test. Tokenize each review (simple whitespace/regex lowercasing is fine to start). Build a vocab mapping tokens -> ids, reserving index 0 for <pad>.',
      },
      {
        title: 'Numericalize and cap length',
        detail:
          'Convert each review to a list of ids, truncating to a max length (e.g. 256) so memory stays bounded. Keep labels as 0/1 floats for BCE.',
      },
      {
        title: 'Pad batches with collate_fn',
        detail:
          'Reviews have different lengths, so write a collate_fn that pads each batch to its longest sequence with nn.utils.rnn.pad_sequence and returns lengths for masking.',
      },
      {
        title: 'Define the model',
        detail:
          'nn.Embedding(vocab_size, dim, padding_idx=0) -> mean-pool over the sequence (masking out pads) -> Linear(dim, 1) producing one logit per review.',
      },
      {
        title: 'Train with BCEWithLogitsLoss',
        detail:
          'Use BCEWithLogitsLoss (numerically stable, expects raw logits). Train a few epochs with Adam, moving batches to device.',
      },
      {
        title: 'Evaluate accuracy',
        detail:
          'Under no_grad, predict positive when sigmoid(logit) > 0.5 (equivalently logit > 0) and compute test accuracy.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.nn.utils.rnn import pad_sequence

device = "cuda" if torch.cuda.is_available() else "cpu"
PAD = 0

# Assume: train_data / test_data are lists of (token_ids: list[int], label: int)
# and 'vocab_size' is known from building the vocabulary (index 0 = <pad>).

def collate(batch):
    seqs = [torch.tensor(ids, dtype=torch.long) for ids, _ in batch]
    labels = torch.tensor([float(lbl) for _, lbl in batch])
    padded = pad_sequence(seqs, batch_first=True, padding_value=PAD)  # (B, L)
    mask = (padded != PAD).float().unsqueeze(-1)                      # (B, L, 1)
    return padded, mask, labels

class MeanPoolClassifier(nn.Module):
    def __init__(self, vocab_size, dim=64):
        super().__init__()
        self.emb = nn.Embedding(vocab_size, dim, padding_idx=PAD)
        self.fc = nn.Linear(dim, 1)
    def forward(self, x, mask):
        e = self.emb(x) * mask                       # zero out pads
        pooled = e.sum(1) / mask.sum(1).clamp(min=1) # masked mean
        return self.fc(pooled).squeeze(-1)           # (B,) raw logits

model = MeanPoolClassifier(vocab_size).to(device)
loss_fn = nn.BCEWithLogitsLoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

train_dl = DataLoader(train_data, batch_size=64, shuffle=True, collate_fn=collate)
test_dl = DataLoader(test_data, batch_size=128, collate_fn=collate)

for epoch in range(5):
    model.train()
    for x, mask, y in train_dl:
        x, mask, y = x.to(device), mask.to(device), y.to(device)
        opt.zero_grad()
        loss = loss_fn(model(x, mask), y)
        loss.backward()
        opt.step()

    model.eval()
    correct = total = 0
    with torch.no_grad():
        for x, mask, y in test_dl:
            x, mask, y = x.to(device), mask.to(device), y.to(device)
            preds = (model(x, mask) > 0).float()
            correct += (preds == y).sum().item()
            total += y.numel()
    print(f"epoch {epoch}  test acc {correct / total:.4f}")
`,
    expectedResult:
      'A mean-pooling embedding classifier reaches roughly 85% test accuracy on IMDB; an LSTM variant can push higher. Padded batches train without shape errors.',
    evaluation: [
      'Variable-length reviews are correctly padded and masked (pads do not pollute the mean).',
      'The model uses BCEWithLogitsLoss on raw logits (no manual sigmoid before the loss).',
      'padding_idx=0 is set on the embedding so the pad token has a zero, non-learned vector.',
      'Test accuracy is reported under eval() + no_grad and exceeds ~82%.',
    ],
    extensions: [
      'Replace mean pooling with an nn.LSTM and use the final hidden state.',
      'Use pretrained GloVe embeddings to initialize the embedding layer.',
      'Add a validation split and early stopping on validation loss.',
      'Swap to a Hugging Face DistilBERT and compare accuracy and training time.',
    ],
    reflection: [
      'Why does padding require masking, and what bug appears if you mean-pool without it?',
      'Why is BCEWithLogitsLoss preferred over a Sigmoid followed by BCELoss?',
      'What information does mean pooling throw away that an LSTM or attention retains?',
    ],
    resourceIds: ['r39', 'r31'],
    guided: false,
  },
  {
    id: 'p6',
    title: 'Tabular Classification Model',
    difficulty: 'intermediate',
    level: 3,
    useCase:
      'Predict outcomes from spreadsheet-style data — churn, credit risk, survival — the most common ML problem in industry, where most real datasets are tables, not images.',
    description:
      'Train a neural network on a tabular dataset with mixed numerical and categorical features. You will standardize numeric columns, encode categoricals with embeddings (or one-hot for low cardinality), build a small MLP, and properly split into train/val/test. The emphasis is on the unglamorous but critical preprocessing: fitting the scaler on train only, handling categoricals, and avoiding data leakage.',
    concepts: [
      'tabular preprocessing and standardization',
      'categorical embeddings vs one-hot',
      'building a TensorDataset / custom Dataset',
      'train/val/test splits without leakage',
      'binary classification with BCEWithLogitsLoss',
    ],
    dataset:
      'A small free tabular dataset such as Titanic survival or UCI Adult/Income (CSV). Load with pandas, then convert to tensors. No torchvision needed.',
    steps: [
      {
        title: 'Load and split first',
        detail:
          'Read the CSV with pandas and split into train/val/test BEFORE any fitting. This ordering is what prevents leakage of test statistics into preprocessing.',
      },
      {
        title: 'Standardize numeric features',
        detail:
          'Compute mean/std on the TRAIN split only, then apply that same transform to val and test. Fitting on the whole dataset is a classic, silent leak.',
      },
      {
        title: 'Encode categoricals',
        detail:
          'Map each categorical column to integer ids and plan an nn.Embedding per column (low cardinality can stay one-hot). Handle unseen categories gracefully.',
      },
      {
        title: 'Build tensors and DataLoaders',
        detail:
          'Stack numeric tensors and categorical id tensors into a TensorDataset, wrap in DataLoader. Confirm dtypes: float for numerics, long for categorical ids.',
      },
      {
        title: 'Define a tabular MLP',
        detail:
          'Concatenate the embedded categoricals with the numeric features, then pass through Linear -> ReLU -> Dropout -> Linear to a single logit.',
      },
      {
        title: 'Train and validate',
        detail:
          'Train with BCEWithLogitsLoss and Adam, monitoring validation loss/accuracy each epoch to pick the best checkpoint.',
      },
      {
        title: 'Report test accuracy',
        detail:
          'Evaluate the chosen model once on the untouched test split for an honest performance estimate.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

device = "cuda" if torch.cuda.is_available() else "cpu"

# Assume pandas preprocessing produced these tensors AFTER a leak-free split:
#   X_num_train (N, n_num) float, X_cat_train (N, n_cat) long, y_train (N,) float
#   ...and matching *_val / *_test tensors.
# cat_cardinalities: list[int] giving the number of categories per categorical column.

class TabularNet(nn.Module):
    def __init__(self, n_num, cat_cardinalities, emb_dim=8, hidden=64):
        super().__init__()
        self.embs = nn.ModuleList(
            [nn.Embedding(card, emb_dim) for card in cat_cardinalities]
        )
        in_dim = n_num + emb_dim * len(cat_cardinalities)
        self.mlp = nn.Sequential(
            nn.Linear(in_dim, hidden), nn.ReLU(), nn.Dropout(0.3),
            nn.Linear(hidden, 1),
        )
    def forward(self, x_num, x_cat):
        e = [emb(x_cat[:, i]) for i, emb in enumerate(self.embs)]
        x = torch.cat([x_num] + e, dim=1)
        return self.mlp(x).squeeze(-1)        # (B,) raw logits

model = TabularNet(X_num_train.size(1), cat_cardinalities).to(device)
loss_fn = nn.BCEWithLogitsLoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

train_dl = DataLoader(
    TensorDataset(X_num_train, X_cat_train, y_train),
    batch_size=64, shuffle=True,
)

for epoch in range(20):
    model.train()
    for x_num, x_cat, y in train_dl:
        x_num, x_cat, y = x_num.to(device), x_cat.to(device), y.to(device)
        opt.zero_grad()
        loss = loss_fn(model(x_num, x_cat), y)
        loss.backward()
        opt.step()

    model.eval()
    with torch.no_grad():
        logits = model(X_val_num.to(device), X_val_cat.to(device))
        acc = ((logits > 0).float().cpu() == y_val).float().mean().item()
    print(f"epoch {epoch:2d}  val acc {acc:.4f}")
`,
    expectedResult:
      'A small MLP with categorical embeddings reaches competitive accuracy (e.g. ~80%+ on Titanic) and, crucially, the test estimate is honest because preprocessing was fit only on train.',
    evaluation: [
      'The data is split before any scaler/encoder is fit (no leakage).',
      'Numeric standardization parameters come from the train split only.',
      'Categorical features use embeddings (or justified one-hot) with correct long dtype.',
      'Final accuracy is reported on a held-out test set evaluated exactly once.',
    ],
    extensions: [
      'Add BatchNorm1d on the numeric inputs and compare convergence.',
      'Handle missing values explicitly (imputation + a missingness indicator).',
      'Compare your net against a gradient-boosted tree (XGBoost/LightGBM) baseline.',
      'Add class weighting or focal loss if the labels are imbalanced.',
    ],
    reflection: [
      'Why must the scaler be fit on the training split only, and what happens if you fit it on everything?',
      'When are categorical embeddings worth it over plain one-hot encoding?',
      'How would you detect that your tabular model is overfitting?',
    ],
    resourceIds: ['r10'],
    guided: true,
  },
  {
    id: 'p7',
    title: 'Optimize a Slow Training Pipeline',
    difficulty: 'advanced',
    level: 7,
    useCase:
      'Cut training time and GPU cost in half on a real workload — the daily reality of an ML engineer whose experiments are bottlenecked, not by model quality, but by throughput.',
    description:
      'Take a deliberately inefficient training script and systematically speed it up. You will profile to find the real bottleneck (don\'t guess), then apply the standard toolbox: more DataLoader workers + pin_memory, mixed-precision with torch.amp and GradScaler, larger batches, non_blocking transfers, and finally torch.compile. The discipline here is measure-change-measure, never optimize blind.',
    concepts: [
      'profiling with torch.profiler',
      'DataLoader num_workers, pin_memory, prefetch',
      'mixed precision (torch.amp autocast + GradScaler)',
      'non_blocking host-to-device transfers',
      'torch.compile',
    ],
    dataset:
      'Any dataset large enough to be input-bound (CIFAR-10 or a folder of images via ImageFolder works). The point is the pipeline, not the data.',
    steps: [
      {
        title: 'Baseline and time it',
        detail:
          'Run the slow script, time one epoch (with torch.cuda.synchronize() before/after on GPU), and record images/sec. Everything is measured against this number.',
      },
      {
        title: 'Profile to find the bottleneck',
        detail:
          'Use torch.profiler over a few steps to see whether time is dominated by data loading, host-to-device copies, or GPU compute. Optimize the dominant cost first.',
      },
      {
        title: 'Fix the input pipeline',
        detail:
          'If data-bound, raise DataLoader num_workers (e.g. to CPU core count), set pin_memory=True, and use persistent_workers=True. Re-measure.',
      },
      {
        title: 'Speed up the transfer and compute',
        detail:
          'Move tensors with .to(device, non_blocking=True) (paired with pin_memory) and enable mixed precision with torch.amp.autocast plus GradScaler. Re-measure.',
      },
      {
        title: 'Tune batch size',
        detail:
          'With AMP freeing memory, increase batch size to better saturate the GPU while watching memory with torch.cuda.max_memory_allocated(). Re-measure.',
      },
      {
        title: 'Compile last',
        detail:
          'Once the model is correct and the pipeline is fed, wrap it in torch.compile(model). Discard the first (warmup) iteration from timing. Re-measure.',
      },
      {
        title: 'Report the speedup',
        detail:
          'Tabulate images/sec at each stage and verify final accuracy is unchanged — speed without correctness is worthless.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn

device = "cuda" if torch.cuda.is_available() else "cpu"

# --- correct AMP + non_blocking + compile training step ---
# (Assume: model, loss_fn, opt, train_dl already built.)

# pin_memory=True on the DataLoader makes non_blocking copies actually async:
#   train_dl = DataLoader(ds, batch_size=256, shuffle=True,
#                         num_workers=8, pin_memory=True, persistent_workers=True)

model = model.to(device)
model = torch.compile(model)                 # compile AFTER the model is correct
scaler = torch.amp.GradScaler("cuda")

def train_one_epoch():
    model.train()
    for x, y in train_dl:
        x = x.to(device, non_blocking=True)
        y = y.to(device, non_blocking=True)
        opt.zero_grad(set_to_none=True)
        with torch.amp.autocast("cuda"):     # mixed precision region
            loss = loss_fn(model(x), y)
        scaler.scale(loss).backward()        # scale to avoid fp16 underflow
        scaler.step(opt)
        scaler.update()

# --- profiling snippet to find the bottleneck FIRST ---
from torch.profiler import profile, ProfilerActivity

def profile_steps(n=5):
    activities = [ProfilerActivity.CPU, ProfilerActivity.CUDA]
    with profile(activities=activities, record_shapes=True) as prof:
        for i, (x, y) in enumerate(train_dl):
            x, y = x.to(device, non_blocking=True), y.to(device, non_blocking=True)
            with torch.amp.autocast("cuda"):
                loss_fn(model(x), y)
            if i + 1 >= n:
                break
    print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=10))
`,
    expectedResult:
      'A documented speedup of 2–5x in images/sec versus the baseline, with final model accuracy within noise of the original. Each optimization is justified by a before/after measurement.',
    evaluation: [
      'Profiling was done first and named the actual bottleneck (data vs transfer vs compute).',
      'Each change is accompanied by a re-measured throughput number.',
      'AMP uses GradScaler correctly and final accuracy is unchanged.',
      'torch.compile is applied last, with the warmup iteration excluded from timing.',
    ],
    extensions: [
      'Add gradient accumulation to simulate even larger batches under fixed memory.',
      'Try channels_last memory format for convolutional models.',
      'Profile with the Chrome trace export and inspect the timeline.',
      'Scale to two GPUs with DistributedDataParallel and compare throughput.',
    ],
    reflection: [
      'Why is profiling before optimizing not optional — what does guessing typically cost you?',
      'Why does non_blocking=True only help when the source tensor is in pinned memory?',
      'Why compile the model only after correctness and the input pipeline are sorted?',
    ],
    resourceIds: ['r20', 'r16'],
    guided: false,
  },
  {
    id: 'p8',
    title: 'Character-Level Text Generator',
    difficulty: 'intermediate',
    level: 5,
    useCase:
      'Generate text one character at a time in the style of a corpus (Shakespeare, code, song lyrics) — the toy that demystifies how language models actually work.',
    description:
      'Train an autoregressive character-level model on tiny-shakespeare. You will build a char vocabulary, cut the text into fixed-length context windows, and train a model (start with an LSTM, optionally graduate to a tiny Transformer) to predict the next character. Then you will sample from it with temperature to generate new Shakespeare-flavored text. This is the conceptual core of every modern LLM, in miniature.',
    concepts: [
      'character tokenization and vocab',
      'autoregressive next-token prediction',
      'sequence batching with context windows',
      'CrossEntropyLoss over a flattened (B*T, vocab) tensor',
      'sampling with temperature',
    ],
    dataset:
      'tiny-shakespeare: a single ~1MB plain-text file of Shakespeare\'s plays (Karpathy\'s char-rnn / nanoGPT input.txt). Free, no library needed beyond reading the file.',
    steps: [
      {
        title: 'Build the char vocabulary',
        detail:
          'Read the text, find the set of unique characters, and build stoi/itos maps. Encode the whole corpus into a single long tensor of ids.',
      },
      {
        title: 'Make context windows',
        detail:
          'Pick a block_size (e.g. 128). A training example is block_size chars as input and the same window shifted by one as the target — so position t predicts char t+1.',
      },
      {
        title: 'Define the model',
        detail:
          'Embedding(vocab, dim) -> LSTM(dim, hidden) -> Linear(hidden, vocab) producing logits per position. (A tiny Transformer block is a natural upgrade.)',
      },
      {
        title: 'Train with flattened cross-entropy',
        detail:
          'Reshape logits to (B*T, vocab) and targets to (B*T,) before CrossEntropyLoss, since it expects a 2D logits / 1D targets pair. Train with Adam.',
      },
      {
        title: 'Sample autoregressively',
        detail:
          'Under no_grad/eval, feed a seed, take the last position\'s logits, divide by temperature, softmax, multinomial-sample the next char, append, and repeat.',
      },
      {
        title: 'Tune temperature',
        detail:
          'Generate at temperature 0.5 (conservative) and 1.0 (creative) and compare. Lower temperature -> safer, more repetitive text.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
import torch.nn.functional as F

device = "cuda" if torch.cuda.is_available() else "cpu"

text = open("input.txt", "r", encoding="utf-8").read()
chars = sorted(set(text))
vocab_size = len(chars)
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
data = torch.tensor([stoi[c] for c in text], dtype=torch.long)

block_size, batch_size = 128, 64
def get_batch():
    ix = torch.randint(len(data) - block_size - 1, (batch_size,))
    x = torch.stack([data[i:i + block_size] for i in ix])
    y = torch.stack([data[i + 1:i + 1 + block_size] for i in ix])   # shifted by 1
    return x.to(device), y.to(device)

class CharLSTM(nn.Module):
    def __init__(self, vocab_size, dim=256, hidden=512):
        super().__init__()
        self.emb = nn.Embedding(vocab_size, dim)
        self.lstm = nn.LSTM(dim, hidden, batch_first=True)
        self.head = nn.Linear(hidden, vocab_size)
    def forward(self, x, state=None):
        e = self.emb(x)
        out, state = self.lstm(e, state)
        return self.head(out), state            # logits: (B, T, vocab)

model = CharLSTM(vocab_size).to(device)
opt = torch.optim.Adam(model.parameters(), lr=3e-3)

model.train()
for step in range(3000):
    x, y = get_batch()
    logits, _ = model(x)
    loss = F.cross_entropy(logits.reshape(-1, vocab_size), y.reshape(-1))
    opt.zero_grad()
    loss.backward()
    opt.step()
    if step % 500 == 0:
        print(f"step {step}  loss {loss.item():.3f}")

@torch.no_grad()
def generate(seed="ROMEO:", n=300, temperature=1.0):
    model.eval()
    ids = torch.tensor([[stoi[c] for c in seed]], device=device)
    state = None
    out = list(seed)
    for _ in range(n):
        logits, state = model(ids[:, -1:], state)
        probs = F.softmax(logits[0, -1] / temperature, dim=-1)
        nxt = torch.multinomial(probs, 1)
        out.append(itos[nxt.item()])
        ids = torch.cat([ids, nxt.view(1, 1)], dim=1)
    return "".join(out)

print(generate(temperature=0.8))
`,
    expectedResult:
      'Loss drops from ~4.2 (random over a ~65-char vocab) toward ~1.5, and generated text becomes recognizably Shakespeare-shaped: character names, line breaks, and plausible (if nonsensical) Early Modern English.',
    evaluation: [
      'Targets are the inputs shifted by one position (next-char prediction).',
      'Logits and targets are correctly reshaped to (B*T, vocab) and (B*T,) for cross-entropy.',
      'Sampling is autoregressive and uses temperature scaling before softmax.',
      'Generation runs under eval()/no_grad and produces text that visibly improves with training.',
    ],
    extensions: [
      'Replace the LSTM with a small Transformer (self-attention) block, nanoGPT-style.',
      'Add top-k or nucleus (top-p) sampling and compare output quality.',
      'Train on your own corpus (code, lyrics) and see what style it learns.',
      'Track perplexity (exp of cross-entropy) as a cleaner quality metric.',
    ],
    reflection: [
      'Why is the target simply the input shifted by one character?',
      'What does the temperature parameter trade off, and what happens as it approaches 0 or grows large?',
      'Why must logits be flattened to 2D before CrossEntropyLoss here?',
    ],
    resourceIds: ['r36', 'r34'],
    guided: false,
  },
  {
    id: 'p9',
    title: 'Autoencoder for Anomaly Detection',
    difficulty: 'advanced',
    level: 6,
    useCase:
      'Flag fraud, machine faults, or network intrusions by learning what "normal" looks like and catching anything that does not reconstruct well — anomaly detection without labeled anomalies.',
    description:
      'Train an autoencoder only on normal data so it learns to compress and reconstruct it faithfully. At inference, the reconstruction error becomes an anomaly score: normal inputs reconstruct well (low error), anomalies reconstruct poorly (high error). You will build encoder/decoder MLPs, train on normal samples only, then pick a threshold on the error distribution to separate normal from anomalous. This is an unsupervised, label-free approach.',
    concepts: [
      'autoencoders (encoder/decoder bottleneck)',
      'reconstruction loss (MSE)',
      'unsupervised / one-class learning',
      'reconstruction error as an anomaly score',
      'thresholding on the error distribution',
    ],
    dataset:
      'Train on one MNIST/FashionMNIST class as "normal" and treat the rest as anomalies at test time. Or any tabular dataset where the rare class is the anomaly (e.g. credit-card fraud).',
    steps: [
      {
        title: 'Isolate the normal data',
        detail:
          'Keep only "normal" examples for training (e.g. just the sneaker class of FashionMNIST). The model must never see anomalies during training.',
      },
      {
        title: 'Build the autoencoder',
        detail:
          'Encoder compresses the input down to a small bottleneck (e.g. 784 -> 128 -> 32); decoder mirrors it back to the input size. Use a Sigmoid output if inputs are in [0,1].',
      },
      {
        title: 'Train to reconstruct',
        detail:
          'Minimize MSE between input and reconstruction with Adam. The target is the input itself — there are no class labels involved.',
      },
      {
        title: 'Compute per-sample errors',
        detail:
          'On a validation set of normal data, compute per-sample reconstruction error (mean squared error per example) to characterize the normal error distribution.',
      },
      {
        title: 'Choose a threshold',
        detail:
          'Set the anomaly threshold from the normal errors — e.g. the 95th–99th percentile, or mean + k*std. Inputs above it are flagged as anomalies.',
      },
      {
        title: 'Evaluate on mixed data',
        detail:
          'Score a mix of normal and held-out anomalous samples and report precision/recall or ROC-AUC of the error-based detector.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn

device = "cuda" if torch.cuda.is_available() else "cpu"

class AutoEncoder(nn.Module):
    def __init__(self, in_dim=784, bottleneck=32):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Flatten(),
            nn.Linear(in_dim, 128), nn.ReLU(),
            nn.Linear(128, bottleneck), nn.ReLU(),
        )
        self.decoder = nn.Sequential(
            nn.Linear(bottleneck, 128), nn.ReLU(),
            nn.Linear(128, in_dim), nn.Sigmoid(),   # inputs in [0, 1]
        )
    def forward(self, x):
        z = self.encoder(x)
        return self.decoder(z)

model = AutoEncoder().to(device)
loss_fn = nn.MSELoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

# normal_dl yields ONLY normal-class images (B, 1, 28, 28)
for epoch in range(20):
    model.train()
    for x, _ in normal_dl:
        x = x.to(device)
        target = x.view(x.size(0), -1)
        opt.zero_grad()
        loss = loss_fn(model(x), target)
        loss.backward()
        opt.step()

# Per-sample reconstruction error = anomaly score
@torch.no_grad()
def recon_error(x):
    model.eval()
    x = x.to(device)
    recon = model(x)
    target = x.view(x.size(0), -1)
    return ((recon - target) ** 2).mean(dim=1)      # (B,) one score per sample

# Threshold from the NORMAL error distribution
normal_errors = torch.cat([recon_error(x) for x, _ in normal_val_dl])
threshold = torch.quantile(normal_errors, 0.99)
print(f"anomaly threshold = {threshold.item():.4f}")

# Flag: error > threshold => anomaly
`,
    expectedResult:
      'Normal samples cluster at low reconstruction error and anomalies at higher error. A threshold near the 99th percentile of normal errors yields strong separation (ROC-AUC well above 0.5, typically 0.8+ on a well-separated class).',
    evaluation: [
      'The autoencoder is trained on normal data only (no anomalies leak into training).',
      'Reconstruction error is computed per sample and used as the anomaly score.',
      'The threshold is derived from the normal error distribution, not from anomalies.',
      'Detection quality is reported with a proper metric (precision/recall or ROC-AUC).',
    ],
    extensions: [
      'Use a convolutional autoencoder for image data and compare.',
      'Try a variational autoencoder (VAE) and use the ELBO as the score.',
      'Sweep the threshold and plot the precision-recall curve.',
      'Apply it to a real tabular fraud dataset where positives are genuinely rare.',
    ],
    reflection: [
      'Why does training only on normal data make reconstruction error a useful anomaly signal?',
      'What are the risks of setting the threshold from anomalous data instead of normal data?',
      'When would an autoencoder fail to flag a true anomaly (i.e., reconstruct it too well)?',
    ],
    resourceIds: ['r31'],
    guided: false,
  },
  {
    id: 'p10',
    title: 'Deploy a Model with FastAPI',
    difficulty: 'advanced',
    level: 8,
    useCase:
      'Turn a trained .pt checkpoint into a real HTTP service that other apps can call — the step that takes a model from your notebook to production.',
    description:
      'Wrap a trained PyTorch model in a FastAPI web service that exposes a /predict endpoint. You will load the model once at startup (not per request), set it to eval mode, run inference under inference_mode, define request/response schemas with Pydantic, and handle preprocessing of incoming data. The focus is the production inference path: load once, no_grad, correct device, validated inputs, and a health check.',
    concepts: [
      'loading a model from a state_dict checkpoint',
      'eval() + inference_mode for serving',
      'FastAPI endpoints and Pydantic request/response models',
      'preprocessing inside the request handler',
      'startup model loading (load once, serve many)',
    ],
    dataset:
      'No training here — you serve an already-trained model (e.g. the MNIST classifier from p2 saved as model.pt). Inputs arrive as JSON (e.g. a flattened pixel array or a base64 image).',
    steps: [
      {
        title: 'Save the trained model properly',
        detail:
          'From your training script, save torch.save(model.state_dict(), "model.pt") — the state_dict, not the whole pickled model. This is portable and version-safe.',
      },
      {
        title: 'Define the architecture in the service',
        detail:
          'Recreate the exact nn.Module class in the serving code so you can instantiate it and load the state_dict. The class must match the one used in training.',
      },
      {
        title: 'Load once at startup',
        detail:
          'Use a FastAPI lifespan handler to load the model a single time when the server boots, call model.eval(), and keep it in memory. Loading per request would be disastrously slow.',
      },
      {
        title: 'Define request/response schemas',
        detail:
          'Use Pydantic models to validate input (e.g. a list of 784 floats) and shape the JSON response (predicted class + probabilities). Bad input is rejected with a clear 422.',
      },
      {
        title: 'Implement /predict under inference_mode',
        detail:
          'Convert the validated input to a tensor on the right device, run the model inside torch.inference_mode(), softmax the logits, and return the class and confidence.',
      },
      {
        title: 'Add a health check and test it',
        detail:
          'Expose GET /health returning {"status": "ok"} for load balancers, then test the service with curl or the auto-generated /docs Swagger UI.',
      },
    ],
    starterCode: `import torch
import torch.nn as nn
import torch.nn.functional as F
from contextlib import asynccontextmanager
from fastapi import FastAPI
from pydantic import BaseModel

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# Architecture MUST match the one used in training (e.g. the p2 MNIST net).
class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Flatten(),
            nn.Linear(28 * 28, 128), nn.ReLU(),
            nn.Linear(128, 10),
        )
    def forward(self, x):
        return self.net(x)

state = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    model = Net().to(DEVICE)
    # weights_only=True: safe load, refuses arbitrary pickle code
    model.load_state_dict(torch.load("model.pt", map_location=DEVICE, weights_only=True))
    model.eval()                       # serving mode: no dropout/BN updates
    state["model"] = model
    yield                              # <-- app serves requests here
    state.clear()

app = FastAPI(lifespan=lifespan)

class PredictRequest(BaseModel):
    pixels: list[float]                # 784 grayscale values in [0, 1]

class PredictResponse(BaseModel):
    label: int
    confidence: float

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    x = torch.tensor(req.pixels, dtype=torch.float32, device=DEVICE).view(1, 1, 28, 28)
    with torch.inference_mode():       # faster than no_grad for pure serving
        probs = F.softmax(state["model"](x), dim=1)[0]
    conf, label = probs.max(dim=0)
    return PredictResponse(label=int(label), confidence=float(conf))

# Run:  uvicorn app:app --host 0.0.0.0 --port 8000
# Test: open http://localhost:8000/docs  (Swagger UI)
`,
    expectedResult:
      'A running FastAPI server where POST /predict returns a JSON label and confidence in a few milliseconds, GET /health returns ok, and the interactive /docs page lets you test predictions in the browser.',
    evaluation: [
      'The model is loaded exactly once at startup (lifespan), not per request.',
      'Inference runs under torch.inference_mode() with the model in eval() mode.',
      'Inputs are validated with a Pydantic schema and bad input returns a 422.',
      'The checkpoint is loaded from a state_dict with weights_only=True.',
    ],
    extensions: [
      'Accept a base64-encoded PNG and do the image preprocessing server-side.',
      'Add request batching to improve throughput under load.',
      'Containerize the service with a Dockerfile and run it.',
      'Export the model to TorchScript or ONNX and serve that instead for portability.',
    ],
    reflection: [
      'Why load the model at startup instead of inside the request handler?',
      'What does torch.inference_mode() give you over torch.no_grad() when serving?',
      'Why prefer saving/loading a state_dict with weights_only=True over pickling the whole model?',
    ],
    resourceIds: ['r49', 'r24'],
    guided: true,
  },
]
