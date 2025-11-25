import React, { useState, useEffect, useRef } from 'react';
import { inputStyle } from '../styles/formStyles';

interface SearchableSelectProps { value: string; onChange: (value: string) => void; options: string[]; placeholder?: string; disabled?: boolean; }

export function SearchableSelect({ value, onChange, options, placeholder, disabled }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState(value || '');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setFilter(value || ''); }, [value]);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside); return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (disabled) return <input style={{ ...inputStyle, background: '#e9ecef', cursor: 'not-allowed' }} value="🔗 연결됨 (Linked)" disabled />;

  const filteredOptions = options.filter(opt => opt.toLowerCase().includes((filter || '').toLowerCase()));

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input style={inputStyle} value={filter} placeholder={placeholder} onChange={(e) => { const text = e.target.value; setFilter(text); onChange(text); setIsOpen(true); }} onFocus={() => setIsOpen(true)} />
      {isOpen && filteredOptions.length > 0 && (
        <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, margin: 0, padding: '5px 0', listStyle: 'none', background: 'white', border: '1px solid #ccc', maxHeight: '150px', overflowY: 'auto', zIndex: 1000 }}>
          {filteredOptions.map((opt) => (
            <li key={opt} style={{ padding: '8px 12px', cursor: 'pointer' }} onMouseDown={() => { setFilter(opt); onChange(opt); setIsOpen(false); }}>{opt}</li>
          ))}
        </ul>
      )}
    </div>
  );
}