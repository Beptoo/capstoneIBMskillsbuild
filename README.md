# CV Extractor

A simple React web app built with IBM Bob for a capstone project. Upload a text-based PDF CV, review and edit extracted information, and download it as JSON.

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Checks

```sh
npm run lint
npm run build
```

## Features

- PDF upload (maximum 20 MB)
- Fields for name, email, phone, education, work experience and skills
- Editable extraction results and JSON download
- Browser-side processing with no AI API, database or login

## Limitations and testing

Uses PDF.js and basic parsing rules. Scanned PDFs require OCR outside the app. Extraction accuracy depends on PDF layout and text structure; always review results.

In the included fictional sample test, email and phone extracted correctly. Name, education, experience and skills remained blank. Manual name editing and JSON export were verified. Screenshots and the sample PDF are in `hasil-pengujian/`.
