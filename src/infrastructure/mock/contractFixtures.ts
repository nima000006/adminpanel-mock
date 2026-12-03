import { schemaLoaders } from "./generated/loadSchemas";
import {
  BRANCH_OPTIONS,
  CITY_OPTIONS,
  DEGREE_OPTIONS,
  FIELD_OPTIONS,
  PROVINCE_OPTIONS,
} from "./referenceMocks";

type Atom = string | number | boolean;
type Shape =
  | "s"
  | "n"
  | "b"
  | "file"
  | null
  | ["a" | "r", Shape]
  | ["t", Shape[]]
  | ["e", Atom[]]
  | { [key: string]: Shape };

type Sample = Record<string, unknown>;
export type FixtureContext = { reducerPath: string; endpoint: string };
type FixtureRequest = {
  path: string;
  params: URLSearchParams;
  body?: Sample;
  method: string;
};
type Seed = FixtureContext &
  FixtureRequest & {
    page: number;
    size: number;
    subject: string;
    source: string;
    search: string;
  };

const names = [
  "آوین مهر",
  "نوید بهاری",
  "آراد آفتابی",
  "نورا روشن",
  "نیلار آبی",
  "بهار سپید",
];
const subjects: [RegExp, string][] = [
  [/restaurant|cateringself/i, "سلف دانشجویی"],
  [/vendor|supplier/i, "تأمین‌کننده"],
  [/baseproduct|product|food/i, "محصول تغذیه"],
  [/resident|accommodation|residence/i, "اقامت دانشجویی"],
  [/dorm|bed|room/i, "اتاق خوابگاه"],
  [/facility|equipment/i, "امکانات"],
  [/semester|course/i, "نیم‌سال"],
  [/application|admission|request/i, "درخواست"],
  [/reason|reject|return/i, "دلیل بررسی"],
  [/contract/i, "قرارداد خدمات"],
  [/ticket|conversation/i, "درخواست پشتیبانی"],
  [/invoice|factor/i, "فاکتور"],
  [/insurance/i, "طرح بیمه"],
  [/transaction|turnover/i, "تراکنش"],
  [/wallet|withdraw/i, "کیف پول"],
  [/student|user|employee|staff/i, "پرونده کاربر"],
  [/shop|order|store/i, "سفارش فروشگاه"],
  [/committee|council/i, "پرونده کمیته"],
  [/notification|message/i, "اطلاعیه"],
  [/payment|finance|account|bank/i, "سند مالی"],
  [/report|dashboard/i, "گزارش مدیریتی"],
  [/rule|template/i, "الگوی خدمات"],
  [/business|workspace/i, "کسب‌وکار"],
  [/category|group/i, "دسته‌بندی"],
  [/role|permission/i, "نقش کاربری"],
];
const statusPairs: [RegExp, string, string][] = [
  [/reject|refus/i, "REJECTED", "ردشده"],
  [/return|refund/i, "RETURNED", "عودت‌شده"],
  [/cancel/i, "CANCELLED", "لغوشده"],
  [/archive|inactive|deactiv/i, "INACTIVE", "غیرفعال"],
  [/paid|payment/i, "PAID", "پرداخت‌شده"],
  [/closed|complete/i, "COMPLETED", "تکمیل‌شده"],
  [/confirm|approv/i, "APPROVED", "تأییدشده"],
  [/draft/i, "DRAFT", "پیش‌نویس"],
  [/wait|pending/i, "PENDING", "در انتظار بررسی"],
];
const dictionary: [RegExp, string[]][] = [
  [/^(province|state)(name|title)?$/i, PROVINCE_OPTIONS.map((p) => p.title)],
  [/^city(name|title)?$/i, CITY_OPTIONS.map((p) => p.title)],
  [/^(branch|unit)(name|title)?$/i, BRANCH_OPTIONS.map((p) => p.title)],
  [/^.*(?:degree|educationlevel)(title|name)?$/i, DEGREE_OPTIONS.map((p) => p.title)],
  [/^.*field(?:ofstudy)?(?:name|title)?$/i, FIELD_OPTIONS.map((p) => p.title)],
  [/address|location/i, ["خیابان پژوهش، بلوک نمونه الف", "خیابان دانش، مجتمع نمونه ب"]],
  [/semester/i, ["نیم‌سال اول ۱۴۰۵", "نیم‌سال دوم ۱۴۰۵"]],
  [/nationality|citizenship|country/i, ["ایران", "عراق", "ترکیه"]],
  [/currency/i, ["IRR"]],
  [/reason|comment|notes?/i, ["نیاز به بررسی اطلاعات نمونه", "مدارک آزمایشی تکمیل شد"]],
  [
    /description|message|content|text|rules/i,
    [
      "این اطلاعات ساختگی است و برای آزمایش مسیر نمایش داده می‌شود.",
      "مرحلهٔ بررسی نمونه ثبت شد.",
    ],
  ],
  [/bank.*(?:name|title)|^(bank)$/i, ["بانک نمونه سپید", "بانک نمونه دانا"]],
  [/countrycode/i, ["IR"]],
];
const toRecord = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Sample)
    : undefined;

