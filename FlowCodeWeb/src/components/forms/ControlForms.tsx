import React from 'react'; import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles'; import { SearchableSelect } from '../SearchableSelect';

interface FormProps { data: any; onChange: (key: string, value: any) => void; isConnected?: (id: string) => boolean; variableOptions?: string[]; functionOptions?: string[]; }
const VARS = ['myVar', 'score', 'result', 'input_1', 'i', 'loopIndex']; const OPS = ['>', '<', '==', '!=', '>=', '<='];

function ConditionBuilder({ data, onChange, isConnected, variableOptions }: FormProps) {
  const left = data.conditionLeft || ''; const op = data.conditionOp || '>'; const right = data.conditionRight || '';
  const leftConnected = isConnected ? isConnected('data_in_1') : false;
  const rightConnected = isConnected ? isConnected('data_in_2') : false;
  const options = Array.from(new Set([...(variableOptions || []), ...VARS]));

  const update = (field: string, val: string) => {
    onChange(field, val);
    const l = field === 'conditionLeft' ? val : left; const o = field === 'conditionOp' ? val : op; const r = field === 'conditionRight' ? val : right;
    onChange('condition', `${leftConnected?'(Link)':l} ${o} ${rightConnected?'(Link)':r}`);
  };

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={{ ...labelStyle, marginTop: 0 }}>조건 만들기:</label>
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <div style={{ flex: 2 }}><SearchableSelect value={left} onChange={v=>update('conditionLeft',v)} options={options} placeholder="좌항" disabled={leftConnected} /></div>
        <div style={{ flex: 1, minWidth: '60px' }}><select value={op} onChange={e=>update('conditionOp',e.target.value)} style={{ ...inputStyle, textAlign: 'center' }}>{OPS.map(o=><option key={o} value={o}>{o}</option>)}</select></div>
        <div style={{ flex: 2 }}><SearchableSelect value={right} onChange={v=>update('conditionRight',v)} options={options} placeholder="우항" disabled={rightConnected} /></div>
      </div>
    </div>
  );
}
export function IfForm(p: FormProps) { return <ConditionBuilder {...p} />; }
export function WhileForm(p: FormProps) { return <ConditionBuilder {...p} />; }
export function FunctionDefineForm({ data, onChange }: FormProps) { return <><label style={labelStyle}>함수명:</label><input value={data.funcName||''} onChange={e=>onChange('funcName',e.target.value)} style={inputStyle} /><label style={labelStyle}>매개변수:</label><input value={data.params||''} onChange={e=>onChange('params',e.target.value)} style={inputStyle} /></>; }
export function FunctionCallForm({ data, onChange, functionOptions, variableOptions }: FormProps) { return <><label style={labelStyle}>함수명:</label><SearchableSelect value={data.funcName||''} onChange={v=>onChange('funcName',v)} options={functionOptions||[]} placeholder="함수 선택" /><label style={labelStyle}>인자:</label><SearchableSelect value={data.args||''} onChange={v=>onChange('args',v)} options={variableOptions||[]} placeholder="인자" /><label style={labelStyle}>결과 변수:</label><SearchableSelect value={data.outputVar||''} onChange={v=>onChange('outputVar',v)} options={variableOptions||[]} placeholder="결과 변수" /></>; }
export function FunctionReturnForm({ data, onChange }: FormProps) { return <><label style={labelStyle}>반환값:</label><input value={data.expression||''} onChange={e=>onChange('expression',e.target.value)} style={inputStyle} /></>; }