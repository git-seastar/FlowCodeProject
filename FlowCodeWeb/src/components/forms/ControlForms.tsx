/**
 * @file src/components/forms/ControlForms.tsx
 * @version V28.3-HelpText-Update
 * @description [수정] FunctionCallForm의 도움말을 핸들 1개(input_1)에 맞춰 수정.
 */
import React from 'react';
import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles';
import { SearchableSelect } from '../SearchableSelect';

interface FormProps {
  data: any;
  onChange: (key: string, value: any) => void;
  isConnected?: (id: string) => boolean;
  variableOptions?: string[];
  functionOptions?: string[]; // 함수 목록
}

// ... (ConditionBuilder 및 기타 변수들 동일 - 생략 없이 전체 제공) ...
const VARS = ['myVar', 'score', 'result', 'input_1', 'i', 'loopIndex'];
const OPS = ['>', '<', '==', '!=', '>=', '<='];

function ConditionBuilder({ data, onChange, isConnected, variableOptions }: FormProps) {
  const left = data.conditionLeft || ''; const op = data.conditionOp || '>'; const right = data.conditionRight || '';
  const leftConnected = isConnected ? isConnected('data_in_1') : false;
  const rightConnected = isConnected ? isConnected('data_in_2') : false;
  const options = Array.from(new Set([...(variableOptions || []), ...VARS]));

  const update = (field: string, val: string) => {
    onChange(field, val);
    const l = field === 'conditionLeft' ? val : left;
    const o = field === 'conditionOp' ? val : op;
    const r = field === 'conditionRight' ? val : right;
    onChange('condition', `${leftConnected ? '(Link)' : l} ${o} ${rightConnected ? '(Link)' : r}`);
  };

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={{ ...labelStyle, marginTop: 0 }}>조건 만들기:</label>
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <div style={{ flex: 2 }}><SearchableSelect value={left} onChange={(v) => update('conditionLeft', v)} options={options} placeholder="좌항" disabled={leftConnected} /></div>
        <div style={{ flex: 1 }}><select value={op} onChange={(e) => update('conditionOp', e.target.value)} style={{ ...inputStyle, textAlign: 'center' }}>{OPS.map(o => <option key={o} value={o}>{o}</option>)}</select></div>
        <div style={{ flex: 2 }}><SearchableSelect value={right} onChange={(v) => update('conditionRight', v)} options={options} placeholder="우항" disabled={rightConnected} /></div>
      </div>
      <p style={helpTextStyle}>* 선을 연결하면 자동 모드로 전환됩니다.</p>
    </div>
  );
}

export function IfForm(p: FormProps) { return <ConditionBuilder {...p} />; }
export function WhileForm(p: FormProps) { return <ConditionBuilder {...p} />; }

export function FunctionDefineForm({ data, onChange }: FormProps) {
    return (<><label style={labelStyle}>함수 이름:</label><input value={data.funcName || ''} onChange={(e) => onChange('funcName', e.target.value)} style={inputStyle} /><label style={labelStyle}>매개변수:</label><input value={data.params || ''} onChange={(e) => onChange('params', e.target.value)} style={inputStyle} /></>);
}

// [수정] 함수 호출 폼: 도움말 업데이트
export function FunctionCallForm({ data, onChange, functionOptions, variableOptions, isConnected }: FormProps) {
    const funcList = functionOptions || [];
    const varList = variableOptions || [];
    const arg1Linked = isConnected ? isConnected('data_in_1') : false;

    return (
      <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
        <label style={labelStyle}>호출할 함수:</label>
        <SearchableSelect value={data.funcName || ''} onChange={(v) => onChange('funcName', v)} options={funcList} placeholder="함수 선택" />

        <label style={labelStyle}>인자 (Arguments):</label>
        <SearchableSelect value={data.args || ''} onChange={(v) => onChange('args', v)} options={varList} placeholder="예: a, b (또는 input_1)" />
        {/* [수정] 도움말 텍스트 변경 */}
        <p style={helpTextStyle}>* 상단 핸들에 데이터를 연결하면 <b>input_1</b>으로 참조됩니다.</p>

        <label style={labelStyle}>결과 저장 변수:</label>
        <SearchableSelect value={data.outputVar || ''} onChange={(v) => onChange('outputVar', v)} options={varList} placeholder="결과 변수" />
      </div>
    );
}

export function FunctionReturnForm({ data, onChange }: FormProps) {
    return (<><label style={labelStyle}>반환값:</label><input value={data.expression || ''} onChange={(e) => onChange('expression', e.target.value)} style={inputStyle} /></>);
}