const statusFor = (seed: Seed) => statusPairs.find(([match]) => match.test(seed.source));
const choose = <T>(values: readonly T[], index: number) =>
  values[(index - 1) % values.length];

function seedFor(context: FixtureContext, request: FixtureRequest): Seed {
  const requestPage =
    toRecord(request.body?.paginationRequest) ?? toRecord(request.body?.pagination);
  const numberSetting = (keys: string[], fallback: number) => {
    for (const key of keys) {
      const value = request.params.get(key) ?? request.body?.[key] ?? requestPage?.[key];
      if (value != null && Number.isFinite(Number(value))) return Number(value);
    }
    return fallback;
  };
  const page = Math.max(
    0,
    Math.min(20, numberSetting(["pageNumber", "pageNo", "page", "pageIndex"], 0))
  );
  const size = Math.max(
    1,
    Math.min(50, numberSetting(["pageSize", "size", "limit"], 10))
  );
  const path = request.path.replace(/\/\d+(?=\/|$)/g, "");
  const source = `${path} ${context.endpoint}`;
  const search =
    ["search", "searchText", "searchTerm", "keyword", "title", "query"]
      .map((key) => request.params.get(key) ?? request.body?.[key])
      .find(
        (value): value is string => typeof value === "string" && Boolean(value.trim())
      )
      ?.trim() ?? "";
  return {
    ...context,
    ...request,
    source,
    page,
    size,
    search,
    subject: subjects.find(([regex]) => regex.test(source))?.[1] ?? "رکورد نمایشی",
  };
}

const financeKinds: Record<string, [string, string][]> = {
  documentreason: [
    ["SALES_INVOICE", "فروش خدمات"],
    ["PAYMENT_VOUCHER", "تسویه"],
    ["REFUND", "عودت وجه"],
    ["PARTNERSHIP_COMMISSION", "کارمزد شراکت"],
  ],
  documenttype: [
    ["CREDIT", "بستانکار"],
    ["DEBIT", "بدهکار"],
  ],
  samimservice: [
    ["FOOD", "تغذیه"],
    ["ROOM", "خوابگاه"],
    ["SHOP", "فروشگاه"],
  ],
};

