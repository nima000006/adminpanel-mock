import {
  BRANCH_OPTIONS,
  createMockListRow,
  createMockPage,
  DEGREE_OPTIONS,
  FIELD_OPTIONS,
  SEMESTER_OPTIONS,
} from "./referenceMocks";

const indexes = [1, 2, 3, 4, 5] as const;
const ticketTypes = [
  ["پیگیری غذای رزروشده", "FOOD", "تغذیه", "WAITING_FOR_REPLY", "در انتظار پاسخ"],
  ["ویرایش درخواست خوابگاه", "ROOM", "خوابگاه", "REPLIED", "پاسخ داده‌شده"],
  ["بررسی تراکنش نمایشی", "WALLET", "کیف پول", "ADMIN_CLOSED", "بسته‌شده"],
  ["راهنمای ورود دانشجو", "DANESHJOUYAR", "دانشجویار", "UNASSIGNED", "تخصیص‌نیافته"],
  ["پیگیری سفارش نمونه", "SHOP", "فروشگاه", "WAITING_FOR_REPLY", "در انتظار پاسخ"],
] as const;
const program = (id: number, semester: number) => ({
  ...createMockListRow(id),
  requestNumber: 140500 + id,
  saorgCode: 0,
  semesterEndDate: "2027-01-30T12:00:00",
  requestField: FIELD_OPTIONS[(id - 1) % 4].title,
  requestDegree: DEGREE_OPTIONS[(id - 1) % 4].title,
  requestUnit: BRANCH_OPTIONS[id - 1].title,
  requestSemester: SEMESTER_OPTIONS[semester === 2 ? 1 : 0].title,
  enFirstName: "Sample",
  enLastName: `Applicant ${id}`,
  genderType: 1,
  birthDate: "2004-01-09",
  nationality: 12,
  citizenship: 12,
  resident: 10,
  passportNo: `DEMO-${id}`,
  identificationNumber: `DEMO-${id}`,
  lastDegree: "دیپلم",
  lastField: "ریاضی و فیزیک",
  lastModifiedDate: "2026-11-25T10:00:00",
  residenceRegion: "تهران",
  issuingUnit: "مدرسه نمونه",
  diplomaAverage: 17,
  overallGPA: 17,
});
const tickets = indexes.map((id) => {
  const [subject, service, serviceTitle, status, statusTitle] = ticketTypes[id - 1];
  return {
    ...createMockListRow(id),
    ticketNumber: 140500 + id,
    title: subject,
    service: {
      id:
        (["ROOM", "FOOD", "SHOP", "WALLET", "DANESHJOUYAR"] as readonly string[]).indexOf(
          service
        ) + 1,
      name: service,
      title: serviceTitle,
    },
    status: {
      id:
        (
          [
            "WAITING_FOR_REPLY",
            "REPLIED",
            "ADMIN_CLOSED",
            "UNASSIGNED",
          ] as readonly string[]
        ).indexOf(status) + 1,
      name: status,
      title: statusTitle,
    },
    priority: {
      id: id === 1 ? 3 : 2,
      name: id === 1 ? "HIGH" : "MEDIUM",
      title: id === 1 ? "زیاد" : "عادی",
    },
    topic: { id, title: subject },
    originTicket: { id: 1, name: "PRIMARY", title: "اصلی" },
    content: "این پیام فقط برای تمرین فرایند رسیدگی است.",
    lastMessage: "درخواست در سامانه آزمایشی ثبت شد.",
    waitingDays: id,
    rate: 0,
    lastAnswerAt: "2026-11-25T10:00:00",
    cityName: "تهران",
    provinceName: "تهران",
  };
});

