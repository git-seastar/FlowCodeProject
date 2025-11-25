/**
 * @file src/components/NodeList.tsx
 * @version V28.2-Context-Filter-Fix
 * @description [Bug Fix] nodeDefinitions의 'contexts' 설정을 무시하던 문제 해결.
 * - 현재 context('main' 또는 'functionDefineNode')에 맞는 노드만 필터링하여 표시.
 */
import React from 'react';
import { NODE_CATEGORIES } from '../constants/nodeDefinitions';
import { categoryTitleStyle, firstCategoryTitleStyle, getNodeListButtonStyle } from '../styles/nodeListStyles';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; // 기본값 'main', 함수 내부면 'functionDefineNode'
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {NODE_CATEGORIES.map((category, index) => {
        // [핵심 수정] 컨텍스트에 맞는 아이템만 필터링
        const filteredItems = category.items.filter(item => 
          item.contexts.includes('all') || item.contexts.includes(context)
        );

        // 보여줄 아이템이 없으면 카테고리 자체를 숨김
        if (filteredItems.length === 0) return null;

        return (
          <div key={category.title}>
            <p style={index === 0 ? firstCategoryTitleStyle : categoryTitleStyle}>
              {category.title}
            </p>
            {filteredItems.map(item => (
              <div 
                key={item.type} 
                style={getNodeListButtonStyle(item.color)} 
                onClick={() => onAddNode(item.type, item.defaultData)}
              >
                {item.label}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}