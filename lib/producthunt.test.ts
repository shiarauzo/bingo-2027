import { describe, expect, it } from "vitest";
import {
  PH_BADGE_ALT,
  PH_BADGE_HEIGHT,
  PH_BADGE_SRC,
  PH_BADGE_WIDTH,
  PH_POST_URL,
} from "./producthunt";

describe("product hunt badge", () => {
  it("uses the official featured embed", () => {
    expect(PH_POST_URL).toBe(
      "https://www.producthunt.com/posts/bingo-2027?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-bingo-2027",
    );
    expect(PH_BADGE_SRC).toBe(
      "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1389697&theme=light",
    );
    expect(PH_BADGE_ALT).toBe(
      "Bingo 2027 - Your 2027 on a bingo board | Product Hunt",
    );
    expect(PH_BADGE_WIDTH).toBe(250);
    expect(PH_BADGE_HEIGHT).toBe(54);
  });
});
