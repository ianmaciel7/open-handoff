/**
 * The agent surfaces offer the same things: the CLI (`open-handoff artifact | data | comments`), the local MCP server,
 * the Harness API (both serve `Daemon.tools`) and the site's MCP server (`host/src/core/mcp`, a second
 * implementation). A new tool, action, argument or CLI command fails here until every surface has it, or until it is
 * listed below with the reason one of them does not.
 */

import { TEST_HOME, tempDir, until } from './helpers.ts';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { HELP_ACTION, MEDIA_ACTION, SEND_ACTION, TOOL_ACTION_KINDS, TOOL_DEFINITIONS, TOOL_SCHEMAS, type ToolName } from '@openhandoff/protocol';
import { LINK_REFUSED_ACTIONS } from '../../host/src/core/link/routes.ts';
import { makeMcpHost, type McpHost } from '../../host/test/mcp-fixture.ts';
import { startDaemon, type Daemon } from '../src/daemon.ts';
import { runTestCli } from './cli-helper.ts';

/** Actions the site's MCP server refuses (`unsupported`), and why. */
const NOT_ON_SITE: Record<string, string> = {
  'Artifact adopt': 'takes over a folder on the computer',
  'Artifact import': 'the copy is made on the computer of the person who wants it',
  'Artifact branch_create': 'local Design folders only',
  'Artifact branch_diff': 'local Design folders only',
  'Artifact branch_merge': 'local Design folders only',
  'Artifact sync': 'joins a computer copy with the site copy, so it starts on the computer',
};

/** Arguments only one side reads, and why. */
const ONE_SIDE_ARGS: Record<string, { only: 'computer' | 'site'; why: string }> = {
  'Artifact folder': { only: 'computer', why: 'a path on the computer' },
  'Artifact location': { only: 'computer', why: 'a folder on the computer' },
  'Artifact base': { only: 'computer', why: 'templates are installed on the computer' },
  'Artifact have_instructions': { only: 'computer', why: 'the site keeps no record of the instructions it sent' },
  'Artifact source': { only: 'computer', why: 'import only' },
  'Artifact revision': { only: 'computer', why: 'local Design branches only' },
  'Artifact answers': { only: 'computer', why: 'sync only' },
  'Artifact mode': { only: 'computer', why: 'sync only' },
};

/** Actions of artifact types (`Artifact call`) the site never runs, and why. */
const TYPE_ACTIONS_NOT_ON_SITE: Record<string, string> = {
  upload: 'files go through publish',
  'read-captions': 'needs the computer',
  snapshot: 'the site handles snapshot separately, returning an address or a Design board PNG',
  share: 'sharing is the person\'s',
  duplicate: 'needs the computer',
  import: 'needs the computer',
  coverage: 'needs the computer',
  [MEDIA_ACTION]: 'made with the person\'s own keys, which stay on their computer',
  [SEND_ACTION]: 'sent with the person\'s own keys, which stay on their computer',
};

/** Every command of the CLI: the tool it runs, or why agents do not get it through MCP. */
const CLI_COMMANDS: Record<string, string> = {
  artifact: 'tool Artifact',
  data: 'tool ArtifactData',
  comments: 'tool ArtifactComments',
  open: 'tool Artifact',
  wait: 'tool ArtifactComments',
  import: 'also Artifact import',
  sync: 'also Artifact sync',
  publish: 'sends an artifact to a site: the person decides',
  unpublish: 'the person decides',
  pull: 'also Artifact import',
  unrestrict: 'the person decides, after reading the template',
  share: 'the person decides',
  account: 'the person\'s sign-in',
  site: 'the person\'s sites and sign-in',
  access: 'the person\'s library over the network',
  config: 'the person\'s settings',
  folder: 'the person\'s library; agents have list scope folders and move',
  folders: 'as folder',
  types: 'installing and making types is the person\'s',
  marketplace: 'the person chooses where types come from',
  marketplaces: 'as marketplace',
  media: 'the person\'s media keys; agents have call media',
  send: 'the person\'s send targets; agents have call send',
  statistics: 'the person\'s privacy switch',
  harness: 'the Harness API over stdio: the same tools, for an app that embeds them',
  remote: 'where this computer\'s runtime connects: the person\'s',
  skill: 'installs the skill into an app',
  agents: 'installs plugins into apps',
  runtime: 'updates the runtime',
  doctor: 'checks the setup',
  daemon: 'the local server itself',
  mcp: 'the MCP server itself',
  chatgpt: 'the MCP server over HTTP',
  hook: 'called by the app\'s hooks',
  watch: 'called by the app\'s monitor',
  home: 'prints a folder',
};

