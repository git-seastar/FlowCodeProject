/**
 * @file src/components/Editmodal.tsx
 * @role 노드 속성 판별에 따라 적절한 Form을 불러오는 컴포넌트
 * @contributors
 *  - 이정교 : 기초 구조 구성, Form 파일과 분리 리팩토링
 *  - 서명교 : 신규 구조에 적합한 구조로 변경
 */
import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';

// 각종 폼 컴포넌트 Import
import { VariableForm, AssignForm, OperationForm, PrintForm, ParseIntForm } from './forms/GeneralForms';
import { IfForm, WhileForm, FunctionDefineForm, FunctionCallForm, FunctionReturnForm } from './forms/ControlForms';
import { ArrayCreateForm, ArrayGetForm, ArrayModifyForm } from './forms/ArrayForms';
import { PromptForm } from './forms/IOForms';

interface EditModalProps {
  node: Node | null;
  edges: Edge[];
  variableOptions?: string[];
  functionOptions?: string[];
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; 
}

export function EditModal({ 
  node, 
  edges = [], 
  variableOptions = [], 
  functionOptions = [], 
  onSave, 
  onClose, 
  onDelete 
}: EditModalProps) {
  
  const [data, setData] = useState<any>({});

  // 노드가 선택될 때마다 데이터 초기화
  useEffect(() => { 
    if (node) setData(node.data || {}); 
  }, [node]);

  const handleSave = () => { onSave(data); onClose(); };
  const handleDelete = () => { if (node) { onDelete(node.id); onClose(); } };
  
  // 폼 입력 핸들러
  const handleChange = (key: string, value: string) => { 
    setData((prev: any) => ({ ...prev, [key]: value })); 
  };

  // 특정 핸들에 선이 연결되어 있는지 확인 (입력 비활성화용)
  const isHandleConnected = (handleId: string) => {
    if (!node) return false;
    return edges.some(edge => edge.target === node.id && edge.targetHandle === handleId);
  };

  if (!node) return null;

  // 노드 타입별 폼 렌더링
  const renderFormContent = () => {
    const commonProps = { data, onChange: handleChange };
    const controlProps = { ...commonProps, isConnected: isHandleConnected, variableOptions, functionOptions };

    switch (node.type) {
      // 1. 변수 및 연산
      case 'variableNode': return <VariableForm {...commonProps} />;
      case 'assignNode':   return <AssignForm {...controlProps} />;
      case 'operationNode':return <OperationForm {...controlProps} />;
      case 'parseIntNode': return <ParseIntForm {...controlProps} />;
      
      // 2. 제어 흐름
      case 'ifNode':       return <IfForm {...controlProps} />;
      case 'whileNode':    return <WhileForm {...controlProps} />;
      
      // 3. 입출력
      case 'printNode':    return <PrintForm {...controlProps} />;
      case 'promptNode':   return <PromptForm {...controlProps} />;
      
      // 4. 배열
      case 'arrayCreateNode': return <ArrayCreateForm {...commonProps} />;
      case 'arrayGetNode':    return <ArrayGetForm {...commonProps} />;
      case 'arrayModifyNode': return <ArrayModifyForm {...commonProps} />;
      
      // 5. 함수
      case 'functionDefineNode': return <FunctionDefineForm {...commonProps} />;
      case 'functionCallNode':   return <FunctionCallForm {...controlProps} />;
      case 'functionReturnNode': return <FunctionReturnForm {...commonProps} />;
        
      default: 
        return <p style={{ padding: '20px', color: '#666' }}>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    <div style={{ 
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'rgba(0,0,0,0.5)', 
      display: 'flex', justifyContent: 'center', alignItems: 'center', 
      zIndex: 1000 
    }}>
      <div style={{ 
        background: 'white', padding: '20px', borderRadius: '8px', 
        width: '350px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' 
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
          노드 수정 ({node.type})
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {renderFormContent()}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
          <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            삭제
          </button>
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #ccc', borderRadius: '4px' }}>
              취소
            </button>
            <button onClick={handleSave} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}