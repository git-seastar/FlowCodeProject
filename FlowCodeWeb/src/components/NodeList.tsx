/**
 * @file src/components/NodeList.tsx
 * @description (V26.0-Cyclic) 노드 목록 단순화. 모든 노드를 context 구분 없이 표시합니다.
 */
import React from 'react';
import { NODE_CATEGORIES } from '../constants/nodeDefinitions';
import { categoryTitleStyle, firstCategoryTitleStyle, getNodeListButtonStyle } from '../styles/nodeListStyles';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; 
}

export function NodeList({ onAddNode }: NodeListProps) {
  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      {NODE_CATEGORIES.map((category, index) => (
        <div key={category.title}>
          <p style={index === 0 ? firstCategoryTitleStyle : categoryTitleStyle}>{category.title}</p>
          {category.items.map(item => (
            <div 
              key={item.type} 
              style={getNodeListButtonStyle(item.color)} 
              onClick={() => onAddNode(item.type, item.defaultData)}
            >
              {item.label}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}