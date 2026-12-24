import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import { Calendar } from "./calendar"

describe("Calendar", () => {
  it("preserves local dates around midnight and matches whole days", () => {
    const html = renderToStaticMarkup(
      <Calendar
        mode="multiple"
        locale="en-US"
        selected={[new Date(2024, 1, 1, 0, 1), new Date(2024, 1, 29, 23, 59)]}
        disabled={[
          { before: new Date(2024, 1, 1, 12) },
          { from: new Date(2024, 1, 4, 9), to: new Date(2024, 1, 5, 18) },
          { after: new Date(2024, 1, 29, 6) },
        ]}
      />
    )
    for (const date of ["2024-02-01", "2024-02-29"]) {
      assert.match(html, new RegExp(`data-value="${date}"[^>]*data-selected`))
      assert.doesNotMatch(
        html,
        new RegExp(`data-value="${date}"[^>]*data-disabled`)
      )
    }
    for (const date of [
      "2024-01-31",
      "2024-02-04",
      "2024-02-05",
      "2024-03-01",
    ]) {
      assert.match(html, new RegExp(`data-value="${date}"[^>]*data-disabled`))
    }
  })

  it("renders locale week numbers across a year boundary with hidden outside days", () => {
    const html = renderToStaticMarkup(
      <Calendar
        locale={{
          code: "en-GB",
          options: { weekStartsOn: 1, firstWeekContainsDate: 4 },
        }}
        defaultMonth={new Date(2021, 0)}
        showOutsideDays={false}
        showWeekNumber
        fixedWeeks
      />
    )
    const weeks = [...html.matchAll(/<th scope="row"[^>]*>(\d+)<\/th>/g)]
    assert.deepEqual(
      weeks.map((match) => Number(match[1])),
      [53, 1, 2, 3, 4, 5]
    )
    assert.doesNotMatch(html, /data-outside=/)
    assert.match(html, /aria-readonly="true"/)
  })
})
