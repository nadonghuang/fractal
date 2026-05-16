<p align="center">
  <img src="https://img.shields.io/npm/v/fractal.svg" alt="npm version"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/npm/l/fractal.svg" alt="License"/>
  <img src="https://img.shields.io/badge/Zero_Deps-✅-success?style=for-the-badge" alt="Zero Deps"/>
  <img src="https://img.shields.io/badge/True_Color-🎨-blueviolet?style=for-the-badge" alt="True Color"/>
</p>

<h1 align="center">
  🔬 fractal
</h1>

<p align="center">
  <strong>Interactive terminal fractal explorer — Mandelbrot & Julia sets with True Color rendering</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-installation">Install</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-demo">Demo</a> •
  <a href="#-palettes">Palettes</a> •
  <a href="#-presets">Presets</a> •
  <a href="#-license">License</a>
</p>

---

<details>
<summary>🎬 <strong>Watch the Demo</strong></summary>

<p align="center">
  <img src="demo.gif" alt="fractal demo" width="600"/>
  <br/>
  <em>Interactive fractal rendering with 8 color palettes and 15+ presets</em>
</p>
</details>

---

## ✨ Features

- 🎨 **True Color Rendering** — Beautiful fractal images using ANSI True Color + Unicode half-block characters (▀) for double vertical resolution
- 🔬 **Mandelbrot & Julia Sets** — Explore both classic fractal types with smooth coloring algorithm
- 🔍 **Interactive Zoom & Pan** — Arrow keys to pan, +/- to zoom, real-time recomputation
- 🎭 **8 Color Palettes** — Classic, Fire, Aurora, Ocean, Neon, Earth, Grayscale, Scientific
- ⚡ **8 Julia Presets** — Classic, Lightning, Spiral, Dendrite, Rabbit, San Marco, Siegel Disk, Dragon
- 📍 **7 Mandelbrot Hotspots** — Seahorse Valley, Elephant Valley, Spiral Island, and more
- 🖥️ **ASCII Mode** — Works in any terminal, even without color support
- 📦 **Zero Dependencies** — Pure Node.js stdlib, no external packages
- 💾 **Save to File** — Export current view as text file
- 🧪 **31 Tests** — Comprehensive test suite for math, computation, and rendering

## 📦 Installation

```bash
npm install -g fractal
```

Or use npx (no install needed):
```bash
npx fractal
```

## 🚀 Usage

### Interactive Mode

```bash
# Start exploring the Mandelbrot set
fractal

# Start with Julia set
fractal julia

# Use a specific color palette
fractal --palette fire

# Higher iteration count for more detail
fractal --iter 500
```

### Static Rendering

```bash
# Render one frame to terminal (great for screenshots)
fractal --static

# ASCII art mode (no ANSI colors)
fractal --static --no-color

# Fire palette, save to file
fractal --static --palette fire > fractal.txt
```

### Interactive Controls

| Key | Action |
|-----|--------|
| `← → ↑ ↓` | Pan the view |
| `+` / `-` | Zoom in / out |
| `R` | Reset to default view |
| `M` / `J` | Switch Mandelbrot / Julia mode |
| `P` | Cycle through color palettes |
| `I` / `K` | Increase / Decrease max iterations |
| `C` | Toggle color / ASCII mode |
| `1-8` | Select Julia preset or Mandelbrot hotspot |
| `L` | Show preset / hotspot list |
| `S` | Save current view to text file |
| `H` | Show help |
| `Q` / `Esc` | Quit |

### CLI Options

```
fractal [command] [options]

Commands:
  julia, j       Start in Julia set mode
  mandelbrot, mb Start in Mandelbrot mode (default)

Options:
  -p, --palette <name>     Color palette (classic|fire|aurora|ocean|neon|earth|gray|scientific)
  -i, --iter <n>           Maximum iterations (default: 150)
  -w, --width <n>          Render width in characters
  --height <n>             Render height in characters
  --no-color, --ascii      ASCII-only mode
  --static, -s             Non-interactive mode (render one frame)
  --xmin/--xmax/--ymin/--ymax <n>  Custom viewport bounds
  --jcx/--jcy <n>          Julia parameter c (real/imaginary)
  --preset <name|num>      Julia preset name or number (1-8)
  --list-palettes          Show available palettes
  --list-presets           Show Julia presets & Mandelbrot spots
  -h, --help               Show help
```

