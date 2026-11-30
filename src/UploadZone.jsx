import { useRef, useState } from 'react';

export function UploadZone({ onFile, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(files) {
    const file = files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file.');
      return;
    }
    onFile(file);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  }

  function onDragOver(e) {
    e.preventDefault();
    if (!disabled) setDragging(true);
  }

  function onDragLeave() {
    setDragging(false);
  }

  function onInputChange(e) {
    handleFiles(e.target.files);
    // reset so the same file can be re-uploaded
    e.target.value = '';
  }

  return (
    <div
      className={`upload-zone ${dragging ? 'upload-zone--dragging' : ''} ${disabled ? 'upload-zone--disabled' : ''}`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && !disabled && inputRef.current?.click()}
      aria-label="Upload CV PDF"
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="upload-zone__input"
        onChange={onInputChange}
        disabled={disabled}
      />
      <div className="upload-zone__icon">📄</div>
      <p className="upload-zone__title">
        {dragging ? 'Drop your CV here' : 'Click or drag a PDF CV here'}
      </p>
      <p className="upload-zone__hint">Text-based PDFs only · max 20 MB</p>
    </div>
  );
}
