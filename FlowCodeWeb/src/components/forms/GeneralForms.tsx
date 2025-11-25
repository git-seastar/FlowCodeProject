/**
 * @file src/components/forms/GeneralForms.tsx
 * @description (V25.6 - 연산 폼 안내 수정)
 * [수정] OperationForm의 예시 텍스트를 'input_1 + input_2'로 변경합니다.
 */
import React from 'react';
import { labelStyle, inputStyle } from '../../styles/formStyles';

interface FormProps {
  data: any;
  onChange: (key: string, value: string) => void;
}

export function VariableForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>변수명 (Variable Name):</label>
      <input
        value={data.varName || ''}
        onChange={(e) => onChange('varName', e.target.value)}
        style={inputStyle}
      />
      <label style={labelStyle}>값 (Value):</label>
      <input
        value={data.value || ''}
        onChange={(e) => onChange('value', e.target.value)}
        style={inputStyle}
        placeholder="예: 10 또는 'Hello' (데이터 연결 시 무시됨)"
      />
    </>
  );
}

export function AssignForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>대상 변수명 (Target Variable):</label>
      <input
        value={data.varName || ''}
        onChange={(e) => onChange('varName', e.target.value)}
        style={inputStyle}
        placeholder="예: myVar (이미 선언된 변수)"
      />
      <label style={labelStyle}>할당할 표현식 (Expression):</label>
      <input
        value={data.value || ''}
        onChange={(e) => onChange('value', e.target.value)}
        style={inputStyle}
        placeholder="예: myVar + 1 또는 input_1 (데이터 연결 시 무시됨)"
      />
    </>
  );
}

export function OperationForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>출력 변수명 (Output Var):</label>
      <input
        value={data.outputVar || ''}
        onChange={(e) => onChange('outputVar', e.target.value)}
        style={inputStyle}
        placeholder="예: result"
      />
      <label style={labelStyle}>표현식 (Expression):</label>
      <input
        value={data.expression || ''}
        onChange={(e) => onChange('expression', e.target.value)}
        style={inputStyle}
        // [수정 V25.6] 예시 변경
        placeholder="예: input_1 + input_2 또는 input_1.length"
      />
    </>
  );
}

export function PrintForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>출력할 값 (Value):</label>
      <input
        value={data.expression || ''}
        onChange={(e) => onChange('expression', e.target.value)}
        style={inputStyle}
        placeholder="예: 'Hello' 또는 123 (데이터 연결 시 이 값은 무시됨)"
      />
    </>
  );
}