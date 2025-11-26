/**
 * @file src/components/forms/GeneralForms.tsx
 * @version V31.0-ParseInt-Form
 * @description [추가] ParseIntForm 추가.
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

const OPS = ['+', '-', '*', '/', '%'];

export function VariableForm({ data, onChange }: FormProps) {
  return (
    <><label style={labelStyle}>변수명:</label><input value={data.varName||''} onChange={(e)=>onChange('varName',e.target.value)} style={inputStyle} /><label style={labelStyle}>초기값:</label><input value={data.value||''} onChange={(e)=>onChange('value',e.target.value)} style={inputStyle} /></>
  );
}
export function AssignForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const isLinked = isConnected ? isConnected('data_in_1') : false;
  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>대상 변수:</label><SearchableSelect value={data.varName||''} onChange={(v)=>onChange('varName',v)} options={options} placeholder="변수 선택" />
      <label style={labelStyle}>값:</label><SearchableSelect value={data.value||''} onChange={(v)=>onChange('value',v)} options={options} placeholder="값" disabled={isLinked} />
    </div>
  );
}
export function OperationForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const leftConnected = isConnected ? isConnected('data_in_1') : false;
  const rightConnected = isConnected ? isConnected('data_in_2') : false;
  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>결과 변수:</label><SearchableSelect value={data.outputVar || ''} onChange={(val) => onChange('outputVar', val)} options={options} placeholder="예: result" />
      <label style={labelStyle}>연산식:</label>
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <div style={{ flex: 2 }}><SearchableSelect value={data.opLeft||''} onChange={(v)=>onChange('opLeft',v)} options={options} placeholder="좌항" disabled={leftConnected} /></div>
        <div style={{ flex: 1, minWidth: '50px' }}><select value={data.op||'+'} onChange={(e)=>onChange('op',e.target.value)} style={{ ...inputStyle, textAlign: 'center' }}>{OPS.map(o=><option key={o} value={o}>{o}</option>)}</select></div>
        <div style={{ flex: 2 }}><SearchableSelect value={data.opRight||''} onChange={(v)=>onChange('opRight',v)} options={options} placeholder="우항" disabled={rightConnected} /></div>
      </div>
    </div>
  );
}
export function PrintForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const isLinked = isConnected ? isConnected('data_in_1') : false;
  return (<div style={{ marginTop: '5px' }}><label style={labelStyle}>출력값:</label><SearchableSelect value={data.expression || ''} onChange={(val) => onChange('expression', val)} options={options} placeholder="예: result" disabled={isLinked} /></div>);
}

// [신규] 정수 변환 폼
export function ParseIntForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const isLinked = isConnected ? isConnected('data_in_1') : false;

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>저장할 변수 (Result):</label>
      <SearchableSelect 
        value={data.outputVar || ''} 
        onChange={(v) => onChange('outputVar', v)} 
        options={options} 
        placeholder="예: intVal" 
      />

      <label style={labelStyle}>입력값 (Input String):</label>
      <SearchableSelect 
        value={data.inputStr || ''} 
        onChange={(v) => onChange('inputStr', v)} 
        options={options} 
        placeholder="변수 또는 '123'" 
        disabled={isLinked}
      />
      <p style={helpTextStyle}>* 문자열을 정수로 변환합니다 (parseInt).</p>
    </div>
  );
}