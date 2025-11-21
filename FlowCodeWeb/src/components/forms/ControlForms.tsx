/**
 * @file src/components/forms/ControlForms.tsx
 * @version V26.1
 * [수정] RepeatForm -> WhileForm 변경.
 * [수정] 데이터 입력(input_1)을 참조하여 조건식을 작성하도록 안내.
 */
import React from 'react';
import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles';

interface FormProps {
  data: any;
  onChange: (key: string, value: string) => void;
}

// --- 제어문 (Control Flow) ---

/** [If 조건문 폼] */
export function IfForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>조건식 (Condition):</label>
      <input
        value={data.condition || ''}
        onChange={(e) => onChange('condition', e.target.value)}
        style={inputStyle}
        placeholder="예: input_1 > 10"
      />
      <p style={helpTextStyle}>
        * 상단 핸들에 연결된 데이터는 <b>input_1</b>로 참조합니다.<br/>
        (예: 연결된 변수가 5일 때, <code>input_1 == 5</code>)
      </p>
    </>
  );
}

/** [While 반복문 폼] (구 RepeatForm) */
export function WhileForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>반복 조건 (Condition):</label>
      <input
        value={data.condition || ''}
        onChange={(e) => onChange('condition', e.target.value)}
        style={inputStyle}
        placeholder="예: input_1 < 10"
      />
      <p style={helpTextStyle}>
        * 조건이 <b>참(True)</b>인 동안 반복합니다.<br/>
        * 상단 데이터: <b>input_1</b>
      </p>
    </>
  );
}

// --- 함수 (Function) ---
// (FunctionDefineForm, FunctionCallForm, FunctionReturnForm은 기존과 동일하므로 생략)
// (기존 코드를 그대로 유지해 주세요)
export function FunctionDefineForm({ data, onChange }: FormProps) {
    return (
      <>
        <label style={labelStyle}>함수 이름 (Function Name):</label>
        <input value={data.funcName || ''} onChange={(e) => onChange('funcName', e.target.value)} style={inputStyle} />
        <label style={labelStyle}>매개변수 (Parameters):</label>
        <input value={data.params || ''} onChange={(e) => onChange('params', e.target.value)} style={inputStyle} />
      </>
    );
}
export function FunctionCallForm({ data, onChange }: FormProps) {
    return (
      <>
        <label style={labelStyle}>함수 이름:</label>
        <input value={data.funcName || ''} onChange={(e) => onChange('funcName', e.target.value)} style={inputStyle} />
        <label style={labelStyle}>인자 (Arguments):</label>
        <input value={data.args || ''} onChange={(e) => onChange('args', e.target.value)} style={inputStyle} />
        <label style={labelStyle}>결과 변수:</label>
        <input value={data.outputVar || ''} onChange={(e) => onChange('outputVar', e.target.value)} style={inputStyle} />
      </>
    );
}
export function FunctionReturnForm({ data, onChange }: FormProps) {
    return (
      <>
        <label style={labelStyle}>반환값:</label>
        <input value={data.expression || ''} onChange={(e) => onChange('expression', e.target.value)} style={inputStyle} />
      </>
    );
}