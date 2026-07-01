import type { Lesson } from '../../types'


export const m7Lessons: Lesson[] = [
  {
    id: 'l7-1',
    title: 'Mixed Precision with torch.amp',
    slug: 'mixed-precision-amp',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    summary:
      'Train faster and with less memory by running most ops in float16 or bfloat16. Wrap the forward pass in torch.autocast, and for float16 add a GradScaler to prevent gradient underflow — with the exact scale/step/update ordering.',
    objectives: [
      'Explain why float16/bfloat16 saves memory and speeds up matmuls on modern GPUs',
      'Use torch.autocast to run the forward pass in mixed precision',
      'Apply GradScaler correctly for float16 (and know bf16 usually needs none)',
      'Write the scaler.scale / scaler.step / scaler.update sequence in the right order',
    ],
    body: [
      {
        kind: 'text',
        md: '**Mixed precision** runs the heavy parts of your model (matmuls, convolutions) in 16-bit floating point while keeping a 32-bit master copy of the weights. On modern GPUs with Tensor Cores this can roughly **halve memory** and **speed up training 1.5–3×** with little or no loss in accuracy. PyTorch makes it nearly automatic with `torch.amp`.',
      },
      { kind: 'heading', text: 'float16 vs bfloat16' },
      {
        kind: 'visual',
        title: 'The two 16-bit formats',
        ascii: `float16 (fp16)   1 sign | 5 exp | 10 mantissa
   small range, more precision -> can UNDERFLOW
   needs a GradScaler

bfloat16 (bf16)  1 sign | 8 exp |  7 mantissa
   same exponent range as float32 -> rarely underflows
   usually needs NO scaler (Ampere+ / TPU)`,
      },
      {
        kind: 'text',
        md: '`bfloat16` keeps float32\'s exponent range, so gradients almost never underflow — you typically need **no** GradScaler. `float16` has a narrow range; tiny gradients flush to zero, so it **needs** a GradScaler. Rule of thumb: on Ampere (A100, RTX 30xx) and newer, prefer **bf16** for its simplicity; use **fp16 + GradScaler** on older cards.',
      },
      { kind: 'heading', text: 'The autocast region' },
      {
        kind: 'text',
        md: 'Wrap only the **forward pass and loss** in `torch.autocast`. Inside the region, autocast picks the right precision per op (16-bit for matmuls, 32-bit for things like reductions and softmax that need the range). Do **not** wrap `.backward()` or the optimizer step — those run outside autocast.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'bfloat16: autocast only, no scaler',
        code: `import torch

for x, y in loader:
    x, y = x.to(device), y.to(device)
    optimizer.zero_grad()
    with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
        out = model(x)            # runs in bf16 where safe
        loss = loss_fn(out, y)
    loss.backward()               # outside autocast
    optimizer.step()`,
      },
      { kind: 'heading', text: 'float16: add a GradScaler' },
      {
        kind: 'text',
        md: 'With fp16, the scaler multiplies the loss by a large factor **before** backward so small gradients stay representable, then **unscales** them before the optimizer step. The ordering matters: `scaler.scale(loss).backward()`, then `scaler.step(optimizer)`, then `scaler.update()`. `scaler.step` skips the update automatically if it detects inf/NaN gradients, and `scaler.update()` adjusts the scale for next time.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'float16: the full GradScaler loop in the correct order',
        code: `import torch

scaler = torch.amp.GradScaler("cuda")

for x, y in loader:
    x, y = x.to(device), y.to(device)
    optimizer.zero_grad()
    with torch.autocast(device_type="cuda", dtype=torch.float16):
        out = model(x)
        loss = loss_fn(out, y)
    scaler.scale(loss).backward()   # 1. scale up, then backward
    scaler.step(optimizer)          # 2. unscale + step (skips if inf/NaN)
    scaler.update()                 # 3. adjust scale factor for next iter`,
      },
      {
        kind: 'visual',
        title: 'Why fp16 needs scaling',
        ascii: `gradient ~ 1e-8  in fp16  -> flushes to 0  (lost!)
                 × scale 65536
scaled grad ~ 6.5e-4 in fp16 -> representable (kept)
                 ÷ scale (unscale before step)
final grad ~ 1e-8  applied correctly in fp32 weights`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Do not call .step() directly when using a scaler',
        md: 'With fp16 + GradScaler you must use `scaler.step(optimizer)`, not `optimizer.step()`. Calling the optimizer directly would step on **scaled** gradients (or gradients that should have been skipped due to inf/NaN), corrupting your weights. If you need to clip gradients, call `scaler.unscale_(optimizer)` first, then clip, then `scaler.step`.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Memory and speed, concretely',
        md: 'Mixed precision cuts activation memory roughly in half (activations dominate memory in deep nets), letting you fit larger batches or models. The speedup comes from Tensor Cores doing 16-bit matmuls; it is largest on big matmul/conv-heavy models and smallest on tiny or memory-bound ones.',
      },
    ],
    codeExamples: [
      {
        title: 'Gradient clipping with a GradScaler (unscale first)',
        code: `import torch

scaler = torch.amp.GradScaler("cuda")

for x, y in loader:
    optimizer.zero_grad()
    with torch.autocast(device_type="cuda", dtype=torch.float16):
        loss = loss_fn(model(x), y)
    scaler.scale(loss).backward()
    scaler.unscale_(optimizer)                       # bring grads to true scale
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    scaler.step(optimizer)
    scaler.update()`,
        explanation:
          'Clipping must happen on the true (unscaled) gradients, so call scaler.unscale_ before clipping. scaler.step then knows the gradients are already unscaled and will not unscale twice.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using a GradScaler with bfloat16',
        fix: 'bf16 has float32 range and does not underflow, so a scaler is unnecessary (and the API will warn). Just use autocast with dtype=torch.bfloat16.',
        bad: 'scaler = GradScaler(); with autocast(dtype=torch.bfloat16): ...',
        good: 'with torch.autocast("cuda", dtype=torch.bfloat16): ...  # no scaler',
      },
      {
        mistake: 'Wrapping backward() or optimizer.step() inside autocast',
        fix: 'Only the forward pass and loss go inside the autocast region. Backward and the optimizer step run outside it.',
        bad: 'with torch.autocast(...):\n    loss = loss_fn(...)\n    loss.backward()   # wrong place',
        good: 'with torch.autocast(...):\n    loss = loss_fn(...)\nloss.backward()       # outside',
      },
    ],
    expertTips: [
      {
        tip: 'Reach for bfloat16 by default on Ampere or newer.',
        why: 'It gives most of the speed and memory benefit of fp16 without the GradScaler bookkeeping or the risk of an inf/NaN scale spiral, so your loop stays simple and robust.',
        when: 'Any modern NVIDIA GPU (A100, H100, RTX 30/40 series) or TPU.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r16'],
    nextLessonId: 'l7-2',
  },
  {
    id: 'l7-2',
    title: 'Gradient Accumulation',
    slug: 'gradient-accumulation',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Simulate a large batch on a small GPU by running several forward/backward passes before each optimizer step. Divide the loss by the number of accumulation steps so the averaged gradient matches a true large batch.',
    objectives: [
      'Explain how accumulating gradients over N micro-batches emulates a batch N times larger',
      'Divide the loss by accumulation steps to keep the gradient scale correct',
      'Step the optimizer and zero gradients only every N micro-batches',
      'Combine gradient accumulation with mixed precision correctly',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r16'],
    nextLessonId: 'l7-3',
  },
  {
    id: 'l7-3',
    title: 'Distributed Data Parallel (DDP)',
    slug: 'distributed-data-parallel',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 40,
    summary:
      'The standard way to train across multiple GPUs: one process per GPU, each with a full model replica, gradients synchronized by all-reduce. We cover why DDP beats DataParallel, process groups, DistributedSampler, and launching with torchrun.',
    objectives: [
      'Explain why DDP (multi-process) is preferred over DataParallel (single-process)',
      'Set up a process group and run one process per GPU',
      'Use DistributedSampler so each rank sees a disjoint shard of the data',
      'Understand gradient all-reduce and launch a script with torchrun',
    ],
    body: [
      {
        kind: 'text',
        md: 'To train on many GPUs you replicate the model and split the batch across them. PyTorch has two ways to do this, and only one is recommended. **DistributedDataParallel (DDP)** runs one process per GPU and synchronizes gradients with an efficient all-reduce. It is the standard for multi-GPU and multi-node training.',
      },
      { kind: 'heading', text: 'Why DDP, not DataParallel' },
      {
        kind: 'visual',
        title: 'DataParallel vs DistributedDataParallel',
        ascii: `DataParallel (avoid)
  one Python process drives all GPUs
  GIL bottleneck + scatter/gather every step
  GPU 0 does extra work -> imbalance

DistributedDataParallel (use this)
  one process PER GPU, no GIL contention
  gradients all-reduced directly between GPUs
  scales to many nodes`,
      },
      {
        kind: 'text',
        md: '`DataParallel` is single-process, multi-threaded — the Python GIL serializes it and GPU 0 becomes a bottleneck gathering outputs. **DDP** sidesteps both by giving each GPU its own process. It is faster, scales to multiple machines, and is the only option you should reach for today.',
      },
      { kind: 'heading', text: 'The core idea: replicas + all-reduce' },
      {
        kind: 'text',
        md: 'Every process holds a full **replica** of the model and processes a **different shard** of each batch. After `loss.backward()`, DDP automatically **all-reduces** the gradients: every process sums (and averages) gradients across all replicas, so they all apply the same update and the models stay identical. Because the replicas start equal and get identical gradients, they remain in lockstep forever.',
      },
      {
        kind: 'visual',
        title: 'Gradient all-reduce keeps replicas in sync',
        ascii: `GPU0 batch shard ─┐ grads g0 ┐
GPU1 batch shard ─┤ grads g1 ├─ all-reduce ─► avg(g0,g1,g2,g3)
GPU2 batch shard ─┤ grads g2 │      (sum/N)    applied on ALL
GPU3 batch shard ─┘ grads g3 ┘                  -> replicas equal`,
      },
      { kind: 'heading', text: 'Process group, rank, and world size' },
      {
        kind: 'text',
        md: 'A **process group** is the set of processes that communicate. Each process has a **rank** (its id, 0..N-1) and they share a **world size** (total process count). The `nccl` backend is the fast path for NVIDIA GPUs. `torchrun` sets the `RANK`, `LOCAL_RANK`, and `WORLD_SIZE` environment variables for you.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A minimal DDP training script (ddp_train.py)',
        code: `import os
import torch
import torch.distributed as dist
import torch.nn as nn
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data import DataLoader, DistributedSampler

def main():
    dist.init_process_group("nccl")          # reads env from torchrun
    rank = int(os.environ["LOCAL_RANK"])
    torch.cuda.set_device(rank)

    model = nn.Linear(10, 2).cuda(rank)
    model = DDP(model, device_ids=[rank])    # wrap once
    opt = torch.optim.Adam(model.parameters())

    sampler = DistributedSampler(dataset)    # disjoint shard per rank
    loader = DataLoader(dataset, batch_size=32, sampler=sampler)

    for epoch in range(epochs):
        sampler.set_epoch(epoch)             # reshuffle differently each epoch
        for x, y in loader:
            x, y = x.cuda(rank), y.cuda(rank)
            opt.zero_grad()
            loss = loss_fn(model(x), y)
            loss.backward()                  # DDP all-reduces grads here
            opt.step()

    dist.destroy_process_group()

if __name__ == "__main__":
    main()`,
      },
      {
        kind: 'code',
        lang: 'bash',
        caption: 'Launch one process per GPU with torchrun',
        code: `# 4 GPUs on a single machine
torchrun --standalone --nproc_per_node=4 ddp_train.py`,
        output: '[rank0]: epoch 0 ...\n[rank1]: epoch 0 ...\n[rank2]: epoch 0 ...\n[rank3]: epoch 0 ...',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'DistributedSampler with set_epoch is not optional',
        md: 'Without `DistributedSampler`, every rank trains on the **same** data — you waste GPUs and get no speedup. And without `sampler.set_epoch(epoch)`, every epoch reuses the same shuffle on every rank. Both are easy to forget and silently hurt training.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Do logging and checkpointing on rank 0 only',
        md: 'All ranks run the same code, so an unguarded `print`, progress bar, or `torch.save` fires N times and can corrupt a checkpoint. Guard them with `if rank == 0:`. The model weights are identical across ranks, so saving from rank 0 is sufficient.',
      },
    ],
    codeExamples: [
      {
        title: 'Saving and loading a DDP checkpoint correctly',
        code: `import torch

# SAVE: unwrap .module and save only on rank 0
if rank == 0:
    torch.save(model.module.state_dict(), "ckpt.pt")
dist.barrier()   # other ranks wait until the save is done

# LOAD: load into the underlying module on every rank, map to its GPU
state = torch.load("ckpt.pt", map_location=f"cuda:{rank}")
model.module.load_state_dict(state)`,
        explanation:
          'A DDP-wrapped model stores the real network in .module. Save that state_dict (not the DDP wrapper) so the checkpoint loads cleanly into a plain model later. dist.barrier() prevents a rank from reading a half-written file.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting DistributedSampler so every GPU sees the same data',
        fix: 'Pass sampler=DistributedSampler(dataset) to the DataLoader and call sampler.set_epoch(epoch) each epoch.',
        bad: 'loader = DataLoader(dataset, shuffle=True)   # every rank: same data',
        good: 'loader = DataLoader(dataset, sampler=DistributedSampler(dataset))',
      },
      {
        mistake: 'Saving model.state_dict() instead of model.module.state_dict() under DDP',
        fix: 'Unwrap the DDP container with .module before saving so keys are not prefixed with "module.".',
        bad: 'torch.save(model.state_dict(), "ckpt.pt")',
        good: 'torch.save(model.module.state_dict(), "ckpt.pt")',
      },
    ],
    expertTips: [
      {
        tip: 'Use torchrun, not the old torch.distributed.launch.',
        why: 'torchrun is the current supported launcher; it sets RANK/LOCAL_RANK/WORLD_SIZE, handles elastic restarts, and works for both single-node and multi-node without code changes.',
        when: 'Any DDP job, single machine or cluster.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r17'],
    nextLessonId: 'l7-4',
  },
  {
    id: 'l7-4',
    title: 'Multi-GPU Training in Practice',
    slug: 'multi-gpu-in-practice',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'The practical side of multi-GPU: effective batch size and learning-rate scaling, synchronizing metrics across ranks with all_reduce, handling BatchNorm with SyncBatchNorm, and letting a framework like Lightning manage the boilerplate.',
    objectives: [
      'Reason about effective batch size and scale the learning rate accordingly',
      'Aggregate loss/accuracy across ranks with dist.all_reduce',
      'Replace BatchNorm with SyncBatchNorm when per-GPU batches are small',
      'Decide when to hand DDP boilerplate to a framework (e.g. Lightning)',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r17', 'r46'],
    nextLessonId: 'l7-5',
  },
  {
    id: 'l7-5',
    title: 'Model Parallelism Overview',
    slug: 'model-parallelism-overview',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'When a model is too big to fit on one GPU, split the model itself across devices. An overview of tensor parallelism (split within a layer) and pipeline parallelism (split across layers), and how they differ from data parallelism.',
    objectives: [
      'Distinguish model parallelism from data parallelism',
      'Describe pipeline parallelism (layers across GPUs) and its bubble overhead',
      'Describe tensor parallelism (split a single layer across GPUs)',
      'Know that real large-model training combines data, tensor, and pipeline parallelism',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r18'],
    nextLessonId: 'l7-6',
  },
  {
    id: 'l7-6',
    title: 'Fully Sharded Data Parallel (FSDP) Overview',
    slug: 'fsdp-overview',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'FSDP shards parameters, gradients, and optimizer state across GPUs instead of replicating them, so you can train models far larger than one GPU could hold. Parameters are gathered just in time for each layer, then re-sharded.',
    objectives: [
      'Explain how FSDP shards params, gradients, and optimizer state across ranks',
      'Contrast FSDP memory use with DDP (which replicates everything)',
      'Describe just-in-time all-gather of a layer shard during forward/backward',
      'Know when to choose FSDP: models too big for a single GPU',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r18'],
    nextLessonId: 'l7-7',
  },
  {
    id: 'l7-7',
    title: 'Activation Checkpointing and Memory-Efficient Training',
    slug: 'activation-checkpointing',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Trade compute for memory: instead of storing every activation for the backward pass, checkpoint segments and recompute their activations during backward. This shrinks the activation memory that usually dominates deep-network training.',
    objectives: [
      'Explain why activations dominate training memory in deep networks',
      'Use torch.utils.checkpoint to recompute activations during backward',
      'Reason about the compute-vs-memory trade-off it makes',
      'Combine checkpointing with mixed precision to fit larger models or batches',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r8'],
    nextLessonId: 'l7-8',
  },
  {
    id: 'l7-8',
    title: 'Efficient Batch Sizing and GPU Utilization',
    slug: 'batch-sizing-gpu-utilization',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary:
      'Find the batch size that keeps the GPU busy without OOMing, read nvidia-smi and profiler utilization, and recognize when you are input-bound (dataloader) versus compute-bound (kernels) so you optimize the right thing.',
    objectives: [
      'Find the largest stable batch size from peak memory measurements',
      'Read GPU utilization from nvidia-smi and the profiler',
      'Distinguish input-bound from compute-bound training',
      'Use larger batches plus LR scaling to improve throughput',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r20'],
    nextLessonId: 'l7-9',
  },
  {
    id: 'l7-9',
    title: 'Efficient Inference and Knowledge Distillation',
    slug: 'efficient-inference-distillation',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Make models cheap to serve: use inference_mode and the right precision, fuse and compile for throughput, and train a small "student" to mimic a large "teacher" via knowledge distillation for a smaller model with most of the accuracy.',
    objectives: [
      'Use torch.inference_mode and eval() correctly for serving',
      'Apply torch.compile and half precision to speed up inference',
      'Explain knowledge distillation: student matches teacher soft targets',
      'Choose a distillation temperature and combine soft and hard-label losses',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r22'],
    nextLessonId: 'l7-10',
  },
  {
    id: 'l7-10',
    title: 'Quantization and Pruning Overview',
    slug: 'quantization-pruning-overview',
    level: 7,
    moduleId: 'm7',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    summary:
      'Shrink and speed up models for deployment. Quantization represents weights/activations in int8 (post-training or quantization-aware), and pruning zeros out unimportant weights for sparsity. Both trade a little accuracy for smaller, faster models.',
    objectives: [
      'Explain int8 quantization and the post-training vs quantization-aware choice',
      'Describe the accuracy-vs-size/speed trade-off of quantization',
      'Apply structured vs unstructured pruning with torch.nn.utils.prune',
      'Know when quantization and pruning are worth it for deployment',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r22', 'r21'],
    nextLessonId: 'l8-1',
  },
]