## 🎨 Palettes

| Palette | Style |
|---------|-------|
| `classic` | Ultra Fractal inspired blue tones |
| `fire` | Black → Red → Orange → Yellow → White |
| `aurora` | Cyan → Green → Purple → Blue |
| `ocean` | Deep blue → Cyan → White |
| `neon` | High saturation rainbow |
| `earth` | Brown → Green → Gold |
| `gray` | Black and white grayscale |
| `scientific` | Cosine-based periodic palette |

## 📍 Presets

### Julia Set Presets (press 1-8 in Julia mode)
1. **Classic** — c = -0.7 + 0.27015i (the iconic Julia set)
2. **Lightning** — c = -0.8 + 0.156i (branching lightning patterns)
3. **Spiral** — c = 0.285 + 0.01i (swirling spirals)
4. **Dendrite** — c = 0 + 1i (tree-like branching)
5. **Rabbit** — c = -0.123 + 0.745i (Douady rabbit)
6. **San Marco** — c = -0.75 + 0i (Basilica-like)
7. **Siegel Disk** — c = -0.391 - 0.587i (rotationally symmetric)
8. **Dragon** — c = 0.36 + 0.1i (dragon-like curves)

### Mandelbrot Hotspots (press 1-7 in Mandelbrot mode)
1. **Seahorse Valley** — Zoom 50x
2. **Elephant Valley** — Zoom 30x
3. **Spiral Island** — Zoom 100x
4. **Double Spiral** — Zoom 200x
5. **Mini Mandelbrot** — Zoom 500x
6. **Antenna** — Zoom 50x
7. **Starfish** — Zoom 80x

## 🛠️ Tech Stack

| Component | Description | Technology |
|-----------|-------------|------------|
| **Core Engine** | Complex number arithmetic, Mandelbrot/Julia computation | Vanilla JavaScript |
| **Rendering** | Terminal rendering with True Color + Unicode half-block | Custom terminal output |
| **CLI** | Command-line interface with argument parsing | Node.js stdlib |
| **Testing** | Unit tests for math, computation, rendering | Node.js assert |
| **Color System** | 8 color palettes with HSL/RGB conversion | Custom color library |

## 📁 Project Structure

```
fractal/
├── src/
│   ├── complex.js      # Complex number arithmetic
│   ├── compute.js      # Mandelbrot/Julia computation + smooth coloring
│   ├── palette.js      # 8 color palettes + HSL/RGB conversion
│   ├── render.js       # Terminal rendering (True Color + ASCII)
│   ├── interactive.js  # Interactive explorer (FractalExplorer class)
│   └── index.js        # Public API entry point
├── bin/
│   └── cli.js          # CLI entry point
├── test/
│   └── test.js         # 31 unit tests
├── README.md
├── LICENSE             # MIT
├── package.json
└── .gitignore
```

## 🔧 How It Works

**Smooth Coloring Algorithm**: Instead of integer iteration counts, uses the normalized iteration count formula:

```
smooth = n + 1 - log(log(|z_n|)) / log(2)
```

This produces continuous color gradients instead of visible "bands" between iteration levels.

**Double Vertical Resolution**: Uses the Unicode half-block character `▀` (upper half block) with foreground color for the top pixel and background color for the bottom pixel, effectively doubling the vertical resolution of the terminal.

**Complex Number Arithmetic**: Custom zero-dependency complex number library supporting addition, multiplication, squaring, modulus, conjugate, and division.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Made with 🔬 by <a href="https://github.com/nadonghuang">nadonghuang</a>
  <br/>
  <sub>If you find this useful, please give it a ⭐!</sub>
</p>