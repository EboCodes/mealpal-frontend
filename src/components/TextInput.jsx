function TextInput({ name, type = "text", value, onChange, placeholder, required = false }) {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="field focus:outline-none focus:ring-2 focus:ring-ink transition"
    />
  );
}

export default TextInput;
