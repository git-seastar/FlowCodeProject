/**
 * @file src/components/forms/ArrayForms.tsx
 * @role 배열 생성 / 수정 / 조회 폼 처리
 * @version V30.6-Refactored
 * @contributors
 *  - 이정교 : 로직 전체 구성, Form 파일로 리팩토링
 */

import React from 'react';
import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles';
import { SearchableSelect } from '../SearchableSelect';

interface FormProps {
  data: any;
  onChange: (key: string, value: any) => void;
  isConnected?: (id: string) => boolean;
  variableOptions?: string[];
}

/** * [배열 생성 폼] 
 * 동적 핸들 개수(inputCount)를 설정하여 배열 초기화 요소를 결정합니다.
 */
export function ArrayCreateForm({ data, onChange, variableOptions }: FormProps) {
  const inputCount = data.inputCount || 0;
  const options = variableOptions || [];

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>배열 변수명 (Array Name):</label>
      <SearchableSelect 
        value={data.varName || ''} 
        onChange={(v) => onChange('varName', v)} 
        options={options} 
        placeholder="예: myArr" 
      />
      
      <label style={labelStyle}>동적 핸들 개수 (Inputs):</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="number"
          min="0"
          max="20"
          value={inputCount}
          onChange={(e) => onChange('inputCount', parseInt(e.target.value, 10) || 0)}
          style={{ ...inputStyle, width: '80px' }}
        />
        <span style={{ fontSize: '12px', color: '#666' }}>개</span>
      </div>
      
      <p style={helpTextStyle}>
        {inputCount > 0 
          ? "👉 상단 핸들에 데이터를 연결하여 배열을 초기화하세요." 
          : "👉 핸들이 없으면 빈 배열 []로 생성됩니다."}
      </p>
    </div>
  );
}

/** * [배열 읽기 폼] 
 * 배열의 특정 인덱스 값을 읽어 변수에 저장합니다.
 */
export function ArrayGetForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const isArrLinked = isConnected ? isConnected('data_in_1') : false;
  const isIdxLinked = isConnected ? isConnected('data_in_2') : false;

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>대상 배열 (Array):</label>
      <SearchableSelect 
        value={data.arrayVar || ''} 
        onChange={(v) => onChange('arrayVar', v)} 
        options={options} 
        placeholder="배열 선택" 
        disabled={isArrLinked} 
      />

      <label style={labelStyle}>인덱스 (Index):</label>
      <SearchableSelect 
        value={data.indexExpr || ''} 
        onChange={(v) => onChange('indexExpr', v)} 
        options={options} 
        placeholder="예: 0 또는 i" 
        disabled={isIdxLinked} 
      />

      <label style={labelStyle}>저장할 변수 (Result):</label>
      <SearchableSelect 
        value={data.outputVar || ''} 
        onChange={(v) => onChange('outputVar', v)} 
        options={options} 
        placeholder="결과 변수" 
      />
    </div>
  );
}

/** * [배열 수정 폼] 
 * Push(추가) 또는 Set(인덱스 변경) 동작을 수행합니다.
 */
export function ArrayModifyForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const action = data.action || 'push';
  const options = variableOptions || [];
  
  // 연결 상태 확인 로직
  const isArrLinked = isConnected ? isConnected('data_in_1') : false;
  
  // Push일 땐 값 핸들이 2번, Set일 땐 값 핸들이 3번 (2번은 인덱스)
  const valueHandleId = action === 'push' ? 'data_in_2' : 'data_in_3';
  const isValLinked = isConnected ? isConnected(valueHandleId) : false;
  
  // Set 모드일 때만 인덱스 핸들(data_in_2) 체크
  const isIdxLinked = action === 'set' ? (isConnected ? isConnected('data_in_2') : false) : false;

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>동작 (Action):</label>
      <select value={action} onChange={(e) => onChange('action', e.target.value)} style={inputStyle}>
        <option value="push">추가 (Push)</option>
        <option value="set">변경 (Set)</option>
      </select>

      <label style={labelStyle}>대상 배열 (Array):</label>
      <SearchableSelect 
        value={data.arrayVar || ''} 
        onChange={(v) => onChange('arrayVar', v)} 
        options={options} 
        placeholder="배열 선택" 
        disabled={isArrLinked} 
      />

      {/* Set 모드일 때만 인덱스 입력창 표시 */}
      {action === 'set' && (
        <>
          <label style={labelStyle}>인덱스 (Index):</label>
          <SearchableSelect 
            value={data.indexExpr || ''} 
            onChange={(v) => onChange('indexExpr', v)} 
            options={options} 
            placeholder="예: 0" 
            disabled={isIdxLinked} 
          />
        </>
      )}

      <label style={labelStyle}>값 (Value):</label>
      <SearchableSelect 
        value={data.valueExpr || ''} 
        onChange={(v) => onChange('valueExpr', v)} 
        options={options} 
        placeholder="값" 
        disabled={isValLinked} 
      />
    </div>
  );
}