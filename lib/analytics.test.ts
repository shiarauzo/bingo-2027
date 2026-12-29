import { describe, expect, it } from "vitest";
import { publicUrl } from "./public-url";

describe("publicUrl", () => {
  it("drops hash payloads and packed board query params", () => {
    expect(
      publicUrl("https://bingo-2027-seven.vercel.app/crear#b=secret"),
    ).toBe("https://bingo-2027-seven.vercel.app/crear");
    expect(
      publicUrl("https://bingo-2027-seven.vercel.app/?b=packed&ref=producthunt"),
    ).toBe("https://bingo-2027-seven.vercel.app/?ref=producthunt");
  });

  it("keeps ref and UTM", () => {
    expect(
      publicUrl(
        "https://example.com/crear?ref=producthunt&utm_source=ph&utm_campaign=launch",
      ),
    ).toBe(
      "https://example.com/crear?ref=producthunt&utm_source=ph&utm_campaign=launch",
    );
  });
});
