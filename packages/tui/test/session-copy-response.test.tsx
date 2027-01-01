import { expect, spyOn, test } from "bun:test"
import { ClipboardTarget } from "@opentui/core"
import type { SessionMessageInfo } from "@opencode/client"
import { createAppFixture } from "./fixture/app"
import { directory, json } from "./fixture/tui-client"

const location = { directory, project: { id: "project", directory, canonical: directory } }
const session = {
  id: "ses_copy_response",
  title: "Copy response fixture",
  projectID: "project",
  location: { directory },
  agent: "build",
  model: { providerID: "demo", id: "model" },
  cost: 0,
  tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
  time: { created: 0, updated: 0 },
}
const first = "**First** reply"
const second = "Second reply"
const messages = [
  { type: "user", id: "msg_u1", text: "First prompt", time: { created: 1 } },
  {
    type: "assistant",
    id: "msg_a1",
    agent: "build",
    model: { providerID: "demo", id: "model" },
    finish: "stop",
    time: { created: 2, completed: 3 },
    content: [{ type: "text", text: first }],
  },
  { type: "user", id: "msg_u2", text: "Second prompt", time: { created: 4 } },
  {
    type: "assistant",
    id: "msg_a2",
    agent: "build",
    model: { providerID: "demo", id: "model" },
    finish: "stop",
    time: { created: 5, completed: 6 },
    content: [{ type: "text", text: second }],
  },
] as SessionMessageInfo[]

function render() {
  return createAppFixture({
    width: 100,
    height: 40,
    args: { sessionID: session.id },
    config: { animations: false, tabs: { mode: "off" } },
    fetch: async (url) => {
      if (url.pathname === "/api/location") return json(location)
      if (url.pathname === "/api/session") return json({ data: [session], cursor: {} })
      if (url.pathname === `/api/session/${session.id}`) return json({ data: session })
      if (url.pathname === `/api/session/${session.id}/message`) return json({ data: messages.toReversed(), cursor: {} })
      if (url.pathname === `/api/session/${session.id}/inbox`) return json({ data: [] })
      if (url.pathname === "/api/agent")
        return json({ location, data: [{ id: "build", mode: "primary", hidden: false, permissions: [] }] })
      if (url.pathname === "/api/provider") return json({ location, data: [{ id: "demo", name: "Demo" }] })
      if (url.pathname === "/api/model")
        return json({ location, data: [{ id: "model", providerID: "demo", name: "Model", variants: [] }] })
      return undefined
    },
  })
}

test("every completed reply offers a Copy response button that copies its raw markdown", async () => {
  await using app = await render()
  await app.ready
  await app.waitForFrame((frame) => frame.includes("First reply") && frame.includes(second))
  await app.waitForVisualIdle({ quietFrames: 3 })
  const copy = spyOn(app.renderer, "copyToClipboardOSC52").mockReturnValue(true)
  try {
    const rows = app.captureCharFrame().split("\n")
    const hits = rows.flatMap((row, y) => {
      const x = row.indexOf("Copy response")
      return x === -1 ? [] : [{ x, y }]
    })
    expect(hits).toHaveLength(2)
    const hit = hits[1]!
    await app.mockMouse.click(hit.x + 2, hit.y)
    await app.waitForFrame((frame) => frame.includes("Message copied to clipboard!"))
    expect(copy.mock.calls).toEqual([[second, ClipboardTarget.Clipboard]])
  } finally {
    copy.mockRestore()
  }
})
