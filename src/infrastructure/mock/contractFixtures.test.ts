import { describe, expect, it } from "vitest";

import {
  getPreRegistrationSample,
  preRegistrationRows,
  recordPreRegistrationOutcome,
  resetPreRegistrationFixtures,
} from "./preRegistrationFixtures";
import { resolveMockResponse } from "./resolveMockResponse";

const catering = (endpoint: string) => ({ reducerPath: "api/catering", endpoint });

describe("Admin Panel sample workflows", () => {
  it("uses the endpoint contract for a restaurant page and its detail", async () => {
    const list = await resolveMockResponse(
      {
        url: "/admin/restaurant/filter?pageNumber=0&pageSize=2",
        method: "POST",
      },
      catering("getCateringSelfsList")
    );
    expect(list).toMatchObject({
      totalElements: 6,
      totalPages: 3,
      last: false,
      content: [
        { id: 1, title: "سلف دانشجویی سپید", statusType: { title: expect.any(String) } },
        { id: 2, title: "سلف دانشجویی دانا" },
      ],
    });
    const details = await resolveMockResponse(
      "/admin/restaurant/view?id=2",
      catering("getDetailAllSelf")
    );
    expect(details).toMatchObject({
      id: 2,
      title: "سلف دانشجویی دانا",
      branchDtos: expect.arrayContaining([expect.objectContaining({ branchCode: 10 })]),
    });
    const next = await resolveMockResponse(
      {
        url: "/admin/restaurant/filter?pageNumber=1&pageSize=2",
        method: "POST",
      },
      catering("getCateringSelfsList")
    );
    expect(next).toMatchObject({ totalElements: 6, content: [{ id: 3 }, { id: 4 }] });
    const unmatched = await resolveMockResponse(
      {
        url: "/admin/restaurant/filter?pageNumber=0&pageSize=2",
        method: "POST",
        body: { title: "نمونه‌ای که وجود ندارد" },
      },
      catering("getCateringSelfsList")
    );
    expect(unmatched).toMatchObject({ content: [], totalElements: 0 });
  });

  it("reflects a sample edit in the matching list and detail without sharing it with another module", async () => {
    await resolveMockResponse(
      {
        url: "/admin/restaurant/update",
        method: "PUT",
        body: { id: 2, title: "سلف نمایشگاه" },
      },
      catering("updateCateringRestaurant")
    );
    expect(
      await resolveMockResponse(
        "/admin/restaurant/view?id=2",
        catering("getDetailAllSelf")
      )
    ).toMatchObject({ id: 2, title: "سلف نمایشگاه" });
    expect(
      await resolveMockResponse(
        {
          url: "/admin/restaurant/filter",
          method: "POST",
          body: { title: "نمایشگاه" },
        },
        catering("getCateringSelfsList")
      )
    ).toMatchObject({ content: [{ id: 2, title: "سلف نمایشگاه" }] });
    expect(
      await resolveMockResponse(
        "/admin/restaurant/view?id=1",
        catering("getDetailAllSelf")
      )
    ).toMatchObject({ id: 1, title: "سلف دانشجویی سپید" });
  });

  it("connects the ticket list to its details, reply, notes and closed tab", async () => {
    const ticket = "/manager/tickets/mock-5";
    expect(await resolveMockResponse(ticket)).toMatchObject({
      ticketUuid: "mock-5",
      ticketNumber: 140505,
    });
    await resolveMockResponse({
      url: ticket + "/messages",
      method: "POST",
      body: { message: "پاسخ آزمایشی" },
    });
    expect(await resolveMockResponse(ticket + "/messages")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ content: "پاسخ آزمایشی", bySelf: true }),
      ])
    );
    expect(await resolveMockResponse(ticket)).toMatchObject({
      status: { name: "REPLIED" },
    });
    await resolveMockResponse({
      url: "/manager/tickets/note",
      method: "POST",
      body: { ticketId: "mock-5", content: "یادداشت آزمایشی" },
    });
    expect(await resolveMockResponse(ticket + "/notes")).toEqual(
      expect.arrayContaining([expect.objectContaining({ content: "یادداشت آزمایشی" })])
    );
    await resolveMockResponse({ url: ticket + "/close", method: "PUT" });
    expect(await resolveMockResponse("/manager/tickets/search/closed")).toMatchObject({
      content: expect.arrayContaining([expect.objectContaining({ uuid: "mock-5" })]),
    });
  });
});

describe("tab state and contract compatibility", () => {
  it("uses the raw array shape expected by the legacy response wrapper", async () => {
    const rows = await resolveMockResponse("/data/form/TypePlaintiff", {
      reducerPath: "api/committee",
      endpoint: "getTypePlaintiff",
    });
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 1, title: expect.any(String) }),
      ])
    );
  });

  it("creates a base food, shows it on the active tab and moves it to the archive", async () => {
    const created = await resolveMockResponse({
      url: "/admin/base-product/create",
      method: "POST",
      body: { title: "سالاد آزمایشی بهار", productCategoryId: 2, active: true },
    });
    const read = (statusType: number[]) =>
      resolveMockResponse({
        url: "/admin/base-product/filter",
        method: "POST",
        body: { title: "سالاد آزمایشی بهار", productCategoryId: 2, statusType },
      });
    expect(await read([0, 1])).toMatchObject({
      content: [{ id: created, title: "سالاد آزمایشی بهار" }],
    });
    await resolveMockResponse({
      url: "/admin/base-product/deactive",
      method: "PUT",
      params: { id: created },
    });
    expect(await read([0, 1])).toMatchObject({ totalElements: 0 });
    expect(await read([2])).toMatchObject({ content: [{ id: created, active: false }] });
  });

  it("moves an order from approval to shipping and reflects the same status in its detail and counts", async () => {
    const order = "/admin/supplier-orders/mock-1";
    expect(await resolveMockResponse(order)).toMatchObject({
      status: { name: "AWAITING_APPROVAL" },
      items: expect.arrayContaining([
        expect.objectContaining({ title: "مبانی طراحی وب" }),
      ]),
    });
    await resolveMockResponse({ url: order + "/approve", method: "PUT" });
    expect(
      await resolveMockResponse("/admin/supplier-orders?statuses=AWAITING_SHIPMENT")
    ).toMatchObject({
      content: expect.arrayContaining([expect.objectContaining({ uuid: "mock-1" })]),
    });
    await resolveMockResponse({ url: order + "/ship", method: "PUT" });
    expect(await resolveMockResponse(order)).toMatchObject({
      status: { name: "SHIPPED" },
    });
    expect(await resolveMockResponse("/admin/supplier-orders/status-counts")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          status: expect.objectContaining({ name: "SHIPPED" }),
          count: 3,
        }),
      ])
    );
  });
});

it("moves a reviewed pre-registration into its archive without deleting the other examples", () => {
  resetPreRegistrationFixtures();
  expect(preRegistrationRows("4").some((row) => row.id === 1)).toBe(true);
  recordPreRegistrationOutcome(1, "6", "مدارک نمونه بررسی شد");
  expect(preRegistrationRows("4").some((row) => row.id === 1)).toBe(false);
  expect(preRegistrationRows("6").map((row) => row.id)).toEqual([1, 5, 9]);
  expect(getPreRegistrationSample(1).outcome).toBe("مدارک نمونه بررسی شد");
  resetPreRegistrationFixtures();
});
