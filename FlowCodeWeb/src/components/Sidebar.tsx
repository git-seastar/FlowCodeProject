/**
 * @file Sidebar.tsx
 * @description 사용자가 새로운 노드를 추가할 수 있는 UI를 제공하는 사이드바 컴포넌트입니다.
 * '탭하여 추가' 방식으로 모바일 환경에 최적화되었습니다.
 * 
 * 
 * 
 * !!!!!!!!!!!!!!!!1 이 파일은 곧 삭제 예정입니다(기능 세분화 중임)
 */
import React from 'react';

// Sidebar 컴포넌트가 부모(App.tsx)로부터 onAddNode 함수를 props로 받기 위한 타입 정의
interface SidebarProps {
  onAddNode: (nodeType: string, label: string) => void;
}

export function Sidebar({ onAddNode }: SidebarProps) {
  return (
    <aside style={{
      width: '250px',
      padding: '15px',
      borderRight: '1px solid #ccc',
      background: '#f8f8f8'
    }}>
      <h3 style={{ marginTop: 0 }}>노드 목록</h3>
      <p>추가할 노드를 탭하세요.</p>
      
      {/* '변수 선언' 노드 추가 버튼. 
        클릭 시 부모로부터 받은 onAddNode 함수를 'variableNode' 타입과 기본 라벨과 함께 호출합니다.
      */}
      <div 
        style={{ padding: '10px', background: '#d1e7dd', border: '1px solid #a3cfbb', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={() => onAddNode('variableNode', 'myVar = "Hello"')}
      >
        변수 선언
      </div>
      
      {/* '출력' 노드 추가 버튼. 
        클릭 시 onAddNode 함수를 'printNode' 타입과 기본 라벨과 함께 호출합니다.
      */}
      <div
        style={{ padding: '10px', background: '#cff4fc', border: '1px solid #9eeaf9', borderRadius: 5, cursor: 'pointer' }}
        onClick={() => onAddNode('printNode', 'print(myVar)')}
      >
        출력
      </div>
    </aside>
  );
}