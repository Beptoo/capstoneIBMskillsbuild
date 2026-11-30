/**
 * CVForm — editable form for all extracted CV fields.
 * skills is stored internally as a comma-separated string for easy editing.
 */
export function CVForm({ data, onChange }) {
  function field(label, key, multiline = false) {
    return (
      <div className="cv-form__field" key={key}>
        <label className="cv-form__label" htmlFor={`cv-${key}`}>
          {label}
        </label>
        {multiline ? (
          <textarea
            id={`cv-${key}`}
            className="cv-form__textarea"
            value={data[key]}
            onChange={(e) => onChange(key, e.target.value)}
            rows={6}
            spellCheck
          />
        ) : (
          <input
            id={`cv-${key}`}
            className="cv-form__input"
            type="text"
            value={data[key]}
            onChange={(e) => onChange(key, e.target.value)}
            spellCheck
          />
        )}
      </div>
    );
  }

  return (
    <form className="cv-form" onSubmit={(e) => e.preventDefault()}>
      {field('Full Name', 'name')}
      {field('Email', 'email')}
      {field('Phone', 'phone')}
      {field('Education', 'education', true)}
      {field('Work Experience', 'experience', true)}
      <div className="cv-form__field">
        <label className="cv-form__label" htmlFor="cv-skills">
          Skills
          <span className="cv-form__hint"> (comma-separated)</span>
        </label>
        <input
          id="cv-skills"
          className="cv-form__input"
          type="text"
          value={data.skills}
          onChange={(e) => onChange('skills', e.target.value)}
          spellCheck
        />
      </div>
    </form>
  );
}
