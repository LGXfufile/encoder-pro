# Encoder Pro - 编码转换大师

A professional online tool for converting various file formats (Excel, CSV, Text) to UTF-8 encoding. Built with Next.js 14, TypeScript, and Shadcn UI.

## Features

- **Multi-format Support**: Handles .txt, .csv, .json, .xml, .xls, .xlsx.
- **Excel to CSV**: Automatically converts Excel sheets to UTF-8 CSVs.
- **Encoding Detection**: Intelligent detection of source encoding (GBK, Shift-JIS, etc.).
- **Batch Processing**: Upload multiple files and download them as a ZIP archive.
- **Privacy Focused**: Files are processed in memory/stream and never permanently stored.

## Project Structure

```
.
├── app/                # Next.js App Router
│   ├── api/            # API Routes (File processing)
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Main UI
├── components/         # React Components
│   ├── ui/             # Shadcn UI primitives
│   ├── file-uploader.tsx # Main upload component
│   └── providers.tsx   # React Query provider
├── hooks/              # Custom Hooks
│   └── use-file-upload.ts # Upload logic
├── lib/                # Core Logic
│   ├── file-processor.ts # Encoding & Conversion logic
│   └── utils.ts        # Utilities
├── types/              # TypeScript declarations
└── deploy.sh           # Automated deployment script
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Run tests:
   ```bash
   npm run test
   ```

## Deployment

### Using deploy.sh

The included `deploy.sh` script automates the quality assurance and deployment process:

```bash
./deploy.sh
```

It performs the following steps:
1. **Lint**: Checks for code style issues.
2. **Test**: Runs Vitest unit tests.
3. **Build**: Verifies the project builds successfully.
4. **Push**: Pushes to the configured GitHub repository.

### Vercel Configuration

1. Connect your GitHub repository to Vercel.
2. **Environment Variables**: No special env vars required for basic functionality.
3. **Serverless Function Limits**:
   - Vercel Serverless Functions have a payload limit (body size) of **4.5MB**.
   - For larger files (up to 200MB as designed), you may need to:
     - Use a custom server deployment (Node.js).
     - Or implement client-side chunking (not currently implemented in this MVP).
     - Or use Vercel Blob / S3 for intermediate storage.
   - **Timeout**: The default timeout is 10s (Hobby) or 60s (Pro). This app sets a 60s duration hint, but ensure your plan supports it for large batches.

## Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: Shadcn UI
- **State**: TanStack Query
- **Testing**: Vitest + React Testing Library
