/**
 * @file src/components/EditModal.tsx
 * @version V30.1-Fix-Props
 * @description [Bug Fix] 'Cannot find name props' 오류 해결.
 * - renderFormContent 내부에서 정의된 변수(commonProps, controlProps)만 사용하도록 수정.
 */
import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import { VariableForm, AssignForm, OperationForm, PrintForm } from './forms/GeneralForms';
import { IfForm, WhileForm, FunctionDefineForm, FunctionCallForm, FunctionReturnForm } from './forms/ControlForms';
import { ArrayCreateForm, ArrayGetForm, ArrayModifyForm } from './forms/ArrayForms';
import { PromptForm } from './forms/IOForms'; // [필수] PromptNode용 폼

interface EditModalProps {
  node: Node | null;
  edges: Edge[];
  variableOptions?: string[];
  functionOptions?: string[];
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; 
}

export function EditModal({ node, edges = [], variableOptions = [], functionOptions = [], onSave, onClose, onDelete }: EditModalProps) {
  const [data, setData] = useState<any>({});

  useEffect(() => {
    if (node) {
      setData(node.data || {});
    }
  }, [node]);

  const handleSave = () => { onSave(data); onClose(); };
  const handleDelete = () => { if (node) { onDelete(node.id); onClose(); } };
  const handleChange = (key: string, value: string) => { setData((prev: any) => ({ ...prev, [key]: value })); };

  const isHandleConnected = (handleId: string) => {
    if (!node) return false;
    return edges.some(edge => edge.target === node.id && edge.targetHandle === handleId);
  };

  if (!node) return null;

  const renderFormContent = () => {
    // 1. 기본 Props (데이터, 핸들러)
    const commonProps = { data, onChange: handleChange };
    
    // 2. 제어/함수용 Props (연결 확인, 옵션 목록 포함)
    const controlProps = { 
      ...commonProps, 
      isConnected: isHandleConnected, 
      variableOptions: variableOptions || [], 
      functionOptions: functionOptions || [] 
    };

    switch (node.type) {
      // 일반 노드
      case 'variableNode': return <VariableForm {...commonProps} />;
      case 'printNode':    return <PrintForm {...commonProps} />;
      case 'arrayCreateNode': return <ArrayCreateForm {...commonProps} />;
      case 'arrayGetNode':    return <ArrayGetForm {...commonProps} />;
      case 'arrayModifyNode': return <ArrayModifyForm {...commonProps} />;
      case 'functionDefineNode': return <FunctionDefineForm {...commonProps} />;
      case 'functionReturnNode': return <FunctionReturnForm {...commonProps} />;
      
      // 하이브리드 입력이 필요한 노드 (controlProps 사용)
      case 'assignNode':   return <AssignForm {...controlProps} />;
      case 'operationNode':return <OperationForm {...controlProps} />;
      case 'promptNode':   return <PromptForm {...controlProps} />;
      case 'ifNode':       return <IfForm {...controlProps} />;
      case 'whileNode':    return <WhileForm {...controlProps} />;
      case 'functionCallNode': return <FunctionCallForm {...controlProps} />;
        
      default: return <p style={{ padding: '20px', color: '#666' }}>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', width: '350px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
          노드 수정 ({node.type})
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {renderFormContent()}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
          <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>삭제</button>
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
            <button onClick={handleSave} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}