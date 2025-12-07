//기여자: 서명교
/**
 * @file src/components/SearchableSelect.tsx
 * @description [UI] 검색 가능한 드롭다운 컴포넌트.
 * 외부 클릭 시 닫힘 처리 및 필터링 기능 포함.
 */
import React, { useState, useEffect, useRef } from 'react';
import { inputStyle } from '../styles/formStyles';

interface SearchableSelectProps { 
  value: string; 
  onChange: (value: string) => void; 
  options: string[]; 
  placeholder?: string; 
  disabled?: boolean; 
}

export function SearchableSelect({ value, onChange, options, placeholder, disabled }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState(value || '');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // 상위에서 value가 바뀌면 내부 필터 상태도 동기화
  useEffect(() => { setFilter(value || ''); }, [value]);

  // [Logic] 외부 클릭 감지 (드롭다운 닫기)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { 
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false); 
      }
    };
    document.addEventListener('mousedown', handleClickOutside); 
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 연결된 상태(disabled)면 읽기 전용으로 표시
  if (disabled) {
    return <input style={{ ...inputStyle, background: '#e9ecef', cursor: 'not-allowed' }} value="🔗 연결됨 (Linked)" disabled />;
  }

  const filteredOptions = options.filter(opt => opt.toLowerCase().includes((filter || '').toLowerCase()));

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input 
        style={inputStyle} 
        value={filter} 
        placeholder={placeholder} 
        onChange={(e) => { 
          const text = e.target.value; 
          setFilter(text); 
          onChange(text); 
          setIsOpen(true); 
        }} 
        onFocus={() => setIsOpen(true)} 
      />
      
      {isOpen && filteredOptions.length > 0 && (
        <ul style={{ 
          position: 'absolute', top: '100%', left: 0, right: 0, margin: 0, padding: '5px 0', 
          listStyle: 'none', background: 'white', border: '1px solid #ccc', 
          maxHeight: '150px', overflowY: 'auto', zIndex: 1000 
        }}>
          {filteredOptions.map((opt) => (
            <li 
              key={opt} 
              style={{ padding: '8px 12px', cursor: 'pointer' }} 
              onMouseDown={() => { 
                setFilter(opt); 
                onChange(opt); 
                setIsOpen(false); 
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f0f0')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}