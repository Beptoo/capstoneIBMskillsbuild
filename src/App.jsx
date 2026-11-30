import { useState } from 'react';
import { CVForm } from './CVForm';
import { UploadZone } from './UploadZone';
import { parseCV } from './cvParser';
import { extractTextFromPDF } from './pdfExtract';
import './App.css';

// Convert form state → JSON-serialisable object for download
function formDataToJSON(data) {
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    education: data.education,
    experience: data.experience,
    skills: data.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

// Initial blank form state (skills as comma-separated string for easy editing)
const BLANK = {
  name: '',
  email: '',
  phone: '',
  education: '',
  experience: '',
  skills: '',
};

export default function App() {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState('');
  const [warnMsg, setWarnMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [formData, setFormData] = useState(BLANK);

  async function handleFile(file) {
    if (file.size > 20 * 1024 * 1024) {
      setStatus('error');
      setErrorMsg('File is larger than 20 MB. Please upload a smaller PDF.');
      return;
    }

    setStatus('loading');
    setErrorMsg('');
    setWarnMsg('');
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const { text, pageCount } = await extractTextFromPDF(arrayBuffer);

      if (!text || text.replace(/\s/g, '').length < 20) {
        // PDF exists but yields no text — almost certainly a scanned image PDF
        setStatus('error');
        setErrorMsg(
          `No extractable text was found in this PDF (${pageCount} page${pageCount !== 1 ? 's' : ''}).` +
            ' This usually means the PDF is a scanned image rather than a text-based document.' +
            ' Please use a PDF that was digitally created (e.g. exported from Word or Google Docs),' +
            ' or run OCR on the scan before uploading.',
        );
        return;
      }

      const parsed = parseCV(text);

      setFormData({
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone,
        education: parsed.education,
        experience: parsed.experience,
        skills: parsed.skills.join(', '),
      });

      // Warn if some key fields are empty (parser couldn't find them)
      const missing = [];
      if (!parsed.name) missing.push('name');
      if (!parsed.email) missing.push('email');
      if (!parsed.phone) missing.push('phone');
      if (missing.length > 0) {
        setWarnMsg(
          `Could not automatically detect: ${missing.join(', ')}. Please fill them in manually.`,
        );
      }

      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(`Failed to read the PDF: ${err.message}`);
    }
  }

  function handleChange(key, value) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function handleDownload() {
    const json = JSON.stringify(formDataToJSON(formData), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace(/\.pdf$/i, '') + '_cv.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    setStatus('idle');
    setFormData(BLANK);
    setFileName('');
    setErrorMsg('');
    setWarnMsg('');
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">CV Extractor</h1>
        <p className="app__subtitle">
          Upload a text-based PDF CV to extract and edit its key information.
        </p>
      </header>

      <main className="app__main">
        {/* Upload area — always visible so users can re-upload */}
        <section className="app__section">
          <UploadZone onFile={handleFile} disabled={status === 'loading'} />
        </section>

        {/* Loading */}
        {status === 'loading' && (
          <div className="status-loading" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Extracting text from {fileName}…</span>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="status-error" role="alert">
            <strong>Extraction failed</strong>
            <p>{errorMsg}</p>
            <button className="btn btn--secondary" onClick={handleReset}>
              Try another file
            </button>
          </div>
        )}

        {/* Warning (non-fatal) */}
        {status === 'done' && warnMsg && (
          <div className="status-warning" role="status" aria-live="polite">
            ⚠ {warnMsg}
          </div>
        )}

        {/* Editable form */}
        {status === 'done' && (
          <section className="app__section">
            <div className="app__section-header">
              <h2 className="app__section-title">
                Extracted from: <span className="app__filename">{fileName}</span>
              </h2>
              <button className="btn btn--ghost" onClick={handleReset}>
                Upload new file
              </button>
            </div>
            <CVForm data={formData} onChange={handleChange} />
            <div className="app__actions">
              <button className="btn btn--primary" onClick={handleDownload}>
                ↓ Download as JSON
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="app__footer">
        All processing happens in your browser — no data is uploaded to any server.
      </footer>
    </div>
  );
}