const residenceStatuses = [
  ["PENDING_REVIEW", "در انتظار بررسی"],
  ["ACTIVE", "فعال"],
  ["INACTIVE", "تأییدشده"],
  ["REJECTED", "رد شده"],
  ["CANCELLED", "لغوشده"],
  ["RETURNED", "عودت شده"],
] as const;
const ticketReplies = new Map<number, string[]>();
const ticketNotes = new Map<number, string[]>();
const ticketState = new Map<number, "REPLIED" | "ADMIN_CLOSED">();
const ticketRows = () =>
  tickets.map((row) => {
    const state = ticketState.get(row.id);
    if (!state) return row;
    return {
      ...row,
      status:
        state === "REPLIED"
          ? { id: 2, name: state, title: "پاسخ داده‌شده" }
          : { id: 3, name: state, title: "بسته‌شده" },
    };
  });

const ticketRole = { id: 1, title: "پشتیبان نمونه", name: "ADMIN" };
const ticketDate = "2026-11-25T10:00:00";
function appendTicketText(entries: Map<number, string[]>, id: number, value: unknown) {
  if (typeof value !== "string" || !value.trim()) return false;
  entries.set(id, [...(entries.get(id) ?? []), value.trim().slice(0, 1000)]);
  return true;
}
function getTicketFixture(path: string, method: string, body?: Record<string, unknown>) {
  const match = path.match(
    /^\/(?:admin|manager|management)\/tickets\/(?:mock-)?(\d+)(?:\/(messages|notes|close|information))?$/
  );
  if (method === "POST" && /^\/(?:admin|manager)\/tickets\/note$/.test(path)) {
    const id = Number(String(body?.ticketId ?? "").replace(/^mock-/, ""));
    if (tickets.some((row) => row.id === id)) {
      appendTicketText(ticketNotes, id, body?.content);
      return ticketNotes.get(id)?.length ?? 0;
    }
  }
  if (!match) return undefined;
  const id = Number(match[1]);
  const row = ticketRows().find((item) => item.id === id);
  if (!row) return undefined;
  const section = match[2];
  if (method === "POST" && section === "messages") {
    if (
      row.status.name !== "ADMIN_CLOSED" &&
      appendTicketText(ticketReplies, id, body?.message)
    ) {
      ticketState.set(id, "REPLIED");
    }
    return row.uuid;
  }
  if (method === "PUT" && section === "close") {
    ticketState.set(id, "ADMIN_CLOSED");
    return true;
  }
  if (method !== "GET") return undefined;
  if (section === "messages")
    return [row.content, ...(ticketReplies.get(id) ?? [])].map((content, index) => ({
      content,
      attachmentUrl: "",
      firstname: index ? "پشتیبان" : row.firstName,
      lastname: index ? "نمونه" : row.lastName,
      role: ticketRole,
      createdUuid: `mock-ticket-${id}-message-${index}`,
      createDate: ticketDate,
      bySelf: index > 0,
      dayChange: index === 0,
    }));
  if (section === "notes")
    return [
      "برای تکمیل پرونده، اطلاعات نمونه را بررسی کنید.",
      ...(ticketNotes.get(id) ?? []),
    ].map((content) => ({
      attachmentUrl: "",
      fromUserFirstname: "پشتیبان",
      fromUserLastname: "نمونه",
      content,
      fromUserRole: ticketRole,
      createdDate: ticketDate,
    }));
  return {
    ...row,
    ticketId: row.uuid,
    ticketUuid: row.uuid,
    samimService: row.service,
    ticketOrigin: row.originTicket,
    assignedToUserStaff: "پشتیبان نمونه",
    assignedToUserStaffId: 1,
    assignedToUserStaffUuid: "mock-1",
    assignedToUserStaffName: "پشتیبان نمونه",
    relatedTicket: null,
    internal: false,
    ticketRating: 4,
    ticketRatingComment: "پاسخ مفید بود.",
    topicTitle: row.topic.title,
    waitingTime: row.waitingDays * 86400,
    createdDate: ticketDate,
    closedDate: row.status.name === "ADMIN_CLOSED" ? ticketDate : null,
    closedBy: row.status.name === "ADMIN_CLOSED" ? "پشتیبان نمونه" : "",
    closedByUserId: 1,
    cancelableAssign: true,
    modifiedBy: "پشتیبان نمونه",
    modifiedByUserId: 1,
    userId: row.id,
  };
}

