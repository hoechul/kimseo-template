export type FieldDef = { name: string; label: string; type?: "text" | "date" | "select" | "textarea" | "url"; options?: string[]; required?: boolean; placeholder?: string };
export type ResourceDef = {
  key: string; title: string; desc: string; addLabel: string; empty: string;
  fields: FieldDef[]; titleField: string; badges: string[]; meta: string[]; filter?: string; searchIn: string[];
};

export const TASK_STATUS = ["예정", "진행중", "완료"];
export const CONSULT_STATUS = ["접수", "처리중", "완료"];

export const resources: Record<string, ResourceDef> = {
  events: {
    key: "events", title: "학사일정", desc: "수강신청, 성적, 졸업 같은 학사 일정을 달력과 목록으로 봐요.", addLabel: "일정 추가", empty: "등록된 일정이 없어요. 일정 추가를 눌러 첫 일정을 넣어 보세요.",
    fields: [
      { name: "title", label: "일정 이름", required: true, placeholder: "예: 2027학년도 1학기 수강신청" },
      { name: "category", label: "구분", type: "select", options: ["수강신청", "성적", "졸업", "휴복학", "장학", "행사", "기타"] },
      { name: "start_date", label: "시작일", type: "date", required: true },
      { name: "end_date", label: "종료일", type: "date" },
      { name: "note", label: "메모", type: "textarea" },
    ],
    titleField: "title", badges: ["category"], meta: ["start_date", "end_date", "note"], filter: "category", searchIn: ["title", "note"],
  },
  tasks: {
    key: "tasks", title: "업무·할일", desc: "담당자와 마감일로 학사행정 업무를 챙겨요.", addLabel: "업무 추가", empty: "등록된 업무가 없어요. 업무 추가를 눌러 시작해 보세요.",
    fields: [
      { name: "title", label: "업무 내용", required: true, placeholder: "예: 성적 정정 신청 접수 정리" },
      { name: "assignee", label: "담당자" },
      { name: "due_date", label: "마감일", type: "date" },
      { name: "status", label: "상태", type: "select", options: TASK_STATUS },
      { name: "note", label: "메모", type: "textarea" },
    ],
    titleField: "title", badges: ["status"], meta: ["assignee", "due_date", "note"], filter: "status", searchIn: ["title", "assignee", "note"],
  },
  consultations: {
    key: "consultations", title: "학생·민원 상담", desc: "학생 문의를 접수하고 처리 상태를 기록해요.", addLabel: "상담 기록", empty: "기록된 상담이 없어요. 상담 기록을 눌러 문의를 남겨 보세요.",
    fields: [
      { name: "student_name", label: "학생 이름", required: true },
      { name: "student_no", label: "학번" },
      { name: "type", label: "문의 유형", type: "select", options: ["휴학", "복학", "성적", "장학", "수강", "해외교류", "기타"] },
      { name: "content", label: "문의 내용", type: "textarea" },
      { name: "status", label: "처리 상태", type: "select", options: CONSULT_STATUS },
      { name: "handler", label: "담당 직원" },
    ],
    titleField: "student_name", badges: ["type", "status"], meta: ["student_no", "handler", "content"], filter: "status", searchIn: ["student_name", "student_no", "content"],
  },
  documents: {
    key: "documents", title: "규정·서식 자료실", desc: "규정과 서식의 원문 링크를 모아 두고 찾아요.", addLabel: "자료 추가", empty: "등록된 자료가 없어요. 자료 추가를 눌러 규정이나 서식 링크를 넣어 보세요.",
    fields: [
      { name: "title", label: "자료 이름", required: true, placeholder: "예: 학사 규정" },
      { name: "category", label: "분류", type: "select", options: ["규정", "서식", "장학제도", "안내", "기타"] },
      { name: "description", label: "설명", type: "textarea" },
      { name: "url", label: "원문 링크", type: "url", placeholder: "https://" },
    ],
    titleField: "title", badges: ["category"], meta: ["description"], filter: "category", searchIn: ["title", "description"],
  },
  staff: {
    key: "staff", title: "교직원 명단", desc: "소속, 직위, 연락처와 담당 업무를 관리해요.", addLabel: "교직원 추가", empty: "등록된 교직원이 없어요. 교직원 추가를 눌러 시작해 보세요.",
    fields: [
      { name: "name", label: "이름", required: true },
      { name: "dept", label: "소속" },
      { name: "position", label: "직위" },
      { name: "phone", label: "연락처", placeholder: "063-000-0000" },
      { name: "duty", label: "담당 업무" },
    ],
    titleField: "name", badges: ["position"], meta: ["dept", "phone", "duty"], searchIn: ["name", "dept", "duty"],
  },
};