const BIN = fileURLToPath(new URL('../src/bin/open-handoff.ts', import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, import.meta.url), 'utf8');
const TOOLS = Object.keys(TOOL_SCHEMAS) as ToolName[];
const ACTIONS = TOOLS.flatMap((tool) => Object.keys(TOOL_ACTION_KINDS[tool]).map((action) => ({ tool, action, key: `${tool} ${action}` })));
/** What a listed tool offers: its name, its actions and its argument names. */
const offered = (tools: Array<{ name: string; inputSchema?: unknown }>) =>
  tools
    .filter((tool) => (TOOLS as string[]).includes(tool.name))
    .map((tool) => {
      const properties = (tool.inputSchema as { properties: Record<string, { enum?: string[] }> }).properties;
      return { name: tool.name, actions: [...(properties.action?.enum ?? [])].sort(), args: Object.keys(properties).sort() };
    });

let daemon: Daemon;
let host: McpHost;
let token: string;
before(async () => {
  daemon = await startDaemon({ port: 0, quiet: true, shellDir: tempDir('open-handoff-shell-'), homeDir: tempDir('open-handoff-no-home-') });
  host = await makeMcpHost({ waitCapMs: 100 });
  token = (await host.connect((await host.person('Ada')).cookie)).access_token;
});
after(async () => {
  await host.close();
  await daemon.close();
});

