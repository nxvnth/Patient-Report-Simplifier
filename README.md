# 🩺 ClearHealth Report — Patient Report Simplifier

link:[patient-report-simplifier.vercel.app](https://patient-report-simplifier.vercel.app/)

A secure, privacy-first web application that translates complex medical blood test reports into plain, easy-to-understand language. Built with Next.js and powered by GPT-4o via OpenRouter.

---

## ✨ Features

- **PDF Upload & Parsing** — Drag-and-drop any digital blood test PDF (up to 10MB)
- **AI-Powered Simplification** — Each test result is translated into plain English with a flag (`Normal`, `Borderline`, or `Abnormal`)
- **Condition Groups** — Abnormal/borderline results are clustered into thematic health areas (e.g., "Liver Health") with actionable next steps
- **Follow-Up Chat** — A floating chat interface lets patients ask questions about their report in real time
- **PDF Export** — Download the simplified report as a clean, shareable PDF
- **Stateless & Private** — No database, no storage. All data is cleared the moment you close the browser tab

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI Provider | [OpenRouter](https://openrouter.ai) |
| AI Models | `openai/gpt-4o` (analysis), `openai/gpt-4o-mini` (chat) |
| AI SDK | `openai` npm package (OpenAI-compatible client) |
| PDF Parsing | `pdf-parse` (server-side text extraction) |
| PDF Export | `html2canvas` + `jsPDF` (client-side rendering) |
| UI Animation | `framer-motion` |
| File Dropzone | `react-dropzone` |
| Icons | `lucide-react` |

---

## 📁 File Structure

```
patient-report-simplifier/
├── .env.example                  # Template for environment variables
├── .env.local                    # Your actual secrets (never commit this)
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
│
└── src/
    ├── app/
    │   ├── layout.tsx            # Root layout — font, metadata, global styles
    │   ├── page.tsx              # Entry point — manages upload/dashboard state
    │   ├── globals.css           # Global CSS variables and design tokens
    │   │
    │   └── api/
    │       ├── analyze/
    │       │   └── route.ts      # POST /api/analyze — PDF parsing + AI analysis
    │       └── chat/
    │           └── route.ts      # POST /api/chat — Follow-up Q&A with AI
    │
    └── components/
        ├── FileUpload.tsx        # Drag-and-drop upload zone with loading/error states
        ├── Dashboard.tsx         # Main results layout; orchestrates all panels + PDF export
        ├── FollowUpChat.tsx      # Floating chat widget with message history
        │
        └── panels/
            ├── ReportSummary.tsx       # Patient info card + overall status counts
            ├── TestResults.tsx         # Full table of all test results with flags
            ├── ConditionsRisks.tsx     # Grouped health areas with risk level and advice
            ├── RecommendedTests.tsx    # Follow-up tests suggested by AI
            └── Disclaimer.tsx          # Mandatory legal/medical disclaimer
```

---

## ⚙️ How the App Works

### Step 1 — File Upload (`FileUpload.tsx` → `page.tsx`)

The patient drops or selects a PDF blood test report. The component uses `react-dropzone` which enforces:
- File type: `application/pdf` only
- Maximum file size: 10MB
- Single file at a time

Once selected, `page.tsx` sends the file as `multipart/form-data` to the `/api/analyze` backend route.

### Step 2 — Server-Side PDF Parsing (`/api/analyze/route.ts`)

The server receives the PDF and passes the raw bytes through `pdf-parse`, a Node.js library that extracts the plain text content from the PDF without requiring any third-party OCR service.

> **Note on `pdf-parse`:** The library is imported directly from its internal path (`pdf-parse/lib/pdf-parse.js`) instead of the package entry point. This bypasses a known bug where the library's `index.js` tries to open a test PDF file at startup, causing a fatal `ENOENT` crash in Next.js API routes.

### Step 3 — AI Analysis (`/api/analyze/route.ts`)

The extracted text is sent to **GPT-4o** (via OpenRouter) alongside a detailed system prompt. The model is instructed to return a strictly structured JSON object. The `response_format: { type: 'json_object' }` parameter ensures the model outputs only valid, parseable JSON.

The AI temperature is set to **0.3** (low), which reduces creative hallucination and makes the model more deterministic and fact-grounded — critical for medical content.

### Step 4 — Dashboard Rendering (`Dashboard.tsx` + panels)

The JSON response is stored in React state in `page.tsx` and passed down to `Dashboard.tsx`, which renders each section using dedicated panel components:

- **`ReportSummary`** — Name, date, lab, referring doctor, overview paragraph, counts of Normal/Borderline/Abnormal tests
- **`ConditionsRisks`** — Health areas flagged by the AI, with risk level (`monitor` or `see_doctor_soon`) and plain-English advice
- **`TestResults`** — Full table of every test with its medical name, plain name, patient value, reference range, and a colour-coded flag badge
- **`RecommendedTests`** — Follow-up tests the AI suggests, with reasons in plain English
- **`Disclaimer`** — A fixed, mandatory legal disclaimer shown at the bottom of every report

### Step 5 — Follow-Up Chat (`FollowUpChat.tsx` → `/api/chat/route.ts`)

A floating chat bubble (bottom-right) opens a conversation panel. The patient can ask any question about their report. The entire parsed report JSON is included in every request as context for the AI, so it can answer questions like *"What does my ferritin level mean?"* or *"Why is my RDW flagged?"*

The chat uses **GPT-4o-mini** — a faster, cheaper model appropriate for conversational Q&A rather than deep document analysis.

### Step 6 — PDF Export (`Dashboard.tsx`)

Clicking **Download PDF** uses `html2canvas` to render the entire visible dashboard panel (the `div` with `ref={printRef}`) as a high-resolution PNG image (2× scale), then embeds it into an A4 PDF using `jsPDF`. The chat widget and action buttons are excluded from the snapshot because they have `print:hidden` applied.

---

## 🛡️ AI Safety Guardrails & Tone Rules

This is a medical-adjacent tool. Every design decision in the AI system prompts was made deliberately to minimise harm and maintain patient safety.

### Analysis Prompt (`/api/analyze`)

| Rule | Why It Exists |
|---|---|
| **Never use the words:** `diagnose`, `disease`, `disorder`, `critical`, `emergency` (unless printed verbatim on the report) | These words cause unnecessary panic or give the false impression of a medical opinion. A simplified report should inform, not alarm. |
| **Always use softening language:** `"may suggest"`, `"could indicate"`, `"worth discussing with your doctor"` | The AI can only see text from a single report. It has no knowledge of the patient's history, medications, or context. Absolute statements would be irresponsible. |
| **Never say `"You have [condition]"` — always say `"This could be a sign of..."`** | Phrasing matters enormously in a health context. Stating a diagnosis is the doctor's role, not the app's. |
| **Always advise consulting a doctor** | No AI tool should be a replacement for a qualified medical professional. This is a non-negotiable rule. |
| **Flag values are determined strictly by the reference range printed on the report** | Labs use different reference ranges depending on equipment, demographics, and population data. The AI must not override or assume its own thresholds — it must use what's on the document. |
| **Low temperature (0.3)** | Minimises hallucination. The model is asked to be a careful reader and organiser, not a creative writer. |
| **Mandatory disclaimer in every response** | Hardcoded into the schema — the AI must always output the full disclaimer text. It cannot be skipped. |

### Chat Prompt (`/api/chat`)

| Rule | Why It Exists |
|---|---|
| **Never provide a diagnosis or treatment advice** | The chat is a tool to help patients understand their own report, not to provide second opinions or treatment plans. |
| **Answer ONLY questions related to the report. Gently decline others.** | Prevents the AI from being used as a general-purpose medical chatbot, where the risk of harm from unverified advice is much higher. |
| **No alarm words** (`critical`, `severe`, `emergency`) | A patient asking about their results is already potentially anxious. Calm, measured language is essential. |
| **Always end with:** `"Remember to discuss this with your doctor for personalised advice."` | Every single chat response is capped with this reminder, reinforcing that the tool is supplementary — not authoritative. |
| **Full report context injected into every request** | The AI can answer specific questions accurately because it always has the full structured report as grounding data. It cannot make things up — it can only refer to what was in the report. |

---

## 🔒 Privacy Model

The application is **fully stateless**:

- No database is used anywhere in the project
- Uploaded PDFs are processed in-memory and immediately discarded after the AI response is returned
- The AI-generated summary is stored only in the browser's React state (in RAM)
- When the user closes the browser tab or window, all data is permanently gone
- No PII (Personally Identifiable Information) is written to any log file, database, or third-party analytics service

The only data that leaves the user's machine is:
1. The extracted text of the PDF → sent to OpenRouter → forwarded to GPT-4o
2. Chat messages + the structured report summary → sent to OpenRouter → forwarded to GPT-4o-mini

OpenRouter's own data handling policies apply for those requests.

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher
- An [OpenRouter](https://openrouter.ai) API key with credits loaded

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd patient-report-simplifier

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
```

Open `.env.local` and add your key:

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

---

## 🌍 Deployment

This is a standard Next.js application and can be deployed to any platform that supports Node.js:

- **[Vercel](https://vercel.com)** (recommended — zero-config Next.js deployment)
- **Netlify**
- **Railway**
- **AWS / GCP / Azure** (using Docker or serverless functions)

Ensure you set the `OPENROUTER_API_KEY` environment variable in your deployment platform's secrets/environment settings.

---

## 🗺️ Roadmap & Known Limitations

| Item | Status |
|---|---|
| Core PDF analysis pipeline | ✅ Complete |
| Interactive dashboard with panels | ✅ Complete |
| Follow-up AI chat | ✅ Complete |
| Client-side PDF export | ✅ Complete |
| Privacy-first stateless architecture | ✅ Complete |
| Email report to patient | 🚧 Stub only — integrate Resend/SendGrid to complete |
| Scanned/image-only PDF support | ⚠️ Not supported — `pdf-parse` requires selectable text |
| Multi-language support | ❌ Not implemented |
| User authentication | ❌ Not implemented (by design — stateless) |

---

## 📄 License

This project is for educational and personal use. Consult a qualified medical professional for any health concerns. This application does not provide medical advice.