function demoText(key: string, parent: string, seed: Seed, index: number): string {
  const field = key.toLowerCase();
  const status = statusFor(seed);
  if (
    /^(status(name|code)?|statecode|enumname)$/i.test(key) ||
    (/^(status|statusType|state)$/.test(parent) && field === "name")
  )
    return status?.[1] ?? "ACTIVE";
  if (
    /status(title|name)|statetitle/i.test(key) ||
    (/^(status|statusType|state)$/.test(parent) && /title|label/i.test(key))
  )
    return status?.[2] ?? "فعال";
  if (/email/i.test(key)) return `viewer${index}@example.org`;
  if (/phone|mobile|telephone/i.test(key))
    return `090000000${String(index).padStart(2, "0")}`;
  if (/date|birthday|at$|time/i.test(key) && !/duration|timeslot|timezone/i.test(key))
    return /^(time|fromtime|totime|starttime|endtime)$/i.test(key)
      ? "12:30"
      : "2026-11-25T10:00:00";
  if (/token|secret|password/i.test(key)) return "";
  if (seed.reducerPath === "accounting/api" || seed.reducerPath === "api/financial") {
    const kind = financeKinds[parent.toLowerCase()];
    if (kind && (field === "name" || field === "title"))
      return choose(kind, index)[field === "name" ? 0 : 1];
  }
  if (seed.reducerPath === "api/wallet") {
    if (field === "moneytype") return "FIAT";
    if (field === "transactiontype") return index % 2 ? "DEPOSIT" : "WITHDRAW";
    if (field === "transactionsource") return index % 2 ? "DEPOSIT_IPG" : "WALLET_BANK";
    if (field === "stafftype") return "STUDENT";
    if (field === "walletuuid") return `mock-wallet-${index}`;
  }
  if (/^(?:created|wallet|ticket|document|request|user|file|contract)?uuid$/i.test(key))
    return `mock-${index}`;
  if (/attachmenturl|fileurl|documenturl/i.test(key)) return "/demo-sample.svg";
  if (/logo|icon|avatar|photo|image|file(url|path|name)|url|href/i.test(key))
    return /image|avatar|photo|logo/i.test(key) ? "/demo-sample.svg" : "";
  if (
    /^id$|uuid|(?:resource|request|user|wallet|contract|application|vendor)id$/i.test(key)
  )
    return `mock-${index}`;
  if (/postal|nationalcode|nationalid/i.test(key)) return String(1000000000 + index);
  if (/iban|sheba/i.test(key)) return `IR00${String(index).padStart(22, "0")}`;
  if (/cardnumber|accountnumber/i.test(key)) return String(index).padStart(16, "0");
  if (/username/i.test(key)) return `demo-user-${index}`;
  if (/^(en|ar)(first|last)?name/i.test(key))
    return field.startsWith("ar") ? "مثال تجريبي" : `Demo record ${index}`;
  if (/firstname|givenname/i.test(key)) return choose(names, index).split(" ")[0];
  if (/lastname|surname|familyname/i.test(key)) return choose(names, index).split(" ")[1];
  if (/fullname|creator|modifiedby|createdby|managername|ownername/i.test(key))
    return choose(names, index);
  if (/amount|balance|price|income|cost/i.test(key)) return String(150000 * index);
  if (/^value$|code|number|reference|serial/i.test(key))
    return `1405${String(index).padStart(4, "0")}`;
  const values = dictionary.find(([pattern]) => pattern.test(key))?.[1];
  if (values) return choose(values, index);
  if (/^gender/i.test(key)) return index % 2 ? "زن" : "مرد";
  if (/^endescription/i.test(key)) return "Fictional data for demonstration only.";
  if (/^entitle/i.test(key)) return `Demo record ${index}`;
  if (/^artitle/i.test(key)) return `سجل تجريبي ${index}`;
  if (/^title$|name|label|subject|caption/i.test(key))
    return `${seed.subject} ${choose(["سپید", "دانا", "آبان", "مهر", "بهار", "آفتاب"], index)}`;
  return `نمونه ${index}`;
}

function demoNumber(key: string, seed: Seed, index: number) {
  if (/branchcode|branchid/i.test(key)) return choose(BRANCH_OPTIONS, index).id;
  if (/provinceid|stateid/i.test(key)) return choose(PROVINCE_OPTIONS, index).id;
  if (/cityid/i.test(key)) return choose(CITY_OPTIONS, index).id;
  if (/^(code|status)$/i.test(key) && /response/i.test(seed.endpoint)) return 200;
  if (/priority|statusid|typeid|categoryid/i.test(key)) return 1 + ((index - 1) % 3);
  if (/latitude/i.test(key)) return 35.71;
  if (/longitude/i.test(key)) return 51.39;
  if (/percent/i.test(key)) return 12 + index * 6;
  if (/score|rate/i.test(key)) return 3 + (index % 3);
  if (/amount|balance|price|income|cost|credit|debit|billed/i.test(key))
    return 150000 * index;
  if (/capacity/i.test(key)) return 16 + index * 8;
  if (/count|quantity/i.test(key)) return 2 + index;
  if (/^studentnumber/i.test(key)) return 14050000 + index;
  return index;
}

