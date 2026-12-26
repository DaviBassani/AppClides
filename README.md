<div align="center">

# 📐 Euclides Web
### Dynamic Geometry & Artificial Intelligence

> *"There is no royal road to geometry."* — Euclid

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini API](https://img.shields.io/badge/AI-Gemini_Flash-8E75B2?logo=google&logoColor=white)](https://ai.google.dev/)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?style=flat&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/bassani)

[Live Demo](https://euclids.vercel.app/) • [Technical Documentation (Architecture)](./ARCHITECTURE.md) • [Report Bug](https://github.com/DaviBassani/AppClides/issues)

</div>

---

## 📑 Table of Contents
- [About the Project](#-about-the-project)
- [Features](#-features)
- [How to Use](#-how-to-use)
- [Development Guide](#-development-guide)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [Support the Project](#-support-the-project)
- [License](#-license)

---

## 🔭 About the Project

**Euclides Web** is a reimagine of classical geometry tools (ruler and compass) for the Artificial Intelligence era.

Unlike purely mathematical software like GeoGebra, Euclides Web incorporates an **AI Persona** trained to act as Euclid of Alexandria himself. He doesn't just calculate; he teaches, demonstrates, and engages in Socratic dialogue with the student, utilizing the infinite canvas as his digital papyrus.

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| **🤖 AI Mentor** | A chat integrated with the Gemini API (Google) that "sees" the board and can create shapes, explain theorems, or correct constructions. |
| **📐 Infinite Canvas** | A virtual Cartesian plane with infinite zoom and pan, rendered in vector SVG for maximum precision. |
| **🧲 Smart Snap** | Magnetic attraction system that automatically detects intersections, midpoints, and grid alignments. |
| **📱 Mobile First** | Responsive interface with multi-touch gesture support (pinch-to-zoom, two-finger pan). |
| **⚡ Performance** | Built with React 19 and optimized rendering, ensuring 60 FPS even with complex constructions. |
| **💾 Persistence** | Your theorems and sketches are automatically saved in the browser. |
| **👥 Multiplayer (Beta)** | Share one workspace by link, edit together, and see collaborator cursors in real time. |
| **📖 Interactive Elements (Pilot)** | Read Heath's 23 definitions, 5 postulates, and 5 common notions; build Propositions I–III; and follow citations with hover previews and deep links. |

---

## 🚀 How to Use

### For Students and Teachers
1. **Access:** Open the [Live Demo](https://euclids.vercel.app/).
2. **Explore:** Use the bottom bar to select tools (Point, Line, Circle).
3. **Interact:** Click the Chat button and ask: *"Master, draw an equilateral triangle."*
4. **Learn:** Watch as the AI manipulates the board in real-time.

### For Readers of the Elements
1. **Open:** Visit [Euclides Elements — Book I](https://euclids.vercel.app/elements/book-i).
2. **Read:** Each proposition starts with the historical English text and a lightweight static diagram.
3. **Construct:** Activate the canvas to follow the validated steps, or explore the completed figure.
4. **Continue:** Lesson progress stays in the browser; any lesson board can be opened as a normal Studio workspace.

The pilot uses the main translated text from Thomas L. Heath's public-domain 1908 edition, without his introduction, notes, or commentary. Modern guided instructions are explicitly separated from the historical text. See `services/elements/README.md` for provenance and coverage.

---

## 🛠 Development Guide

Follow these steps to run the project locally.

### Prerequisites
*   **Node.js** 22.12 or higher (active LTS).
*   An API key from [Google AI Studio](https://aistudio.google.com/).
*   A [Supabase](https://supabase.com/) project for optional multiplayer support.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/DaviBassani/AppClides.git
    cd AppClides
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment:**
    Copy the example and fill in your credentials:
    ```bash
    cp .env.example .env
    ```
    `GEMINI_API_KEY` is server-only. The Supabase anon key is public by design and must never be replaced with a `service_role` or secret key.

4.  **Run:**
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:3000`.
    For explicit LAN testing, run `DEV_HOST=0.0.0.0 npm run dev`; the default only binds to localhost.

5.  **Validate changes:**
    ```bash
    npm run check
    npm audit --audit-level=high
    ```

---

## 🏗 Project Structure

For a deep dive into the architecture (Clean Code, SOLID, Design Patterns), read **[ARCHITECTURE.md](./ARCHITECTURE.md)**.

Quick directory summary:
*   `components/canvas`: SVG rendering components (dumb/presentational).
*   `components/elements`: Static reading pages and the lazy guided-lesson experience.
*   `hooks/`: Business logic and state management (smart/container).
*   `services/elements`: Book I content, lesson validators, provenance, and progress recovery.
*   `services/`: Realtime collaboration protocol and Gemini client integration.
*   `utils/`: Pure math (intersections, analytic geometry).

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add: AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

### Multiplayer Beta Security

Shared-room URLs are bearer capabilities: anyone with the link can edit that board. Do not use the beta for sensitive information. Deployments intended for untrusted public traffic should add Supabase private-channel authorization and distributed rate limiting for `/api/chat` before general availability.

---

## ☕ Support the Project

If Euclides Web has been useful for your studies or teaching, consider supporting continuous development by buying me a coffee! This helps keep the code clean, servers running, and the AI smart.

<a href="https://buymeacoffee.com/bassani" target="_blank">
<img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" >
</a>

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

<div align="center">
  <br />
  <sub>Developed with ❤️ and geometry.</sub>
</div>
