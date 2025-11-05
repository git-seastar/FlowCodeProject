/**
 * @file EditModal.tsx
 * @description (V4) 노드 타입(type)에 따라
 * 다른 입력 폼을 동적으로 보여주는 모달 컴포넌트입니다.
 */
import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';

// 이 컴포넌트가 부모(App.tsx)로부터 받을 props 타입 정의
interface EditModalProps {
  node: Node | null; // 현재 편집 중인 노드
  onSave: (newData: object) => void; // (V4) string 대신 data 객체 전체를 저장
  onClose: () => void;
}

export function EditModal({ node, onSave, onClose }: EditModalProps) {
  // 노드의 전체 data 객체를 상태로 관리합니다.
  const [data, setData] = useState<any>({});

  // 모달이 열릴 때마다(node prop이 바뀔 때마다) 실행됩니다.
  useEffect(() => {
    if (node) {
      setData(node.data || {}); // 현재 노드의 data를 state에 복사
    }
  }, [node]);

  // '저장' 버튼 클릭 시
  const handleSave = () => {
    onSave(data); // 부모에게 수정된 data 객체 전체를 전달
    onClose();
  };

  // 모달이 닫혀있으면(node가 null이면) 아무것도 렌더링하지 않습니다.
  if (!node) {
    return null;
  }

  // 노드 타입에 따라 다른 입력 필드를 렌더링합니다.
  const renderForm = () => {
    switch (node.type) {
      case 'variableNode':
        return (
          <>
            <label>변수명 (Variable Name):</label>
            <input
              value={data.varName || ''}
              onChange={(e) => setData({ ...data, varName: e.target.value })}
              style={inputStyle}
            />
            <label style={labelStyle}>값 (Value):</label>
            <input
              value={data.value || ''}
              onChange={(e) => setData({ ...data, value: e.target.value })}
              style={inputStyle}
              placeholder="예: 10 또는 'Hello'"
            />
          </>
        );
      case 'operationNode':
        return (
          <>
            <label>출력 변수명 (Output Var):</label>
            <input
              value={data.outputVar || ''}
              onChange={(e) => setData({ ...data, outputVar: e.target.value })}
              style={inputStyle}
              placeholder="예: result"
            />
            <label style={labelStyle}>표현식 (Expression):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 + 10"
            />
          </>
        );
      case 'printNode':
        return (
          <>
            <label>출력할 값 (Expression):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 또는 'Hello'"
            />
          </>
        );
      default:
        return <p>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    // 모달 배경 (어두운 반투명)
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
    }}>
      {/* 모달 팝업창 본체 */}
      <div style={{
        background: 'white', padding: '20px', borderRadius: '8px', width: '300px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      }}>
        <h3 style={{ marginTop: 0 }}>노드 수정</h3>
        {/* 동적 폼 렌더링 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {renderForm()}
        </div>
        {/* 버튼 영역 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
          <button onClick={handleSave} style={{ padding: '8px 16px', cursor: 'pointer', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장</button>
        </div>
      </div>
    </div>
  );
}

// 공통 스타일
const labelStyle: React.CSSProperties = {
  marginTop: '10px',
  display: 'block',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#333',
};
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px',
  boxSizing: 'border-box',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '14px',
  fontFamily: 'monospace',
};