const residences = residenceStatuses.map(([name, statusTitle], index) => {
  const id = index + 1;
  const branchIndex = index % BRANCH_OPTIONS.length;
  const title = `اقامتگاه نمونه ${BRANCH_OPTIONS[branchIndex].title.replace("شعبه ", "")}${id === 6 ? " (شماره ۲)" : ""}`;
  return {
    ...createMockListRow(id),
    title,
    faTitle: title,
    enTitle: `Demo residence ${id}`,
    arTitle: `سكن تجريبي ${id}`,
    accommodationType: { id: 1, title: "خوابگاه دانشجویی", name: "DORMITORY" },
    requestKind: { id: 1, title: "ایجاد اقامتگاه", name: "CREATE" },
    status: { id, name, title: statusTitle },
    qualityGrade: "استاندارد",
    visible: id < 4,
    nominalCapacity: 32 + id * 8,
    dayCount: id,
    branchName: BRANCH_OPTIONS[branchIndex].title,
    branchId: BRANCH_OPTIONS[branchIndex].id,
    provinceId: 101 + branchIndex,
    provinceTitle: ["تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی"][
      branchIndex
    ],
    cityId: 1001 + branchIndex * 100,
    cityTitle: BRANCH_OPTIONS[branchIndex].title.replace("شعبه ", ""),
    businessName: "کسب‌وکار آزمایشی خوابگاه",
    businessId: 3,
    createdBy: "مدیر نمونه",
    modifiedBy: "مدیر نمونه",
    modifiedDate: "2026-11-25T10:00:00",
  };
});
const foodCategories = ["وعده اصلی", "پیش‌غذا", "نوشیدنی"];
const foods = ["عدس‌پلو", "خوراک سبزیجات", "سوپ جو", "سالاد فصل", "دوغ"].map(
  (title, index) => {
    const categoryId = index < 2 ? 1 : index < 4 ? 2 : 3;
    return {
      ...createMockListRow(index + 1),
      title,
      userTitle: title,
      active: index !== 3,
      productCategoryId: categoryId,
      categoryId,
      category: foodCategories[categoryId - 1],
      productCategory: foodCategories[categoryId - 1],
      taxStuffId: 1000 + index,
      mainImage: "",
      secondImage: "",
      mainImageUrl: "",
      secondImageUrl: "",
      modifiedBy: "مدیر نمونه",
      modifiedByUsername: "demo",
      modifiedDate: "2026-11-26T10:00:00",
      restaurantId: (index % 2) + 1,
      restaurantTitle: index % 2 ? "سلف نمونه دانا" : "سلف نمونه سپید",
      vendorId: 1,
      vendorName: "تأمین‌کننده نمونه",
      contractId: 1,
      contractTitle: "قرارداد آزمایشی تغذیه",
      studentalPrice: 120000 + 10000 * index,
      maxPrice: 180000 + 10000 * index,
      statusType: {
        id: index === 3 ? 2 : 1,
        title: index === 3 ? "INACTIVE" : "ACTIVE",
        faTitle: index === 3 ? "غیرفعال" : "فعال",
      },
    };
  }
);

const baseFoodArchive = [
  { title: "کوکوی سبزی", categoryId: 1 },
  { title: "آش سبزی", categoryId: 2 },
  { title: "شربت بهارنارنج", categoryId: 3 },
].map(({ title, categoryId }, index) => {
  const id = foods.length + index + 1;
  const category = foodCategories[categoryId - 1];
  return {
    ...foods[0],
    id,
    uuid: `mock-${id}`,
    title,
    userTitle: title,
    categoryId,
    productCategoryId: categoryId,
    category,
    productCategory: category,
    active: false,
    statusType: { id: 2, title: "INACTIVE", faTitle: "غیرفعال" },
  };
});
const baseFoodSeed = [...foods, ...baseFoodArchive];
const baseFoodEdits = new Map<number, (typeof foods)[number]>();
const baseFoodRows = () => [
  ...baseFoodSeed.map((row) => baseFoodEdits.get(row.id) ?? row),
  ...[...baseFoodEdits.values()].filter((row) => row.id > baseFoodSeed.length),
];