/** `tools/list` of the local MCP server, asked through the real bridge (`open-handoff mcp`). */
async function localMcpTools(): Promise<Array<{ name: string; inputSchema: unknown }>> {
  const child = spawn(process.execPath, [BIN, 'mcp'], { env: { ...process.env, OPEN_HANDOFF_HOME: TEST_HOME, OPEN_HANDOFF_LOADING: 'always' }, stdio: ['pipe', 'pipe', 'ignore'] });
  const replies: Array<{ id?: number; result?: any }> = [];
  let buffer = '';
  child.stdout!.on('data', (chunk) => {
    const lines = (buffer += chunk).split('\n');
    buffer = lines.pop()!;
    for (const line of lines) if (line.trim()) replies.push(JSON.parse(line));
  });
  const ask = async (id: number, method: string, params: object) => {
    child.stdin!.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    return (await until(() => replies.find((reply) => reply.id === id), 15_000)).result;
  };
  try {
    await ask(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    return (await ask(2, 'tools/list', {})).tools;
  } finally {
    child.stdin!.end();
    child.kill();
  }
}

test('the local MCP server, the Harness API and the site list the same tools, actions and arguments', async () => {
  const contract = offered(TOOL_DEFINITIONS);
  assert.deepEqual(offered(await localMcpTools()), contract);
  assert.deepEqual(offered(daemon.tools.definitions()), contract);
  const site = (await host.rpc(token, 'tools/list')).body.result as { tools: Array<{ name: string; inputSchema: unknown }> };
  // The site has no page type in this fixture, so `capabilities` (a page's alone) is not offered.
  const withoutPage = contract.map((tool) => ({ ...tool, args: tool.args.filter((arg) => arg !== 'capabilities') }));
  assert.deepEqual(offered(site.tools), withoutPage);
  // ShowArtifact shows a card in an app: the local server adds it only for an app that shows cards.
  assert.deepEqual(site.tools.map((tool) => tool.name).filter((name) => !(TOOLS as string[]).includes(name)), ['ShowArtifact']);
});

test('the CLI runs every tool and action', async () => {
  const command: Record<ToolName, string> = { Artifact: 'artifact', ArtifactData: 'data', ArtifactComments: 'comments' };
  assert.deepEqual(Object.keys(command).sort(), [...TOOLS].sort());
  for (const tool of TOOLS) {
    for (const action of Object.keys(TOOL_ACTION_KINDS[tool])) {
      const run = await runTestCli([command[tool], JSON.stringify({ action: 'help', name: action })]);
      assert.equal(run.code, 0, `${tool} ${action}: ${run.stdout}${run.stderr}`);
      assert.ok(JSON.parse(run.stdout).help, `${tool} ${action}`);
    }
  }
});

test('the computer answers every action', async () => {
  for (const { tool, action, key } of ACTIONS) {
    const result = await daemon.tools.call(tool, { action, ...(action === 'wait' ? { timeout_ms: 1 } : {}) }, {});
    assert.doesNotMatch(result.error?.message ?? '', /Unknown action/, key);
  }
});

test('the site answers every action, or is listed as not offering it', async () => {
  const refused: string[] = [];
  for (const { tool, action, key } of ACTIONS) {
    const result = await host.tool(token, tool, { action, ...(action === 'wait' ? { timeout_ms: 1 } : {}) });
    const error = result.error as { code?: string; message?: string } | undefined;
    assert.doesNotMatch(error?.message ?? '', /Unknown action/, key);
    if (error?.code === 'unsupported') refused.push(key);
  }
  assert.deepEqual(refused.sort(), Object.keys(NOT_ON_SITE).sort());
});

test('every argument is read on both sides, or is listed with the reason', () => {
  const sides = { computer: source('../src/tools.ts'), site: source('../../host/src/core/mcp/tools.ts') };
  // Keys of a data write that both sides pass on whole instead of reading one by one.
  const writeKeys = ['data', 'field', 'old', 'new'];
  const found: Record<string, string> = {};
  for (const tool of TOOLS) {
    for (const arg of Object.keys(TOOL_SCHEMAS[tool].properties ?? {})) {
      if (tool === 'ArtifactData' && writeKeys.includes(arg)) continue;
      const reads = (Object.keys(sides) as Array<keyof typeof sides>).filter((side) => new RegExp(`\\bargs\\??\\.${arg}\\b`).test(sides[side]));
      if (reads.length !== 2) found[`${tool} ${arg}`] = reads[0] ?? 'nobody';
    }
  }
  assert.deepEqual(found, Object.fromEntries(Object.entries(ONE_SIDE_ARGS).map(([key, value]) => [key, value.only])));
});

test('the type actions the site refuses are the listed ones', () => {
  assert.deepEqual([...LINK_REFUSED_ACTIONS, MEDIA_ACTION, SEND_ACTION].sort(), Object.keys(TYPE_ACTIONS_NOT_ON_SITE).sort());
});

test('every CLI command is a tool, or is listed with why it is not one', () => {
  const cli = source('../src/bin/cli-main.ts');
  const dispatch = cli.slice(cli.indexOf('  switch (command) {'), cli.indexOf('die(`unknown command'));
  const commands = [...dispatch.matchAll(/^ {4}case '([a-z-]+)':/gm)].map((match) => match[1]!);
  assert.ok(commands.length > 10, 'the dispatcher of cli-main.ts was not found');
  assert.deepEqual(commands.filter((c) => !c.startsWith('-') && c !== 'help').sort(), Object.keys(CLI_COMMANDS).sort());
});

test('the skills name every action, in the tool description or the skill, and none that does not exist', () => {
  const root = new URL('../../../', import.meta.url);
  for (const { name, description } of TOOL_DEFINITIONS) {
    for (const action of Object.keys(TOOL_ACTION_KINDS[name as ToolName])) assert.match(description, new RegExp(`\\b${action}\\b`), `${name} ${action} is not in its description`);
  }
  const files = ['skills', 'artifact-types', 'plugins'].flatMap((dir) => globSync(`${dir}/**/*.md`, { cwd: root, exclude: (path) => path.includes('node_modules') }));
  assert.ok(files.length > 10, 'the skills were not found');
  const unknown: string[] = [];
  let calls = 0;
  for (const file of files) {
    for (const [, tool, action] of readFileSync(new URL(file, root), 'utf8').matchAll(/\b(Artifact|ArtifactData|ArtifactComments) \{"?action"?: "([a-z_]+)"/g)) {
      calls += 1;
      if (action !== HELP_ACTION && !Object.hasOwn(TOOL_ACTION_KINDS[tool as ToolName], action!)) unknown.push(`${file}: ${tool} ${action}`);
    }
  }
  assert.ok(calls > 20, 'the calls in the skills were not found');
  assert.deepEqual(unknown, []);
});
