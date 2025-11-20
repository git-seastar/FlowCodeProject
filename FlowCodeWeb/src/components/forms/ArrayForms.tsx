/**
 * @file src/components/forms/ArrayForms.tsx
 * @description (V25.2 - 문법 오류 수정)
 * [버그 수정] 'ArrayCreateForm'에서 'style' 속성이 중복 선언된 문제를 수정합니다.
 */
import React from 'react';
import { labelStyle, inputStyle } from '../../styles/formStyles';

interface FormProps {
  data: any;
  onChange: (key: string, value: any) => void; 
}

/** [배열 생성 폼] */
export function ArrayCreateForm({ data, onChange }: FormProps) {
  const inputCount = data.inputCount || 0;

  return (
    <>
      <label style={labelStyle}>배열 변수명 (Array Name):</label>
      <input
        value={data.varName || ''}
        onChange={(e) => onChange('varName', e.target.value)}
        style={inputStyle}
        placeholder="예: myArr"
      />
      
      <label style={labelStyle}>입력 모드 선택:</label>
      <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '4px', border: '1px solid #ddd' }}>
        <div style={{ marginBottom: '10px' }}>
          <span style={{ fontSize: '12px', fontWeight: 'bold', marginRight: '10px' }}>
            동적 핸들 개수:
          </span>
          <input
            type="number"
            min="0"
            max="20"
            value={inputCount}
            onChange={(e) => onChange('inputCount', parseInt(e.target.value, 10) || 0)}
            style={{ ...inputStyle, width: '60px', display: 'inline-block' }}
          />
        </div>
        
        <div style={{ fontSize: '12px', color: '#666' }}>
          {inputCount === 0 ? (
            "👉 현재 '직접 입력 모드'입니다. 아래에 초기값을 텍스트로 입력하세요."
          ) : (
            `👉 현재 ${inputCount}개의 핸들이 활성화되었습니다. 노드 상단에 변수를 연결하세요.`
          )}
        </div>
      </div>
      
      {/* [수정] style 속성 병합 */}
      <label style={{ 
        ...labelStyle,
        color: inputCount > 0 ? '#999' : '#333', 
        marginTop: '10px', 
        display: 'block', 
        fontSize: '12px', 
        fontWeight: 'bold' 
      }}>
        초기값 (Text Init):
      </label>
      <input
        value={data.value || ''}
        onChange={(e) => onChange('value', e.target.value)}
        style={{ ...inputStyle, backgroundColor: inputCount > 0 ? '#eee' : 'white', color: inputCount > 0 ? '#999' : 'black' }}
        placeholder="예: [] 또는 [1, 2, 3]"
        disabled={inputCount > 0} 
      />
    </>
  );
}

// (나머지 폼들은 V25.0과 동일 - 생략)
export function ArrayGetForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>대상 배열 (Array Variable):</label>
      <input value={data.arrayVar || 'input_1'} onChange={(e) => onChange('arrayVar', e.target.value)} style={inputStyle} placeholder="예: myArr (또는 input_1)" />
      <label style={labelStyle}>인덱스 (Index):</label>
      <input value={data.indexExpr || 'input_2'} onChange={(e) => onChange('indexExpr', e.target.value)} style={inputStyle} placeholder="예: 0 (또는 input_2)" />
      <label style={labelStyle}>결과 변수 (Output Var):</label>
      <input value={data.outputVar || ''} onChange={(e) => onChange('outputVar', e.target.value)} style={inputStyle} placeholder="예: item" />
    </>
  );
}

export function ArrayModifyForm({ data, onChange }: FormProps) {
  const action = data.action || 'push';
  return (
    <>
      <label style={labelStyle}>동작 (Action):</label>
      <select value={action} onChange={(e) => onChange('action', e.target.value)} style={inputStyle}>
        <option value="push">요소 추가 (Push)</option>
        <option value="set">요소 변경 (Set)</option>
      </select>
      <label style={labelStyle}>대상 배열 (Array):</label>
      <input value={data.arrayVar || 'input_1'} onChange={(e) => onChange('arrayVar', e.target.value)} style={inputStyle} placeholder="예: myArr" />
      {action === 'set' && (<><label style={labelStyle}>인덱스 (Index):</label><input value={data.indexExpr || 'input_2'} onChange={(e) => onChange('indexExpr', e.target.value)} style={inputStyle} placeholder="예: 0" /></>)}
      <label style={labelStyle}>{action === 'push' ? '추가할 값 (Value):' : '새로운 값 (New Value):'}</label>
      <input value={data.valueExpr || (action === 'push' ? 'input_2' : 'input_3')} onChange={(e) => onChange('valueExpr', e.target.value)} style={inputStyle} placeholder="예: 10" />
    </>
  );
}