export const FormField = ({ label, name, type = 'text', options = [], value, onChange, onBlur, error, touched }) => {
  const inputClasses = `w-full px-3 py-2 border rounded-md outline-none transition-all ${
    touched && error ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-gray-300 focus:border-[#164778] focus:ring-1 focus:ring-[#164778]'
  }`;

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {type === 'select' ? (
        <select name={name} value={value} onChange={onChange} onBlur={onBlur} className={inputClasses}>
          <option value="">Select {label}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : type === 'toggle' ? (
        <div className="flex items-center gap-2">
          <input type="checkbox" name={name} checked={value} onChange={onChange} className="w-5 h-5 accent-[#1F8C69]" />
          <span className="text-sm text-gray-600">{value ? 'Active' : 'Inactive'}</span>
        </div>
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} onBlur={onBlur} className={inputClasses} />
      )}
      {touched && error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};