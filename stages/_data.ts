export type StageMeta = {
  id: number;
  title: string;
  desc: string;
};

export const STAGES: StageMeta[] = [
  { id: 1, title: "입출력",  desc: "Test1" }, // title - 스테이지 명, desc - 설명
  { id: 2, title: "조건문",    desc: "Test2" },
  { id: 3, title: "반복문",    desc: "Test3" },
  { id: 4, title: "배열",  desc: "Test4" },
  { id: 5, title: "포인터",     desc: "Test5" },
];
