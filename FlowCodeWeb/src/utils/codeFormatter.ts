/**
 * @file src/utils/codeFormatter.ts
 * @description (신규 V17.3) 코드 포매팅 및 하이라이팅 유틸리티.
 * 외부 라이브러리 없이 간단한 JS 문법 강조와 자동 들여쓰기를 수행합니다.
 */

// 1. 자동 들여쓰기 (Auto Indentation)
export const formatCode = (code: string): string => {
  if (!code) return '';
  
  const lines = code.split('\n');
  let indentLevel = 0;
  const indentString = '  '; // 스페이스 2칸
  
  const formattedLines = lines.map(line => {
    let trimmed = line.trim();
    if (!trimmed) return '';

    // 닫는 괄호 '}'로 시작하면 들여쓰기 감소
    if (trimmed.startsWith('}') || trimmed.startsWith(']')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    const currentIndent = indentString.repeat(indentLevel);
    const formattedLine = currentIndent + trimmed;

    // 여는 괄호 '{'로 끝나면 다음 줄 들여쓰기 증가
    if (trimmed.endsWith('{') || trimmed.endsWith('[')) {
      indentLevel++;
    }
    
    return formattedLine;
  });

  return formattedLines.join('\n');
};

// 2. 구문 강조 (Syntax Highlighting) - HTML 문자열 반환
export const highlightCode = (code: string): string => {
  if (!code) return '';

  // XSS 방지를 위한 기본 이스케이프 (필수)
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // --- 하이라이팅 규칙 (순서 중요) ---

  // 1. 주석 (// ...) -> 회색
  // (다른 패턴보다 먼저 처리해야 함)
  escaped = escaped.replace(/(\/\/.*)$/gm, '<span style="color: #999; font-style: italic;">$1</span>');

  // 2. 문자열 ('...', "...") -> 초록색
  // (주석 처리 후, 태그 내부가 아닌 문자열만 잡기 위해 간단한 패턴 사용)
  // 주의: 이 정규식은 완벽하지 않으나 교육용 예제 수준에는 충분함
  escaped = escaped.replace(/(['"`])(.*?)\1/g, '<span style="color: #ce9178;">$1$2$1</span>');

  // 3. 키워드 (let, if, for, while, else, return, function, var) -> 보라색/파란색
  const keywords = /\b(let|var|const|if|else|for|while|return|function|async|await|new)\b/g;
  escaped = escaped.replace(keywords, '<span style="color: #569cd6; font-weight: bold;">$1</span>');

  // 4. 함수 호출 (console.log, push 등) -> 노란색
  // (단어 뒤에 '('가 오는 경우)
  escaped = escaped.replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span style="color: #dcdcaa;">$1</span>');

  // 5. 숫자 (123, 0.5) -> 연한 녹색/오렌지
  escaped = escaped.replace(/\b(\d+(\.\d+)?)\b/g, '<span style="color: #b5cea8;">$1</span>');

  // 6. 주요 객체/속성 (length, push) -> 하늘색
  escaped = escaped.replace(/\.(length|push)/g, '.<span style="color: #9cdcfe;">$1</span>');

  return escaped;
};