import type { Lesson } from '../../types'


export const m5Lessons: Lesson[] = [
  {
    id: 'l5-1',
    title: 'Text Preprocessing and Tokenization',
    slug: 'text-preprocessing-tokenization',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Models eat numbers, not strings. Tokenization splits text into units (words, subwords, or characters) and maps each to an integer id — the first step of every NLP pipeline.',
    objectives: [
      'Explain why text must be converted to integer ids before a model can use it',
      'Contrast word-level, subword (BPE/WordPiece), and character-level tokenization',
      'Build a vocabulary and handle unknown and special tokens',
      'Tokenize and encode a batch of strings into id tensors',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r39'],
    nextLessonId: 'l5-2',
  },
  {
    id: 'l5-2',
    title: 'Embeddings',
    slug: 'embeddings',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'An embedding layer is a learnable lookup table that maps each token id to a dense vector. Those vectors capture meaning: similar tokens end up near each other in vector space.',
    objectives: [
      'Explain nn.Embedding as a trainable id-to-vector lookup table',
      'Choose vocabulary size and embedding dimension',
      'Distinguish one-hot encoding from dense embeddings and say why dense wins',
      'Initialize from or fine-tune pretrained embeddings',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r31', 'r39'],
    nextLessonId: 'l5-3',
  },
  {
    id: 'l5-3',
    title: 'Text Pipelines: Padding and Masking',
    slug: 'text-padding-masking',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Sequences in a batch have different lengths, but tensors are rectangular. Padding makes them equal length; masking tells the model which positions are real so padding does not corrupt the result.',
    objectives: [
      'Pad variable-length sequences into a rectangular batch tensor',
      'Write a collate_fn that pads on the fly in a DataLoader',
      'Build an attention/padding mask and explain what it prevents',
      'Use pack_padded_sequence with RNNs to skip padded steps',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r39'],
    nextLessonId: 'l5-4',
  },
  {
    id: 'l5-4',
    title: 'RNNs, LSTMs, and GRUs',
    slug: 'rnns-lstms-grus',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    summary:
      'Recurrent networks process a sequence one step at a time, carrying a hidden state forward. Plain RNNs forget over long ranges because gradients vanish; LSTMs and GRUs add gates to remember selectively.',
    objectives: [
      'Explain how an RNN carries a hidden state across time steps',
      'Describe the vanishing-gradient problem and why it limits plain RNNs',
      'Explain how LSTM/GRU gates control what to keep, forget, and output',
      'Use nn.LSTM with batch_first and read its (output, (h_n, c_n)) return and shapes',
    ],
    body: [
      {
        kind: 'text',
        md: 'A feed-forward network sees a whole input at once. But language is **sequential** — word 10 depends on words 1–9. A **recurrent neural network (RNN)** processes tokens one at a time, maintaining a **hidden state** `h` that summarizes everything seen so far. At each step it combines the current input with the previous hidden state to produce a new one.',
      },
      {
        kind: 'visual',
        title: 'An RNN unrolled over time',
        ascii: `   x1        x2        x3        x4
   │         │         │         │
   ▼         ▼         ▼         ▼
 ┌────┐    ┌────┐    ┌────┐    ┌────┐
 │RNN │─h1─│RNN │─h2─│RNN │─h3─│RNN │─► h4
 └────┘    └────┘    └────┘    └────┘
   │         │         │         │
   ▼         ▼         ▼         ▼
   y1        y2        y3        y4

same weights reused at every step; h carries the past`,
        caption: 'The hidden state h is the network\'s memory of all earlier tokens.',
      },
      {
        kind: 'text',
        md: 'The same weights are applied at every step (weight sharing in time), so an RNN handles sequences of any length. Formally each step computes `h_t = tanh(W_x · x_t + W_h · h_{t-1} + b)`.',
      },
      { kind: 'heading', text: 'The vanishing-gradient problem' },
      {
        kind: 'text',
        md: 'To learn long-range dependencies, gradients must flow back through many time steps. Each step multiplies the gradient by the recurrent weight and a `tanh` derivative (< 1). Multiply many numbers below 1 together and the gradient shrinks toward zero — so the network **cannot learn** that a word now depends on something 50 steps ago. (The opposite, exploding gradients, can also happen.) Plain RNNs effectively have a short memory.',
      },
      { kind: 'heading', text: 'LSTM and GRU: gates to the rescue' },
      {
        kind: 'text',
        md: 'The **LSTM** (Long Short-Term Memory) adds a separate **cell state** `c` that runs through the sequence with only minor, gated edits — an information highway that lets gradients flow without vanishing. Small neural **gates** (each a sigmoid producing values in 0–1) decide what to do:\n\n- **forget gate**: how much of the old cell state to erase\n- **input gate**: how much new information to write\n- **output gate**: how much of the cell state to expose as the hidden state\n\nThe **GRU** (Gated Recurrent Unit) is a lighter cousin with two gates and no separate cell state — fewer parameters, often comparable accuracy.',
      },
      {
        kind: 'visual',
        title: 'LSTM cell: a gated memory highway',
        ascii: `  c_{t-1} ──►(×)──────────(+)──────► c_t
              ▲             ▲
           forget        input
            gate          gate
                           ▲
  h_{t-1} ──┐          (new candidate)
            ├──► gates computed from
  x_t ──────┘      [h_{t-1}, x_t]
                           │
                        output gate
                           ▼
                          h_t ──►`,
        caption: 'The cell state c is edited gently, so gradients survive long ranges.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'nn.LSTM with batch_first, and what it returns',
        code: `import torch
import torch.nn as nn

batch, seq_len, input_size = 4, 7, 10
hidden_size, num_layers = 20, 2

# batch_first=True -> inputs/outputs are (batch, seq, feature)
lstm = nn.LSTM(input_size, hidden_size, num_layers,
               batch_first=True)

x = torch.randn(batch, seq_len, input_size)   # (4, 7, 10)
output, (h_n, c_n) = lstm(x)

print(output.shape)   # (4, 7, 20)  hidden state at EVERY time step
print(h_n.shape)      # (2, 4, 20)  final hidden, per layer
print(c_n.shape)      # (2, 4, 20)  final cell state, per layer`,
        output: 'torch.Size([4, 7, 20])\ntorch.Size([2, 4, 20])\ntorch.Size([2, 4, 20])',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'output vs h_n — pick the right one',
        md: '`output` holds the hidden state at **every** time step `(N, L, H)` — use it for tagging or attention. `h_n` is just the **last** step\'s hidden state per layer `(num_layers, N, H)` — use `h_n[-1]` for a single summary vector to feed a classifier. They contain the same final-step values; choose by whether you need all steps or just the last.',
      },
    ],
    codeExamples: [
      {
        title: 'Summarizing a sequence into one vector for classification',
        explanation:
          'A common pattern: embed token ids, run an LSTM, take the final layer\'s last hidden state h_n[-1] as a fixed-size summary, and feed it to a linear classifier. With batch_first=True every tensor is (batch, ...), which is far easier to reason about.',
        code: `import torch
import torch.nn as nn

class SeqClassifier(nn.Module):
    def __init__(self, vocab, embed=32, hidden=64, classes=2):
        super().__init__()
        self.embed = nn.Embedding(vocab, embed)
        self.lstm = nn.LSTM(embed, hidden, batch_first=True)
        self.fc = nn.Linear(hidden, classes)

    def forward(self, ids):              # ids: (N, L) token ids
        x = self.embed(ids)              # (N, L, embed)
        output, (h_n, c_n) = self.lstm(x)
        summary = h_n[-1]                # (N, hidden) last layer, last step
        return self.fc(summary)          # (N, classes)

model = SeqClassifier(vocab=1000)
ids = torch.randint(0, 1000, (4, 12))   # 4 sequences of length 12
print(model(ids).shape)                  # (4, 2)`,
        output: 'torch.Size([4, 2])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting batch_first and then indexing the wrong dimension',
        fix: 'By default nn.LSTM uses (seq, batch, feature). Set batch_first=True so everything is (batch, seq, feature), matching the rest of your pipeline.',
        bad: 'lstm = nn.LSTM(10, 20)          # output is (L, N, H) — easy to mis-slice',
        good: 'lstm = nn.LSTM(10, 20, batch_first=True)   # output is (N, L, H)',
      },
      {
        mistake: 'Using output[:, -1] as the summary when sequences are padded',
        fix: 'With right-padding, the last time step may be padding. Use packed sequences, or h_n from a packed LSTM, or gather the true last index per sequence.',
      },
    ],
    expertTips: [
      {
        tip: 'Default to a GRU (or LSTM) before ever trying a plain RNN.',
        why: 'Vanilla nn.RNN almost always underperforms because of vanishing gradients on anything but very short sequences. GRU/LSTM cost little more and train far more reliably.',
        when: 'Any sequence task longer than a handful of steps.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r31'],
    nextLessonId: 'l5-5',
  },
  {
    id: 'l5-5',
    title: 'Sequence Classification',
    slug: 'sequence-classification',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'Put the pieces together: embed tokens, encode the sequence, reduce it to a fixed-size vector, and classify. The end-to-end recipe for tasks like sentiment analysis.',
    objectives: [
      'Build an embed → encode → pool → classify pipeline',
      'Reduce a variable-length sequence to a fixed vector (last hidden, mean, or max pool)',
      'Train a sentiment classifier with CrossEntropyLoss',
      'Evaluate with accuracy and a confusion matrix',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r31'],
    nextLessonId: 'l5-6',
  },
  {
    id: 'l5-6',
    title: 'Language Modeling Basics',
    slug: 'language-modeling-basics',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'A language model predicts the next token given the ones before it. Training on this simple objective over huge corpora is the foundation of modern generative models.',
    objectives: [
      'State the next-token-prediction objective and how labels are the shifted inputs',
      'Explain autoregressive generation and sampling (greedy, temperature, top-k)',
      'Understand perplexity as a language-model metric',
      'Train a small character- or word-level language model',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r34', 'r36'],
    nextLessonId: 'l5-7',
  },
  {
    id: 'l5-7',
    title: 'The Attention Mechanism',
    slug: 'attention-mechanism',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    summary:
      'Attention lets a model look directly at any earlier token instead of squeezing everything through one fixed-size hidden state. Each output is a weighted blend of all inputs, where the weights say "how relevant is this token to me right now?"',
    objectives: [
      'Explain the RNN bottleneck that attention solves',
      'Define queries, keys, and values and the role each plays',
      'Compute scaled dot-product attention: softmax(QKᵀ/√d)·V',
      'Read an attention-weight matrix and say what it means',
    ],
    body: [
      {
        kind: 'text',
        md: 'An RNN compresses an entire sequence into one fixed-size hidden vector before producing output. For long inputs that single vector becomes an **information bottleneck** — early tokens get crushed by the time you reach the end. **Attention** removes the bottleneck: instead of relying on one summary, every output position can reach back and read directly from **all** input positions, weighting each by how relevant it is.',
      },
      { kind: 'heading', text: 'Queries, keys, and values' },
      {
        kind: 'text',
        md: 'Think of a soft dictionary lookup. Each position emits three vectors (via learned linear projections):\n\n- **Query (Q)**: what this position is *looking for*\n- **Key (K)**: what each position *offers* (its label for matching)\n- **Value (V)**: the actual *content* each position will hand over\n\nTo compute an output, you match one query against every key to get relevance scores, turn those into weights, and take a weighted sum of the values. High match → that value contributes more.',
      },
      { kind: 'heading', text: 'Scaled dot-product attention' },
      {
        kind: 'text',
        md: 'The relevance score between a query and a key is their **dot product** (large when they point the same way). Stack all queries and keys into matrices and the whole thing is:\n\n`Attention(Q, K, V) = softmax(QKᵀ / √d) · V`\n\nStep by step: `QKᵀ` gives every query-key score; dividing by `√d` (the key dimension) keeps the numbers from getting huge and saturating softmax; `softmax` turns each row of scores into weights that sum to 1; multiplying by `V` blends the values by those weights.',
      },
      {
        kind: 'visual',
        title: 'Attention weights: the word "it" attending back',
        ascii: `query: "it"   keys -> attention weights (each row sums to 1)

        The   animal  didn't  cross  ...  it  was  tired
 it →  0.04   0.71    0.03    0.05  ...  0.02 0.06  0.09
              ^^^^
        "it" attends strongly to "animal" (its referent)

softmax(Q·Kᵀ/√d) makes one row of weights per query token;
output = weighted sum of the value vectors V.`,
        caption: 'Big weight = "this token is relevant to me." Here "it" resolves to "animal".',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Scaled dot-product attention from scratch',
        code: `import torch
import torch.nn.functional as F

# One sequence of L=4 tokens, each a d=8 dim vector
L, d = 4, 8
Q = torch.randn(L, d)
K = torch.randn(L, d)
V = torch.randn(L, d)

scores = Q @ K.transpose(-2, -1) / (d ** 0.5)   # (L, L) query-key scores
weights = F.softmax(scores, dim=-1)             # (L, L) each row sums to 1
output = weights @ V                            # (L, d) blended values

print(weights.shape, output.shape)
print(weights.sum(dim=-1))   # all ones — softmax normalizes each row`,
        output: 'torch.Size([4, 4]) torch.Size([4, 8])\ntensor([1.0000, 1.0000, 1.0000, 1.0000])',
      },
      {
        kind: 'text',
        md: 'PyTorch ships a fused, numerically-stable, hardware-optimized version you should use in real code rather than the hand-rolled one above:',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'The built-in fused kernel (use this in practice)',
        code: `import torch
import torch.nn.functional as F

Q = torch.randn(4, 8)
K = torch.randn(4, 8)
V = torch.randn(4, 8)

# Handles the scaling, softmax, optional masking, and is much faster
out = F.scaled_dot_product_attention(Q, K, V)
print(out.shape)   # (4, 8)`,
        output: 'torch.Size([4, 8])',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Why divide by √d?',
        md: 'The dot product of two d-dimensional vectors has variance proportional to d, so for large d the scores grow large in magnitude. Softmax of large numbers becomes nearly one-hot, killing the gradient. Dividing by `√d` keeps scores in a sane range so the model can actually learn.',
      },
    ],
    codeExamples: [
      {
        title: 'Self-attention with a causal mask (no peeking ahead)',
        explanation:
          'In a language model a token must not attend to future tokens. You add a mask of -inf to the upper triangle of the scores before softmax, so those positions get weight ~0. F.scaled_dot_product_attention does this for you with is_causal=True.',
        code: `import torch
import torch.nn.functional as F

L, d = 4, 8
Q, K, V = torch.randn(L, d), torch.randn(L, d), torch.randn(L, d)

# is_causal=True masks out attention to future positions
out = F.scaled_dot_product_attention(Q, K, V, is_causal=True)

# Equivalent manual version, to see the mask:
scores = Q @ K.transpose(-2, -1) / (d ** 0.5)
mask = torch.triu(torch.ones(L, L), diagonal=1).bool()
scores = scores.masked_fill(mask, float("-inf"))
weights = F.softmax(scores, dim=-1)
print(weights[0])   # token 0 attends only to itself`,
        output: 'tensor([1., 0., 0., 0.])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting the 1/√d scaling',
        fix: 'Always divide QKᵀ by sqrt(key_dim) before softmax, or use F.scaled_dot_product_attention which does it for you.',
        bad: 'weights = F.softmax(Q @ K.transpose(-2, -1), dim=-1)',
        good: 'weights = F.softmax(Q @ K.transpose(-2, -1) / d**0.5, dim=-1)',
      },
      {
        mistake: 'Applying softmax over the wrong dimension',
        fix: 'Normalize over the key axis (the last dim of the score matrix) so each query\'s weights sum to 1. dim=-1 is correct for (..., L_q, L_k) scores.',
      },
    ],
    expertTips: [
      {
        tip: 'Use F.scaled_dot_product_attention instead of hand-writing the math.',
        why: 'The built-in dispatches to FlashAttention-style fused kernels, is numerically stable, supports masking and dropout, and is dramatically faster and more memory-efficient than a manual softmax(QKᵀ)V.',
        when: 'Any production or training code — keep the manual version only for learning.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r43', 'r42'],
    nextLessonId: 'l5-8',
  },
  {
    id: 'l5-8',
    title: 'Transformers from Scratch',
    slug: 'transformers-from-scratch',
    level: 5,
    moduleId: 'm5',
    difficulty: 'advanced',
    estimatedMinutes: 45,
    summary:
      'A transformer stacks attention and feed-forward layers, glued together with residual connections and layer normalization, plus positional encoding to inject word order. This is the architecture behind GPT, BERT, and modern LLMs.',
    objectives: [
      'Explain multi-head attention and why multiple heads help',
      'Describe positional encoding and why attention needs it',
      'Assemble a transformer block: attention + FFN + residual + layernorm',
      'Relate the pieces to real implementations (nanoGPT, the Annotated Transformer)',
    ],
    body: [
      {
        kind: 'text',
        md: 'The transformer is "attention is all you need" — it drops recurrence and convolution entirely and builds everything out of attention plus simple feed-forward layers. Because it has no recurrence, all positions are processed **in parallel**, which is why transformers train so much faster than RNNs on modern hardware.',
      },
      { kind: 'heading', text: 'Multi-head attention' },
      {
        kind: 'text',
        md: 'A single attention operation can only focus on one kind of relationship at a time. **Multi-head attention** runs several attention operations in parallel, each with its own learned Q/K/V projections, on lower-dimensional slices of the data. One head might track subject-verb agreement, another nearby word order, another long-range references. Their outputs are concatenated and projected back to the model dimension. Same total compute, far richer representations.',
      },
      {
        kind: 'visual',
        title: 'Multi-head attention',
        ascii: `        input (d_model)
            │
   ┌────────┼────────┐
   ▼        ▼        ▼
 head 1   head 2   head 3   ... (each: own Q,K,V, dim d_model/H)
   │        │        │
 attn     attn     attn
   │        │        │
   └────────┼────────┘
            ▼
        concat heads
            │
            ▼
      output projection  ->  (d_model)`,
        caption: 'Each head attends in its own subspace; results are concatenated.',
      },
      { kind: 'heading', text: 'Positional encoding' },
      {
        kind: 'text',
        md: 'Attention is **permutation-invariant**: shuffle the input tokens and the math gives the same set of outputs, because it has no built-in notion of order. But "dog bites man" ≠ "man bites dog". So we add a **positional encoding** to each token embedding — a vector that depends on the position index. The original paper uses fixed sinusoids of varying frequencies; modern models often learn the positions or use rotary embeddings (RoPE).',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'Sinusoidal positional encoding',
        code: `import torch
import math

def positional_encoding(seq_len, d_model):
    pos = torch.arange(seq_len).unsqueeze(1)            # (L, 1)
    i = torch.arange(0, d_model, 2)                     # even indices
    div = torch.exp(i * (-math.log(10000.0) / d_model))
    pe = torch.zeros(seq_len, d_model)
    pe[:, 0::2] = torch.sin(pos * div)                  # even dims
    pe[:, 1::2] = torch.cos(pos * div)                  # odd dims
    return pe                                           # (L, d_model)

pe = positional_encoding(seq_len=50, d_model=16)
print(pe.shape)   # add this to your token embeddings`,
        output: 'torch.Size([50, 16])',
      },
      { kind: 'heading', text: 'The transformer block' },
      {
        kind: 'text',
        md: 'One block = **multi-head attention** + a position-wise **feed-forward network (FFN)**, each wrapped in a **residual connection** and **layer normalization**. The residuals (the `x + ...`) keep gradients flowing through deep stacks (same idea as ResNet). LayerNorm stabilizes the activations. Stack N of these blocks and you have an encoder (BERT-style) or, with causal masking, a decoder (GPT-style).',
      },
      {
        kind: 'visual',
        title: 'A pre-norm transformer block',
        ascii: `   x ───────────────┐
   │                 │
 LayerNorm           │
   │                 │
 Multi-Head Attn     │
   │                 │
  (+) ◄──────────────┘   residual
   │
   ├───────────────┐
   │               │
 LayerNorm         │
   │               │
 FeedForward(FFN)  │
   │               │
  (+) ◄────────────┘   residual
   │
   ▼  output`,
        caption: 'Attention mixes information across tokens; the FFN processes each token on its own.',
      },
      {
        kind: 'code',
        lang: 'python',
        caption: 'A transformer block in ~20 lines',
        code: `import torch
import torch.nn as nn

class TransformerBlock(nn.Module):
    def __init__(self, d_model=128, n_heads=4, ff=512, p=0.1):
        super().__init__()
        self.attn = nn.MultiheadAttention(d_model, n_heads,
                                          dropout=p, batch_first=True)
        self.ln1 = nn.LayerNorm(d_model)
        self.ln2 = nn.LayerNorm(d_model)
        self.ffn = nn.Sequential(
            nn.Linear(d_model, ff), nn.GELU(),
            nn.Linear(ff, d_model), nn.Dropout(p),
        )

    def forward(self, x, mask=None):
        # pre-norm: normalize, sub-layer, then add the residual
        h = self.ln1(x)
        a, _ = self.attn(h, h, h, attn_mask=mask)   # self-attention
        x = x + a
        x = x + self.ffn(self.ln2(x))
        return x

block = TransformerBlock()
x = torch.randn(2, 10, 128)        # (batch, seq, d_model)
print(block(x).shape)              # (2, 10, 128)`,
        output: 'torch.Size([2, 10, 128])',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'Encoder vs decoder, in one line',
        md: 'An **encoder** block uses full (bidirectional) self-attention — every token sees every other (BERT). A **decoder** block uses **causal** self-attention so a token only sees the past (GPT), enabling next-token generation. A full encoder-decoder (translation) adds a cross-attention sub-layer where the decoder attends to the encoder output.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Learn from the canonical implementations',
        md: 'For the cleanest minimal GPT, read Karpathy\'s **nanoGPT** — a few hundred readable lines that train a real transformer. For a line-by-line walkthrough of the original paper, read **The Annotated Transformer**. Both are linked in the resources; reading one will make every term above click.',
      },
    ],
    codeExamples: [
      {
        title: 'Use the built-in TransformerEncoder for real work',
        explanation:
          'Writing a block from scratch is the best way to understand it, but PyTorch ships well-tested, optimized layers. nn.TransformerEncoderLayer is one block; nn.TransformerEncoder stacks N of them. Reach for these in production.',
        code: `import torch
import torch.nn as nn

layer = nn.TransformerEncoderLayer(
    d_model=128, nhead=4, dim_feedforward=512,
    batch_first=True, norm_first=True,   # pre-norm, more stable
)
encoder = nn.TransformerEncoder(layer, num_layers=6)

x = torch.randn(2, 10, 128)     # (batch, seq, d_model)
out = encoder(x)
print(out.shape)                # (2, 10, 128)`,
        output: 'torch.Size([2, 10, 128])',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Feeding token embeddings without adding positional information',
        fix: 'Self-attention has no sense of order. Add a positional encoding (or learned position embedding) to the token embeddings before the first block.',
        bad: 'x = token_embedding(ids)              # order is invisible to attention',
        good: 'x = token_embedding(ids) + pos_encoding[:seq_len]',
      },
      {
        mistake: 'Omitting the causal mask in a decoder/generative model',
        fix: 'Without a causal mask each position can attend to future tokens, leaking the answer during training. Pass a triangular attn_mask (or use is_causal).',
      },
    ],
    expertTips: [
      {
        tip: 'Prefer pre-norm (norm_first=True / LayerNorm before each sub-layer).',
        why: 'Pre-norm transformers train far more stably and tolerate much higher learning rates than the original post-norm design, especially as depth grows. It is what modern LLMs use.',
        when: 'Building or configuring any transformer deeper than a couple of layers.',
      },
    ],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r42', 'r34', 'r36'],
    nextLessonId: 'l5-9',
  },
  {
    id: 'l5-9',
    title: 'Fine-Tuning Transformers with Hugging Face',
    slug: 'finetuning-transformers-hf',
    level: 5,
    moduleId: 'm5',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    summary:
      'You almost never train a transformer from scratch. Hugging Face Transformers lets you load a pretrained model and tokenizer in a few lines and fine-tune it on your own task.',
    objectives: [
      'Load a pretrained model and its matching tokenizer with AutoModel/AutoTokenizer',
      'Tokenize a dataset and build batches for fine-tuning',
      'Fine-tune for classification with the Trainer or a plain PyTorch loop',
      'Save, reload, and run inference with the fine-tuned model',
    ],
    body: [],
    quizIds: [],
    challengeIds: [],
    resourceIds: ['r39', 'r40'],
    nextLessonId: 'l6-1',
  },
]