function editBaseProduct(
  path: string,
  method: string,
  params: URLSearchParams,
  body?: Record<string, unknown>
) {
  const operation = path.match(
    /^\/(?:admin|manager)\/base-product\/(create|update|deactive)$/
  )?.[1];
  if (!operation || !["POST", "PUT"].includes(method)) return undefined;
  const id =
    operation === "create"
      ? Math.max(...baseFoodSeed.map((row) => row.id), ...baseFoodEdits.keys()) + 1
      : Number(params.get("id") ?? body?.id);
  const existing = baseFoodRows().find((row) => row.id === id);
  if (!Number.isSafeInteger(id) || id < 1 || (operation !== "create" && !existing))
    return undefined;
  const sample = existing ?? foods[0];
  const title =
    typeof body?.title === "string" && body.title.trim()
      ? body.title.trim().slice(0, 100)
      : sample.title;
  const productCategoryId = Number(body?.productCategoryId) || sample.productCategoryId;
  const active =
    operation === "deactive"
      ? false
      : typeof body?.active === "boolean"
        ? body.active
        : sample.active;
  const category = foodCategories[productCategoryId - 1] ?? sample.category;
  baseFoodEdits.set(id, {
    ...sample,
    id,
    uuid: `mock-${id}`,
    title,
    userTitle: title,
    productCategoryId,
    categoryId: productCategoryId,
    category,
    productCategory: category,
    active,
    description:
      typeof body?.description === "string"
        ? body.description.slice(0, 500)
        : sample.description,
    taxStuffId: Number(body?.taxStuffId) || sample.taxStuffId,
    statusType: {
      id: active ? 1 : 2,
      title: active ? "ACTIVE" : "INACTIVE",
      faTitle: active ? "فعال" : "غیرفعال",
    },
  });
  return id;
}

export function resetDemoRecords() {
  baseFoodEdits.clear();
  ticketReplies.clear();
  ticketNotes.clear();
  ticketState.clear();
}

const personalWallets = indexes.map((id) => ({
  ...createMockListRow(id),
  uuid: `mock-wallet-${id}`,
  username: `demo-user-${id}`,
  walletStatus: { walletStatusId: 1, walletStatusTitle: "فعال" },
  walletType: { walletTypeId: 1, walletTypeTitle: "شخصی" },
  walletGroup: { walletGroupId: 1, walletGroupTitle: "دانشجو" },
  allServices: true,
  services: [],
  balance: { totalAmount: 1250000 * id, currency: "IRR", moneyType: "FIAT" },
  businessTitle: "کسب‌وکار آزمایشی",
  businessId: null,
  modifiedDate: "2026-11-25T10:00:00",
}));

const matchesOption = (values: string[], name: string, id: number) =>
  !values.length ||
  values
    .flatMap((value) => value.split(","))
    .some((value) => value === name || value === String(id));
function filteredPage<T>(items: T[], params: URLSearchParams) {
  const pageNumber = Math.max(0, Number(params.get("pageNumber")) || 0);
  const pageSize = Math.max(1, Number(params.get("pageSize")) || 10);
  const current = items.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize);
  return {
    ...createMockPage(current, pageNumber, pageSize),
    first: pageNumber === 0,
    last: (pageNumber + 1) * pageSize >= items.length,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / pageSize),
  };
}

