import { BRANCH_OPTIONS, createMockListRow, createMockPage, DEGREE_OPTIONS, FIELD_OPTIONS, SEMESTER_OPTIONS } from "./referenceMocks";

const indexes = [1, 2, 3, 4, 5] as const;
const ticketTypes = [
  ["پیگیری غذای رزروشده", "FOOD", "تغذیه", "WAITING_FOR_REPLY", "در انتظار پاسخ"],
  ["ویرایش درخواست خوابگاه", "ROOM", "خوابگاه", "REPLIED", "پاسخ داده‌شده"],
  ["بررسی تراکنش نمایشی", "WALLET", "کیف پول", "ADMIN_CLOSED", "بسته‌شده"],
  ["راهنمای ورود دانشجو", "DANESHJOUYAR", "دانشجویار", "UNASSIGNED", "تخصیص‌نیافته"],
  ["پیگیری سفارش نمونه", "SHOP", "فروشگاه", "WAITING_FOR_REPLY", "در انتظار پاسخ"],
] as const;
const program = (id: number, semester: number) => ({
  ...createMockListRow(id), requestNumber: 140500 + id, saorgCode: 0,
  semesterEndDate: "2027-01-30T12:00:00", requestField: FIELD_OPTIONS[(id - 1) % 4].title,
  requestDegree: DEGREE_OPTIONS[(id - 1) % 4].title, requestUnit: BRANCH_OPTIONS[id - 1].title,
  requestSemester: SEMESTER_OPTIONS[semester === 2 ? 1 : 0].title,
  enFirstName: "Sample", enLastName: `Applicant ${id}`, genderType: 1,
  birthDate: "2004-01-09", nationality: 12, citizenship: 12, resident: 10,
  passportNo: `DEMO-${id}`, identificationNumber: `DEMO-${id}`,
  lastDegree: "دیپلم", lastField: "ریاضی و فیزیک", lastModifiedDate: "2026-11-25T10:00:00",
  residenceRegion: "تهران", issuingUnit: "مدرسه نمونه", diplomaAverage: 17, overallGPA: 17,
});
const tickets = indexes.map((id) => {
  const [subject, service, serviceTitle, status, statusTitle] = ticketTypes[id - 1];
  return { ...createMockListRow(id), ticketNumber: 140500 + id, title: subject,
    service: { id: (["ROOM", "FOOD", "SHOP", "WALLET", "DANESHJOUYAR"] as readonly string[]).indexOf(service) + 1, name: service, title: serviceTitle },
    status: { id: (["WAITING_FOR_REPLY", "REPLIED", "ADMIN_CLOSED", "UNASSIGNED"] as readonly string[]).indexOf(status) + 1, name: status, title: statusTitle },
    priority: { id: id === 1 ? 3 : 2, name: id === 1 ? "HIGH" : "MEDIUM", title: id === 1 ? "زیاد" : "عادی" },
    topic: { id, title: subject },
    originTicket: { id: 1, name: "PRIMARY", title: "اصلی" },
    content: "این پیام فقط برای تمرین فرایند رسیدگی است.",
    lastMessage: "درخواست در سامانه آزمایشی ثبت شد.", waitingDays: id, rate: 0,
    lastAnswerAt: "2026-11-25T10:00:00", cityName: "تهران", provinceName: "تهران",
  };
});

const residenceStatuses = [
  ["PENDING_REVIEW", "در انتظار بررسی"], ["ACTIVE", "فعال"], ["INACTIVE", "تأییدشده"],
  ["REJECTED", "رد شده"], ["CANCELLED", "لغوشده"], ["RETURNED", "عودت شده"],
] as const;
const residences = residenceStatuses.map(([name, statusTitle], index) => {
  const id = index + 1;
  const branchIndex = index % BRANCH_OPTIONS.length;
  const title = `اقامتگاه نمونه ${BRANCH_OPTIONS[branchIndex].title.replace("شعبه ", "")}${id === 6 ? " (شماره ۲)" : ""}`;
  return { ...createMockListRow(id), title, faTitle: title, enTitle: `Demo residence ${id}`, arTitle: `سكن تجريبي ${id}`,
    accommodationType: { id: 1, title: "خوابگاه دانشجویی", name: "DORMITORY" },
    requestKind: { id: 1, title: "ایجاد اقامتگاه", name: "CREATE" },
    status: { id, name, title: statusTitle },
    qualityGrade: "استاندارد", visible: id < 4, nominalCapacity: 32 + id * 8, dayCount: id,
    branchName: BRANCH_OPTIONS[branchIndex].title, branchId: BRANCH_OPTIONS[branchIndex].id,
    provinceId: 101 + branchIndex, provinceTitle: ["تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی"][branchIndex],
    cityId: 1001 + branchIndex * 100, cityTitle: BRANCH_OPTIONS[branchIndex].title.replace("شعبه ", ""),
    businessName: "کسب‌وکار آزمایشی خوابگاه", businessId: 3, createdBy: "مدیر نمونه",
    modifiedBy: "مدیر نمونه", modifiedDate: "2026-11-25T10:00:00",
  };
});
const foodCategories = ["وعده اصلی", "پیش‌غذا", "نوشیدنی"];
const foods = ["عدس‌پلو", "خوراک سبزیجات", "سوپ جو", "سالاد فصل", "دوغ"].map((title, index) => {
  const categoryId = index < 2 ? 1 : index < 4 ? 2 : 3;
  return { ...createMockListRow(index + 1), title, userTitle: title, active: index !== 3,
    productCategoryId: categoryId, categoryId, category: foodCategories[categoryId - 1], productCategory: foodCategories[categoryId - 1],
    taxStuffId: 1000 + index, mainImage: "", secondImage: "", mainImageUrl: "", secondImageUrl: "",
    modifiedBy: "مدیر نمونه", modifiedByUsername: "demo", modifiedDate: "2026-11-26T10:00:00",
    restaurantId: index % 2 + 1, restaurantTitle: index % 2 ? "سلف نمونه دانا" : "سلف نمونه سپید",
    vendorId: 1, vendorName: "تأمین‌کننده نمونه", contractId: 1, contractTitle: "قرارداد آزمایشی تغذیه",
    studentalPrice: 120000 + 10000 * index, maxPrice: 180000 + 10000 * index,
    statusType: { id: index === 3 ? 2 : 1, title: index === 3 ? "INACTIVE" : "ACTIVE", faTitle: index === 3 ? "غیرفعال" : "فعال" },
  };
});

