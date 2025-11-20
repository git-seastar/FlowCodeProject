/**
 * @file src/components/forms/GeneralForms.tsx
 * @description (V23.0) 일반적인 데이터 처리 노드들을 위한 편집 폼 모음.
 * - VariableNode (변수 선언)
 * - AssignNode (값 할당)
 * - OperationNode (연산)
 * - PrintNode (출력)
 */
import React from 'react';
import { labelStyle, inputStyle } from '../../styles/formStyles';

// 폼 컴포넌트가 공통으로 받을 Props 타입 정의
interface FormProps {
  data: any;
  onChange: (key: string, value: string) => void;
}

/**
 * [변수 선언 폼]
 * 변수명과 초기값을 설정합니다.
 */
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

/**
 * [값 할당 폼]
 * 이미 선언된 변수에 새로운 값을 대입합니다.
 */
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

/**
 * [연산 폼]
 * 사칙연산이나 문자열 결합 등의 결과를 변수에 저장합니다.
 */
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
        placeholder="예: input_1 + 10"
      />
    </>
  );
}

/**
 * [출력 폼]
 * 값을 콘솔 화면에 표시합니다.
 */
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