const store = new Map<string, Map<string, Sample | null>>();
export const resetContractFixtures = () => store.clear();
const scope = (seed: Seed) => {
  const root = seed.path
    .split("/")
    .filter(
      (segment) => segment && !/^(?:admin|manager|management|api|v[0-9]+)$/.test(segment)
    )[0];
  return `${seed.reducerPath}:${root ?? seed.subject}`;
};
const recordId = (row: Sample) => String(row.uuid ?? row.id ?? row.requestId ?? "");
const indexOf = (value: unknown) =>
  Number(String(value ?? "").match(/(?:^|mock-)(\d{1,5})$/)?.[1]) || 1;
function getId(seed: Seed) {
  const key = [
    "id",
    "uuid",
    "requestId",
    "ticketId",
    "walletUuid",
    "contractId",
    "restaurantId",
    "productId",
  ].find((candidate) => seed.params.has(candidate) || seed.body?.[candidate] != null);
  return key
    ? (seed.params.get(key) ?? seed.body?.[key])
    : seed.path.split("/").find((part) => /^(?:mock-)?\d+$/.test(part));
}
const isSearch = (seed: Seed) =>
  /(?:filter|search|list|statistics|history|report|counts?|dashboard|export)(?:[/-]|$)/i.test(
    seed.path
  ) ||
  (!/create|edit|update|delete|remove|deactivat|submit|add|assign|reject|approve|cancel/i.test(
    seed.endpoint
  ) &&
    /findAll|getAll|list|search|filter|report/i.test(seed.endpoint));
const isCollection = (key: string, depth: number) =>
  depth === 0 ||
  /^(content|items|results|records|list|rows|data|values|.*(?:dtos?|responses?|rows|items|records|list))$/i.test(
    key
  );

function materialize(
  shape: Shape,
  seed: Seed,
  index: number,
  key = "",
  parent = "",
  depth = 0
): unknown {
  if (shape === "n") return demoNumber(key, seed, index);
  if (shape === "s") return demoText(key, parent, seed, index);
  if (shape === "b") return !/deleted|archived|disabled|blocked|error|expired/i.test(key);
  if (shape === "file") return new Blob(["Demo fixture\n"], { type: "text/plain" });
  if (!shape) return null;
  if (Array.isArray(shape)) {
    if (shape[0] === "e") {
      const status = statusFor(seed);
      return status && shape[1].includes(status[1]) ? status[1] : shape[1][0];
    }
    if (shape[0] === "t")
      return shape[1].map((item) =>
        materialize(item, seed, index, key, parent, depth + 1)
      );
    if (shape[0] === "r")
      return { demo: materialize(shape[1], seed, index, key, parent, depth + 1) };
    if (shape[0] !== "a") return [];
    const nested = depth > 3 || (!isCollection(key, depth) && depth > 1);
    const indexes = Array.from({ length: nested ? 2 : 6 }, (_, i) =>
      nested ? index + i : i + 1
    );
    let list = indexes.map((id) =>
      materialize(shape[1], seed, id, key, parent, depth + 1)
    );
    if (!nested && list.every((row) => toRecord(row))) {
      const changes = store.get(scope(seed));
      if (changes && depth <= 2 && !/enum|lookup|option/i.test(seed.source)) {
        const records = list.map((item) => toRecord(item)!);
        const existing = new Set(records.map((row) => indexOf(recordId(row))));
        list = records.flatMap((row) => {
          const edit = changes.get(String(indexOf(recordId(row))));
          return edit === null ? [] : [{ ...row, ...edit }];
        });
        for (const [id, value] of changes) {
          if (value && !existing.has(Number(id))) {
            const row = toRecord(
              materialize(shape[1], seed, Number(id), key, parent, depth + 1)
            );
            if (row) list.unshift({ ...row, ...value });
          }
        }
      }
      if (seed.search && depth <= 2) {
        const q = seed.search.toLocaleLowerCase("fa");
        list = list.filter((value) =>
          Object.values(toRecord(value) ?? {}).some(
            (field) =>
              typeof field === "string" && field.toLocaleLowerCase("fa").includes(q)
          )
        );
      }
      if (
        depth <= 2 &&
        /^(content|items|results|records|list|rows|data)$/i.test(key) &&
        (seed.params.has("pageSize") ||
          seed.params.has("pageNumber") ||
          seed.body?.paginationRequest)
      ) {
        const total = list.length;
        list = list.slice(seed.page * seed.size, (seed.page + 1) * seed.size);
        Object.defineProperty(list, "demoTotal", { value: total });
      }
    }
    return list;
  }
  const fields: Sample = {};
  for (const [field, child] of Object.entries(shape)) {
    fields[field] = materialize(child, seed, index, field, key, depth + 1);
  }
  const items = Object.entries(fields).find(
    ([field, value]) => Array.isArray(value) && isCollection(field, depth + 1)
  )?.[1] as unknown[] | undefined;
  if (items && depth < 3) {
    const total = Number(
      Object.getOwnPropertyDescriptor(items, "demoTotal")?.value ?? items.length
    );
    for (const field of [
      "totalElements",
      "totalItems",
      "totalCount",
      "total",
      "recordsTotal",
    ]) {
      if (field in fields) fields[field] = total;
    }
    for (const field of ["totalPages", "totalPage", "pageCount"]) {
      if (field in fields) fields[field] = Math.ceil(total / seed.size);
    }
    for (const field of ["page", "pageNo", "pageNumber", "number", "pageIndex"]) {
      if (field in fields) fields[field] = seed.page;
    }
    if ("empty" in fields) fields.empty = !items.length;
    if ("first" in fields) fields.first = seed.page === 0;
    if ("last" in fields) fields.last = (seed.page + 1) * seed.size >= total;
  }
  if ("data" in fields && typeof fields.status === "number") fields.status = 200;
  if ("data" in fields && typeof fields.code === "number") fields.code = 200;
  return fields;
}