const personalWallets = indexes.map((id) => ({
  ...createMockListRow(id), uuid: `mock-wallet-${id}`, username: `demo-user-${id}`,
  walletStatus: { walletStatusId: 1, walletStatusTitle: "فعال" },
  walletType: { walletTypeId: 1, walletTypeTitle: "شخصی" },
  walletGroup: { walletGroupId: 1, walletGroupTitle: "دانشجو" },
  allServices: true, services: [], balance: { totalAmount: 1250000 * id, currency: "IRR", moneyType: "CASH" },
  businessTitle: "کسب‌وکار آزمایشی", businessId: null, modifiedDate: "2026-11-25T10:00:00",
}));

const matchesOption = (values: string[], name: string, id: number) =>
  !values.length || values.flatMap((value) => value.split(",")).some((value) => value === name || value === String(id));
function filteredPage<T>(items: T[], params: URLSearchParams) {
  const pageNumber = Math.max(0, Number(params.get("pageNumber")) || 0);
  const pageSize = Math.max(1, Number(params.get("pageSize")) || 10);
  const current = items.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize);
  return { ...createMockPage(current, pageNumber, pageSize), first: pageNumber === 0,
    last: (pageNumber + 1) * pageSize >= items.length, totalElements: items.length,
    totalPages: Math.ceil(items.length / pageSize) };
}

