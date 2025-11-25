/**
 * @file src/components/forms/ControlForms.tsx
 * @version V28.4-Clean-Forms
 * @description [UI 수정] 사용자 요청 반영:
 * - "상태: 자동/수동", "미리보기" 등 불필요한 텍스트 제거.
 * - 깔끔하게 3단 입력 필드만 남김.
 */
import React from 'react';
import { labelStyle, inputStyle, helpTextStyle } from '../../styles/formStyles';
import { SearchableSelect } from '../SearchableSelect';

interface FormProps {
  data: any;
  onChange: (key: string, value: any) => void;
  isConnected?: (id: string) => boolean;
  variableOptions?: string[];
  functionOptions?: string[];
}

const VARS = ['myVar', 'score', 'result', 'input_1', 'i', 'loopIndex'];
const OPS = ['>', '<', '==', '!=', '>=', '<='];

function ConditionBuilder({ data, onChange, isConnected, variableOptions }: FormProps) {
  const left = data.conditionLeft || '';
  const op = data.conditionOp || '>';
  const right = data.conditionRight || '';

  // 연결 상태 확인
  const leftConnected = isConnected ? isConnected('data_in_1') : false;
  const rightConnected = isConnected ? isConnected('data_in_2') : false;

  // 변수 목록 (기본 + 사용자 정의)
  const options = Array.from(new Set([...(variableOptions || []), ...VARS]));

  const update = (field: string, val: string) => {
    onChange(field, val);
    // 미리보기 문자열 갱신 (컴파일러는 conditionLeft/Op/Right를 직접 씀)
    const l = field === 'conditionLeft' ? val : left;
    const o = field === 'conditionOp' ? val : op;
    const r = field === 'conditionRight' ? val : right;
    const displayL = leftConnected ? '(Link)' : l;
    const displayR = rightConnected ? '(Link)' : r;
    onChange('condition', `${displayL} ${o} ${displayR}`); 
  };

  return (
    <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
      <label style={{ ...labelStyle, marginTop: 0 }}>조건 만들기:</label>
      
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center', marginBottom: '5px' }}>
        {/* 1. 좌항 */}
        <div style={{ flex: 2 }}>
          <SearchableSelect 
            value={left} 
            onChange={(val) => update('conditionLeft', val)} 
            options={options} 
            placeholder="" // 빈 칸 요청 반영
            disabled={leftConnected} 
          />
        </div>

        {/* 2. 연산자 */}
        <div style={{ flex: 1, minWidth: '60px' }}>
          <select 
            value={op} 
            onChange={(e) => update('conditionOp', e.target.value)} 
            style={{ ...inputStyle, padding: '8px 2px', textAlign: 'center', cursor: 'pointer' }}
          >
            {OPS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        {/* 3. 우항 */}
        <div style={{ flex: 2 }}>
          <SearchableSelect 
            value={right} 
            onChange={(val) => update('conditionRight', val)} 
            options={options} 
            placeholder="" // 빈 칸 요청 반영
            disabled={rightConnected} 
          />
        </div>
      </div>
      
      {/* 잡다한 상태 메시지 제거됨 */}
      <p style={helpTextStyle}>* 선을 연결하면 입력창이 잠깁니다.</p>
    </div>
  );
}

export function IfForm(props: FormProps) { return <ConditionBuilder {...props} />; }
export function WhileForm(props: FormProps) { return <ConditionBuilder {...props} />; }

export function FunctionDefineForm({ data, onChange }: FormProps) {
    return (
      <>
        <label style={labelStyle}>함수 이름:</label>
        <input value={data.funcName || ''} onChange={(e) => onChange('funcName', e.target.value)} style={inputStyle} />
        <label style={labelStyle}>매개변수:</label>
        <input value={data.params || ''} onChange={(e) => onChange('params', e.target.value)} style={inputStyle} />
      </>
    );
}

export function FunctionCallForm({ data, onChange, functionOptions, variableOptions, isConnected }: FormProps) {
    const funcList = functionOptions || [];
    const varList = variableOptions || [];

    return (
      <div style={{ marginTop: '5px', padding: '10px', background: '#f9f9f9', border: '1px solid #eee' }}>
        <label style={labelStyle}>호출할 함수:</label>
        <SearchableSelect 
          value={data.funcName || ''} 
          onChange={(v) => onChange('funcName', v)} 
          options={funcList} 
          placeholder="" 
        />

        <label style={labelStyle}>인자 (Arguments):</label>
        <SearchableSelect 
          value={data.args || ''} 
          onChange={(v) => onChange('args', v)} 
          options={varList} 
          placeholder="" 
        />
        <p style={helpTextStyle}>* 상단 핸들 연결 시 <b>input_1</b>로 참조.</p>

        <label style={labelStyle}>결과 저장 변수:</label>
        <SearchableSelect 
          value={data.outputVar || ''} 
          onChange={(v) => onChange('outputVar', v)} 
          options={varList} 
          placeholder="" 
        />
      </div>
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