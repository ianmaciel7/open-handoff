# Open Handoff plugins

One skill, `open-handoff`, and a plugin for each agent app that carries it. Every plugin runs the same local
Open Handoff daemon: one artifact server and one page frame (the Shell at `http://127.0.0.1:<port>/a/<id>`) for
every type, with each type's own editor and comments inside. `/open-handoff slides …` makes a deck,
`/open-handoff design …` a design canvas, `/open-handoff whiteboard …` a board, `/open-handoff sheets …` a spreadsheet, `/open-handoff data …` a dashboard, `/open-handoff docs …` a doc, `/open-handoff motion …` an animated film, `/open-handoff page …` a free HTML page (a tool, mini game or explainer).

A dashboard request can refer to a chart point, part of a paragraph or a range of cells. Use the type's `context`
and `show` actions to inspect the selection and bring a chart into view. See [Data](../docs/types/data.md) for the
arguments and [the agent guide](../docs/agent-guide.md) for handling requests across plugins.

| Folder | For | Gives the agent | Comments sent from the page reach the agent |
|---|---|---|---|
| [`claude-code/`](claude-code/README.md) | Claude Code (CLI, desktop, IDE) | MCP tools, skill, hooks, monitor, a [read-only preview in the desktop app](claude-code/README.md#claude-code-sessions-in-the-desktop-app) with MCP Apps | at session start, with the person's next message, at the end of a turn (the turn goes on), and while the session idles (in the terminal a monitor, once the session has used the skill; in the desktop app a background hook, once it owns or used an artifact); where neither listens, the page asks the person to send the session a message |
| [Local MCP server](claude-code/README.md#claude-desktop) | Claude Desktop chat | MCP tools and a read-only preview with `ShowArtifact` | comment in the browser, then press **Send comments** on the card or ask Claude to read the thread with `ArtifactComments` |
| [`codex/`](codex/README.md) | Codex (CLI, app) and ChatGPT desktop | MCP tools, skill, hooks, a [read-only preview in Codex Desktop](codex/README.md#the-card-in-the-conversation) with MCP Apps | at session start, with the next message, at the end of a turn; an idle thread gets a message queued with `codex queue` |
| [`cursor/`](cursor/README.md) | Cursor (editor) | MCP tools, skill, hooks | at session start, after each tool call, and at the end of a turn as a follow-up message |
| [`copilot/`](copilot/README.md) | GitHub Copilot CLI, VS Code agent mode (Copilot harness) | MCP tools, skill, hooks | at session start, with the next message (CLI), at the end of a turn |
| [`copilot/`](copilot/README.md#github-copilot-desktop-app) | GitHub Copilot desktop app (local sessions with MCP Apps) | MCP tools and a read-only preview in chat with `ShowArtifact` | open the full page to comment, then press **Send comments** on the card or ask Copilot to read the thread with `ArtifactComments` |
| [`antigravity/`](antigravity/README.md) | Google Antigravity (`agy` CLI, app) | MCP tools, skill, hooks, a new conversation started from an artifact's page with the model you pick (while the app is running) | at session start, before each model call, at the end of a turn (the turn goes on); an idle conversation is started with `agentapi send-message` |
| [`grok/`](grok/README.md) | Grok Build (`grok` CLI and terminal UI) | MCP tools, skill, hooks | after each tool call, and at the end of a turn (the turn goes on); an idle session gets them on its next turn |
| [`zcode/`](zcode/README.md) | ZCode | MCP tools, skill, hooks, extension | at session start, with the person's next message, at the end of a turn (the turn goes on), and while the session idles (the extension starts a turn the moment they are sent) |
| [`devin/`](devin/README.md) | Devin (the `devin` CLI, Devin Desktop's local agent) | MCP tools, skill, hooks | at session start, with the person's next message, at the end of a turn (the turn goes on) |
| [`workbuddy/`](workbuddy/README.md) | WorkBuddy (WorkBuddy AI desktop app) | MCP tools, skill (at the plugin's root), hooks | with the person's next message, at the start of a turn, and at the end of a turn (the turn goes on); an idle task gets them on its next turn |
| [`kimi/`](kimi/README.md) | Kimi Work (Moonshot AI's desktop app, macOS) | MCP tools, skill (at the plugin's root), hooks | at session start, with the person's next message, and at the end of a turn (the turn goes on, once per turn); an idle chat gets them on its next turn |
| [`minimax/`](minimax/README.md) | MiniMax Code (MiniMax's desktop agent app) | MCP tools, skill, hooks, through a launcher that runs the computer's runtime (downloading it the first time) | at session start, with the person's next message, and at the end of a turn (the turn goes on); an idle session gets them on its next turn |
| [`trae/`](trae/README.md) | Trae (ByteDance's AI IDE, the international edition) | MCP tools, skill; the hooks go in Trae's own hooks file, which `agents install` writes | when a chat starts, with the person's next message, and at the end of a turn (the turn goes on); an idle chat gets them on its next turn |
| [`doubao/`](doubao/README.md) | Doubao Work (豆包工作), in its local-computer tasks | skill, the command line (a launcher that downloads the runtime the first time) | when the person tells the agent to check them (「看评论」), or in the result of its next call: no hooks, and Doubao Work cannot be woken |
| [`grok-bot/`](grok-bot/README.md) | Grok Bot (xAI's app whose Bots work on a cloud computer), on the person's own computer | skill, the command line (npx, run there through Grok Bot's access to that computer) | when the person tells the Bot to check them ("check the comments"), or in the result of its next call: no hooks, and nothing can start a Bot's turn |
| [`orca/`](orca/README.md) | Orca (the agents in its terminals, on the computer its desktop runs on; a paired Orca server uses the Open Handoff installed there, see [Remote Orca servers](orca/README.md#remote-orca-servers-ssh-and-wsl)) | pages as tabs in Orca's browser, a sidebar panel, a status bar item; for agents with no plugin of their own, an MCP server you add in Orca's settings | through each agent's own plugin; when the agent is done (idle), the plugin also types one fixed line into its terminal so the turn starts (a worker on `harness-kit` that answers `held`) |
| [`dsh/`](dsh/README.md) | DeepSeek Harness | native tools, the Open Handoff sidebar page, comment cards, `/open-handoff`, a new session started from an artifact's page with the model and reasoning effort you pick | right away: a new turn when the session idles, added to the running turn otherwise (a full adapter, L3) |
| [`pi/`](pi/README.md) | Pi (`pi` CLI) | native tools, skill, system prompt section, `/open-handoff` | right away: the owner's words as a user message (a new turn when Pi is idle, steered into the running turn otherwise), anyone else's as a custom message the model reads (a full adapter, L3) |
| [`omp/`](omp/README.md) | OMP (`omp` CLI) | native tools, skill, system prompt, `/open-handoff` | right away: the owner's words as a user message (a new turn when OMP is idle, steered into the running turn otherwise), anyone else's as a custom message the model reads (a full adapter, L3) |
| [`opencode/`](opencode/README.md) | OpenCode 2 (the `opencode` command line, OpenCode Desktop's included) | native tools, skill, system prompt section, `/open-handoff`, a new session started from an artifact's page with the model you pick, pages in the [session's side browser](opencode/README.md#opencode-desktop) on Desktop 2.6.4+ | right away: the owner's words as a user message (a new turn when the session is idle, steered into the running turn otherwise), anyone else's and system messages as a synthetic message labelled "Open Handoff" that the model reads, which wakes an idle session too (a full adapter, L3) |
| [`hermes/`](hermes/README.md) | Hermes Agent (CLI and gateway) | native tools, skill | in the gateway, right away: the owner's words as a new turn of the session that owns the artifact; anyone else's wait for its next turn, where the model reads them as data (a full adapter over `open-handoff harness --stdio`, L3) |
| [`chatgpt/`](chatgpt/README.md) | ChatGPT on the web | MCP tools over HTTPS, a preview card | in the next tool result, or when the person presses **Send comments** on the card |
| [`gemini/`](gemini/README.md) | The Gemini app (macOS), as a local MCP server | MCP tools, through a launcher that runs the computer's runtime (`mcp.sh`, the command its connector runs) | when the person tells Gemini to check them ("check the comments") in any of its chats, or in the result of its next call: no hooks, and nothing can start a Gemini turn |

On a site, the **Share** setting lets editors send comments to the owner's agent. A Page keeps a saved comment
if sending fails. An accepted request can still be waiting for the agent to pick it up.
Numbered pins show a hollow dot while the agent request waits and a filled one once the agent receives it.
Closing the card on a design canvas after sending leaves that request on its original thread.

Whatever the app, comments also come back in the `messages` of any Open Handoff tool result, and an agent can
wait for them (`ArtifactComments {action: "wait"}`). In a session whose plugin hooks run, a command line call leaves them
to the hooks, unless it reads comments: a script the agent runs would drop them with the rest of its output.
A full thread ID and its unique prefix identify the same discussion across adapters; for a request the person typed in the Ask pane (`Request: ask_…`) or in an editor's own Ask field (`Request: <id>`), `ArtifactComments {action: "reply", url, thread_id: "<the request's ID>", text}` (or the turn's final response, in apps with a `Stop` hook) puts the agent's reply under it in the Ask pane. An Ask-pane request may also name images the person added in the pane, one path a line under the artifact's `_agent/attachments/`, for the agent to open with its own tools.

While the owner session works on the artifact, the page says which one: in Antigravity, Codex and Claude Code (their
profiles' `sessionInfo`), the Shell's bar, the Ask pane and the comment thread being worked on show the session's title
in its app, its model and its reasoning effort, read from the app's own records on this computer and shown only to the
owner there; elsewhere they name the app. In a doc, the agent's caret waits at the thread's text, with its name, until
it writes.

Comments go to the session that owns the artifact. One the person made on the home page or opened from a folder has
no owner session: what is sent from it waits, and goes once to the session that becomes its owner, by `adopt`, by
writing it through the tools, or because the person picked that session in the page's Ask pane (under its message box it lists the
sessions online now, and offers a new session in each connected app that can start one, and in an app the daemon
starts through its own command line: Antigravity, while it is running, and each agent of Paseo and Orca, while they
run (**Paseo · Claude**, **Orca · Cursor**, with the models and efforts that app lists); under **Recent sessions** it also lists the
conversations of such an app that the daemon heard from in the last day and can wake, Antigravity's among them; what
is in the box goes with the artifact;
with neither, it offers a prompt to paste into a session; an empty artifact is handed over the same way on its own
page too, with what the person says it should be; once a session has it, the same picker beside **Send** starts on
that session and lets the person move the artifact to another one or to a new session; a comment offers the same
choice where it names the agent it goes to, and moves the artifact when it is sent). A comment that names the agent with `@` is sent
the same way as **Send to agent**. Docs follow-ups submitted with that box checked reach the same owner session.
A comment posted without sending it stays on the page and reaches no session. Ask for it in the conversation ("check the
comments") and the agent can read it, answer in its thread and resolve it all the same, with `asked_in: "chat"` on the call.

For an empty artifact handed to a local session, the Ask history shows the person’s brief. The agent gets the brief
followed by the instructions for taking over the artifact.

`/open-handoff new-template` (or asking for an Open Handoff template in plain words) asks the agent to make a
template from the person's sentence, with the skill's `reference/new-template.md` ([Templates: make, share and
install](../docs/templates.md)): a type with no page, whose artifacts are of a built-in type, from `types new <id>
--base <type>`, `types from <artifact> --as-template --id <id>` or `types from-skill <folder> --base <type> --id <id>`,
checked with `types check <id> --for-share`. `/open-handoff new-type` asks for a type with a page of its own, with
`reference/new-type.md` and the `open-handoff types new | check | from | list | pack` commands ([Making your own
artifact types](../docs/custom-types.md)); `types from` takes a page artifact or a page saved from claude.ai (a folder
or `.html`). `types pack` writes `<id>-<version>.zip`; `types install` takes a `.zip` (or a `.oatype` from before
0.34), a folder, an `https://` address, a GitHub repository or folder (`<owner>/<repo>[/<path>][#<ref>]`, or its
`github.com` address, read at its newest commit) or a site's type page. `types enable`, `types disable`, `types trust`, `types untrust`, `types install` (for third-party packages, folders, GitHub repositories, non-official marketplaces or site type pages), `types update`, `types uninstall`, `types publish`, `types unpublish`,
`publish --with-type`, `marketplace add | update | remove` and `unrestrict` (lifting the limits of a page made with someone else's template) require full access in an agent session
(official marketplace templates `<slug>@open-handoff` can be searched and installed automatically on request via `quickstart` / `publish` or `types install <slug>@open-handoff --yes`, provided the official marketplace is configured and allowed by `allowedMarketplaces`; `types publish` puts a type of this computer in a site's catalog, so artifacts of it publish there; `types install
https://<site>/t/<id>` installs one from its page on a site, through that site's remote when there is one;
`marketplace add` adds a list of types someone keeps, whose entries `types search` finds and `types install
<slug>@<marketplace>` installs: [Marketplaces](../docs/custom-types.md#marketplaces)).

On the home page, a template's start form makes the artifact and hands it to the agent the person picks (**Hand to**): an
open session, a new one, or the app opened with the message typed in (Claude Desktop, Claude Code in a terminal, Codex).
In the app's side panel it posts the message into the conversation (**Start in this conversation**). The form also shows
the prompt it makes of what the person filled in (**Copy prompt**), and a template's details have **Ask your agent**, a
prompt with the template and the language only. Either names a marketplace's
template by its address `open-handoff://type/<slug>@<marketplace>`. The agent creates with that exact `type_url`.
For a missing template it gets `type_missing` with `current.install_url`, the home page link where the person installs
it. The prompt also says the language of the artifact and reply. With **Auto**, the agent follows the
person's known preferences or conversation and asks if unsure. See [Using a template](../docs/templates.md#use-it).

An agent on a site's MCP lists and makes artifacts of the types published there, never publishes or changes one.
`open-handoff import <zip>` brings an artifact's archive in from
another computer. It can also open a Motion **Code** ZIP as an editable film, keeping the time ranges of
shared excerpts without granting access to the original folders. When acting on Motion comments, check the active cut
and the row named in the timeline. `open-handoff import <copy link>` (or `Artifact {action: "import", source: "<copy link>"}`,
an action of kind `write` that needs `create`) makes a local copy of an artifact shared to the web from its copy link
(`https://artifacts.example.com/a/<id>/copy`), or of a design canvas, slide deck, design system or page shared publicly on
claude.ai from its link (`https://claude.ai/artifact/<id>`), as a design, slides, design-system or page artifact (a
Claude doc, sheet, whiteboard or dashboard is refused, with how to bring it over instead); a site's MCP does not make
copies.
The local library's [Agent permissions](../docs/settings.md#agent-permissions) apply across apps. In protected mode
agents can check status and open Share. A site you authorize individually also allows live publishing and withdrawal.
An artifact published to a site keeps a [local copy](../docs/connecting-agents.md#the-copy-on-your-computer): `Artifact
{action: "sync", url, answers?, mode?}` (kind `write`) and `open-handoff sync [<id>]` bring it and the site together,
in every mode, since the person published it there; `open-handoff pull <link>` makes the copy on a second computer. The
address of an artifact somebody else shared with the person on a site makes a copy too (`pull`, or `import`): one that
syncs when they may edit it there, else an artifact of their own.
In sharing mode agents can manage network invitations (`Artifact {action: "share", url, lan: true, role: "viewer"}` or
`lan: false` to stop), artifact and folder shares and updates. Full access adds CLI administration, site management,
`folder follow <id> auto`, executable installs and explicitly sending live rows. Only the person changes delegation
or issues [HTTPS owner sign-in codes](../docs/settings.md#open-your-library-over-https).

The daemon supplies the current mode in its instructions. A portable skill checks `open-handoff config get agentAccess`.
A session with cached instructions or schemas may need to reconnect. Keep invitations private. Deleting an artifact leaves
its shared link live (`web_share`). For `scope_missing` reconnect the site and have the person approve sign-in. For
`upgrade_required` give them the address in the error.

When `Artifact {action: "quickstart", intent}` returns a catalog without a create call, pick a line and call again
with its id as `type`. Tied exact matches appear first in their group. If `note` counts omitted types, including
templates beside a built-in match, `Artifact {action: "list", scope: "types"}` shows the full list. Marketplace
suggestions (`available` and `official_templates`) appear only when no installed type matches exactly, with an
explicitly named entry first; passing an uninstalled official template name or `<slug>@open-handoff` to `quickstart`
or `publish` searches and installs it from the official marketplace automatically.

The `Artifact` tool lists folders (`list` with `scope:
"folders"`) and files one artifact (`move {url, library_folder, from?}`) on this computer and on a site; on a site a
move that changes who can open the artifact is refused and left to the person's **Move to**.
On a site's MCP, creating without `library_folder` uses the [default folder](../docs/library.md#folders-on-a-site)
the person saved on the site, including its sharing. An explicit `"top"` keeps a new artifact at the top level.
`list {type: "design-system"}` and quickstart's `related` put the [default design system](../docs/library.md#a-default-design-system)
first, marked `default` (`folder`, `you` or `site`), for the `library_folder` named; `list {scope: "folders"}` gives a
folder's `design_system`. Choosing one is the person's, in the library.

A page that asks a model (`use("sample")`) can be answered by an agent app with its own model and plan, once the
person picks that app in the consent dialog. The daemon reaches each app by the best way it has
([Answering pages' model calls](../docs/integrating/sampling.md#other-ways-your-app-can-answer)):

| App | Answers by | Notes |
|---|---|---|
| Pi | its adapter (`sample.create`) | the session's model, with images when that model reads them; streaming, page tools, cancel |
| OMP | its adapter (`sample.create`) | the tiers from your `smol` / `default` / `slow` roles, images when the session's model reads them; streaming, page tools, cancel |
| DeepSeek Harness | its adapter (`sample.create`) | its default model (the session's for "the model you use"), text only; streaming, page tools, cancel |
| Hermes Agent | its adapter (`sample.create`, through `open-handoff harness --stdio`) | your active Hermes model (`ctx.llm`), text only; the answer arrives in one piece, page tools are described in text, a request cannot be stopped; a model the page names only with `llm.model_override` granted |
| OpenCode | its adapter (`sample.create`, through OpenCode's `generate.text`) | OpenCode's default model (the session's for "the model you use"), text only; the round's system text and turns go as one message, the answer arrives in one piece, page tools are described in text, cancel; the output cap is not enforced and no token counts come back |
| Claude Code, GitHub Copilot CLI | its command line (`generate` in the shipped profile, run with no tools) | listed only when `claude` / `copilot` is found on this computer |
| Codex, Cursor | its command line (`generate`, run read-only) | listed only when `codex` / `cursor-agent` is found; the dialog says the command line can still read files while it writes |
| any MCP client that declares `sampling` | MCP sampling (`sampling/createMessage`) | the answer arrives in one piece; through `open-handoff mcp` or HTTP MCP |
| Antigravity, ZCode, Devin, Grok Build, WorkBuddy, Kimi Work, MiniMax Code, Trae, ChatGPT | MCP sampling only, if their MCP client declares it | no adapter that declares `caps.sample` and no `generate` in their profiles |
| Doubao Work, Grok Bot | none | their agents run the command line: no MCP client, no adapter and no `generate` in their profiles |

How far each row was checked: the adapters' rows (Pi, OMP, DeepSeek Harness, Hermes Agent, OpenCode) are what their
code and tests show, against the kit's fake daemon with the app's model call faked; of the apps, only OpenCode was run
for it (2.5.1, a page's call through the daemon answered by a scripted local model, `e2e/opencode.test.mjs`). Each
command-line entry was checked against one captured run of that app's command line. MCP sampling was tested with a
fake MCP client only.

An app whose adapter later declares `caps.sample` answers by it instead of its command line.
`open-handoff doctor --harness <name>` says which way an app answers by, or why it cannot.

A page can also call tools of MCP servers (`use("mcp")`): the connectors set up on this computer, or, as
`host:<name>`, a server an agent app lends through its adapter (Harness API feature `mcp.proxy`,
[Lending your app's connectors to pages](../docs/integrating/connectors.md)). None of the plugins here lends its
servers.

Every agent, whichever app it runs in, also gets the `media` action on each artifact of this computer
(`Artifact {action: "call", url, name: "media"}`): speech, transcripts, pictures, music, sound effects and video made by the
sources the person set up in Settings → Models (or with `open-handoff media`), with their keys never in the agent's hands.
A read-only session can list sources without `kind`. All calls with `kind` require `modify`, including transcription.
A tool the agent's app has built in comes first (the apps whose agents make pictures themselves say so in their profiles,
[`agentMedia`](../docs/spec/profile.md#agentmedia)), and the person's source does what that tool cannot, unless the
person wants a kind always from their source. A source can also be one tool of a connector the person binds, for any
kind (a long job such as a video asked after with the one tool its mapping names), a server an app lends
(`host:<name>`) among them, used only while that app is connected
([A tool of a connector](../docs/integrating/media.md#a-tool-of-a-connector)). A file the agent made with a tool of its own goes in with `upload`,
whose optional `provenance` (`{kind, app: true, request?}` for the app's built-in tool, `{kind, source, model?,
request?}` for another) keeps how it was made with the artifact, never a key, and marks it made by the agent's app
(`maker: "app"`), so an editor's Regenerate or Record this line sends that file back to the agent instead of to the
person's source. Each local type's instructions start with what the agent can generate now, one line per kind. No
plugin adds or changes anything for it. Setting a source up, changing or testing it, and which comes first, is the
person's: `open-handoff media` (but `list`) refuses inside an agent's session
([Media](../docs/settings.md#media-sound-pictures-and-video), [the agent's
order](../docs/agent-guide.md#sound-pictures-and-video-media)). A site's remote MCP has no `media` (it answers `unsupported`): an
agent makes media for a published artifact on the computer it was published from
([Hosting](../docs/hosting.md#pages-and-editors-that-make-media)).

For an existing local doc, agents check `send_targets` in `Artifact {action: "read", url}` before looking for another tool.
This lists compatible WeChat, Feishu, Google Docs, blog and custom targets ([Sending a doc](../docs/send.md), [for
agents](../docs/agent-guide.md#sending-a-doc-to-another-service-send)). `Artifact {action: "call", url, name: "send", args: {}}`
lists the fields. Passing the target's `to` in `args` sends the doc. At any access level, agents can save WeChat
drafts without publishing. Other targets require **Let agents send here**, `sharing` or `full` access. Otherwise
`not_granted` explains how to open the Export page, where the person can enable the switch. Only the person can set up
targets, manage keys and permissions, and sign in. In an agent session, `open-handoff send targets` allows only
`list`. This works the same across plugins. A site's remote MCP answers `unsupported` to `send`.

Pages open in the app itself when its adapter can show them. DeepSeek Harness can do this, as can OpenCode
Desktop 2.6.4+ with plugin approval and the side browser enabled for a local session. Other agents open `view_url`
in the agent app's built-in browser (Codex, Cursor, Claude, Antigravity, VS Code, Kimi Work through its `InAppBrowser`
tool) or in WorkBuddy's preview panel. The daemon opens the computer's browser when
the agent asks it to (`Artifact {action: "open"}`) and has no browser of its own, or when the app's adapter
cannot show a page its profile sends to the browser (`open: "browser"`). This covers OpenCode sessions in the
command line, terminal UI or an unsupported window. When the person has turned on "Open agents' artifacts in this app" in Open
Artifact Desktop (off by default), that browser step goes to the app instead (`opened_in: "desktop"`). Where the
daemon cannot open a browser (no screen, as on a Remote Orca Server) and Orca's command line is there, the page becomes
a tab in the Orca workspace that holds the agent's folder, on the Orca desktop paired with it (`opened_in: "orca"`).
So does a page of an agent in a terminal of an Orca server that has a screen (`orca status` says which Orca it is).
`OPEN_HANDOFF_BROWSER=orca` asks for that for every agent, `OPEN_HANDOFF_BROWSER=none` turns all automatic
opening off (the launcher's `open <url> --browser` then opens nothing either, and answers `opened: false` with the
link), and `OPEN_HANDOFF_ORCA` names Orca's command line (or `off`).

Comments for an idle agent in one of Orca's terminals start its turn: the daemon types one fixed line into the terminal
once Orca says the agent is done (`orca worktree ps`, then `orca terminal send`), instead of the profile's nudge. An
agent in one of Orca's chats gets the line as a message (`orca agent send`). The Orca plugin tells the daemon which
terminal an agent is in and what the person set in Orca; with no plugin (a Remote Orca Server), the agent's hooks name its
terminal or chat (`ORCA_PANE_KEY`, `ORCA_AGENT_SESSION_ID`); Claude Code is left to its monitor, which a session has once it has used the skill.
`orca.wakeIdleAgents` (`auto`: in chats, and in terminals where the Orca plugin runs, Orca is a server or the computer has no screen; `on`; `off`) and `orca.wakeLine`
are the person's settings ([Settings](../docs/settings.md#your-file)).

On a Gemini model (Antigravity), design work pairs well with Google's `gemini-frontend-design` skill. No plugin
here ships it: [the Antigravity guide](antigravity/README.md#recommended-with-gemini-models-gemini-frontend-design)
has the link and how to install it.

Building your own agent app rather than using one of these? Read
[Integrating Open Handoff into an agent product](../docs/integrating.md): the same tools, pages in your UI, and
comments into your sessions, on `@openhandoff/harness-kit` or over `open-handoff harness --stdio`.

## Build from source

```bash
npm ci && npm run build            # the Shell, frame-host and the types' editors (dist/, artifact-types/*/scripts/)
node scripts/build-plugins.mjs     # builds the skill, then dist/plugins/<name>/ and the marketplace files
```

`dist/plugins/` is then a marketplace folder for Claude Code (`.claude-plugin/marketplace.json`), Codex
(`.agents/plugins/marketplace.json`), Cursor (`.cursor-plugin/marketplace.json`) and the Copilot CLI
(`.github/plugin/marketplace.json`), for Grok Build (`.grok-plugin/marketplace.json`), and for WorkBuddy
(`.codebuddy-plugin/marketplace.json`, which WorkBuddy reads before `.claude-plugin/`, so it installs `workbuddy/`), with
one installable folder per plugin. Each plugin carries the skill with the daemon vendored in `skills/open-handoff/vendor/`,
but WorkBuddy's and Kimi Work's, which carry it at their root (`SKILL.md`, `scripts/`, `vendor/` beside
`.codebuddy-plugin/` or `kimi.plugin.json`): WorkBuddy loads every `SKILL.md` under a plugin's `skills/`, nested ones
too, which would make the type skills in the skill's `vendor/artifact-types/` skills of the plugin, and at the root it
loads `SKILL.md` alone; Kimi Work takes the root `SKILL.md` as a plugin's only skill when its manifest names no
`skills`. A plugin that gives its app the tools has a short `SKILL.md`
([The skill, in steps too](#when-a-session-gets-the-tools)). `dist/plugins/kimi/` is in no marketplace file: Kimi Work registers a plugin folder in its Personal plugins
instead.

`node scripts/build-plugins.mjs --only codex` builds one; `--no-skill` reuses the built skill.

The [Copilot plugin](copilot/README.md#what-it-adds) uses the Agent Plugins 1.0.0 layout. In `dist/plugins/copilot/`,
`plugin.json` and `mcp.json` sit at the root. Copilot loads its hooks from `com.github.copilot/hooks/hooks.json`.

`dsh/` is different: it is an npm workspace package (`dsh-open-handoff`) with its own build, `node plugins/dsh/scripts/build.mjs`
(run by `npm run build`), which writes `lib/` and vendors the daemon into `vendor/`. DeepSeek Harness installs it from
that folder; `build-plugins.mjs` leaves it alone.

`pi/` and `omp/` are npm packages too (`pi-open-handoff`, `omp-open-handoff`), staged by `scripts/build-npm.mjs`;
both are loaded as TypeScript as they are. OMP scans the `skills/` folder of an installed extension package, so
`omp-open-handoff` carries the skill there (rendered for OMP; an installed copy rewrites it with the installed types once its
daemon answers). OMP 19.2.1's marketplace installer refuses npm sources, so there is no OMP catalog in `dist/plugins`:
install `omp-open-handoff` from npm directly (`omp plugin install npm:omp-open-handoff`).

`opencode/` is an npm package as well (`opencode-open-handoff`), staged by `scripts/build-npm.mjs` the same way:
OpenCode 2 runs its TypeScript as it is, under the Bun built into its own executable, and fetches it from npm itself
(`opencode plugin add opencode-open-handoff@<version>`), so it has no catalog in `dist/plugins` either. It carries no
skill folder: it renders the skill for OpenCode into `~/.agents/open-handoff/skills/opencode/` and offers it to
OpenCode as `open-handoff`. Desktop 2.6.4+ reads `gui/plugin.toml` (the `./gui-experimental` export, contract
1.22) and runs `gui/init.js`. The package includes these files and `gui/locales/{en,zh}.json` as written.
`npm run build -- --only opencode` validates the window plugin files. The three native tools and optional MCP
preview server run independently of the window plugin.

`orca/` is an Orca app plugin, not an agent plugin: `build-plugins.mjs` bundles its worker (`src/main.mjs`, with
`harness-kit`) into `dist/main.mjs`, copies the manifest, the panel (`panel/index.tsx`, which Orca compiles when it loads)
and the icon, and adds no skill. Orca installs it from a repository whose root is that folder, `ianmaciel7/open-handoff`
build there and tags it, with `scripts/publish-orca-repo.mjs`. The worker sends the current agent status after attaching a session if the status changed while the daemon was confirming it.
Its panel tests run under Orca's own runner (`orca plugin test plugins/orca`), and `npm test` runs the worker tests.

`doubao/` (Doubao Work) carries a light skill of its own instead of the skill (`LIGHT_SKILL` in
`scripts/plugin-wrappers.mjs`): `skills/open-handoff/SKILL.md` rendered for the `doubao` harness with the front matter
Doubao Work takes, the skill's `reference/`, and `scripts/open-handoff.mjs`, the launcher bundled from
`plugins/doubao/src/` with esbuild (about 90 KB, no dependencies). Its `src/` and `README.md` stay out.
`build-plugins.mjs` writes `dist/plugins/doubao/` and zips it as `dist/plugins/open-handoff-doubao.zip`, and fails when
the ZIP breaks one of Doubao Work's rules (`packages/daemon/src/doubao-package.ts`: at most 16 MB, 1024 entries and 2 MB
a file; `plugin.json`'s name and `com.doubao` texts; a 512×512 icon; each SKILL.md's `name` and a `description` of at
most 300 characters; no hooks, no `com.doubao/cli.json`, no MCP server that is not remote HTTPS). The skill carries the
same plugin in `vendor/agent-plugins/doubao/`, whole, for `agents prepare doubao`. It goes to no repository: each
release's Publish to npm run attaches the ZIP to the GitHub release, after npm has the version its launcher downloads.

`grok-bot/` (Grok Bot) is a `LIGHT_SKILL` plugin with no launcher: `SKILL.md` is rendered for the `grok-bot` harness, whose
profile's [`cli`](../docs/spec/profile.md#cli) is the npx command line the Bot runs on the person's computer, and
`reference/` is the skill's. `build-plugins.mjs` writes `dist/plugins/grok-bot/` and `dist/plugins/open-handoff-grok-bot.zip`,
and fails when the ZIP is not one to give a Bot (`packages/daemon/src/grok-bot-package.ts`: the limits of Grok Bot's plugin
ZIPs, 64 MB, 5000 entries and no links; `plugin.json` and the skill naming the same version; a `description` of at most 1024
characters). The skill carries the same plugin in `vendor/agent-plugins/grok-bot/`, for `agents prepare grok-bot`, and each
release has the ZIP, attached after npm has the version its command line names.

`minimax/` (MiniMax Code) is a `LIGHT_SKILL` plugin too, since MiniMax Code loads no plugin of more than 1024 files or
64 MiB, nor one whose paths use more than ASCII letters, digits, `.`, `_` and `-`. Its skill is
`skills/open-handoff/SKILL.md` and `reference/` as they are, with `scripts/open-handoff.mjs` the launcher bundled
from `plugins/minimax/src/` and `packages/daemon/src/light-launcher.ts` (the launcher it shares with Doubao Work's);
beside it are MiniMax's own manifest, `.minimax-plugin/plugin.json`, the MCP file `open-handoff.mcp.json`,
`hooks/hooks.json` and `assets/icon.png`. Its `src/` stays out. `build-plugins.mjs` writes `dist/plugins/minimax/` and
fails when it breaks one of the rules MiniMax Code loads a plugin by (`miniMaxPluginProblems` in
`packages/daemon/src/minimax-package.ts`: at most 1024 files, 2048 entries, 16 MiB a file and 64 MiB in all, no links;
portable ASCII paths; the manifest's fields; the MCP file's schema and its `./` arguments inside the plugin; known
hook events, `type: "command"` and a timeout of 1 to 10 seconds; each skill's `name` and `description`), and
`build-skill.mjs` checks the copy the skill carries in `vendor/agent-plugins/minimax/`, which `agents install minimax`
copies whole, the same way. It is in no marketplace file and goes to no repository: it is in `open-handoff-minimax.zip`.

`trae/` (Trae) carries the skill, runtime included, in `skills/open-handoff/`: Trae loads only the skills right in
`skills/`, and has no limit on a plugin's size that we met. Its manifest, `.trae-plugin/plugin.json`, names the MCP file by
its path (`"./.mcp.json"`; Trae does not load a plugin whose servers are written in the manifest) and no hooks, since
Trae takes none from a plugin. The MCP server runs with `--no-workspace` and no `${workspaceFolder}`: Trae does not start
a server that uses it in a window with no folder open. It is in no marketplace file and goes to no repository: it is in
`open-handoff-trae.zip`.

Every agent plugin but the npm ones, Doubao Work's, Grok Bot's, Kimi Work's, MiniMax Code's and Trae's also goes to a repository of its own, whose root is the plugin folder
(`ianmaciel7/open-handoff`, `-codex`, `-copilot`, `-cursor`, `-devin`, `-zcode`, `-hermes`, `-agy` for
Antigravity, `-grok` and `-workbuddy`): each release's Publish to npm run commits `dist/plugins/<name>` there and tags it, with
`node scripts/publish-plugin-repo.mjs --all` (the table of repositories is in that script;
`node scripts/publish-plugin-repo.mjs <name> --dry-run` shows what one would change). For Claude Code, Codex, the
Copilot CLI and WorkBuddy, which install from a marketplace, the script also writes that app's catalog from `plugins/_marketplace/`
at the root with the plugin's source set to `./`, so the repository is a marketplace of its one plugin. The Grok
repository is also what is submitted to the Grok plugin marketplace.

`hermes/` is a Hermes Agent plugin in Python (standard library only) that runs `open-handoff harness --stdio`.
Hermes loads it from `~/.hermes/plugins/open-handoff` as it is: there is nothing to build, and it is copied into
`dist/plugins/hermes/` with the skill like the other folders. It runs the runtime that skill carries
(`skills/open-handoff/scripts/open-handoff.mjs`, with the `node` on the PATH), and the `open-handoff` on the PATH
when the folder has none (a source checkout). In a shared gateway, the plugin keeps session records under each
Hermes profile and reads that profile's Open Handoff settings. See [Multiple profiles in one gateway](hermes/README.md#multiple-profiles-in-one-gateway).

## Use a server instead of this computer

Each plugin can link the daemon to an Open Handoff server, so artifacts are published there. The daemon reads
`OPEN_HANDOFF_REMOTE`, `OPEN_HANDOFF_REMOTE_NAME`, `OPEN_HANDOFF_REMOTE_TOKEN`, `OPEN_HANDOFF_PUBLISH` and
`OPEN_HANDOFF_REMOTE_INSECURE_HTTP` once, when it starts ([README](../docs/connecting-agents.md#set-computers-up-in-advance)).
It takes them from the process that started it, usually a plugin's MCP bridge, and the bridge gets only what its app
gives it: Claude Code and the Copilot CLI pass their own environment on, Codex, Cursor and Grok Build do not (see the table). One
daemon serves every app on the computer, so whichever app starts it first decides its environment; a daemon that is
already running keeps what it started with (`open-handoff daemon stop`, and the next tool call starts it again; or
`open-handoff daemon restart` in your own terminal, which agents' sessions are refused).

`preset.json` in the Open Handoff folder takes the same keys and works for every app, however it was started:

```json
{ "OPEN_HANDOFF_REMOTE": "https://artifacts.example.com", "OPEN_HANDOFF_PUBLISH": "auto" }
```

| Plugin | Point it at a site | Turn on publishing by itself | Verified how |
| --- | --- | --- | --- |
| Claude Code | The plugin's **Open Handoff server** setting (`userConfig.remote`, asked when the plugin is enabled; reaches the daemon as `OPEN_HANDOFF_PLUGIN_REMOTE`, used only when `OPEN_HANDOFF_REMOTE` is unset); or `OPEN_HANDOFF_REMOTE` in the environment `claude` starts in; or `preset.json`. | `OPEN_HANDOFF_PUBLISH=auto` in that environment or `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Claude Code 2.1.318, `claude -p --plugin-dir` with a probe MCP server: a `userConfig` value reaches `.mcp.json`'s `env` (empty when unset) and the shell's variables reach the server. `claude plugin validate` passes. |
| Codex | `preset.json`. Codex starts MCP servers with only `HOME`, `LOGNAME`, `PATH`, `SHELL`, `USER`, `LANG`, `LC_ALL`, `TERM`, `TMPDIR`, `TZ` and the server entry's own `env`, so variables in your shell never reach the plugin's bridge; the plugin format (Agent Plugins 1.0 `mcp.json`) has no install-time setting. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from Codex's source (`codex-rs/rmcp-client/src/utils.rs`, `DEFAULT_ENV_VARS`) and the Agent Plugins `mcp.json` schema. Not run (no Codex here). |
| Cursor | A team admin sets the plugin variable **Open Handoff server** (`OPEN_HANDOFF_SERVER`) in the Cursor dashboard (Plugins, Configure); or `OPEN_HANDOFF_REMOTE` in the environment Cursor starts in (the plugin's `mcp.json` forwards the five variables with `${env:…}`, since Cursor passes no other environment to MCP servers); or `preset.json`. | `OPEN_HANDOFF_PUBLISH=auto` in that environment or `preset.json`; or `open-handoff remote auto on`, or the Share panel. | cursor-agent 2026.11.13, `--plugin-dir` with the plugin's own `plugin.json` and `mcp.json` around a probe server: a variable from the shell arrives; the shell's environment is not inherited otherwise; an unset variable or plugin variable arrives as the literal `${…}`, which the daemon treats as unset. Setting the variable in the team dashboard and the Cursor app itself were not tried. |
| Copilot (CLI, VS Code agent mode) | `OPEN_HANDOFF_REMOTE` in the environment `copilot` starts in, or `preset.json`. No install-time setting in the plugin format. | `OPEN_HANDOFF_PUBLISH=auto` there or in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Copilot CLI 1.0.114, `copilot -p --plugin-dir` with a probe server: the shell's variables reach a plugin's MCP server (GitHub's docs say only `PATH` and a few others are inherited: if a later version follows the docs, use `preset.json`). VS Code agent mode not tried. |
| Antigravity | `preset.json`. No install-time setting in the plugin format, and whether the app passes its environment to a plugin's MCP server is not documented. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Antigravity's plugin and MCP docs read; not run. |
| Devin | `preset.json`. The plugin has no install-time setting, and whether Devin passes its environment to a plugin's MCP server is not documented. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Devin's plugin and MCP docs read; not run. |
| Doubao Work | `preset.json`. The plugin has no setting for it. The launcher passes the environment of Doubao's shell on to the runtime (less Doubao's credentials), but whether Doubao Work lets you add a variable there was not checked. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from the launcher's code; not run. |
| Grok Build | `OPEN_HANDOFF_REMOTE` in the environment `grok` starts in (the plugin's `.mcp.json` forwards the five variables with `${NAME:-}`, since Grok passes no other environment to MCP servers), or `preset.json`. No install-time setting in the plugin format. | `OPEN_HANDOFF_PUBLISH=auto` there or in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Grok Build 2.0.9 with a probe in the installed `.mcp.json`: `${GROK_PLUGIN_ROOT}` and `${NAME:-}` expand (an unset variable arrives empty, which the daemon treats as unset), and no variable it does not name reaches the server. |
| WorkBuddy | The plugin's `remote` setting (`userConfig.remote`, as in the Claude Code plugin; reaches the daemon as `OPEN_HANDOFF_PLUGIN_REMOTE`, used only when `OPEN_HANDOFF_REMOTE` is unset). WorkBuddy showed no place to set it: it is `pluginConfigs["open-handoff@open-handoff"].options.remote` in `~/.workbuddy-ai/settings.json`. Or `preset.json`. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Where the setting is kept was read from WorkBuddy AI 5.12.3's files; a value set there reaching the daemon was not tried. |
| Kimi Work | `preset.json`. Kimi Work has no plugin settings, so the plugin has no `remote` setting. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from Kimi Work 3.2.31's code; not run. |
| MiniMax Code | `preset.json`. The plugin has no settings. MiniMax Code starts its MCP server with its own environment but gives the hooks only a short list of variables (no `OPEN_HANDOFF_*`), and either may start the daemon first. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from MiniMax Code 3.1.24's code; not run. |
| Trae | `preset.json`. The plugin has no settings. | `OPEN_HANDOFF_PUBLISH: "auto"` in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from Trae 3.6.38's code; not run. |
| DeepSeek Harness (`dsh/`) | `OPEN_HANDOFF_REMOTE` in the environment DeepSeek Harness runs in (the plugin starts the daemon with its whole environment), or `preset.json`. | `OPEN_HANDOFF_PUBLISH=auto` there or in `preset.json`; or `open-handoff remote auto on`, or the Share panel. | Read from the plugin's code (`daemonOptions` copies `process.env`). Not run. Its `cordis.patch.yml` config has no server setting: whether DeepSeek Harness shows a plugin's config to the person could not be confirmed. |
| ChatGPT on the web | The environment of `open-handoff chatgpt`, or `preset.json`. | `OPEN_HANDOFF_PUBLISH=auto` there or in `preset.json`; or `open-handoff remote auto on`. | Read from the code (the command starts the daemon with its own environment). Not run. |
| Any agent using the skill | The environment the agent runs `open-handoff` in, or `preset.json`. | `OPEN_HANDOFF_PUBLISH=auto` there or in `preset.json`; or `open-handoff remote auto on`. | Read from the code, as above. Not run. |

An app opened from the Dock or the Start menu does not see variables from your shell profile: use `preset.json` there.
Turning publishing by itself off again, and choosing the default server, are left to the person (`open-handoff remote
auto off`, `open-handoff remote default <name>`, or their newer spellings `config set sharing.autoShare manual` and
`open-handoff site default <name>`, or the Share panel). No agent tool changes them.

### Rolling a preset out to a team

- **Where:** `preset.json` in the Open Handoff folder, `~/.agents/open-handoff/preset.json` on macOS and Linux and
  `%USERPROFILE%\.agents\open-handoff\preset.json` on Windows (or `$OPEN_HANDOFF_HOME/preset.json` when that is
  set; Codex, Cursor and Grok Build do not pass `OPEN_HANDOFF_HOME` to the plugin either, nor MiniMax Code to its hooks, so keep the default folder there). It is
  read when the daemon starts. A management tool can drop it before the person first uses an agent app.
- **Precedence:** what the person set wins (`settings.json`, `remotes.json`, `open-handoff remote …`, the Share
  panel), then the environment, then `preset.json`, then the defaults. A preset adds its site once: a site the person
  removed is not added again, and a token that was used is never sent again. An address, its name and its token
  travel together: a token in `preset.json` is not paired with an address from the environment, nor is
  `OPEN_HANDOFF_REMOTE_INSECURE_HTTP`.
- **Which sites:** `OPEN_HANDOFF_DEFAULT_SITE` (the default site's name, `official` or a site's) sets `sharing.defaultSite` while the
  person has chosen none. `OPEN_HANDOFF_OFFICIAL_SITE=0` (also `false`, `no`, `off`) turns the official site off for
  this computer and the person cannot turn it on; either source of the preset is enough.
- **Signing in:** without a token, the daemon starts a device sign-in that the person approves in the browser (the
  link is in `open-handoff remote status`, the Share panel and the agent's next tool result). This is the safest
  route. A token (`open-handoff-host link-token --user <email>`) signs the computer in with no approval; put it in
  `preset.json` with mode 0600 (owner only: `chmod 600`), not in an environment variable, which other processes of
  the same user can read. The daemon still uses a `preset.json` holding a token that others can read, but says so
  in its log (`daemon.log`).
- **Plain http:** only for this computer and a private network (private addresses, `.local`, `.lan`, `.home.arpa`,
  `.internal`, one-word names, `nip.io`/`sslip.io` names that spell only private addresses); decided by the name,
  never by what it resolves to. `OPEN_HANDOFF_REMOTE_INSECURE_HTTP=1` allows any host and makes the daemon warn
  that the token and the artifacts cross the network unencrypted: do not roll it out for a site on the internet.

## Where artifacts go

A call that names no folder leaves the choice to the daemon. With nothing set, it goes by the app's harness profile
(`policy.artifacts`):

| App | New artifacts go to | To use your Open Handoff folder (`~/OpenHandoff/<project>/<slug>`) |
| --- | --- | --- |
| Claude Code | `<workspace>/artifacts/<slug>` | `claude --add-dir ~/OpenHandoff`, or `permissions.additionalDirectories` in its settings |
| Codex | `<workspace>/artifacts/<slug>` | `codex --add-dir ~/OpenHandoff`, or `sandbox_workspace_write.writable_roots` in `config.toml` |
| GitHub Copilot CLI | `<workspace>/artifacts/<slug>` | `copilot --add-dir ~/OpenHandoff` |
| Cursor | `<workspace>/artifacts/<slug>` | none found for `cursor-agent` short of `--force` |
| Antigravity, ZCode, Devin, Grok Build, WorkBuddy, Kimi Work, MiniMax Code, Trae, DeepSeek Harness, the `orca` MCP server | `<workspace>/artifacts/<slug>` | not measured |
| Doubao Work | `<task folder>/artifacts/<slug>`, the task folder being `~/DoubaoWork/chats/<date>/<slug>` | not measured |
| ChatGPT on the web | `<workspace>/artifacts/<slug>` | keep the workspace: the connector knows its artifacts by that path |
| The Gemini app (`mcp --harness gemini`) | `~/OpenHandoff/artifacts/<slug>`: Gemini starts the server in the temporary folder, which is no project | nothing to set |
| Grok Bot | `~/OpenHandoff/<home folder's name>/<slug>`: its commands start in the home folder; `~/OpenHandoff/<project>/<slug>` when the Bot runs them in a project | nothing to set |
| OpenCode | `~/OpenHandoff/<project>/<slug>` | nothing to set: OpenCode 2 lets its agent write outside the project without asking; if your own `permissions` ask for `external_directory`, add `{ "action": "external_directory", "resource": "~/OpenHandoff/*", "effect": "allow" }` |
| Pi, OMP, Hermes Agent, the skill's command line, an app without a profile | `~/OpenHandoff/<project>/<slug>` | nothing to set |

The person chooses otherwise with `open-handoff config set artifactsLocation home | workspace` (`--local` for one
project, `--project` for the repository's own settings file), and the agent, for one artifact, with `location`. In a
Git checkout the daemon writes `artifacts/.gitignore` when it makes the folder because of an app's default, so the
checkout stays clean. A workspace-confined daemon always uses the workspace. `open-handoff doctor --harness <name>`,
run in the project, says where that app's sessions keep new artifacts and who chose it, and warns when the app was not
told it may write the Open Handoff folder. The whole of it, with what was measured in each app:
[docs/settings.md](../docs/settings.md).

## How a plugin reaches the daemon

- **MCP server:** `node <plugin>/skills/open-handoff/scripts/open-handoff.mjs mcp --harness <name>` (WorkBuddy's
  and Kimi Work's skill is at the plugin's root: `<plugin>/scripts/open-handoff.mjs`), a stdio bridge to the daemon's `/mcp`, which
  it starts when none runs. In MiniMax Code's plugin that `scripts/open-handoff.mjs` is the light launcher, which runs
  the computer's runtime with the same arguments (for the hooks too; a hook never downloads one), and the server is
  started with `--no-workspace` (below).
  The `--harness` it names wins over the session variables of other agent apps (`CLAUDECODE`, `CODEX_THREAD_ID`), which
  an app started from inside another agent's session inherits. The tools and the instructions come with short texts
  ([below](#when-a-session-gets-the-tools)). With `--harness codex` the instructions begin with a still shorter text
  that is whole where Codex cuts them.
- With MCP Apps, [Claude Desktop](claude-code/README.md#claude-desktop) (chat and Claude Code sessions), [Codex Desktop](codex/README.md#the-card-in-the-conversation)
  and the [GitHub Copilot desktop app](copilot/README.md#github-copilot-desktop-app) share a read-only preview card.
  [OpenCode Desktop](opencode/README.md#optional-preview-cards-in-opencode-desktop) adds it alongside the native
  tools when you enable `experimental.mcp_apps` and the plugin's `options.preview`.
  The agent calls `ShowArtifact {url}`. Only the card calls `ArtifactPreview`, for a picture of each page (slides,
  artboards, whiteboard pages, tabs, scenes, or a screen at a time) and for chart data; it takes a new one when the
  artifact changed (in Claude Code sessions, when you press **Refresh**). **Send comments** asks the agent to read the comments when there are any, and shows the message to
  copy where the app takes none. Use **Open in browser** for editing, comments and the full dashboard; in the ChatGPT app, which
  opens no page of this computer from a card, the daemon opens it.
  Clients that do not declare MCP Apps, including CLI sessions without a UI, get neither tool.
- [VS Code local chat](copilot/README.md#vs-code-local-chat), [Grok Build's classic IDE](cursor/README.md#grok-build-3354)
  and [Antigravity](antigravity/README.md) can embed the live editor; an app that keeps the page out but passes the
  card's tool calls on shows the same pictures instead. In Grok Build 3.35.4's Agents Window,
  open `view_url` in a browser.
- **Hooks:** `… open-handoff.mjs hook <event> --harness <name>` registers the session (and its processes, so the MCP
  bridge's calls are tied to it) and prints the messages that wait, in the app's own hook format: Claude Code and
  Codex `hookSpecificOutput.additionalContext` and Stop `decision: "block"`; Cursor `additional_context` and stop
  `followup_message`; Copilot `additionalContext`, `userPromptTransformed` → `modifiedTransformedPrompt`, and
  `agentStop` `decision: "block"`; Antigravity `injectSteps` system messages and Stop `decision: "continue"`; Devin
  Claude Code's shape, with the folder from `DEVIN_PROJECT_DIR` (its hook input names none); Grok Build
  `PostToolUse` `additionalContext` and Stop `decision: "block"` (its SessionStart only registers); WorkBuddy Claude
  Code's shape, with SessionStart's folder from `CODEBUDDY_PROJECT_DIR`, and each hook one shell command string, since
  WorkBuddy runs `command` through the shell and ignores `args`; Kimi Work
  `hookSpecificOutput.additionalContext` and Stop `hookSpecificOutput.permissionDecision: "deny"` with the messages as
  `permissionDecisionReason` (a Stop whose input says `stop_hook_active: true` only registers, since Kimi Work ignores
  its answer), the folder from the input's `cwd`, and each hook one shell command run in the plugin's folder; MiniMax
  Code Claude Code's shape and input, the folder from the input's `cwd`, each hook one command run through the system
  shell once `${MINIMAX_PLUGIN_ROOT}` is filled in from the hook's environment (a read-only copy of the plugin MiniMax
  Code keeps by its content, `<data>/v2/plugin-hook-cache/`), with a timeout of 10 seconds, the longest MiniMax Code
  allows; Trae Claude Code's shape and input too, the folder from the input's `cwd`, each hook one shell command with the
  plugin's full path in `~/.trae/hooks.json` (not in the plugin), and `loop_limit: 10` on `Stop`.
  On Windows, Codex runs each hook's `commandWindows`. Node reads `PLUGIN_ROOT` directly so both PowerShell and
  `cmd.exe` can launch the plugin from the session's working folder.
- **Command line:** Doubao Work's plugin has neither: its agent runs `node "<skill>/scripts/open-handoff.mjs"
  <command> '<json>'`, a launcher that runs a runtime of this computer (downloading the plugin's version the first time)
  with `OPEN_HANDOFF_HARNESS=doubao` and `OPEN_HANDOFF_PLUGIN_DIR` set to the skill folder; its profile says
  `entry: "cli"`. The session comes from `MCP_VM_CONVERSATION_ID`, one per Doubao task. As the MCP bridge and the hooks
  do, the command line never takes a plugin's or a skill's own folder for the workspace (the current folder inside
  `OPEN_HANDOFF_PLUGIN_DIR`, `PLUGIN_ROOT`, `CLAUDE_PLUGIN_ROOT`, `CODEBUDDY_PLUGIN_ROOT`, `CURSOR_PLUGIN_ROOT`, `DEVIN_PLUGIN_ROOT`,
  `GROK_PLUGIN_ROOT`, `KIMI_PLUGIN_ROOT` or `MINIMAX_PLUGIN_ROOT`): what `artifact`, `data` and `comments` make from there goes to the person's Open Handoff folder.
- **`--session-env <VAR>`:** `mcp --session-env ORCA_PANE_KEY` takes the session id from that variable, for an app
  that sets it in every terminal (Orca), so it cannot be a profile's `sessionEnv` without marking the person's own
  commands as an agent's.
- **Shared MCP servers.** Use `--no-workspace` (or `OPEN_HANDOFF_NO_WORKSPACE=1`) when the bridge runs outside the
  sessions' folders, as MiniMax Code and Trae do. Send a [session ID on each request](../docs/integrating.md). Without one,
  a shared process cannot tell conversations apart. If several recent sessions match, new artifacts stay unowned and
  comments wait for handover in the Ask pane or a write by an identified session. Check the returned `root` for the
  folder. Without a known workspace the default is the person's Open Handoff folder.
- **A folder nobody works in.** Some apps start a local MCP server outside any project: the Gemini app in
  `/private/tmp`, and Cursor started the Claude Code plugin's server in `/`. The bridge takes none of these for a
  workspace: the root of a drive (`/`, `C:\`), the temporary folder (`/tmp`, `/var/tmp`, the OS temp folder) and
  Windows' own folder (`C:\Windows`, `System32`, `SysWOW64`). A project inside one still counts. Without a workspace,
  the session the hooks registered decides the folder, or new artifacts go to the person's Open Handoff folder. When the app's profile also gives no way to tell its chats
  apart (`L1`, no `sessionEnv`, no hooks: `gemini`, `chatgpt`, and an unnamed `--harness`), all its chats are one
  session, `<harness>:app`. Its artifacts are `mine` in every chat, and what is sent from their pages waits for that
  session, so any chat reads it.
- **`--events`** (or `OPEN_HANDOFF_EVENTS=1`, Beta): the bridge also speaks MCP revision `2026-07-28` and its Events
  extension, so a client that uses them gets comments and page requests as `artifact.feedback` events
  (`events/poll`, `events/stream`) instead of in tool results. Off by default: without it the bridge answers
  `server/discover` with method not found and the client stays on `initialize`. No shipped plugin turns it on. See
  [docs/integrating/mcp-events.md](../docs/integrating/mcp-events.md).
- **Version:** `… open-handoff.mjs --version` (or `-v`) prints the version of the runtime a plugin carries.
- **Harness profiles** (`packages/daemon/harnesses/<name>.json`) give the page the agent's name ("Ask Claude",
  "Ask Codex", …) and the session variable.

A daemon started with `OPEN_HANDOFF_WORKSPACE_FOLDERS_ONLY=1` (for an app that sandboxes its agents) keeps every
call to the caller's workspace: folders, file paths in arguments and listings; see
[docs/integrating/security.md](../docs/integrating/security.md#a-sandboxed-agent-workspace-folders-only).

### Off in one session

`OPEN_HANDOFF_PLUGIN=off` (or `none`, `0`, `false`) in the environment an agent app is started with keeps its Open
Artifacts plugin out of that session, for an app that runs another agent app and brings Open Handoff itself
([when you run another agent app](../docs/integrating/host-app.md#when-you-run-another-agent-app), with what each app
passes on). `pluginOff` in the kit reads it.

- `open-handoff mcp` answers `initialize`, and `tools/list` with an empty list, and stays up: an MCP server that ends is
  shown as broken. It starts no daemon.
- `open-handoff hook` and `watch` end at once with exit code 0 and print nothing.
- `artifact`, `data`, `comments`, `open` and `wait` answer `plugin_off` when a plugin's own launcher runs them
  (`OPEN_HANDOFF_PLUGIN_DIR`), so the plugin's skill does not lead the agent around the switch.
- The light launcher (`gemini/`, `minimax/`, `doubao/`) answers all of this itself and downloads no runtime.
- `pi/`, `omp/`, `opencode/`, `zcode/`, `dsh/` and `hermes/` register nothing with their app.
- `cursor/mcp.json` and `grok/.mcp.json` forward the variable, since those apps pass on only what the file names. Codex
  passes on nothing of the kind, so its MCP server does not see the switch.

A new plugin with code of its own checks `pluginOff()` before it registers anything.

### When a session gets the tools

What Open Handoff says about itself is in every request of a session, whether it makes an artifact or not. Said in
full, the three tools and their instructions are about 29,000 characters. So every plugin loads them in steps, as a
skill does: when to make an artifact and how to begin is always there, how to go on comes with the artifact, and a rarer
action explains itself when it is asked. There are three ways, by what the app can do.

**Short texts, in every plugin.** The three tools are there from the start, with the same names, actions and arguments,
and with about 10,000 characters of text (`packages/protocol/src/short-tools.ts`). The details come when there is
something to do with them:

| What the agent needs to know | Where it comes from |
| --- | --- |
| How to make an artifact of a type | the `steps` that `quickstart` answers, and the type's instructions in the create result |
| How to answer a comment or a request | the message it arrives in |
| What an action takes | `{action: "help", name: "<action>"}`, which every one of the three tools answers |
| What it needs only sometimes: marks and pictures in comments, sharing, sites, folders, imports, sessions, plugins | `Artifact {action: "help", name: "<topic>"}`; the `steps`, the skill and `help` without a name list the nine topics |
| What a refused call should have been | the `fix` in its answer |
| How to begin, when the person types `/open-handoff` | the `open-handoff` skill |

The instructions of a type come with every artifact created. An agent that makes several of one type in a session can say
`have_instructions: true` on the later creates: the daemon leaves them out when it did send them to that session.

The list of tools never changes in a session, so the app has to support nothing for this. Many apps read an MCP server's
list once: a server that added its tools later would leave their model without them.

**The skill, in steps too.** Typing `/open-handoff` loads the skill's `SKILL.md`. The whole one, about 26,000
characters, repeats what `quickstart` answers, so a plugin that gives its app the tools carries the entry form, under
4,000: how to call the tools, `quickstart` first, and where the rest is. That is every plugin whose harness profile names
the MCP server it starts (`mcp`), and those that register the tools themselves (`hermes/`, `pi/`, `omp/`, `opencode/`,
`dsh/`). The whole form stays where the skill is all the agent has: `skills/open-handoff/` itself, the copies
`agents skill install` makes, and the light plugins (`doubao/`, `grok-bot/`, `minimax/`, `gemini/`), and in `chatgpt/`,
whose connector a person adds by hand. `packages/daemon/src/plugin-skill.ts` decides it when a plugin is built or
assembled. The skill's `reference/`, `scripts/` and `vendor/` are the same in all of them.

The skill's description is in every request too. In `claude-code/` and `codex/` it is a short one (450 characters
instead of about 1,000), as those two apps also give their model the MCP server's instructions, which say when to make an
artifact.

`node scripts/token-budget.mjs` prints the size of each of these texts beside its limit.

**Lean tools, where the app sends its model every tool whole.** Many apps give their model a tool's text only once it
looks for the tool (Claude Code, Codex, Cursor). `hermes/` and `copilot/` carry all of them in every request, so theirs
are smaller still, about 3,800 characters with the instructions (`packages/protocol/src/lean-tools.ts`; the harness's
profile says [`leanTools`](../docs/spec/profile.md)). The names and the actions are the same. The arguments of the
everyday actions are declared; any other goes in `args`, or beside `action`, and `help` says which there are.

**One small tool first, where the app can add tools later.** `pi/`, `omp/`, `opencode/` and `dsh/` give the model the
tools themselves. Their sessions start with about 1,000 characters, a text (`onDemandPrompt`) and the tool
`open_handoff`, and get the three tools with their instructions when they first need them. The rules they share are in
`packages/protocol/src/on-demand.ts`:

- `/open-handoff`, an `open-handoff://` address, and a comment or a request from a page have the tools in their own
  request. The model asks for them with `open_handoff`.
- Once a session has them it keeps them, also when it is resumed or forked.
- A session that may not use the artifact tools gets neither the text nor `open_handoff`.

It costs one more request when the model asks by itself. When the tools come after a session's first message, a model that
takes no new tools in the middle of a session reads what it had cached of it again, once. In DeepSeek Harness' `ptc`
preset that would be the declarations of all of the app's tools, so such a session has the lean tools from its start
([DSH](dsh/README.md#when-a-session-gets-the-tools)).

**The command always makes one.** `/open-handoff <type or template> …` ends in an artifact, however small the request.
Every text above says so first, and so does the skill. Some apps send the command to the model as it was typed, without
the skill's text (Copilot CLI with `-p`, Codex). There the prompt hook adds a line that says what was typed and which
call to make first (`packages/daemon/src/typed-command.ts`), for a message that begins with the command.

To have the whole texts from a session's start, set `OPEN_HANDOFF_LOADING=always` in the environment the app is started
with. A plugin's own setting comes before it:

| Plugin | Its own setting |
| --- | --- |
| `pi/`, `omp/` | `openHandoff({ loading })` in an extension of your own |
| `opencode/` | the plugin option `loading` |
| `dsh/` | `loading` in the plugin's configuration |

`toolLoading` in the kit reads both. `open-handoff mcp` passes the variable on to the daemon, where the app passes it on
to its MCP servers (`cursor/mcp.json` and `grok/.mcp.json` name it; Codex passes on nothing of the kind). Codex gets the short texts with `always` too: it cuts longer ones. A [site](../docs/connecting-agents.md)'s
own MCP server gives the whole texts: its `quickstart` answers no steps, and no skill comes with it. Its `help` has the
topics that apply there: `comments`, `changing`, `sharing` and `embedding`.

## What was checked

| | |
|---|---|
| Claude Code 2.1.318 | `claude plugin validate` passes for the plugin and the marketplace. A headless run with `--plugin-dir` lists the types through the plugin's MCP tools; with a page request queued for the session, the SessionStart hook handed it to Claude, which edited the board. |
| GitHub Copilot CLI 1.0.105, 1.0.112 | A run with `--plugin-dir`: the plugin's MCP server and hooks load (`${PLUGIN_ROOT}` expands in the hook command); a queued page request reached Copilot, which edited the board. With 1.0.112, `copilot plugin marketplace add ./dist/plugins` and `copilot plugin install open-handoff@open-handoff` enable the plugin from `dist/plugins/copilot`; `copilot -p` used the skill and made a whiteboard in the run's folder, owned by the session (the page says "Ask Copilot"). A comment sent from the page reached a resumed session, which moved the card and replied, resolving the thread; one sent mid-turn came back from `agentStop` and the turn went on. `sessionStart` added context is not kept across a resume (the next resume no longer knew the request), so a session started with a prompt now gets the messages in that prompt (`userPromptTransformed`), which is kept: Copilot made the change and, resumed again, quoted the request. |
| Antigravity 2.32.1 (app) | Installed by copying `dist/plugins/antigravity` to `~/.gemini/config/plugins/open-handoff/` (no `agy` CLI here, so no `agy plugin validate`), conversations started with the app's `agentapi`. The skill is listed; after an app restart the MCP server loads as `open-handoff_open-handoff` and `Artifact {action: "list", scope: "types"}` returns the types (Antigravity asks the person to allow the call). With page messages queued for the conversation, `SessionStart` started the daemon and registered the `conversationId`, `PreInvocation` added them as a system message, and `Stop` kept the turn going once with them as its reason. A new conversation from an artifact's page was checked by hand with Antigravity 2.37.0 on macOS: `agentapi new-conversation` with a model and a title created the conversation and printed its id, which the daemon read, and a prompt beginning with `-` passed safely after `--`. With 2.43.1 on Windows 11, without the plugin's hooks: a page started a conversation on the model picked, showed it as idle once it had ended its turn, and a message sent from the page started its next turn (`language_server.exe agentapi send-message`). Not automated, and not tried on Linux. |
| Grok Build 2.0.9 (`grok`) | `grok plugin validate` passes; `grok plugin install <dist/plugins/grok> --trust` loads the skill, the three hooks and the MCP server (`grok inspect`), and takes the place of the Claude Code plugin Grok also reads. `grok -p` made a whiteboard in the run's folder, owned by the session (`SessionStart` registered it). A comment sent from the page reached a resumed session (`--resume`) through `PostToolUse` after its first tool call; another, waiting when a turn asked to use no tools ended, came back from `Stop` and the turn went on to add the sticky it asked for. The Agents Window (desktop) and Windows were not tried. |
| Codex 0.169.0-alpha.11.1 (in ChatGPT.app) | `codex plugin marketplace add dist/plugins` and `codex plugin add open-handoff@open-handoff`; runs with `codex exec --approve-for-me`. The MCP server loads, the skill is read from the plugin, and a whiteboard was made in the run's folder (`artifacts/<slug>`), owned by the thread. Codex starts the MCP server in the plugin's folder and names only the thread (`_meta.threadId`) on each call, so the daemon takes the thread's folder from its hook, or, before the hooks are trusted, from the thread's rollout file (`~/.codex/sessions/…/rollout-…-<thread>.jsonl`). A page comment sent to the agent waited for the thread; `codex exec resume <thread>` read it, renamed the note and replied, resolving the thread. In the ChatGPT desktop app, a comment sent from a deck while its thread was idle was queued with `codex queue` and ran at once: Codex changed the title and replied. The hooks were not run here (they need trust in `/hooks`). |
| Cursor CLI 2026.11.13 (`cursor-agent`) | Installed by copying `dist/plugins/cursor` to `~/.cursor/plugins/local/open-handoff`; runs with `cursor-agent -p --force` (without it every tool call is refused). The MCP server loads as `plugin-open-handoff-open-handoff`, and a whiteboard was made in the run's folder (`artifacts/<slug>`), owned by the chat: `sessionStart` registered it. `cursor-agent -p` runs `sessionStart` (not on `--resume`), `beforeMCPExecution`, `postToolUse` and `sessionEnd`, never `stop`, and gives the MCP server no session variable (its folder is the workspace). With a page request waiting, a resumed chat asked only to run `ls` got it from `postToolUse` as added context and renamed the note. In the Cursor app (3.30.8), a deck was made and opened in its built-in browser; a comment sent to the agent while the chat was idle waited (Cursor has no way to start a turn in an idle chat from outside) and was handed over by the hooks on the person's next message: Cursor added the subtitle, but its auto-review (Smart Mode) blocked the reply as an outside write, and the model did not ask for approval, so the thread stayed waiting. The tools now carry `openWorldHint: false`, and their words say the threads are the person's own, kept in the artifact's folder. |
| ChatGPT | The connector was driven over MCP (initialize, tools, the card resource, publish with files, read, ShowArtifact, comments in the next result, a wrong path, a foreign Origin); the card was rendered with a stand-in `window.openai`. Not tried in ChatGPT itself. |
| Gemini 1.159.4 (macOS app) | Connected as a local MCP server (2026-12-20) with **Allow full file access**; without it the sandboxed server could not load its own files. It started in `/private/tmp`, and in Task mode Gemini made a page artifact by writing `index.html` through `Artifact {action: "publish", url, files}`; the page worked. That run used a 0.32.1 runtime and no `--harness`; the `gemini` profile and the shared chat-app session came after it, and were replayed against the source as Gemini starts the server (in `/private/tmp`, the GUI's `PATH`, two chats as two processes): the artifact went to the Open Handoff folder, owned by `gemini:app`, the second chat listed it as its own, and a request sent from the page came back in that chat's first call. The npx command the guide gives was replayed the same way: `initialize` answered, while a plain `npx …` failed with `env: node: No such file or directory`. So did the folder `agents install gemini` puts in place: its `mcp.sh` ran the launcher with Homebrew's Node.js and with a Desktop build's executable as Node, and `agents list` read this Mac's Gemini store. After uninstalling and reinstalling through Desktop, we restarted Gemini after each action and verified that **Open Handoff** disappeared and returned under **Custom apps**, with all three tools set to **Always ask**. |
| ZCode 3.19.1 | Installed and updated through a local-folder marketplace (a built `dist/plugins/zcode`; the release ZIP's `zcode/` folder is the same layout). The first-use `sessions.write` grant dialog appears once. Sessions show present with their running/idle status, and a message sent to an idle session is delivered the moment it is sent. The queued paths (session start, the person's next message, the end of a turn) were verified before the wake delivery was reworked, and not re-run after. Not individually checked: several comments sent at once, delivery of what waited through a reconnect, and session removal (the app has no close-session control). On Windows the daemon ends with the app, so pages cannot send while ZCode is closed. |
| WorkBuddy AI 5.12.3 (macOS, bundled CLI 2.181.0) | Installed from a marketplace (the published repository's layout, or a local folder); the command line inside the app (`plugin marketplace add`, `plugin install`, `plugin update`) works run with `CODEBUDDY_FORCE_LITE_WB_BUNDLE=1` and `CODEBUDDY_CONFIG_DIR=~/.workbuddy-ai`, and a plugin change applies to new tasks. With the skill at the plugin's root WorkBuddy loads one skill, and its slash menu lists only `open-handoff`; asked for an artifact, the agent went through the daemon, and the artifact landed in the task folder's `artifacts/` (task folders are `~/WorkBuddy AI/<timestamp>/`), owned by `workbuddy:<session id>`. The three hooks run (`SessionStart` at every turn's start, the task's runtime being made again after WorkBuddy reclaims it 30 s after a turn) and register the session with the task folder from `CODEBUDDY_PROJECT_DIR`. The MCP tools load as deferred tools (`mcp__open-handoff__Artifact`, …; the CLI alone names them `mcp__plugin_open_handoff_open_handoff__…`); the MCP server stops 30 s after each turn and starts with the next, the daemon keeps running. A page request reached the task with the next message, was marked done and its reply recorded; nothing reaches an idle task (the desktop app takes no plugin server for a channel). The agent showed the page in WorkBuddy's preview panel from the link. Limitation: every task runs in one app process and the MCP server's environment has no session id, so a new artifact stays unowned when several tasks match. Comments wait for handover. The mainland-China build and Windows were not checked. |
| Kimi Work 3.2.31 (macOS) | Not run in the app yet. Its code was read for the manifest (`kimi.plugin.json`, the only manifest it reads), the root skill, the MCP server's folder and Node.js, the hooks' folder, input and answers, and the session variables of the agent's shell commands. The built plugin passes the checks of Kimi Work's own plugin-builder skill (`validate_plugin.py`), with one warning: a plugin with hooks should be shown to the person before it is registered. The command line inside the app registered the built plugin in a scratch share folder (`"ok": true`, not installed, with the skill, the MCP server and the three hook events). Still to check in the app, signed in: installing it in Plugins → Personal, a chat that uses it (the tools, where the artifact lands), the three hooks, opening `view_url` in its built-in browser, and an update. Windows was not looked at. |
| MiniMax Code 3.1.24 | Installed in the app (macOS, 2026-12-09): loaded without a restart, its MCP server started once in the home folder with `--no-workspace` and listed the three tools, and the hooks' read-only copy was made in `~/.minimax/v2/plugin-hook-cache/`; no session has used it yet. Its code was read for the data folder and its watched plugins folder (every folder read, dot folders too, links skipped, one plugin of a name), its own plugin format and limits, how the MCP server is started (once for every session, in the home folder) and the hooks (Claude Code's format, input and answers, a 10-second timeout, the variables they get). The built plugin loads with MiniMax Code's own plugin reader, with no diagnostics. The `minimax` end-to-end suite runs it as MiniMax Code does: the hooks through the system shell with MiniMax's input and variables, the MCP server in the home folder with `--no-workspace`; an artifact lands in the session's folder, owned by the session, and comments come back with the next message and at the end of a turn. Still to check in the app: a session that uses it, the three hooks firing, the first start downloading the runtime, and an update. Windows was not looked at beyond CI. |
| Trae 3.6.38 (international, macOS, 2026-12-22) | The built plugin copied to `~/.trae/plugins/local/open-handoff/current`: loaded when a window opened, its MCP server started within seconds in a window with a folder and in one with none, its tools listed, the server shown connected in **Marketplace → Manage → MCP** (the **Plugins** and **Skills** tabs there show only plugins the account added from Trae's Marketplace), and the skill listed in the chat box's **+ → Skills** menu. The hooks' format, the chat's id in each tool call (`_meta.chatSessionId`) and `TRAE_CHAT_SESSION_ID` were read from Trae's code. Not checked: a chat that uses the plugin, the hooks run by Trae, the card, Windows, Linux, the China edition. |
| Doubao Work 2.40.3 (macOS) | The plugin uploaded as a personal plugin (listed under Settings → 「插件·技能·连接器」 → 「插件」 → 个人, at a version Doubao gives it, 1.0.0; the skill reaches `.user_skills/` when the next task starts) and used in a 「本地电脑」 task. A plain 「做一份 3 页的幻灯片」 went to Doubao's own PPT skill; asked by name (「用 Open Handoff 做……」), the agent made a deck in the task folder's `artifacts/`, checked it, opened it and gave the link. A request sent from the Ask pane waited; after 「看评论」 the agent read it with `comments read`, changed the deck, checked it and replied in the thread, resolving it. The first call, with no runtime on the computer, downloaded about 26 MB in 4 seconds from `registry.npmjs.org`. With the profile's rules as they are now, a reply giving a doc's link ended by telling the person to come back and say 「看评论」. A test plugin showed before that hooks are refused at upload and `com.doubao/cli.json` is dropped. Not checked: Windows. |
| Devin (documentation of CLI 3000.16) | Not run in Devin. The built `dist/plugins/devin` was driven as Devin's plugin docs describe: the MCP server started in the plugin's folder with `${PLUGIN_ROOT}` expanded and `PLUGIN_ROOT` set, the hook commands run through `sh` with Devin's stdin (`hook_event_name`, `session_id`) and `DEVIN_PROJECT_DIR`. The session was registered with the project's folder, a whiteboard made through the tools landed in `<project>/artifacts/`, owned by the session, and messages that waited came back as added context and as `Stop`'s reason. Not checked: Windows, and Devin Desktop's several sessions in one background process. |

## Design snapshots

For a Design PNG, call `Artifact {action: "call", url, name: "snapshot", args: {board: "Main.dc.html"}}`. Use the artboard path under `project/`. An owner or editor must have the design open. The local daemon returns a file path in `image`. Hosted MCP requires editor access or higher and returns an image block. Locally, add `inspect: ".card"` to `args` to measure the first visible CSS match and its descendants inside that board. Alongside the PNG, `element` lists boxes, colors, fonts, spacing and CSS tokens, one line per element. A selector can have up to 500 characters. If nothing matches, `element` says `Nothing visible matches.` The CLI accepts the same arguments through `open-handoff artifact '{"action":"call","url":"<artifact URL>","name":"snapshot","args":{"board":"Main.dc.html"}}'`. Locally, pass `{board: "Main.dc.html", before: 3}` to get both PNG paths, current `image` and `before.image` from version 3. Use a version number from `history`. This reads saved dimensions, source and imported boards without restoring the design. Other assets use current files. `inspect` measures the current board only.
