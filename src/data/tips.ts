import type { Tip } from '../types'

export const tips: Tip[] = [
  {
    id: 't1',
    title: 'Print or assert tensor shapes',
    category: 'tensors',
    explanation:
      'Most deep-learning bugs are shape bugs that fail silently via broadcasting. When something behaves oddly, print shapes at each step or assert them. Shapes are cheaper to read than stack traces.',
    bad: `out = model(x)
loss = loss_fn(out, y)   # shapes? who knows. just hope.`,
    good: `out = model(x)
print(out.shape, y.shape)         # (B, C)  (B,)  -- eyeball it
assert out.shape[0] == y.shape[0]  # batch dims must match`,
    whenItMatters:
      'Whenever a loss looks wrong, a layer errors deep in the stack, or results are nonsense — check shapes first, before anything else.',
    relatedLessonIds: ['l1-3', 'l1-4'],
  },
  {
    id: 't2',
    title: 'model.train() vs model.eval()',
    category: 'training',
    explanation:
      'Dropout and BatchNorm behave differently in training vs inference. model.train() enables dropout and uses batch statistics; model.eval() disables dropout and uses running statistics. Forgetting to switch silently corrupts results.',
    bad: `# evaluating but never left training mode
for x, y in val_dl:        # dropout still active, BN still updating!
    preds = model(x)`,
    good: `model.eval()               # disable dropout, freeze BN stats
for x, y in val_dl:
    preds = model(x)
model.train()              # switch back before the next training epoch`,
    whenItMatters:
      'Any model with Dropout or BatchNorm. Symptoms: validation accuracy fluctuates wildly, or eval is mysteriously worse than train.',
    relatedLessonIds: ['l2-7', 'l2-8'],
  },
  {
    id: 't3',
    title: 'Use no_grad / inference_mode for inference',
    category: 'training',
    explanation:
      'During inference you do not need gradients. Wrapping inference in torch.no_grad() (or the faster torch.inference_mode()) skips building the autograd graph, cutting memory and speeding things up.',
    bad: `model.eval()
for x, y in val_dl:
    preds = model(x)       # autograd graph built and kept for nothing -> OOM risk`,
    good: `model.eval()
with torch.inference_mode():   # no graph, less memory, faster
    for x, y in val_dl:
        preds = model(x)`,
    whenItMatters:
      'Every evaluation/inference loop. Especially important on GPU where the unused graph can cause out-of-memory errors on large validation sets.',
    relatedLessonIds: ['l1-7', 'l2-8'],
  },
  {
    id: 't4',
    title: 'Keep model and data on the same device',
    category: 'tensors',
    explanation:
      'You must move BOTH the model and every input tensor to the same device. Moving only the model (or only the data) raises a "expected all tensors to be on the same device" error.',
    bad: `model = model.to("cuda")
for x, y in dl:
    out = model(x)         # x is still on CPU -> RuntimeError`,
    good: `device = "cuda" if torch.cuda.is_available() else "cpu"
model = model.to(device)
for x, y in dl:
    x, y = x.to(device), y.to(device)   # data follows the model
    out = model(x)`,
    whenItMatters:
      'Any GPU training. The classic first-GPU-run error. Note: .to(device) on a model is in-place, but on a tensor it returns a new tensor you must reassign.',
    relatedLessonIds: ['l1-5', 'l2-1'],
  },
  {
    id: 't5',
    title: 'Zero gradients before backprop',
    category: 'training',
    explanation:
      'PyTorch accumulates gradients by default — .backward() adds to .grad rather than replacing it. If you forget to zero them, gradients from previous steps pile up and training diverges.',
    bad: `for x, y in dl:
    loss = loss_fn(model(x), y)
    loss.backward()        # grads from last step still there!
    opt.step()`,
    good: `for x, y in dl:
    opt.zero_grad(set_to_none=True)   # clear stale grads first
    loss = loss_fn(model(x), y)
    loss.backward()
    opt.step()`,
    whenItMatters:
      'Every training loop. Symptom of forgetting: loss explodes or refuses to decrease. (The accumulation behavior is useful on purpose for gradient accumulation.)',
    relatedLessonIds: ['l1-7', 'l2-7'],
  },
  {
    id: 't6',
    title: 'Do not detach tensors you still need grads for',
    category: 'autograd',
    explanation:
      'Calling .detach(), .item(), .numpy(), or wrapping in no_grad() cuts a tensor out of the autograd graph. If you do that to something on the path to the loss, backprop has nothing to flow through.',
    bad: `feat = model.backbone(x).detach()   # oops: backbone won't get grads
loss = head(feat).mean()
loss.backward()                     # backbone never updates`,
    good: `feat = model.backbone(x)            # keep it attached to the graph
loss = head(feat).mean()
loss.backward()                     # grads flow all the way back`,
    whenItMatters:
      'When part of your network mysteriously never updates. Detach intentionally (e.g. target networks in RL), never by accident.',
    relatedLessonIds: ['l1-7', 'l1-8'],
  },
  {
    id: 't7',
    title: 'Be careful with in-place operations',
    category: 'autograd',
    explanation:
      'In-place ops (those ending in _, like add_, relu_, or x[...] = ...) overwrite values autograd may need for the backward pass, sometimes raising "a variable needed for gradient computation has been modified".',
    bad: `h = torch.relu(x)
h += 1                    # in-place; may clobber a value needed for backward
loss = h.sum(); loss.backward()`,
    good: `h = torch.relu(x)
h = h + 1                 # out-of-place; safe for autograd
loss = h.sum(); loss.backward()`,
    whenItMatters:
      'When you hit the "modified by an inplace operation" RuntimeError. In-place ops save memory but use them only when you are sure the value is not needed for grad.',
    relatedLessonIds: ['l1-7', 'l1-3'],
  },
  {
    id: 't8',
    title: 'CrossEntropyLoss takes raw logits',
    category: 'training',
    explanation:
      'nn.CrossEntropyLoss applies log-softmax internally. Feed it raw logits, not softmax probabilities. Adding your own softmax double-applies it, flattens the gradients, and hurts training.',
    bad: `logits = model(x)
probs = torch.softmax(logits, dim=1)
loss = nn.CrossEntropyLoss()(probs, y)   # softmax applied twice!`,
    good: `logits = model(x)                        # leave them raw
loss = nn.CrossEntropyLoss()(logits, y)  # log-softmax happens inside`,
    whenItMatters:
      'Every multi-class classifier. Symptom of the bug: training is slow and accuracy plateaus low. Same idea: use BCEWithLogitsLoss instead of Sigmoid + BCELoss.',
    relatedLessonIds: ['l2-5', 'l2-6'],
  },
  {
    id: 't9',
    title: 'Set DataLoader num_workers thoughtfully',
    category: 'data',
    explanation:
      'num_workers spawns subprocesses to load data in parallel. 0 means loading happens on the main process and can starve the GPU. Too many workers oversubscribes the CPU and adds startup overhead. Tune it.',
    bad: `dl = DataLoader(ds, batch_size=128)        # num_workers=0: GPU waits on CPU`,
    good: `dl = DataLoader(ds, batch_size=128,
                num_workers=8,             # ~ number of CPU cores, then tune
                persistent_workers=True)   # don't respawn workers each epoch`,
    whenItMatters:
      'When the GPU sits idle waiting for batches (data-bound training). Profile first — more workers only helps if loading is the bottleneck.',
    relatedLessonIds: ['l2-2', 'l2-3'],
  },
  {
    id: 't10',
    title: 'Use pin_memory for faster host-to-device copies',
    category: 'performance',
    explanation:
      'pin_memory=True keeps fetched batches in page-locked memory, which lets non_blocking=True transfers to the GPU run asynchronously and overlap with compute. The two go together.',
    bad: `dl = DataLoader(ds, batch_size=128, num_workers=8)
x = x.to(device)                  # synchronous copy from pageable memory`,
    good: `dl = DataLoader(ds, batch_size=128, num_workers=8, pin_memory=True)
x = x.to(device, non_blocking=True)   # async copy, overlaps with compute`,
    whenItMatters:
      'GPU training where host-to-device copies are a measurable cost. Has no effect on CPU-only runs; pin_memory without non_blocking gives little benefit.',
    relatedLessonIds: ['l2-2', 'l7-3'],
  },
  {
    id: 't11',
    title: 'Use mixed precision on modern GPUs',
    category: 'performance',
    explanation:
      'torch.amp.autocast runs eligible ops in float16/bfloat16 for big speed and memory wins on Tensor-Core GPUs. Pair it with GradScaler (for fp16) to prevent gradient underflow.',
    bad: `loss = loss_fn(model(x), y)       # full fp32 everywhere; slow on modern GPUs
loss.backward(); opt.step()`,
    good: `scaler = torch.amp.GradScaler("cuda")
with torch.amp.autocast("cuda"):
    loss = loss_fn(model(x), y)
scaler.scale(loss).backward()
scaler.step(opt); scaler.update()`,
    whenItMatters:
      'Training on Volta/Turing/Ampere or newer GPUs. Often 1.5–3x faster with negligible accuracy loss. Use the new torch.amp API, not the deprecated torch.cuda.amp signature.',
    relatedLessonIds: ['l7-3', 'l7-4'],
  },
  {
    id: 't12',
    title: 'Clip gradients to stabilize training',
    category: 'training',
    explanation:
      'Exploding gradients (common in RNNs/Transformers) make loss spike to NaN. clip_grad_norm_ rescales gradients so their total norm stays under a max value, keeping updates sane.',
    bad: `loss.backward()
opt.step()                # one bad batch -> huge grad -> loss = NaN`,
    good: `loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
opt.step()                # gradient norm capped at 1.0`,
    whenItMatters:
      'RNN/LSTM and Transformer training, or any run where loss occasionally jumps to NaN/inf. Clip after backward() and before step().',
    relatedLessonIds: ['l5-4', 'l6-5'],
  },
  {
    id: 't13',
    title: 'Save model AND optimizer state to resume',
    category: 'mlops',
    explanation:
      'To truly resume training you need more than the model weights — the optimizer holds momentum/Adam moments, plus you want the epoch and scheduler state. Save them all in one checkpoint dict.',
    bad: `torch.save(model.state_dict(), "ckpt.pt")   # optimizer momentum lost on resume`,
    good: `torch.save({
    "epoch": epoch,
    "model": model.state_dict(),
    "optimizer": opt.state_dict(),
    "scheduler": sched.state_dict(),
}, "ckpt.pt")`,
    whenItMatters:
      'Long training runs, spot/preemptible instances, or any time you must restart. Resuming with a fresh optimizer causes a visible loss bump.',
    relatedLessonIds: ['l2-12', 'l2-13'],
  },
  {
    id: 't14',
    title: 'Set seeds, but know their limits',
    category: 'training',
    explanation:
      'Seeding torch, numpy, and python random makes runs more reproducible, but cuDNN nondeterminism and multi-worker data loading can still introduce variation. Full determinism costs speed.',
    bad: `# no seeds at all -> every run differs, impossible to debug`,
    good: `import random, numpy as np, torch
seed = 42
random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)
# for strict determinism (slower):
# torch.use_deterministic_algorithms(True)`,
    whenItMatters:
      'Debugging, ablations, and publishing results. Do not expect bit-identical results across different GPUs, library versions, or with multiple DataLoader workers.',
    relatedLessonIds: ['l2-7', 'l8-2'],
  },
  {
    id: 't15',
    title: 'Monitor GPU memory',
    category: 'performance',
    explanation:
      'GPU OOM crashes are common and confusing. Watch memory with torch.cuda.memory_allocated / max_memory_allocated, or nvidia-smi, to find leaks (e.g. keeping graphs alive) and size your batches.',
    bad: `# batch size guessed; first big batch -> CUDA out of memory mid-epoch`,
    good: `torch.cuda.reset_peak_memory_stats()
train_one_step()
print(f"peak: {torch.cuda.max_memory_allocated() / 1e9:.2f} GB")`,
    whenItMatters:
      'Anytime you hit CUDA OOM or want to maximize batch size. A growing peak across steps signals a memory leak (often an accumulated graph or stored loss tensors).',
    relatedLessonIds: ['l7-2', 'l7-3'],
  },
  {
    id: 't16',
    title: 'Profile before you optimize',
    category: 'performance',
    explanation:
      'Optimizing by intuition wastes time on the wrong thing. Use torch.profiler to find whether time goes to data loading, host-to-device copies, or GPU kernels, then fix the actual bottleneck.',
    bad: `# spent a day on a custom CUDA kernel... the bottleneck was the DataLoader.`,
    good: `from torch.profiler import profile, ProfilerActivity
with profile(activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA]) as prof:
    train_one_step()
print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=10))`,
    whenItMatters:
      'Before any performance work. The bottleneck is almost never where you assume — measure, change one thing, measure again.',
    relatedLessonIds: ['l7-1', 'l7-2'],
  },
  {
    id: 't17',
    title: 'Debug on a small batch/dataset first',
    category: 'training',
    explanation:
      'Before launching a full training run, make the pipeline work on a tiny subset. It runs in seconds, surfaces shape/device/loss bugs immediately, and saves you from discovering them after an hour on the full set.',
    bad: `# launch full 6-hour run -> crash at epoch 3 on a shape bug`,
    good: `small = torch.utils.data.Subset(ds, range(64))
small_dl = DataLoader(small, batch_size=16)
# get one full train+eval loop green on this before scaling up`,
    whenItMatters:
      'Starting any new training script or after a big refactor. Iterate on correctness with fast feedback, then scale to the full dataset.',
    relatedLessonIds: ['l2-7', 'l8-2'],
  },
  {
    id: 't18',
    title: 'Overfit a tiny batch first',
    category: 'training',
    explanation:
      'A correct model with a working loss and optimizer should be able to drive the loss to ~0 on a handful of examples. If it cannot overfit 8 samples, the bug is in your code, not your hyperparameters.',
    bad: `# tune LR and architecture for hours while a wiring bug silently caps the loss`,
    good: `tiny_x, tiny_y = next(iter(dl))
tiny_x, tiny_y = tiny_x[:8], tiny_y[:8]
for _ in range(200):              # should reach near-zero loss
    opt.zero_grad()
    loss = loss_fn(model(tiny_x), tiny_y); loss.backward(); opt.step()
print(loss.item())                # expect it to approach 0`,
    whenItMatters:
      'The single best sanity check for a new model. Run it before any real training; failure to overfit a tiny batch means a wiring/loss/label bug.',
    relatedLessonIds: ['l2-7', 'l1-8'],
  },
  {
    id: 't19',
    title: 'torch.compile only after the model is correct',
    category: 'performance',
    explanation:
      'torch.compile can speed up training meaningfully, but it adds compilation time and can obscure errors with graph-break warnings. Get correctness first; compile as a final optimization.',
    bad: `model = torch.compile(MyNet())   # debugging through a compiled graph is painful`,
    good: `model = MyNet()
# ... verify correctness: overfit a tiny batch, check accuracy ...
model = torch.compile(model)     # compile last; drop the warmup iter from timing`,
    whenItMatters:
      'When squeezing out the last bit of throughput. Apply after the pipeline is correct and fed, and exclude the first (warmup) iteration from your timings.',
    relatedLessonIds: ['l7-5', 'l7-6'],
  },
  {
    id: 't20',
    title: 'Prefer vectorized ops over Python loops',
    category: 'performance',
    explanation:
      'Looping over tensor elements in Python is orders of magnitude slower than a single vectorized tensor op, which dispatches to optimized C++/CUDA kernels. Express the math on whole tensors.',
    bad: `out = torch.zeros(n)
for i in range(n):
    out[i] = a[i] * b[i] + c[i]   # Python-level loop: very slow`,
    good: `out = a * b + c                  # one fused, vectorized op`,
    whenItMatters:
      'Any hot path touching many tensor elements (custom losses, preprocessing, metrics). A Python loop over a batch is a top cause of accidental slowness.',
    relatedLessonIds: ['l1-3', 'l1-4'],
  },
  {
    id: 't21',
    title: 'Keep preprocessing simple and testable',
    category: 'data',
    explanation:
      'Tangled, stateful preprocessing is where silent data bugs live. Write small, deterministic transform functions you can unit-test on a single example, rather than a monolith buried in the training loop.',
    bad: `# 60-line transform inline in __getitem__, impossible to test in isolation`,
    good: `def normalize(img):               # small, pure, testable
    return (img - MEAN) / STD
# assert normalize(torch.ones(3,1,1)).shape == (3,1,1)`,
    whenItMatters:
      'Any nontrivial input pipeline. Bugs in preprocessing are invisible in the loss curve but quietly cap your accuracy.',
    relatedLessonIds: ['l2-2', 'l2-4'],
  },
  {
    id: 't22',
    title: 'Log experiments and hyperparameters',
    category: 'mlops',
    explanation:
      'If you cannot tell which run used which LR, batch size, and seed, your results are not reproducible. Log hyperparameters and metrics (even to a CSV or TensorBoard) so you can compare runs later.',
    bad: `print(f"acc {acc}")              # scrolls off; which config produced it?`,
    good: `config = {"lr": 1e-3, "bs": 128, "seed": 42}
writer.add_hparams(config, {"acc": acc})   # TensorBoard / W&B / even a CSV row`,
    whenItMatters:
      'As soon as you run more than a couple of experiments. Untracked runs make tuning a guessing game and results impossible to defend.',
    relatedLessonIds: ['l8-3', 'l8-4'],
  },
  {
    id: 't23',
    title: 'Version datasets and checkpoints',
    category: 'mlops',
    explanation:
      'A model is only reproducible if you know which data and which weights produced it. Tag checkpoints and dataset snapshots with a version or hash so "model_final_v2_real.pt" never happens.',
    bad: `torch.save(model.state_dict(), "model.pt")   # overwrites the only good one`,
    good: `name = f"model_{git_sha}_epoch{epoch}_acc{acc:.3f}.pt"
torch.save({"model": model.state_dict(), "data_version": DATA_VERSION}, name)`,
    whenItMatters:
      'Production and collaborative projects. Without versioning you cannot roll back a regression or reproduce last month\'s best model.',
    relatedLessonIds: ['l8-4', 'l8-5'],
  },
  {
    id: 't24',
    title: 'Assert dtype, shape, and device',
    category: 'tensors',
    explanation:
      'A cheap assert at a function boundary catches the three most common tensor bugs at once: wrong dtype (float vs long), wrong shape, and wrong device. Fail loudly and early instead of debugging downstream nonsense.',
    bad: `def step(x, y):
    return loss_fn(model(x), y)   # y as float instead of long? silent wrongness`,
    good: `def step(x, y):
    assert y.dtype == torch.long, y.dtype
    assert x.device == y.device
    assert x.shape[0] == y.shape[0]
    return loss_fn(model(x), y)`,
    whenItMatters:
      'At the boundary of any function that takes tensors. CrossEntropyLoss needs long targets; loss/grad math needs matching devices; everything needs matching batch dims.',
    relatedLessonIds: ['l1-3', 'l1-5'],
  },
  {
    id: 't25',
    title: 'Beware silent broadcasting bugs',
    category: 'tensors',
    explanation:
      'Broadcasting is powerful but will happily combine mismatched shapes without error, producing a wrong-shaped result. A (B,) vs (B,1) mismatch in a loss is a classic silent bug.',
    bad: `pred = model(x).squeeze()        # (B,)
err = (pred - y)                 # y is (B,1) -> broadcasts to (B,B)!
loss = (err ** 2).mean()         # averaged over B*B; quietly wrong`,
    good: `pred = model(x).squeeze(-1)      # (B,)
y = y.view(-1)                   # force (B,) too
err = pred - y                   # now (B,) - (B,) = (B,) as intended`,
    whenItMatters:
      'Custom loss and metric code, especially with regression targets. If a loss is suspiciously small or huge, print both operands\' shapes — broadcasting may have struck.',
    relatedLessonIds: ['l1-4', 'l1-3'],
  },
  {
    id: 't26',
    title: 'view vs reshape vs permute vs contiguous',
    category: 'tensors',
    explanation:
      'view needs contiguous memory and only reinterprets strides; reshape falls back to a copy if needed. permute/transpose reorder dimensions and make the tensor non-contiguous, so a following view will error until you call .contiguous().',
    bad: `x = x.permute(0, 2, 1)          # non-contiguous now
x = x.view(x.size(0), -1)        # RuntimeError: view size incompatible`,
    good: `x = x.permute(0, 2, 1).contiguous()   # or just use reshape
x = x.reshape(x.size(0), -1)          # reshape copies if needed`,
    whenItMatters:
      'After transpose/permute, before flattening. Rule of thumb: use reshape when unsure; use view only when you know the tensor is contiguous and want the cheap, no-copy path.',
    relatedLessonIds: ['l1-4', 'l1-3'],
  },
  {
    id: 't27',
    title: 'Save state_dict, not the whole pickled model',
    category: 'mlops',
    explanation:
      'torch.save(model) pickles the class and file paths, so it breaks when your code moves or refactors. Saving model.state_dict() stores only the tensors, which is portable and version-resilient.',
    bad: `torch.save(model, "model.pt")        # brittle: ties the file to your code layout`,
    good: `torch.save(model.state_dict(), "model.pt")
# load:
model = MyNet()
model.load_state_dict(torch.load("model.pt", weights_only=True))`,
    whenItMatters:
      'Every time you persist a model. Pickled-whole-model checkpoints fail to load after you rename a module or change directories — the recommended path is always state_dict.',
    relatedLessonIds: ['l2-12', 'l2-13'],
  },
  {
    id: 't28',
    title: 'Accumulate loss.item(), not the loss tensor',
    category: 'training',
    explanation:
      'Adding the loss tensor to a running total keeps its entire autograd graph alive, so memory grows every step until OOM. Call .item() (or .detach()) to extract a plain Python float for logging.',
    bad: `total = 0
for x, y in dl:
    loss = loss_fn(model(x), y)
    total += loss            # keeps each step's graph alive -> memory leak`,
    good: `total = 0.0
for x, y in dl:
    loss = loss_fn(model(x), y)
    total += loss.item()     # plain float, graph freed`,
    whenItMatters:
      'Any loop that sums losses for logging/averaging. Symptom of the bug: GPU memory climbs steadily across an epoch and eventually OOMs.',
    relatedLessonIds: ['l1-7', 'l7-2'],
  },
  {
    id: 't29',
    title: 'weights_only=True when loading checkpoints',
    category: 'deployment',
    explanation:
      'torch.load with the default pickle behavior can execute arbitrary code embedded in a malicious checkpoint. weights_only=True restricts loading to tensors and is the safe default for any file you did not produce yourself.',
    bad: `state = torch.load("downloaded_model.pt")          # runs arbitrary pickle code`,
    good: `state = torch.load("downloaded_model.pt", weights_only=True)   # tensors only`,
    whenItMatters:
      'Loading any checkpoint from the internet, a teammate, or untrusted storage. In recent PyTorch this is becoming the default — set it explicitly for safety.',
    relatedLessonIds: ['l8-6', 'l8-7'],
  },
  {
    id: 't30',
    title: 'Use a sane default LR or an LR finder',
    category: 'training',
    explanation:
      'Learning rate is the single most important hyperparameter. Too high diverges, too low crawls. Start from sane defaults (Adam ~1e-3, SGD ~0.1) or run a quick LR-range test to pick one empirically.',
    bad: `opt = torch.optim.Adam(model.parameters(), lr=1.0)   # way too high -> NaN`,
    good: `opt = torch.optim.Adam(model.parameters(), lr=1e-3)  # sane Adam default
# or sweep lr in [1e-5 .. 1e-1] and pick where loss falls fastest (LR finder)`,
    whenItMatters:
      'Starting any new model. If loss is NaN/exploding, lower the LR; if it barely moves, raise it. An LR finder turns guesswork into a 1-minute experiment.',
    relatedLessonIds: ['l2-9', 'l2-10'],
  },
  {
    id: 't31',
    title: 'Use a learning-rate scheduler',
    category: 'training',
    explanation:
      'A fixed LR is rarely optimal for the whole run. Schedulers (CosineAnnealingLR, StepLR, OneCycleLR) decay the LR over time so you train fast early and fine-tune precisely late. Step the scheduler at the right cadence.',
    bad: `opt = torch.optim.SGD(model.parameters(), lr=0.1)
# same 0.1 for all 100 epochs -> bounces around the minimum at the end`,
    good: `sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=100)
for epoch in range(100):
    train_one_epoch()
    sched.step()             # step per-epoch (OneCycle steps per-batch instead)`,
    whenItMatters:
      'Most non-trivial training. Watch the cadence: step epoch-schedulers once per epoch, batch-schedulers once per batch — mixing them up wrecks the schedule.',
    relatedLessonIds: ['l2-10', 'l2-9'],
  },
  {
    id: 't32',
    title: 'Use weight decay, not L2 in the loss',
    category: 'training',
    explanation:
      'Regularize via the optimizer\'s weight_decay argument rather than hand-adding an L2 term to your loss. It is cleaner and, with AdamW, correctly decoupled from the adaptive gradient scaling.',
    bad: `loss = loss_fn(out, y) + 1e-4 * sum(p.pow(2).sum() for p in model.parameters())`,
    good: `opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
loss = loss_fn(out, y)           # decay handled by the optimizer`,
    whenItMatters:
      'Any model that overfits. Prefer AdamW over Adam+weight_decay — AdamW decouples decay from the gradient update, which is what you usually want.',
    relatedLessonIds: ['l2-9', 'l2-11'],
  },
  {
    id: 't33',
    title: 'Normalize your inputs',
    category: 'data',
    explanation:
      'Unnormalized features (e.g. pixels 0–255, or wildly different column scales) make optimization slow and unstable. Standardize inputs to roughly zero mean and unit variance using statistics from the training set.',
    bad: `x = read_image()                 # raw 0..255 ints fed straight in`,
    good: `tfm = transforms.Compose([
    transforms.ToTensor(),               # scales to [0,1]
    transforms.Normalize(MEAN, STD),     # train-set stats -> ~zero mean/unit var
])`,
    whenItMatters:
      'Almost every model, especially with tabular and image data. Compute normalization stats on the training split only, then apply to val/test, to avoid leakage.',
    relatedLessonIds: ['l2-4', 'l2-2'],
  },
  {
    id: 't34',
    title: 'Initialize weights deliberately',
    category: 'neural-networks',
    explanation:
      'nn layers come with reasonable default init, but custom layers or deep stacks may need explicit Kaiming (for ReLU) or Xavier init to avoid vanishing/exploding activations. Bad init can stall training before it starts.',
    bad: `w = torch.empty(out_f, in_f)     # uninitialized garbage as weights`,
    good: `w = torch.empty(out_f, in_f)
nn.init.kaiming_normal_(w, nonlinearity="relu")   # init suited to ReLU nets`,
    whenItMatters:
      'Custom modules and very deep networks. Match the init to your activation: Kaiming for ReLU-family, Xavier/Glorot for tanh/sigmoid.',
    relatedLessonIds: ['l2-6', 'l2-7'],
  },
  {
    id: 't35',
    title: 'Watch for NaN/inf in loss',
    category: 'training',
    explanation:
      'Once a NaN appears it spreads to every parameter and the model is dead. Detect it early with torch.isnan/isfinite checks so you can stop and diagnose (usually too-high LR, log(0), or division by zero) instead of wasting GPU hours.',
    bad: `loss.backward(); opt.step()      # NaN quietly poisons all weights, run continues`,
    good: `if not torch.isfinite(loss):
    raise RuntimeError(f"loss is {loss.item()} at step {step}")
loss.backward(); opt.step()`,
    whenItMatters:
      'Unstable training, especially with high LR, mixed precision, or custom losses with logs/divisions. Common culprits: LR too high, exploding gradients, log of zero.',
    relatedLessonIds: ['l2-11', 'l5-4'],
  },
  {
    id: 't36',
    title: 'Shuffle training data, not validation',
    category: 'data',
    explanation:
      'Shuffling the training set each epoch decorrelates batches and improves convergence. Shuffling validation/test is pointless overhead and makes per-batch logging non-reproducible — leave them in order.',
    bad: `train_dl = DataLoader(train_ds, batch_size=64)               # not shuffled!
val_dl = DataLoader(val_ds, batch_size=64, shuffle=True)    # needless shuffle`,
    good: `train_dl = DataLoader(train_ds, batch_size=64, shuffle=True)
val_dl = DataLoader(val_ds, batch_size=64)                  # order preserved`,
    whenItMatters:
      'Every supervised training run. Unshuffled training (e.g. all class-0 then all class-1) badly hurts SGD; shuffling val/test just wastes time.',
    relatedLessonIds: ['l2-2', 'l2-3'],
  },
  {
    id: 't37',
    title: 'Handle the last (uneven) batch',
    category: 'data',
    explanation:
      'If the dataset size is not divisible by batch_size, the final batch is smaller. Code assuming a fixed batch size (e.g. preallocated buffers, BatchNorm with batch size 1) can break. Use drop_last when a fixed size matters.',
    bad: `# BatchNorm with a final batch of size 1 -> error or unstable stats
dl = DataLoader(ds, batch_size=128)`,
    good: `dl = DataLoader(ds, batch_size=128, drop_last=True)   # drop the ragged tail
# (drop_last=False is fine for eval where you want every sample counted)`,
    whenItMatters:
      'When a smaller final batch breaks assumptions — BatchNorm on a 1-sample batch, or code hardcoding batch dim. Keep all samples (drop_last=False) for honest evaluation.',
    relatedLessonIds: ['l2-3', 'l2-8'],
  },
  {
    id: 't38',
    title: 'Reshape logits and targets for CrossEntropyLoss in seq models',
    category: 'nlp',
    explanation:
      'In sequence models the model outputs (B, T, C) logits and (B, T) targets, but CrossEntropyLoss wants (N, C) logits and (N,) targets. Flatten the batch and time dims together before computing the loss.',
    bad: `logits = model(x)                # (B, T, vocab)
loss = F.cross_entropy(logits, y)  # shape error: expects 2D logits / 1D targets`,
    good: `logits = model(x)                            # (B, T, vocab)
loss = F.cross_entropy(
    logits.reshape(-1, logits.size(-1)),     # (B*T, vocab)
    y.reshape(-1),                           # (B*T,)
)`,
    whenItMatters:
      'Language modeling and any per-token classification. (Alternatively pass logits as (B, C, T) — CrossEntropyLoss accepts that layout for sequences too.)',
    relatedLessonIds: ['l5-6', 'l5-7'],
  },
  {
    id: 't39',
    title: 'Use functional vs module forms consistently',
    category: 'neural-networks',
    explanation:
      'Stateless ops (relu, dropout) exist as both nn modules and F functions. Modules registered in __init__ are tracked by the model (and respect train()/eval()); calling F.dropout in forward without passing self.training silently stays on during eval.',
    bad: `def forward(self, x):
    x = F.dropout(x, 0.5)        # ignores eval mode -> drops during inference!
    return self.fc(x)`,
    good: `def forward(self, x):
    x = F.dropout(x, 0.5, training=self.training)   # respects eval()
    return self.fc(x)
# simplest: declare self.drop = nn.Dropout(0.5) in __init__ and call self.drop(x)`,
    whenItMatters:
      'Whenever you use stateful ops (dropout, batchnorm) in functional form. Prefer the nn.Module form so train()/eval() just works.',
    relatedLessonIds: ['l2-6', 'l2-8'],
  },
  {
    id: 't40',
    title: 'Free memory: del and empty_cache when needed',
    category: 'performance',
    explanation:
      'PyTorch\'s caching allocator holds onto freed GPU memory for reuse, which is usually good. But lingering references (a saved loss tensor, a large intermediate) keep memory pinned. del the reference; empty_cache only helps another process, not your own run.',
    bad: `big = model(huge_input)          # kept in scope the whole loop -> wasted memory`,
    good: `big = model(huge_input)
result = big.argmax(1).cpu()
del big                          # drop the reference so memory can be reused
# torch.cuda.empty_cache()       # only to release cache back to OTHER processes`,
    whenItMatters:
      'Tight-memory training, or running inference and training in the same process. Note empty_cache does not give memory back to your own model — it only returns cache to the OS for other processes.',
    relatedLessonIds: ['l7-2', 'l7-3'],
  },
]
