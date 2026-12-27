# Personal Portfolio

The source for [laksh.us](https://laksh.us): a full-screen halftone Golden Gate, with separate pages for research, work, posts and about.

## ✨ Features

- **Halftone bay**: a canvas scene that arrives in order (the tide washes in, the bridge lifts out of it, the sun rises); any input skips it. Its dots scatter near the pointer, settle, then stop using the CPU
- **A picture per page**: a lighthouse on Research, a cable car on Work that climbs from the first projects to the newest role, pelicans on Posts, and a turning globe with small icons in orbit on About, all drawn as moving halftone dots
- **Day and night**: click the half-circle in the header, or the bridge on the landing; the choice is remembered
- **Accessible**: keyboard and touch support, reduced motion, and a static image when canvas is unavailable
- **MDX posts** at `/blog`, projects and earlier roles at `/projects`

## 🛠️ Tech Stack

- **Framework**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Artwork**: Canvas 2D
- **Build Tool**: Vite
- **Posts**: MDX
- **Deployment**: Vercel

## 📂 Project Structure

```
src/
├── pages/              # One file per page
├── components/
│   ├── art/            # The halftone engine and one file per page picture
│   ├── home/           # The halftone bay (scene, entrance, motion, controller)
│   ├── site/           # Navigation, footer, scrolling, paper/code/writeup links
│   └── blog/           # Post list and post pages
├── content/
│   ├── role.ts         # The Variance start setting
│   ├── profile.ts      # Name and contact links
│   └── blog/           # MDX posts
├── data/projects.ts    # Research, projects, roles and programs
├── domain/cards.ts     # Types and validation for that data
├── lib/                # Day and night preference, entrance state, the cable car's ride
└── styles/tide.css     # Colors, type and layout
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/LakshyaChaudhry/personal-portfolio.git
cd personal-portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Building for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🎨 Customization

### Switching the Variance role on

One setting controls both the line under the name and the Variance row in Work: `VARIANCE_STARTED_ON_RELEASE` in `src/content/role.ts`.

| | Under the name | Variance in Work |
| --- | --- | --- |
| `false` (current release) | AI at Purdue | hidden |
| `true` | ML @ Variance | first row |

After the start is confirmed, change it to `true` and release. Nothing else needs editing.

To look at either version without changing the setting:

```bash
npm run dev                                 # after the start (.env.development)
VITE_VARIANCE_STARTED=false npm run dev     # before the start
VITE_VARIANCE_STARTED=true npm run build    # a production build after the start
```

### Updating research, projects and roles

Edit `src/data/projects.ts`. An entry with a `home` block appears on `/research` or `/work` in that shorter wording. Projects, and roles without one, appear on `/projects`.

### Changing theme colors

Edit the variables at the top of `src/styles/tide.css`. The artwork palettes are in `src/components/home/bayScene.ts`.

## 🌐 Deployment

This project is configured for easy deployment on Vercel:

1. Push your code to GitHub
2. Import the project in Vercel
3. Deploy with default settings

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Lakshya Chaudhry**

- GitHub: [@LakshyaChaudhry](https://github.com/LakshyaChaudhry)
- LinkedIn: [Lakshya Chaudhry](https://www.linkedin.com/in/lakshya-chaudhry-a0155a311)
- Email: lakshchaudhry@gmail.com

## 🙏 Acknowledgments

- Design inspiration from [krishgarg.ca](https://www.krishgarg.ca)

---

⭐ Star this repo if you find it helpful!
