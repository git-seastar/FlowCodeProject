/**
 * @file src/components/commons/OverriddenLabel.tsx
 * @description (신규 V25.8) 오버라이드 라벨 컴포넌트.
 * 시각적 오버라이드(연결됨)가 있으면 강조된 스타일로 표시하고,
 * 없으면 원래 텍스트(또는 기본값)를 표시하는 UI 로직을 캡슐화했습니다.
 */
import React from 'react';
import { OverriddenTextStyle } from '../../styles/nodeStyles';

interface OverriddenLabelProps {
  text?: string;            // 원래 텍스트 (예: data.expression)
  override?: string | null; // 오버라이드 텍스트 (예: data._visualOverride)
  defaultText?: string;     // 둘 다 없을 때 표시할 텍스트 (기본값: '...')
}

export function OverriddenLabel({ text, override, defaultText = '...' }: OverriddenLabelProps) {
  // 1. 오버라이드 된 경우: 강조 스타일 적용
  if (override) {
    return (
      <span style={OverriddenTextStyle}>
        {override}
      </span>
    );
  }

  // 2. 오버라이드 안 된 경우: 원래 텍스트 표시
  return (
    <span>
      {text || defaultText}
    </span>
  );
}