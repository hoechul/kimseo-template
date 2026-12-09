INSERT INTO events (title, category, start_date, end_date, note) SELECT * FROM (VALUES
 ('예시: 2027학년도 1학기 수강신청', '수강신청', '2027-02-08', '2027-02-12', '예시 자료예요. 실제 일정으로 바꿔 주세요.'),
 ('예시: 학위수여식', '졸업', '2027-02-19', '', '예시 자료예요.'),
 ('예시: 1학기 개강', '행사', '2027-03-02', '', '예시 자료예요.')
) WHERE (SELECT COUNT(*) FROM events) = 0;
INSERT INTO tasks (title, assignee, due_date, status, note) SELECT * FROM (VALUES
 ('예시: 성적 정정 신청 접수 정리', '김민지', '2026-12-18', '진행중', '예시 자료예요.'),
 ('예시: 겨울 계절학기 개설 과목 확정', '박서준', '2026-12-24', '예정', '')
) WHERE (SELECT COUNT(*) FROM tasks) = 0;
INSERT INTO consultations (student_name, student_no, type, content, status, handler) SELECT * FROM (VALUES
 ('예시: 이하늘', '2026000000', '휴학', '일반휴학 신청 기간과 필요한 서류를 문의했어요.', '접수', ''),
 ('예시: 정우진', '2025000000', '장학', '성적장학금 산정 기준을 문의했어요.', '처리중', '김민지')
) WHERE (SELECT COUNT(*) FROM consultations) = 0;
INSERT INTO documents (title, category, description, url) SELECT * FROM (VALUES
 ('예시: 학사 규정', '규정', '링크를 실제 원문 주소로 바꿔 주세요.', ''),
 ('예시: 휴학 신청서', '서식', '', '')
) WHERE (SELECT COUNT(*) FROM documents) = 0;
INSERT INTO staff (name, dept, position, phone, duty) SELECT * FROM (VALUES
 ('예시: 김민지', '학사지원팀', '주임', '063-000-0000', '성적·졸업 업무'),
 ('예시: 박서준', '교무처', '팀장', '063-000-0001', '수업·계절학기')
) WHERE (SELECT COUNT(*) FROM staff) = 0;