export function getDemoRecords(
  path: string,
  method: string,
  params: URLSearchParams,
  body?: Record<string, unknown>
) {
  const ticket = getTicketFixture(path, method, body);
  if (ticket !== undefined) return ticket;
  if (method === "GET" && /\/tickets\/(?:.*\/)?banner$/.test(path)) {
    const rows = ticketRows();
    return {
      total: rows.length,
      closed: rows.filter((row) => row.status.name === "ADMIN_CLOSED").length,
      assignedToMe: rows.filter(
        (row) => row.status.name === "REPLIED" || row.status.name === "WAITING_FOR_REPLY"
      ).length,
      unAssigned: rows.filter((row) => row.status.name === "UNASSIGNED").length,
    };
  }
  if (method === "POST" && path === "/admin/getallrequestsbystatusandsemester") {
    const pagination = body?.paginationRequest as
      { pageNo?: number; pageSize?: number } | undefined;
    const semester = Number(body?.semesterId) === 2 ? 2 : 1;
    const results = indexes.map((id) => program(id, semester));
    const pageNumber = Math.max(0, Number(pagination?.pageNo) || 0);
    const pageSize = Math.max(1, Number(pagination?.pageSize) || 10);
    const pageRows = results.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize);
    return {
      ...createMockPage(pageRows, pageNumber, pageSize),
      content: [pageRows],
      totalElements: results.length,
      first: pageNumber === 0,
      last: (pageNumber + 1) * pageSize >= results.length,
      totalPages: Math.ceil(results.length / pageSize),
    };
  }
  const foodEdit = editBaseProduct(path, method, params, body);
  if (foodEdit !== undefined) return foodEdit;
  if (method === "POST" && path.startsWith("/admin/base-product/filter")) {
    const status = Array.isArray(body?.statusType) ? body.statusType.map(Number) : [];
    const filtered = baseFoodRows().filter(
      (food) =>
        (!body?.title || food.title.includes(String(body.title))) &&
        (!body?.productCategoryId ||
          food.productCategoryId === Number(body.productCategoryId)) &&
        (!body?.taxStuffId || food.taxStuffId === Number(body.taxStuffId)) &&
        (!status.length || status.includes(food.statusType.id))
    );
    if (path.endsWith("/category-count"))
      return foodCategories.map((title, index) => ({
        productCategoryId: index + 1,
        productCategoryTitle: title,
        totalCount: filtered.filter((food) => food.productCategoryId === index + 1)
          .length,
      }));
    return filteredPage(filtered, params);
  }
  if (method === "POST" && /^\/(?:admin|manager)\/product\/filter$/.test(path)) {
    return filteredPage(
      foods.filter(
        (food) =>
          (!body?.title || food.title.includes(String(body.title))) &&
          (!body?.restaurantId || food.restaurantId === Number(body.restaurantId))
      ),
      params
    );
  }
  if (method !== "GET") return undefined;
  if (/^\/(?:admin|manager)\/accommodations\/status-banner$/.test(path)) {
    return residences.map(({ status }) => ({
      status,
      count: 1,
    }));
  }
  if (/^\/(?:admin|manager)\/accommodations\/(?:search|all)$/.test(path)) {
    return filteredPage(
      residences.filter(
        (row) =>
          matchesOption(params.getAll("statuses"), row.status.name, row.status.id) &&
          matchesOption(params.getAll("branchIds"), row.branchName, row.branchId) &&
          matchesOption(
            params.getAll("provinceIds"),
            row.provinceTitle,
            row.provinceId
          ) &&
          matchesOption(params.getAll("cityIds"), row.cityTitle, row.cityId) &&
          matchesOption(params.getAll("businessIds"), row.businessName, row.businessId) &&
          (!params.has("uuids") ||
            params
              .getAll("uuids")
              .some((id) => id === row.uuid || id === row.requestNumber)) &&
          matchesOption(
            params.getAll("accommodationTypes"),
            row.accommodationType.name,
            row.accommodationType.id
          ) &&
          matchesOption(
            params.getAll("requestKinds"),
            row.requestKind.name,
            row.requestKind.id
          ) &&
          (!params.get("title") || row.title.includes(params.get("title") ?? ""))
      ),
      params
    );
  }
  const residence = path.match(/^\/(?:admin|manager)\/accommodations\/(mock-\d+)$/);
  if (residence) {
    const row = residences.find(({ uuid }) => uuid === residence[1]);
    if (row)
      return {
        ...row,
        qualityGrade: { uuid: "mock-quality-1", title: row.qualityGrade },
        address: "نشانی نمایشی",
        faAddress: "نشانی نمایشی",
        enAddress: "Sample address",
        arAddress: "عنوان تجريبي",
        images: [],
        nearbyPlaces: [],
        areaSquareMeters: 80,
        greenSpaceAreaSquareMeters: 12,
      };
  }
  if (/^\/(?:admin|manager)\/(?:base-)?product\/view$/.test(path)) {
    const rows = path.includes("/base-product/") ? baseFoodRows() : foods;
    return rows.find(({ id }) => id === Number(params.get("id"))) ?? rows[0];
  }
  if (/^\/(?:admin|manager)\/product\/filter$/.test(path)) {
    return filteredPage(foods, params);
  }
  if (
    path === "/admin/wallets/personal" ||
    path === "/admin/wallet/personal/advance-filter"
  ) {
    const filtered = personalWallets.filter((wallet) =>
      (["username", "firstName", "lastName"] as const).every(
        (key) => !params.get(key) || wallet[key].includes(params.get(key) ?? "")
      )
    );
    return filteredPage(filtered, params);
  }
  const wallet = path.match(/^\/admin\/wallets\/(mock-wallet-\d+)\/personal$/);
  if (wallet) {
    const row = personalWallets.find(({ uuid }) => uuid === wallet[1]);
    if (row)
      return {
        ...row,
        walletUuid: row.uuid,
        money: row.balance,
        userId: row.id,
        staffTypes: ["STUDENT"],
      };
  }
  if (path === "/course/allactivesemesters")
    return SEMESTER_OPTIONS.map((x) => ({ ...x, description: x.title }));
  const request = path.match(/^\/request\/preview\/(\d+)$/);
  if (request) {
    const id = Math.min(5, Math.max(1, Number(request[1])));
    const row = program(id, 1);
    return {
      ...row,
      middleName: "",
      nickName: "",
      nationality: "عراق",
      degreeCourseRequest: row.requestDegree,
      fieldCourseRequest: row.requestField,
      branchCourseRequest: row.requestUnit,
      semesterCourseRequest: row.requestSemester,
      degreeRequest: row.lastDegree,
      fieldRequest: row.lastField,
      countryRequest: "عراق",
      gpaRequest: row.overallGPA,
      issuingInstitutionRequest: row.issuingUnit,
      citizenshipRequest: "عراق",
      countryOfResidenceRequest: "ایران",
      passportNumberRequest: row.passportNo,
      iranianGpa: String(row.diplomaAverage),
      files: {},
      haveInterview: false,
    };
  }
  if (/^\/admin\/requests\/\d+\/requesthistories$/.test(path)) {
    return {
      requested: "درخواست نمونه",
      requestDate: "2026-11-24T10:00:00",
      requestHistories: [
        {
          id: 1,
          createDateRequestHistory: "2026-11-24T10:00:00",
          createdByRequestHistory: "کاربر نمونه",
          fromStatusRequestHistory: null,
          reasons: [],
          toStatusRequestHistory: "در انتظار بررسی",
        },
      ],
    };
  }
  if (/^\/admin\/reasons\/\d+$/.test(path)) {
    return [
      { id: 1, title: "نیاز به تکمیل مدارک" },
      { id: 2, title: "نیاز به بررسی اطلاعات" },
    ];
  }
  if (/^\/(?:admin|manager|management)\/tickets\/search\//.test(path)) {
    const statusForTab = path.endsWith("/unassigned")
      ? "UNASSIGNED"
      : path.endsWith("/replied")
        ? "REPLIED"
        : path.endsWith("/waiting-reply")
          ? "WAITING_FOR_REPLY"
          : path.endsWith("/closed")
            ? "ADMIN_CLOSED"
            : null;
    const filtered = ticketRows().filter(
      (row) =>
        (!statusForTab || row.status.name === statusForTab) &&
        matchesOption(params.getAll("services"), row.service.name, row.service.id) &&
        matchesOption(params.getAll("priorities"), row.priority.name, row.priority.id) &&
        matchesOption(params.getAll("status"), row.status.name, row.status.id)
    );
    return filteredPage(filtered, params);
  }
  return undefined;
}
