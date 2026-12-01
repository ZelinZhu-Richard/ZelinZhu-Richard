<p align="center">
  <a href="https://zelinzhu-richard.github.io/">
    <img src="./assets/rotation.svg" width="100%" alt="Rotating header for Richard (Zelin) Zhu, four designs in turn: a market terminal (building ZeroMind; ML research at UNC PRIMES; quant dev at MeridianAlgo; shipped Nexus Tensor Alpha and EqualVoice), a 1930s night-train travel poster, a star chart of things shipped, and a ski trail map with runs named after his work.">
  </a>
</p>

<p align="center">
  <a href="https://zelinzhu-richard.github.io/">zelinzhu-richard.github.io</a> ·
  <a href="https://www.linkedin.com/in/zelin-zhu/">LinkedIn</a> ·
  <a href="https://x.com/zzl_richard">X</a>
</p>

### `SESSION`

```text
8=FIX.4.4|35=A|49=ZelinZhu-Richard|56=GITHUB|52=20261130-03:00:00.000|98=0|108=30|58=high school senior, ML + quant, building in public|10=000|
```

<sub>Logon accepted. `49` sender, `52` sending time (aurora hour), `58` free text.</sub>

### `MANDATE`

```yaml
# strategy.yaml
trader:     Richard (Zelin) Zhu
desk:       ml + quant
stage:      high school senior
universe:   [statistics, machine-learning, quant, ai-evaluation, logic, judgement]
execution:  one shipped thing at a time       # build in public
horizon:    [algorithm developer, trader, hedge fund manager]
overnight:  "03:00 · snow · northern lights"
off_desk:   skiing
locales:    [en, zh, wuu]                      # English, Mandarin, Shanghainese
```

### `POSITIONS`

| SYM | Instrument | Side | TIF | OrdStatus | Thesis |
|:--|:--|:--|:--|:--|:--|
| `ZMND` | **ZeroMind** | `LONG` | `GTC` | **`PARTIALLY_FILLED`** | One agent that runs on every frontier model, keeps a single memory of your whole life, and gets better at it every week. Filled so far: a repo and a demo slide. |
| `PRMS` | **UNC PRIMES** | `LONG` | `GTC` | `WORKING` | Machine learning research on images. |
| `APEX` | **MeridianAlgo · Apex Analysis** | `LONG` | `GTC` | `WORKING` | Quant developer since Sep 2025 on [Apex Analysis](https://apexanalysis.streamlit.app/), an open-source ML stock analysis platform, with a five-person engineering team. [repo](https://github.com/ZelinZhu-Richard/Apex-Analysis) |

### `BLOTTER`

```diff
  DATE      SIDE   SYM    EVENT
+ 2025      BUY    NTA    open Nexus Tensor Alpha: solo AI-native quant research
+ 2025-09   BUY    APEX   join MeridianAlgo as quant developer
+ 2026      BUY    EQVC   EqualVoice: accent-bias benchmark for speech-to-text
+ 2026      FILL   EQVC   Duke SCAI Hackathon finalist, the only all-high-school team (captain)
- 2026-06   CLOSE  NTA    close Nexus Tensor Alpha: MoE forecasting + multi-LLM agent layer
+ NOW       BUY    ZMND   ZeroMind: one agent, every frontier model, one memory
```

<sub>Tickets: [`NTA`](https://github.com/ZelinZhu-Richard/Nexus-Tensor-Alpha) ([live](https://al9ha.vercel.app/)) · [`EQVC`](https://github.com/ZelinZhu-Richard/SCAI-duke-2026) ([Devpost](https://devpost.com/software/equalvoice-jf1y79)) · [`APEX`](https://github.com/ZelinZhu-Richard/Apex-Analysis)</sub>

### `SIDE BOOK`

| SYM | Strategy | Type | Venue |
|:--|:--|:--|:--|
| `PPNO` | [Paper Piano](https://zelinzhu-richard.github.io/ppiano/) | chords from hand gestures, or a keyboard drawn on paper | browser, on-device |
| `DMEX` | [Domain Expansion](https://zelinzhu-richard.github.io/domainexp/) | frame a window with your fingers; it turns to pixels | browser, on-device |
| `GYM` | [Gym](https://zelinzhu-richard.github.io/gym/) | push-up counter; fly a bird with your body | browser, on-device |
| `DAILY` | [Daily](https://zelinzhu-richard.github.io/daily/) | habit game: finished tasks feed pets | browser |
| `STARSEA` | [The Starsea Line](https://github.com/ZelinZhu-Richard/ZelinZhu-Richard.github.io/tree/main/workspace/starsea) | 72-second anime short, rendered entirely from code | film |
| `POV` | [POV Films](https://github.com/ZelinZhu-Richard/ZelinZhu-Richard.github.io/tree/main/workspace/pov-films) | five first-person night films, Blender + three.js | film |
| `NRAIN` | [Neon Rain](https://zelinzhu-richard.github.io/video/) | agentic AI filmmaking | film |

### `EXECUTION STACK`

```ini
; stack.lock
[lang]    python  c++  typescript  javascript
[ml]      pytorch  tensorflow  scikit-learn  numpy  pandas
[web]     react  next.js  fastapi  three.js
[render]  blender
[ops]     docker  git  figma
```

### `RISK`

```text
max_concurrent_ships   1
open_positions         3      ZMND  PRMS  APEX
closed_positions       2      NTA   EQVC
leverage               none   (high school senior)
```

<sub>Positions are projects, not securities. Not investment advice.</sub>

<sub>More on [my site](https://zelinzhu-richard.github.io/), including my [curated GitHub stars](https://zelinzhu-richard.github.io/github/stars/) and [research stack](https://zelinzhu-richard.github.io/github/stars/research/). I speak English, Mandarin and Shanghainese. The rotating header is drawn by code in [`tools/`](tools/): each design has its own `build.mjs`, and `tools/rotation/build.mjs` combines them.</sub>
