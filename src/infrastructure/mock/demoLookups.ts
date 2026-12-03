import { BRANCH_OPTIONS, DEGREE_OPTIONS, PROVINCE_OPTIONS } from "./referenceMocks";

const list = (...items: [name: string, title: string][]) =>
  items.map(([name, title], index) => ({ id: index + 1, title, name, code: name }));

const enums = {
  "accounting-invoice-type": list(
    ["SALE", "فروش"],
    ["REFUND", "استرداد"],
    ["PURCHASE", "خرید"]
  ),
  "samim-service": list(
    ["ROOM", "خوابگاه"],
    ["FOOD", "تغذیه"],
    ["SHOP", "فروشگاه"],
    ["WALLET", "کیف پول"],
    ["DANESHJOUYAR", "دانشجویار"]
  ),
  "settlement-status": list(
    ["PENDING", "در انتظار بررسی"],
    ["PAID", "تسویه‌شده"],
    ["REJECTED", "رد شده"]
  ),
  "ticket-origin": list(["EXTERNAL", "بیرونی"], ["INTERNAL", "داخلی"]),
  "ticket-priority": list(
    ["LOW", "کم"],
    ["MEDIUM", "عادی"],
    ["HIGH", "زیاد"],
    ["CRITICAL", "فوری"]
  ),
  "ticket-status": list(
    ["WAITING_FOR_REPLY", "در انتظار پاسخ"],
    ["REPLIED", "پاسخ داده‌شده"],
    ["ADMIN_CLOSED", "بسته‌شده"],
    ["UNASSIGNED", "تخصیص‌نیافته"]
  ),
  "academic-degrees": DEGREE_OPTIONS,
  "accommodation-types": list(
    ["DORMITORY", "خوابگاه دانشجویی"],
    ["GUEST_HOUSE", "مهمانسرا"]
  ),
  "amenity-categories": list(
    ["ROOM", "اتاق"],
    ["SHARED", "فضای مشترک"],
    ["SAFETY", "ایمنی"]
  ),
  "bed-types": list(["SINGLE", "تخت یک‌نفره"], ["BUNK", "تخت دوطبقه"]),
  "book-reject-reasons": list(
    ["INCOMPLETE", "اطلاعات ناقص"],
    ["DUPLICATE", "رکورد تکراری"]
  ),
  "category-levels": list(["PRIMARY", "اصلی"], ["SECONDARY", "زیرگروه"]),
  "citizens-types": list(["IRANIAN", "ایرانی"], ["INTERNATIONAL", "بین‌المللی"]),
  "management-types": list(["CENTRAL", "مدیریت مرکزی"], ["BRANCH", "مدیریت شعبه"]),
  "period-types": list(
    ["SEMESTER", "نیم‌سال"],
    ["MONTHLY", "ماهانه"],
    ["DAILY", "روزانه"]
  ),
  "plan-genders": list(["MALE", "مرد"], ["FEMALE", "زن"], ["ANY", "همه"]),
  "purchase-order-item-reject-reasons": list(
    ["UNAVAILABLE", "عدم موجودی"],
    ["DAMAGED", "آسیب‌دیده"],
    ["WRONG_ITEM", "کالای اشتباه"]
  ),
  "regulation-kinds": list(
    ["GENERAL", "عمومی"],
    ["SAFETY", "ایمنی"],
    ["ENTRY", "ورود و خروج"]
  ),
  "request-kinds": list(
    ["RESERVATION", "رزرو"],
    ["EXTENSION", "تمدید"],
    ["TRANSFER", "جابجایی"]
  ),
  "room-types": list(["SINGLE", "یک‌نفره"], ["DOUBLE", "دونفره"], ["SHARED", "چندنفره"]),
  "unit-levels": list(["BRANCH", "شعبه"], ["BUILDING", "ساختمان"], ["FLOOR", "طبقه"]),
  "units-of-measure": list(
    ["UNIT", "عدد"],
    ["PERSON", "نفر"],
    ["SQUARE_METRE", "متر مربع"]
  ),
  "user-group-types": list(
    ["STUDENT", "دانشجو"],
    ["STAFF", "کارمند"],
    ["GUEST", "مهمان"]
  ),
  "de-active-reason": list(["RENOVATION", "بازسازی"], ["END_OF_TERM", "پایان دوره"]),
} satisfies Record<string, readonly { id: number; title: string }[]>;

const cityTitles: Record<number, readonly string[]> = {
  101: ["تهران", "شهریار"],
  102: ["اصفهان", "نجف‌آباد"],
  103: ["شیراز", "مرودشت"],
  104: ["مشهد", "نیشابور"],
  105: ["تبریز", "مراغه"],
};
const cityIds: Record<number, readonly number[]> = {
  101: [1001, 1002],
  102: [1101, 1102],
  103: [1201, 1202],
  104: [1301, 1302],
  105: [1401, 1402],
};
const provinces = PROVINCE_OPTIONS.map((province) => ({
  ...province,
  name: province.title,
  regionTypeId: 2,
  parentId: 10,
  tenant_id: null,
}));
const cities = PROVINCE_OPTIONS.flatMap(({ id: parentId }) =>
  (cityTitles[parentId] ?? []).map((title, index) => ({
    id: cityIds[parentId][index],
    title,
    name: title,
    regionTypeId: 3,
    parentId,
    stateId: parentId,
    tenant_id: null,
  }))
);

const envelope = <T>(data: T) => ({ data, status: 200, code: 200, success: true });

export function getDemoLookup(path: string, params: URLSearchParams) {
  const match = path.match(/\/enums?\/([a-z0-9-]+)$/);
  if (match && Object.hasOwn(enums, match[1]))
    return enums[match[1] as keyof typeof enums];
  if (path === "/admin/user/branches") return BRANCH_OPTIONS;
  if (path === "/admin/states/all") return envelope(provinces);
  if (path === "/data/form/getprovinceiran") return provinces;
  if (path === "/admin/province/all/id" || path === "/data/form/getcityofprovince") {
    const parent = Number(params.get("stateId") ?? params.get("parentId_IN"));
    const available = cities.filter((city) => city.parentId === parent);
    return path.startsWith("/data/form/") ? available : envelope(available);
  }
  if (path === "/user/meal/all")
    return envelope(list(["BREAKFAST", "صبحانه"], ["LUNCH", "ناهار"], ["DINNER", "شام"]));
  if (path === "/admin/baseinfo/cancelreasons/all")
    return envelope(list(["UNAVAILABLE", "عدم موجودی"], ["CHANGE", "تغییر زمان تحویل"]));
  if (path.endsWith("/topics/samim-services"))
    return list(
      ["GENERAL", "راهنمای سامانه"],
      ["FOLLOW_UP", "پیگیری درخواست"],
      ["PAYMENT", "پرداخت"]
    );
  if (
    path === "/admin/status/group-status" ||
    path === "/admin/status/test-status" ||
    path === "/admin/status/test-status/code"
  ) {
    return list(
      ["PENDING", "در انتظار"],
      ["SCHEDULED", "زمان‌بندی‌شده"],
      ["COMPLETED", "تکمیل‌شده"]
    );
  }
  return undefined;
}
