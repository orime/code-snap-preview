# Code Snap Preview Template

A React-based tool to preview, edit, and export React code snippets with Tailwind CSS and Lucide Icons support.

## Features

- **Live Editor**: Paste your React code snippet.
- **Instant Preview**: Click "Preview in New Tab" to see the rendered result.
- **Single File Export**: "Download HTML" creates a standalone HTML file containing your component and all dependencies (React, ReactDOM, Tailwind, Lucide).
- **Modern Stack**: Built with Vite, React, TypeScript, and Tailwind CSS.

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Start the development server:
   ```bash
   pnpm dev
   ```

3. Open your browser at `http://localhost:5173`.

## How to Deploy

### Option 1: Static Hosting (Netlify, Vercel, S3)
1. Use the "Download HTML" button in the app.
2. Upload the `index.html` file to any static hosting provider.

### Option 2: Node.js Server
A simple server script is provided in `deploy-example/`.

1. Go to the example folder:
   ```bash
   cd deploy-example
   ```
2. Place your downloaded `index.html` into the `public` folder.
3. Run the server:
   ```bash
   node server.js
   ```

## Customization

- **Template Logic**: Modify `src/utils/templates.ts` to change the HTML shell.
- **Compiler**: Check `src/utils/compiler.ts` for Babel configuration.
- **UI**: Edit `src/App.tsx` to change the editor interface.