export async function resolveContractFixture(
  context: FixtureContext,
  request: FixtureRequest
) {
  const loader = schemaLoaders[context.reducerPath];
  if (!loader) return undefined;
  const catalog = (await loader()).default as Record<string, [Shape, string]>;
  const seed = seedFor(context, request);
  const entry = catalog[context.endpoint];
  const id = getId(seed);
  const read = request.method === "GET" || isSearch(seed);
  let index = indexOf(id);

  if (
    !read &&
    /create|add|register|insert|edit|update|put|delete|remove/i.test(seed.endpoint) &&
    !/auth|otp|upload|download|print|export|version/i.test(seed.source)
  ) {
    const changes = store.get(scope(seed)) ?? new Map<string, Sample | null>();
    if (!id && /create|add|register|insert/i.test(seed.source))
      index = 7 + [...changes.keys()].filter((key) => Number(key) >= 7).length;
    if (request.method === "DELETE" || /\/delete(?:\/|$)/i.test(seed.path)) {
      changes.set(String(index), null);
    } else if (seed.body || id) {
      // Only record primitive display fields; the demo never stores uploads or credentials.
      const fields = Object.fromEntries(
        Object.entries(seed.body ?? {}).filter(
          ([key, value]) =>
            /^[a-z][\w-]*$/i.test(key) &&
            !/password|token|secret|cookie|file|__proto__|constructor/i.test(key) &&
            (["boolean", "number", "string"].includes(typeof value) || value === null)
        )
      );
      if (Object.keys(fields).length)
        changes.set(String(index), { ...changes.get(String(index)), ...fields });
    }
    store.set(scope(seed), changes);
  }

  if (!entry) return undefined;
  const [shape] = entry;
  if (!read && shape === "n") return index;
  const value = materialize(shape, seed, index);
  const edit =
    read && id && !isSearch(seed) ? store.get(scope(seed))?.get(String(index)) : null;
  const record = toRecord(value);
  return record && edit ? { ...record, ...edit } : value;
}
