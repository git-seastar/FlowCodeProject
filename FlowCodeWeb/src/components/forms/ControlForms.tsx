/**
 * @file src/components/forms/ControlForms.tsx
 * @description (V23.0) 흐름 제어(Control) 및 함수(Function) 노드들을 위한 편집 폼 모음.
 * - IfNode, RepeatNode
 * - FunctionDefineNode, FunctionCallNode, FunctionReturnNode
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
    </>
  );
}

/** [반복문 폼] */
export function RepeatForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>반복 횟수 (Iterations):</label>
      <input
        value={data.iterations || ''}
        onChange={(e) => onChange('iterations', e.target.value)}
        style={inputStyle}
        placeholder="예: 10 (데이터 연결 시 이 값은 무시됨)"
      />
    </>
  );
}

// --- 함수 (Function) ---

/** [함수 정의 폼] */
export function FunctionDefineForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>함수 이름 (Function Name):</label>
      <input
        value={data.funcName || ''}
        onChange={(e) => onChange('funcName', e.target.value)}
        style={inputStyle}
        placeholder="예: myFunc"
      />
      <label style={labelStyle}>매개변수 (Parameters):</label>
      <input
        value={data.params || ''}
        onChange={(e) => onChange('params', e.target.value)}
        style={inputStyle}
        placeholder="예: a, b (콤마로 구분)"
      />
      <p style={helpTextStyle}>
        * 매개변수를 수정하면 내부 '함수 시작' 노드에 핸들이 자동 생성됩니다.
      </p>
    </>
  );
}

/** [함수 호출 폼] */
export function FunctionCallForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>호출할 함수 이름:</label>
      <input
        value={data.funcName || ''}
        onChange={(e) => onChange('funcName', e.target.value)}
        style={inputStyle}
        placeholder="예: myFunc"
      />
      <label style={labelStyle}>전달할 인자 (Arguments):</label>
      <input
        value={data.args || ''}
        onChange={(e) => onChange('args', e.target.value)}
        style={inputStyle}
        placeholder="예: 10, 20 (콤마로 구분, input_1 사용 가능)"
      />
      <label style={labelStyle}>결과 저장 변수 (Output Var):</label>
      <input
        value={data.outputVar || ''}
        onChange={(e) => onChange('outputVar', e.target.value)}
        style={inputStyle}
        placeholder="예: result (없으면 비워두기)"
      />
    </>
  );
}

/** [함수 반환 폼] */
export function FunctionReturnForm({ data, onChange }: FormProps) {
  return (
    <>
      <label style={labelStyle}>반환할 값 (Return Value):</label>
      <input
        value={data.expression || ''}
        onChange={(e) => onChange('expression', e.target.value)}
        style={inputStyle}
        placeholder="예: input_1 (비워두면 아무것도 반환하지 않음)"
      />
    </>
  );
}