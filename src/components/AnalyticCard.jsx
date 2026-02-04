import React from 'react';

const AnalyticCard = ({ title, children }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    {title && (
      <div className="px-6 py-4 border-b border-slate-50">
        <h3 className="font-bold text-slate-800">{title}</h3>
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

export default AnalyticCard;