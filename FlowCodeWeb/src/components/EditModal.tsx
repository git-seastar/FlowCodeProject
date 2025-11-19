/**
 * @file EditModal.tsx
 * @description (V22.2 - Return 기본값 및 안내 문구 수정)
 */
import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';

interface EditModalProps {
  node: Node | null;
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; 
}

export function EditModal({ node, onSave, onClose, onDelete }: EditModalProps) {
  const [data, setData] = useState<any>({});

  useEffect(() => {
    if (node) {
      setData(node.data || {});
    }
  }, [node]);

  const handleSave = () => {
    onSave(data);
    onClose();
  };

  const handleDelete = () => {
    if (node) {
      onDelete(node.id); 
      onClose();
    }
  };

  if (!node) {
    return null;
  }

  const renderForm = () => {
    switch (node.type) {
      case 'variableNode':
        return (
          <>
            <label style={labelStyle}>변수명 (Variable Name):</label>
            <input value={data.varName || ''} onChange={(e) => setData({ ...data, varName: e.target.value })} style={inputStyle} />
            <label style={labelStyle}>값 (Value):</label>
            <input value={data.value || ''} onChange={(e) => setData({ ...data, value: e.target.value })} style={inputStyle} placeholder="예: 10 또는 'Hello' (데이터 연결 시 무시됨)" />
          </>
        );
      case 'assignNode':
        return (
          <>
            <label style={labelStyle}>대상 변수명 (Target Variable):</label>
            <input value={data.varName || ''} onChange={(e) => setData({ ...data, varName: e.target.value })} style={inputStyle} placeholder="예: myVar (이미 선언된 변수)" />
            <label style={labelStyle}>할당할 표현식 (Expression):</label>
            <input value={data.value || ''} onChange={(e) => setData({ ...data, value: e.target.value })} style={inputStyle} placeholder="예: myVar + 1 또는 input_1 (데이터 연결 시 무시됨)" />
          </>
        );
      case 'operationNode':
        return (
          <>
            <label style={labelStyle}>출력 변수명 (Output Var):</label>
            <input value={data.outputVar || ''} onChange={(e) => setData({ ...data, outputVar: e.target.value })} style={inputStyle} placeholder="예: result" />
            <label style={labelStyle}>표현식 (Expression):</label>
            <input value={data.expression || ''} onChange={(e) => setData({ ...data, expression: e.target.value })} style={inputStyle} placeholder="예: input_1 + 10" />
          </>
        );
      case 'printNode':
        return (<><label style={labelStyle}>출력할 값 (Value):</label><input value={data.expression || ''} onChange={(e) => setData({ ...data, expression: e.target.value })} style={inputStyle} placeholder="예: 'Hello' 또는 123 (데이터 연결 시 이 값은 무시됨)" /></>);
      case 'ifNode':
        return (<><label style={labelStyle}>조건식 (Condition):</label><input value={data.condition || ''} onChange={(e) => setData({ ...data, condition: e.target.value })} style={inputStyle} placeholder="예: input_1 > 10" /></>);
      case 'repeatNode':
        return (<><label style={labelStyle}>반복 횟수 (Iterations):</label><input value={data.iterations || ''} onChange={(e) => setData({ ...data, iterations: e.target.value })} style={inputStyle} placeholder="예: 10 (데이터 연결 시 이 값은 무시됨)" /></>);
      case 'arrayCreateNode':
        return (<><label style={labelStyle}>배열 변수명 (Array Name):</label><input value={data.varName || ''} onChange={(e) => setData({ ...data, varName: e.target.value })} style={inputStyle} placeholder="예: myArr" /><label style={labelStyle}>초기값 (Initial Value):</label><input value={data.value || ''} onChange={(e) => setData({ ...data, value: e.target.value })} style={inputStyle} placeholder="예: [] 또는 [1, 2, 3] (데이터 연결 시 무시됨)" /></>);
      case 'arrayPushNode':
        return (<><label style={labelStyle}>대상 배열 (Array Variable):</label><input value={data.arrayVar || 'input_1'} onChange={(e) => setData({ ...data, arrayVar: e.target.value })} style={inputStyle} placeholder="예: input_1 (데이터 연결 시 무시됨)" /><label style={labelStyle}>추가할 값 (Value Expression):</label><input value={data.valueExpr || 'input_2'} onChange={(e) => setData({ ...data, valueExpr: e.target.value })} style={inputStyle} placeholder="예: input_2 또는 10 (데이터 연결 시 무시됨)" /></>);
      case 'arraySetNode':
        return (<><label style={labelStyle}>대상 배열 (Array Variable):</label><input value={data.arrayVar || 'input_1'} onChange={(e) => setData({ ...data, arrayVar: e.target.value })} style={inputStyle} placeholder="예: input_1 (데이터 연결 시 무시됨)" /><label style={labelStyle}>인덱스 (Index Expression):</label><input value={data.indexExpr || 'input_2'} onChange={(e) => setData({ ...data, indexExpr: e.target.value })} style={inputStyle} placeholder="예: input_2 또는 0 (데이터 연결 시 무시됨)" /><label style={labelStyle}>새 값 (Value Expression):</label><input value={data.valueExpr || 'input_3'} onChange={(e) => setData({ ...data, valueExpr: e.target.value })} style={inputStyle} placeholder="예: input_3 또는 100 (데이터 연결 시 무시됨)" /></>);
      case 'functionDefineNode':
        return (<><label style={labelStyle}>함수 이름 (Function Name):</label><input value={data.funcName || ''} onChange={(e) => setData({ ...data, funcName: e.target.value })} style={inputStyle} placeholder="예: myFunc" /><label style={labelStyle}>매개변수 (Parameters):</label><input value={data.params || ''} onChange={(e) => setData({ ...data, params: e.target.value })} style={inputStyle} placeholder="예: a, b (콤마로 구분)" /><p style={{ fontSize: '12px', color: '#666', marginTop: '-5px' }}>* 매개변수를 수정하면 내부 '함수 시작' 노드에 핸들이 자동 생성됩니다.</p></>);
      case 'functionCallNode':
        return (<><label style={labelStyle}>호출할 함수 이름:</label><input value={data.funcName || ''} onChange={(e) => setData({ ...data, funcName: e.target.value })} style={inputStyle} placeholder="예: myFunc" /><label style={labelStyle}>전달할 인자 (Arguments):</label><input value={data.args || ''} onChange={(e) => setData({ ...data, args: e.target.value })} style={inputStyle} placeholder="예: 10, 20 (콤마로 구분, input_1 사용 가능)" /><label style={labelStyle}>결과 저장 변수 (Output Var):</label><input value={data.outputVar || ''} onChange={(e) => setData({ ...data, outputVar: e.target.value })} style={inputStyle} placeholder="예: result (없으면 비워두기)" /></>);

      // [수정 V22.2] 함수 반환 노드 폼
      case 'functionReturnNode':
        return (
          <>
            <label style={labelStyle}>반환할 값 (Return Value):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              // [수정] 안내 문구 변경
              placeholder="예: input_1 (비워두면 아무것도 반환하지 않음)"
            />
          </>
        );
        
      default:
        return <p>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', width: '300px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
        <h3 style={{ marginTop: 0 }}>노드 수정</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>{renderForm()}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <button onClick={handleDelete} style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>삭제</button>
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
            <button onClick={handleSave} style={{ padding: '8px 16px', cursor: 'pointer', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { marginTop: '10px', display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#333' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '8px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px', fontFamily: 'monospace' };