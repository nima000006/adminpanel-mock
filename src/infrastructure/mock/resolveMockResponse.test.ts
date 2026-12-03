import { describe, expect, it } from "vitest";
import { resolveMockResponse } from "./resolveMockResponse";

describe("Admin Panel fictional fixtures", () => {
  it("uses the chosen province in legacy dorm cities and in the catering form", async () => {
    await expect(resolveMockResponse("/data/form/getCityOfProvince?parentId_IN=102")).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ title: "اصفهان", parentId: 102 })]),
    );
    await expect(resolveMockResponse({ url: "/admin/province/all/id", params: { stateId: "104" } })).resolves.toMatchObject({
      data: [{ title: "مشهد", stateId: 104 }, { title: "نیشابور", stateId: 104 }],
    });
    await expect(resolveMockResponse("/data/form/getCityOfProvince?parentId_IN=999")).resolves.toEqual([]);
  });

  it("returns named ticket priorities, matching rows and true empty membership", async () => {
    await expect(resolveMockResponse("/enum/ticket-priority")).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "HIGH", id: 3, title: "زیاد" })]),
    );
    await expect(resolveMockResponse("/manager/tickets/search/all?priorities=HIGH")).resolves.toMatchObject({
      totalElements: 1, content: [{ title: "پیگیری غذای رزروشده", priority: { name: "HIGH" } }],
    });
    await expect(resolveMockResponse("/manager/tickets/search/all?services=FOOD&priorities=LOW")).resolves.toMatchObject({
      totalElements: 0, content: [],
    });
  });

  it("shows meaningful dorm records on status tabs and preserves linked identities", async () => {
    await expect(resolveMockResponse("/admin/accommodations/search?statuses=ACTIVE&provinceIds=102")).resolves.toMatchObject({
      content: [{ uuid: "mock-2", faTitle: "اقامتگاه نمونه اصفهان" }],
    });
    await expect(resolveMockResponse("/admin/accommodations/mock-2")).resolves.toMatchObject({
      uuid: "mock-2", status: { name: "ACTIVE" }, images: [],
    });
    await expect(resolveMockResponse("/admin/accommodations/search?statuses=ACTIVE&provinceIds=104")).resolves.toMatchObject({
      content: [], totalElements: 0,
    });
  });

  it("uses the international screen's grouped page envelope and opens a matching detail", async () => {
    await expect(resolveMockResponse({
      url: "/admin/getAllRequestsByStatusAndSemester",
      method: "POST",
      body: { paginationRequest: { pageNo: 1, pageSize: 1 }, semesterId: 2, statusId: 1 },
    })).resolves.toMatchObject({ pageNumber: 1, totalElements: 5, content: [[{ id: 2, requestSemester: "بهار ۱۴۰۶" }]] });
    await expect(resolveMockResponse("/request/preview/2")).resolves.toMatchObject({ passportNumberRequest: "DEMO-2", files: {} });
  });

  it("limits catering base products to their actual sample category", async () => {
    await expect(resolveMockResponse({
      url: "/admin/base-product/filter?pageSize=1&pageNumber=0",
      method: "POST",
      body: { productCategoryId: 2, statusType: [0, 1, 2] },
    })).resolves.toMatchObject({
      totalElements: 3, totalPages: 3, content: [{ title: "سوپ جو" }],
    });
  });
});
