const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const calculateBtn = document.getElementById("calculateBtn");
const todayBtn = document.getElementById("todayBtn");
const resultSection = document.getElementById("resultSection");
const milestonesSection = document.getElementById("milestonesSection");
const resultText = document.getElementById("resultText");
const breakdownList = document.getElementById("breakdownList");
const milestonesList = document.getElementById("milestonesList");
const importantDatesList = document.getElementById("importantDatesList");

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function formatDate(date) {
  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(date);
}

function daysBetween(a, b) {
  const startUtc = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const endUtc = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((endUtc - startUtc) / MS_PER_DAY);
}

function diffYMD(start, end) {
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

function addItem(list, text, cssClass = "") {
  const li = document.createElement("li");
  li.textContent = text;
  if (cssClass) li.classList.add(cssClass);
  list.appendChild(li);
}

function generateMilestones(startDate) {
  milestonesList.innerHTML = "";

  const milestones = [
    { label: "بعد 100 يوم", date: new Date(startDate.getTime() + 100 * MS_PER_DAY) },
    { label: "بعد 6 أشهر", date: new Date(startDate.getFullYear(), startDate.getMonth() + 6, startDate.getDate()) },
    { label: "بعد سنة", date: new Date(startDate.getFullYear() + 1, startDate.getMonth(), startDate.getDate()) },
    { label: "بعد 5 سنوات", date: new Date(startDate.getFullYear() + 5, startDate.getMonth(), startDate.getDate()) },
    { label: "بعد 10 سنوات", date: new Date(startDate.getFullYear() + 10, startDate.getMonth(), startDate.getDate()) },
  ];

  milestones.forEach((milestone) => {
    addItem(milestonesList, `${milestone.label}: ${formatDate(milestone.date)}`);
  });

  milestonesSection.hidden = false;
}

function getUpcomingImportantDates() {
  const now = new Date();
  const year = now.getFullYear();

  const annualDates = [
    { title: "رأس السنة الميلادية", month: 0, day: 1 },
    { title: "اليوم العالمي للمرأة", month: 2, day: 8 },
    { title: "يوم الأرض", month: 3, day: 22 },
    { title: "اليوم العالمي للبيئة", month: 5, day: 5 },
    { title: "اليوم العالمي للشباب", month: 7, day: 12 },
    { title: "اليوم العالمي للسلام", month: 8, day: 21 },
    { title: "اليوم العالمي للتعليم", month: 0, day: 24 },
  ];

  return annualDates
    .map((item) => {
      let date = new Date(year, item.month, item.day);
      if (date < now) {
        date = new Date(year + 1, item.month, item.day);
      }
      return { ...item, date, daysLeft: daysBetween(now, date) };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);
}

function renderImportantDates() {
  importantDatesList.innerHTML = "";
  const upcoming = getUpcomingImportantDates();
  upcoming.forEach((item) => {
    addItem(
      importantDatesList,
      `${item.title}: ${formatDate(item.date)} (متبقي ${item.daysLeft} يوم)`
    );
  });
}

function calculateDuration() {
  const startValue = startInput.value;
  const endValue = endInput.value;

  if (!startValue || !endValue) {
    resultSection.hidden = false;
    resultText.textContent = "يرجى إدخال تاريخ البداية وتاريخ النهاية أولاً.";
    breakdownList.innerHTML = "";
    return;
  }

  const startDate = new Date(startValue);
  const endDate = new Date(endValue);

  if (endDate < startDate) {
    resultSection.hidden = false;
    resultText.textContent = "تاريخ النهاية يجب أن يكون بعد تاريخ البداية.";
    breakdownList.innerHTML = "";
    return;
  }

  const totalDays = daysBetween(startDate, endDate);
  const totalWeeks = (totalDays / 7).toFixed(2);
  const totalHours = totalDays * 24;
  const ymd = diffYMD(startDate, endDate);

  resultText.innerHTML = `المدة من <span class="success">${formatDate(
    startDate
  )}</span> إلى <span class="success">${formatDate(endDate)}</span> هي:`;

  breakdownList.innerHTML = "";
  addItem(breakdownList, `${ymd.years} سنة، ${ymd.months} شهر، ${ymd.days} يوم`);
  addItem(breakdownList, `${totalDays} يوم`);
  addItem(breakdownList, `${totalWeeks} أسبوع تقريبًا`);
  addItem(breakdownList, `${totalHours} ساعة`);

  resultSection.hidden = false;
  generateMilestones(startDate);
}

calculateBtn.addEventListener("click", calculateDuration);
todayBtn.addEventListener("click", () => {
  const today = new Date().toISOString().slice(0, 10);
  endInput.value = today;
});

(function init() {
  const today = new Date().toISOString().slice(0, 10);
  endInput.value = today;
  renderImportantDates();
})();
