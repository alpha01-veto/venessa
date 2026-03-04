const studentForm = document.getElementById('student-form');
const attendanceForm = document.getElementById('attendance-form');
const resultForm = document.getElementById('result-form');

const studentsBody = document.getElementById('students-body');
const attendanceBody = document.getElementById('attendance-body');
const resultsBody = document.getElementById('results-body');

const attendanceStudentSelect = document.getElementById('attendance-student');
const resultStudentSelect = document.getElementById('result-student');

const storage = {
  students: 'g7_students',
  attendance: 'g7_attendance',
  results: 'g7_results'
};

let students = JSON.parse(localStorage.getItem(storage.students) || '[]');
let attendance = JSON.parse(localStorage.getItem(storage.attendance) || '[]');
let results = JSON.parse(localStorage.getItem(storage.results) || '[]');

function saveAll() {
  localStorage.setItem(storage.students, JSON.stringify(students));
  localStorage.setItem(storage.attendance, JSON.stringify(attendance));
  localStorage.setItem(storage.results, JSON.stringify(results));
}

function gradeFromMarks(marks) {
  if (marks >= 90) return 'A';
  if (marks >= 80) return 'B';
  if (marks >= 70) return 'C';
  if (marks >= 60) return 'D';
  return 'F';
}

function refreshStudentSelects() {
  const optionHtml = students
    .map(student => `<option value="${student.id}">${student.name} (${student.id})</option>`)
    .join('');

  attendanceStudentSelect.innerHTML = optionHtml;
  resultStudentSelect.innerHTML = optionHtml;
}

function renderStudents() {
  studentsBody.innerHTML = students
    .map(
      student => `
      <tr>
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>${student.section}</td>
        <td>
          <button class="danger" onclick="removeStudent('${student.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');

  refreshStudentSelects();
}

function renderAttendance() {
  attendanceBody.innerHTML = attendance
    .map(
      entry => `
      <tr>
        <td>${entry.date}</td>
        <td>${entry.studentName}</td>
        <td class="status-${entry.status.toLowerCase()}">${entry.status}</td>
        <td>
          <button class="danger" onclick="removeAttendance('${entry.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderResults() {
  resultsBody.innerHTML = results
    .map(
      result => `
      <tr>
        <td>${result.studentName}</td>
        <td>${result.subject}</td>
        <td>${result.marks}</td>
        <td>${gradeFromMarks(result.marks)}</td>
        <td>
          <button class="danger" onclick="removeResult('${result.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function removeStudent(id) {
  students = students.filter(student => student.id !== id);
  attendance = attendance.filter(entry => entry.studentId !== id);
  results = results.filter(result => result.studentId !== id);
  saveAll();
  renderStudents();
  renderAttendance();
  renderResults();
}

function removeAttendance(id) {
  attendance = attendance.filter(entry => entry.id !== id);
  saveAll();
  renderAttendance();
}

function removeResult(id) {
  results = results.filter(result => result.id !== id);
  saveAll();
  renderResults();
}

window.removeStudent = removeStudent;
window.removeAttendance = removeAttendance;
window.removeResult = removeResult;

studentForm.addEventListener('submit', event => {
  event.preventDefault();

  const id = document.getElementById('student-id').value.trim();
  const name = document.getElementById('student-name').value.trim();
  const section = document.getElementById('student-section').value.trim();

  if (!id || !name || !section) return;

  if (students.some(student => student.id === id)) {
    alert('Student ID already exists.');
    return;
  }

  students.push({ id, name, section });
  saveAll();
  renderStudents();
  studentForm.reset();
});

attendanceForm.addEventListener('submit', event => {
  event.preventDefault();
  const date = document.getElementById('attendance-date').value;
  const studentId = attendanceStudentSelect.value;
  const status = document.getElementById('attendance-status').value;

  const student = students.find(item => item.id === studentId);
  if (!student || !date) return;

  attendance.push({
    id: crypto.randomUUID(),
    date,
    studentId,
    studentName: student.name,
    status
  });

  saveAll();
  renderAttendance();
  attendanceForm.reset();
});

resultForm.addEventListener('submit', event => {
  event.preventDefault();
  const studentId = resultStudentSelect.value;
  const subject = document.getElementById('result-subject').value.trim();
  const marks = Number(document.getElementById('result-marks').value);

  const student = students.find(item => item.id === studentId);
  if (!student || !subject || Number.isNaN(marks) || marks < 0 || marks > 100) return;

  results.push({
    id: crypto.randomUUID(),
    studentId,
    studentName: student.name,
    subject,
    marks
  });

  saveAll();
  renderResults();
  resultForm.reset();
});

renderStudents();
renderAttendance();
renderResults();