export function getDemoRecords(path: string, method: string, params: URLSearchParams, body?: Record<string, unknown>) {
  if (method === "POST" && path === "/admin/getallrequestsbystatusandsemester") {
    const pagination = body?.paginationRequest as { pageNo?: number; pageSize?: number } | undefined;
    const semester = Number(body?.semesterId) === 2 ? 2 : 1;
    const results = indexes.map((id) => program(id, semester));
    const pageNumber = Math.max(0, Number(pagination?.pageNo) || 0);
    const pageSize = Math.max(1, Number(pagination?.pageSize) || 10);
    const pageRows = results.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize);
    return { ...createMockPage(pageRows, pageNumber, pageSize), content: [pageRows], totalElements: results.length,
      first: pageNumber === 0, last: (pageNumber + 1) * pageSize >= results.length, totalPages: Math.ceil(results.length / pageSize) };
  }
  if (method === "POST" && path.startsWith("/admin/base-product/filter")) {
    const filtered = foods.filter((food) =>
      (!body?.title || food.title.includes(String(body.title))) &&
      (!body?.productCategoryId || food.productCategoryId === Number(body.productCategoryId)) &&
      (!body?.taxStuffId || food.taxStuffId === Number(body.taxStuffId)),
    );
    if (path.endsWith("/category-count")) return foodCategories.map((title, index) => ({
      productCategoryId: index + 1, productCategoryTitle: title,
      totalCount: filtered.filter((food) => food.productCategoryId === index + 1).length,
    }));
    return filteredPage(filtered, params);
  }
  if (method === "POST" && /^\/(?:admin|manager)\/product\/filter$/.test(path)) {
    return filteredPage(foods.filter((food) =>
      (!body?.title || food.title.includes(String(body.title))) &&
      (!body?.restaurantId || food.restaurantId === Number(body.restaurantId)),
    ), params);
  }
  if (method !== "GET") return undefined;
  if (/^\/(?:admin|manager)\/accommodations\/status-banner$/.test(path)) {
    return residences.map(({ status }) => ({ status: { ...status, name: status.name === "CANCELLED" ? "CANCELED" : status.name }, count: 1 }));
  }
  if (/^\/(?:admin|manager)\/accommodations\/(?:search|all)$/.test(path)) {
    return filteredPage(residences.filter((row) =>
      matchesOption(params.getAll("statuses"), row.status.name, row.status.id) &&
      matchesOption(params.getAll("branchIds"), row.branchName, row.branchId) &&
      matchesOption(params.getAll("provinceIds"), row.provinceTitle, row.provinceId) &&
      matchesOption(params.getAll("cityIds"), row.cityTitle, row.cityId) &&
      matchesOption(params.getAll("businessIds"), row.businessName, row.businessId) &&
      (!params.has("uuids") || params.getAll("uuids").some((id) => id === row.uuid || id === row.requestNumber)) &&
      matchesOption(params.getAll("accommodationTypes"), row.accommodationType.name, row.accommodationType.id) &&
      matchesOption(params.getAll("requestKinds"), row.requestKind.name, row.requestKind.id) &&
      (!params.get("title") || row.title.includes(params.get("title") ?? "")),
    ), params);
  }
  const residence = path.match(/^\/(?:admin|manager)\/accommodations\/(mock-\d+)$/);
  if (residence) {
    const row = residences.find(({ uuid }) => uuid === residence[1]);
    if (row) return { ...row, qualityGrade: {uuid: "mock-quality-1", title: row.qualityGrade},
      address: "نشانی نمایشی", faAddress: "نشانی نمایشی", enAddress: "Sample address", arAddress: "عنوان تجريبي",
      images: [], nearbyPlaces: [], areaSquareMeters: 80, greenSpaceAreaSquareMeters: 12 };
  }
  if (/^\/(?:admin|manager)\/(?:base-)?product\/view$/.test(path)) {
    return foods.find(({ id }) => id === Number(params.get("id"))) ?? foods[0];
  }
  if (/^\/(?:admin|manager)\/product\/filter$/.test(path)) {
    return filteredPage(foods, params);
  }
  if (path === "/admin/wallets/personal" || path === "/admin/wallet/personal/advance-filter") {
    const filtered = personalWallets.filter((wallet) =>
      (["username", "firstName", "lastName"] as const).every((key) =>
        !params.get(key) || wallet[key].includes(params.get(key) ?? "")),
    );
    return filteredPage(filtered, params);
  }
  const wallet = path.match(/^\/admin\/wallets\/(mock-wallet-\d+)\/personal$/);
  if (wallet) {
    const row = personalWallets.find(({ uuid }) => uuid === wallet[1]);
    if (row) return { ...row, walletUuid: row.uuid, money: row.balance, userId: row.id, staffTypes: ["STUDENT"] };
  }
  if (path === "/course/allactivesemesters") return SEMESTER_OPTIONS.map((x) => ({...x, description: x.title}));
  const request = path.match(/^\/request\/preview\/(\d+)$/);
  if (request) {
    const id = Math.min(5, Math.max(1, Number(request[1])));
    const row = program(id, 1);
    return { ...row, middleName: "", nickName: "", nationality: "عراق", degreeCourseRequest: row.requestDegree,
      fieldCourseRequest: row.requestField, branchCourseRequest: row.requestUnit, semesterCourseRequest: row.requestSemester,
      degreeRequest: row.lastDegree, fieldRequest: row.lastField, countryRequest: "عراق", gpaRequest: row.overallGPA,
      issuingInstitutionRequest: row.issuingUnit, citizenshipRequest: "عراق", countryOfResidenceRequest: "ایران",
      passportNumberRequest: row.passportNo, iranianGpa: String(row.diplomaAverage), files: {}, haveInterview: false };
  }
  if (/^\/admin\/requests\/\d+\/requesthistories$/.test(path)) {
    return { requested: "درخواست نمونه", requestDate: "2026-11-24T10:00:00", requestHistories: [
      { id: 1, createDateRequestHistory: "2026-11-24T10:00:00", createdByRequestHistory: "کاربر نمونه",
        fromStatusRequestHistory: null, reasons: [], toStatusRequestHistory: "در انتظار بررسی" },
    ] };
  }
  if (/^\/admin\/reasons\/\d+$/.test(path)) {
    return [{ id: 1, title: "نیاز به تکمیل مدارک" }, { id: 2, title: "نیاز به بررسی اطلاعات" }];
  }
  if (/^\/(?:admin|manager|management)\/tickets\/search\//.test(path)) {
    const statusForTab = path.endsWith("/unassigned") ? "UNASSIGNED" : path.endsWith("/replied") ? "REPLIED"
      : path.endsWith("/waiting-reply") ? "WAITING_FOR_REPLY" : path.endsWith("/closed") ? "ADMIN_CLOSED" : null;
    const filtered = tickets.filter((row) =>
      (!statusForTab || row.status.name === statusForTab) &&
      matchesOption(params.getAll("services"), row.service.name, row.service.id) &&
      matchesOption(params.getAll("priorities"), row.priority.name, row.priority.id) &&
      matchesOption(params.getAll("status"), row.status.name, row.status.id),
    );
    return filteredPage(filtered, params);
  }
  return undefined;
}
