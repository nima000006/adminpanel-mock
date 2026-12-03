import { createMockListRow, createMockPage } from "./referenceMocks";

const orderStatuses = [
  ["AWAITING_APPROVAL", "در انتظار تأیید"],
  ["AWAITING_SHIPMENT", "آماده ارسال"],
  ["SHIPPED", "ارسال‌شده"],
  ["DELIVERED", "تحویل‌شده"],
  ["NOT_RECEIVED", "دریافت‌نشده"],
  ["REJECTED", "ردشده"],
  ["CANCELED", "لغوشده"],
  ["EXPIRED", "منقضی‌شده"],
] as const;
const statuses = orderStatuses.map(([name, title], index) => ({
  id: index + 1,
  name,
  title,
}));
const items = ["مبانی طراحی وب", "صد داستان کوتاه", "راهنمای نگارش"];
const changedStatus = new Map<number, (typeof statuses)[number]>();
const shipping = new Map<number, string>();
const rejected = new Map<string, { reason: string; description: string }>();
const orderSize = statuses.length + 3;
const initialStatus = (id: number) =>
  statuses[id <= statuses.length ? id - 1 : (id - statuses.length - 1) % 3];
const rowStatus = (id: number) => changedStatus.get(id) ?? initialStatus(id);

function shopOrder(id: number) {
  const identity = createMockListRow(id);
  const itemsCount = 3;
  const quantity = 4;
  const booksPrice = 950000 + id * 20000;
  return {
    uuid: `mock-${id}`,
    supplierUuid: `mock-${(id % 3) + 1}`,
    supplierTitle: ["کتاب‌فروشی کاغذ", "فروشگاه روزن", "انتشارات مهتاب"][id % 3],
    buyerFirstName: identity.firstName,
    buyerLastName: identity.lastName,
    nationalCode: identity.nationalCode,
    mobileNumber: `090000000${String(id).padStart(2, "0")}`,
    createdDate: identity.createdDate,
    itemsCount,
    quantity,
    booksPrice,
    shippingCost: 70000,
    totalPrice: booksPrice + 70000,
    status: rowStatus(id),
  };
}
const itemRows = (id: number) =>
  items.map((title, index) => {
    const uuid = `mock-order-${id}-item-${index + 1}`;
    const reject = rejected.get(uuid);
    const unitPrice = 200000 + 90000 * index;
    const quantity = index === 1 ? 2 : 1;
    return {
      uuid,
      bookUuid: `mock-${index + 1}`,
      title,
      unitPrice,
      quantity,
      totalPrice: unitPrice * quantity,
      status: reject ? statuses[5] : rowStatus(id),
      rejected: Boolean(reject),
      rejectReason: reject ? { id: 1, name: reject.reason, title: "عدم موجودی" } : null,
      rejectDescription: reject?.description ?? "",
    };
  });

export function getShopFixture(
  path: string,
  method: string,
  params: URLSearchParams,
  body?: Record<string, unknown>
) {
  if (method === "GET" && path === "/admin/supplier-orders/status-counts") {
    return statuses.map((status) => ({
      status,
      count: Array.from({ length: orderSize }, (_, index) => rowStatus(index + 1)).filter(
        (item) => item.name === status.name
      ).length,
    }));
  }
  if (method === "GET" && path === "/admin/supplier-orders") {
    const expected = params.getAll("statuses").flatMap((value) => value.split(","));
    const rows = Array.from({ length: orderSize }, (_, index) =>
      shopOrder(index + 1)
    ).filter(
      (row) =>
        (!expected.length || expected.includes(row.status.name)) &&
        (
          [
            "uuid",
            "supplierTitle",
            "buyerFirstName",
            "buyerLastName",
            "nationalCode",
            "mobileNumber",
          ] as const
        ).every((key) => !params.has(key) || row[key].includes(params.get(key) ?? ""))
    );
    const page = Math.max(0, Number(params.get("pageNumber")) || 0);
    const size = Math.max(1, Number(params.get("pageSize")) || 10);
    return {
      ...createMockPage(rows.slice(page * size, (page + 1) * size), page, size),
      first: page === 0,
      last: (page + 1) * size >= rows.length,
      totalElements: rows.length,
      totalPages: Math.ceil(rows.length / size),
    };
  }
  const order = path.match(
    /^\/admin\/supplier-orders\/(?:mock-)?(\d+)(?:\/(approve|ship))?$/
  );
  if (order) {
    const id = Number(order[1]);
    if (id < 1 || id > orderSize) return undefined;
    if (method === "PUT" && order[2]) {
      changedStatus.set(id, order[2] === "approve" ? statuses[1] : statuses[2]);
      if (order[2] === "ship") shipping.set(id, "2026-11-26T14:00:00");
      return 1;
    }
    if (method === "GET" && !order[2]) {
      const row = shopOrder(id);
      return {
        ...row,
        receiverName: `${row.buyerFirstName} ${row.buyerLastName}`,
        receiverMobileNumber: row.mobileNumber,
        provinceName: "تهران",
        cityName: "تهران",
        postalCode: "1000000000",
        address: "خیابان پژوهش، واحد نمونه",
        refundedAmount: 0,
        shippingDescription: "ارسال تمرینی، بدون سفارش واقعی",
        shippedDate: shipping.get(id) ?? "",
        items: itemRows(id),
      };
    }
  }
  const item = path.match(
    /^\/admin\/purchase-order-items\/(mock-order-(\d+)-item-\d+)(\/reject)?$/
  );
  if (item) {
    const row = itemRows(Number(item[2])).find(({ uuid }) => uuid === item[1]);
    if (row && item[3] && method === "PUT") {
      rejected.set(row.uuid, {
        reason: String(body?.rejectReason ?? "UNAVAILABLE"),
        description: String(body?.rejectDescription ?? "").slice(0, 500),
      });
      return 1;
    }
    if (row && !item[3] && method === "GET") return row;
  }
  return undefined;
}

export function resetShopFixtures() {
  changedStatus.clear();
  shipping.clear();
  rejected.clear();
}
