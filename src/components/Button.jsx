export const PrimaryButton = ({ children, loading, className = '', ...props }) => (
  <button
    disabled={loading}
    className={`px-4 py-2 bg-[#164778] hover:bg-[#1f8c69] text-white rounded-md transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2 ${className}`}
    {...props}
  >
    {loading ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : children}
  </button>
);

export const SecondaryButton = ({ children, className = '', ...props }) => (
  <button
    className={`px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors duration-200 ${className}`}
    {...props}
  >
    {children}
  </button>
);