/**
 * @file src/components/forms/GeneralForms.tsx
 * @version V28.2-Forms-Revert
 * @description [수정] OperationForm에 결과 변수(outputVar) 입력 복구.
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
    <><label style={labelStyle}>변수명:</label><input value={data.varName||''} onChange={(e)=>onChange('varName',e.target.value)} style={inputStyle} /><label style={labelStyle}>값:</label><input value={data.value||''} onChange={(e)=>onChange('value',e.target.value)} style={inputStyle} /></>
  );
}

export function AssignForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  const options = variableOptions || [];
  const isLinked = isConnected ? isConnected('data_in_1') : false;
  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>대상 변수:</label>
      <SearchableSelect value={data.varName||''} onChange={(v)=>onChange('varName',v)} options={options} placeholder="변수 선택" />
      <label style={labelStyle}>값:</label>
      <SearchableSelect value={data.value||''} onChange={(v)=>onChange('value',v)} options={options} placeholder="값" disabled={isLinked} />
      <p style={helpTextStyle}>* 값을 직접 입력하거나 연결하세요.</p>
    </div>
  );
}

export function OperationForm({ data, onChange, isConnected, variableOptions }: FormProps) {
  // [복구] 결과 변수 입력 추가
  const options = variableOptions || [];
  const leftConnected = isConnected ? isConnected('data_in_1') : false;
  const rightConnected = isConnected ? isConnected('data_in_2') : false;

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={labelStyle}>결과 저장 변수 (Result):</label>
      {/* 결과 변수도 자동완성 지원 */}
      <SearchableSelect 
        value={data.outputVar || ''} 
        onChange={(val) => onChange('outputVar', val)} 
        options={options} 
        placeholder="예: result"
      />

      <label style={labelStyle}>연산식 (Calculation):</label>
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <div style={{ flex: 2 }}><SearchableSelect value={data.opLeft||''} onChange={(v)=>onChange('opLeft',v)} options={options} placeholder="좌항" disabled={leftConnected} /></div>
        <div style={{ flex: 1, minWidth: '50px' }}><select value={data.op||'+'} onChange={(e)=>onChange('op',e.target.value)} style={{ ...inputStyle, textAlign: 'center' }}>{OPS.map(o=><option key={o} value={o}>{o}</option>)}</select></div>
        <div style={{ flex: 2 }}><SearchableSelect value={data.opRight||''} onChange={(v)=>onChange('opRight',v)} options={options} placeholder="우항" disabled={rightConnected} /></div>
      </div>
      <p style={helpTextStyle}>* 연산 결과는 위 변수에 저장됩니다.</p>
    </div>
  );
}

export function PrintForm({ data, onChange }: FormProps) {
  return (<><label style={labelStyle}>출력값:</label><input value={data.expression||''} onChange={(e)=>onChange('expression',e.target.value)} style={inputStyle} /></>);
}