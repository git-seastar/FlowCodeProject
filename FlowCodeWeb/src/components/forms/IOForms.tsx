/**
 * @file src/components/forms/IOForms.tsx
 * @version V30.0
 * @description 입출력 관련 노드 폼.
 */
import React from 'react';
import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles';
import { SearchableSelect } from '../SearchableSelect';

interface FormProps { 
  data: any; 
  onChange: (key: string, value: any) => void; 
  variableOptions?: string[];
  isConnected?: (id: string) => boolean;
}

/** [입력(Prompt) 폼] */
export function PromptForm({ data, onChange, variableOptions, isConnected }: FormProps) {
  const options = variableOptions || [];
  const isLinked = isConnected ? isConnected('data_in_1') : false;

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>저장할 변수 (Variable):</label>
      <SearchableSelect 
        value={data.varName || ''} 
        onChange={(v) => onChange('varName', v)} 
        options={options} 
        placeholder="예: userInput" 
      />

      <label style={labelStyle}>안내 메시지 (Message):</label>
      <input
        value={data.message || ''}
        onChange={(e) => onChange('message', e.target.value)}
        style={inputStyle}
        placeholder="예: 이름을 입력하세요"
        disabled={isLinked}
      />
      <p style={helpTextStyle}>* 메시지는 '따옴표' 없이 입력하세요. (자동 처리됨)</p>
    </div>
  );
}
