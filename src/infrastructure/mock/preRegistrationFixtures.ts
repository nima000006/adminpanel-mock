import { BRANCH_OPTIONS, DEGREE_OPTIONS, FIELD_OPTIONS } from "./referenceMocks";

const initialStatuses = ["4", "4", "5", "2", "6", "1", "3", "2", "6", "1", "3"] as const;
const given = ["آوین", "نوید", "آراد", "نورا", "بهار"];
const family = ["مهر", "بهاری", "آفتابی", "روشن", "سپید"];
const englishFirst = ["Avin", "Navid", "Arad", "Nora", "Bahar"];
const englishLast = ["Mehr", "Bahari", "Aftabi", "Roshan", "Sepid"];
const outcomes = new Map<number, { status: string; reason: string }>();

export const preRegistrationReasons = [
  { id: 1, title: "اطلاعات و مدارک نمونه کامل است" },
  { id: 2, title: "صفحهٔ شناسایی مدرک باید اصلاح شود" },
  { id: 3, title: "رشتهٔ درخواستی شامل شرایط پذیرش نیست" },
];

export function getPreRegistrationSample(id: number) {
  const safeId = Number.isInteger(id) && id > 0 && id <= initialStatuses.length ? id : 1;
  const person = (safeId - 1) % given.length;
  const semesterId = (safeId % 2) + 1;
  const result = outcomes.get(safeId);
  return {
    id: safeId,
    semesterId,
    requestType: result?.status ?? initialStatuses[safeId - 1],
    outcome: result?.reason,
    requestNumber: `PRE-1405-${String(safeId).padStart(3, "0")}`,
    requestDate: `2026-11-${14 + safeId}T10:00:00`,
    saorgCode: `DEMO-SAO-${safeId}`,
    requestField: FIELD_OPTIONS[person % FIELD_OPTIONS.length].title,
    requestDegree: DEGREE_OPTIONS[person % DEGREE_OPTIONS.length].title,
    requestUnit: BRANCH_OPTIONS[person].title,
    requestSemester: semesterId === 1 ? "نیم‌سال اول ۱۴۰۵" : "نیم‌سال دوم ۱۴۰۵",
    enFirstName: englishFirst[person],
    enLastName: englishLast[person],
    firstName: given[person],
    lastName: family[person],
    genderType: (person % 2) + 1,
    gender: person % 2 ? "مرد" : "زن",
    middleName: given[person],
    birthDate: "2004-01-09",
    nationality: "عراق",
    citizenship: "عراق",
    resident: "ایران",
    passportNo: `DEMO-PASS-${safeId}`,
    identificationNumber: `DEMO-PRE-${safeId}`,
    city: "تهران",
    address: "خیابان پژوهش، واحد نمونه",
    postalCode: "1000000000",
    lastDegree: "دیپلم",
    lastField: "ریاضی و فیزیک",
    school: "مدرسه نمونه سپید",
    totalGrade: "۱۷٫۵",
    diplomaGrade: "۱۷",
  };
}

export function preRegistrationRows(status: string, semester?: number) {
  return initialStatuses
    .map((_, index) => getPreRegistrationSample(index + 1))
    .filter(
      (row) =>
        (row.requestType === status || (status === "4" && row.requestType === "5")) &&
        (!semester || row.semesterId === semester)
    );
}

export function recordPreRegistrationOutcome(id: number, status: string, reason: string) {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    id > initialStatuses.length ||
    !["1", "2", "6"].includes(status)
  )
    return;
  outcomes.set(id, { status, reason: reason.slice(0, 300) });
}

export const resetPreRegistrationFixtures = () => outcomes.clear();
