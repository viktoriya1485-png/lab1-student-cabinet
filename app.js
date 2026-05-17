const STORAGE_KEY = "courses";

let courses = loadCourses();
let nextId = computeNextId(courses);

const form = document.getElementById("courseForm");
const tbody = document.getElementById("coursesTableBody");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

renderCourses();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const dto = readForm();

  if (!validate(dto)) {
    return;
  }

  const course = {
    id: nextId++,
    title: dto.title,
    teacher: dto.teacher,
    semester: Number(dto.semester),
    status: dto.status,
    notes: dto.notes
  };

  courses.push(course);

  saveCourses();
  renderCourses();
  resetForm();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  resetForm();
  clearErrors();
});

tbody.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {

    const id = Number(event.target.dataset.id);

    courses = courses.filter(course => course.id !== id);

    saveCourses();
    renderCourses();
  }
});

searchInput.addEventListener("input", renderCourses);
sortSelect.addEventListener("change", renderCourses);

function readForm() {
  return {
    title: document.getElementById("titleInput").value.trim(),
    teacher: document.getElementById("teacherInput").value.trim(),
    semester: document.getElementById("semesterInput").value.trim(),
    status: document.getElementById("statusSelect").value,
    notes: document.getElementById("notesInput").value.trim()
  };
}

function validate(dto) {

  clearErrors();

  let isValid = true;

  if (dto.title === "") {
    showError("titleInput", "titleError", "Введіть назву");
    isValid = false;
  }

  if (dto.teacher.length < 3) {
    showError("teacherInput", "teacherError", "Мінімум 3 символи");
    isValid = false;
  }

  const semester = Number(dto.semester);

  if (
    dto.semester === "" ||
    Number.isNaN(semester) ||
    semester < 1 ||
    semester > 12
  ) {
    showError(
      "semesterInput",
      "semesterError",
      "Семестр має бути від 1 до 12"
    );

    isValid = false;
  }

  if (dto.status === "") {
    showError("statusSelect", "statusError", "Оберіть статус");
    isValid = false;
  }

  if (dto.notes.length < 5) {
    showError(
      "notesInput",
      "notesError",
      "Мінімум 5 символів"
    );

    isValid = false;
  }

  return isValid;
}

function renderCourses() {

  const search = searchInput.value.toLowerCase();

  let filtered = courses.filter(course =>
    course.title.toLowerCase().includes(search)
  );

  if (sortSelect.value === "title") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortSelect.value === "semester") {
    filtered.sort((a, b) => a.semester - b.semester);
  }

  const rows = filtered.map((course, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${course.title}</td>
      <td>${course.teacher}</td>
      <td>${course.semester}</td>
      <td>${course.status}</td>
      <td>${course.notes}</td>

      <td>
        <button
          type="button"
          class="delete-btn"
          data-id="${course.id}"
        >
          Видалити
        </button>
      </td>
    </tr>
  `).join("");

  tbody.innerHTML = rows;
}

function showError(inputId, errorId, message) {

  document
    .getElementById(inputId)
    .classList.add("invalid");

  document
    .getElementById(errorId)
    .innerText = message;
}

function clearErrors() {

  clearError("titleInput", "titleError");
  clearError("teacherInput", "teacherError");
  clearError("semesterInput", "semesterError");
  clearError("statusSelect", "statusError");
  clearError("notesInput", "notesError");
}

function clearError(inputId, errorId) {

  document
    .getElementById(inputId)
    .classList.remove("invalid");

  document
    .getElementById(errorId)
    .innerText = "";
}

function resetForm() {
  form.reset();

  document
    .getElementById("titleInput")
    .focus();
}

function saveCourses() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(courses)
  );
}

function loadCourses() {

  const json = localStorage.getItem(STORAGE_KEY);

  if (json === null) {
    return [];
  }

  try {
    return JSON.parse(json);
  } catch {
    return [];
  }
}

function computeNextId(items) {

  if (items.length === 0) {
    return 1;
  }

  const maxId = Math.max(...items.map(x => x.id));

  return maxId + 1;
}