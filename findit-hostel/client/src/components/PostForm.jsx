import { useEffect, useState } from "react";
import { ZONES, CATEGORIES } from "../utils/constants";

const today = () => new Date().toISOString().slice(0, 10);
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, same rule as the server

export default function PostForm({ initialValues, onSubmit, submitLabel, isEdit }) {
  const [values, setValues] = useState({
    type: "lost",
    title: "",
    description: "",
    category: "",
    zone: "",
    is_urgent: false,
    event_date: today(),
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // optional photo of the item
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const onFile = (e) => {
    const chosen = e.target.files && e.target.files[0];
    setErrors((prev) => ({ ...prev, image: "" }));
    if (!chosen) { setFile(null); setPreview(""); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(chosen.type)) {
      return setErrors((prev) => ({ ...prev, image: "Photo must be a JPG, PNG or WEBP image." }));
    }
    if (chosen.size > MAX_SIZE) {
      return setErrors((prev) => ({ ...prev, image: "Photo must be 2 MB or smaller." }));
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const removeFile = () => {
    setFile(null);
    setPreview("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const found = {};
    const title = values.title.trim();
    if (title.length < 3) found.title = "Title must be at least 3 characters.";
    if (title.length > 80) found.title = "Title must be 80 characters or less.";
    if (values.description.length > 500) found.description = "Description must be 500 characters or less.";
    if (!values.category) found.category = "Please choose a category.";

    if (!values.zone) found.zone = "Please choose a hostel zone.";
    if (!values.event_date) found.event_date = "Please choose a date.";
    if (values.event_date && values.event_date > today()) found.event_date = "Date cannot be in the future.";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    await onSubmit({ ...values, title: values.title.trim(), image_file: file });
    setSubmitting(false);
  };

  return (
    <form className="post-form" onSubmit={handleSubmit} noValidate>
      <label>
        Type
        <select name="type" value={values.type} onChange={handleChange} disabled={isEdit}>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
      </label>

      <label>
        Title
        <input name="title" value={values.title} onChange={handleChange} placeholder="Black wallet" />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>


      <label>
        Description
        <textarea
          name="description"
          rows="3"
          value={values.description}
          onChange={handleChange}
          placeholder="Colour, brand, any mark on it"
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <label>
        Category
        <select name="category" value={values.category} onChange={handleChange}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && <span className="field-error">{errors.category}</span>}
      </label>

      <label>
        Hostel zone
        <select name="zone" value={values.zone} onChange={handleChange}>
          <option value="">Select zone</option>
          {ZONES.map((z) => (
            <option key={z} value={z}>

              {z}
            </option>
          ))}
        </select>
        {errors.zone && <span className="field-error">{errors.zone}</span>}
      </label>

      <label>
        Date
        <input type="date" name="event_date" value={values.event_date} max={today()} onChange={handleChange} />
        {errors.event_date && <span className="field-error">{errors.event_date}</span>}
      </label>

      <label className="checkbox-row">
        <input type="checkbox" name="is_urgent" checked={values.is_urgent} onChange={handleChange} />
        Urgent (room key, ID, laptop, ATM card)
      </label>

      {/* optional photo of the item */}
      <div className="photo-field">
        <span className="photo-label">Photo of the item (optional)</span>
        {preview || initialValues?.image ? (
          <div className="photo-preview">
            <img src={preview || initialValues.image} alt="Item" />
            <div className="photo-preview-actions">
              {!preview && (
                <label className="btn btn-small btn-navy btn-inline-label">
                  Replace
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} hidden />
                </label>
              )}
              {preview && <button type="button" className="btn btn-small btn-red btn-inline-label" onClick={removeFile}>Remove</button>}
            </div>
          </div>
        ) : (
          <label className="photo-drop">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} />
            <span>+ Choose a photo</span>
            <small className="muted">JPG, PNG or WEBP, up to 2 MB</small>
          </label>
        )}
        {errors.image && <span className="field-error">{errors.image}</span>}
      </div>

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}