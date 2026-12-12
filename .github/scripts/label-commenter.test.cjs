// Run with: node --test .github/scripts/label-commenter.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const run = require("./label-commenter.cjs");

const config = {
  comment: { footer: "---\n\nfooter text" },
  labels: [
    {
      name: "component/ui",
      labeled: {
        issue: { body: "issue body", action: "open" },
        pr: { body: "pr body", action: "open" },
      },
    },
    { name: "issue/design required", labeled: { issue: { body: "design body" } } },
  ],
};

function setup(payload) {
  const calls = { comments: [], updates: [] };
  const github = {
    rest: {
      issues: {
        createComment: async (a) => calls.comments.push(a),
        update: async (a) => calls.updates.push(a),
      },
    },
  };
  const context = { repo: { owner: "layer5io", repo: "layer5" }, payload };
  const core = { info() {} };
  return { calls, args: { github, context, core, config } };
}

test("issue label posts issue body with footer once", async () => {
  const { calls, args } = setup({
    label: { name: "component/ui" },
    issue: { number: 1, state: "open" },
  });
  await run(args);
  assert.equal(calls.comments.length, 1);
  assert.equal(calls.comments[0].issue_number, 1);
  assert.equal(calls.comments[0].body, "issue body\n\n---\n\nfooter text");
  assert.equal(calls.updates.length, 0);
});

test("pr label posts pr body", async () => {
  const { calls, args } = setup({
    label: { name: "component/ui" },
    pull_request: { number: 2, state: "open" },
  });
  await run(args);
  assert.equal(calls.comments.length, 1);
  assert.match(calls.comments[0].body, /^pr body/);
});

test("action: open reopens a closed item", async () => {
  const { calls, args } = setup({
    label: { name: "component/ui" },
    issue: { number: 3, state: "closed" },
  });
  await run(args);
  assert.deepEqual(calls.updates, [
    { owner: "layer5io", repo: "layer5", issue_number: 3, state: "open" },
  ]);
});

test("no action configured does not reopen", async () => {
  const { calls, args } = setup({
    label: { name: "issue/design required" },
    issue: { number: 4, state: "closed" },
  });
  await run(args);
  assert.equal(calls.comments.length, 1);
  assert.equal(calls.updates.length, 0);
});

test("label configured only for issues does nothing on PRs", async () => {
  const { calls, args } = setup({
    label: { name: "issue/design required" },
    pull_request: { number: 5, state: "open" },
  });
  await run(args);
  assert.equal(calls.comments.length, 0);
});

test("unconfigured label does nothing", async () => {
  const { calls, args } = setup({
    label: { name: "other" },
    issue: { number: 6, state: "open" },
  });
  await run(args);
  assert.equal(calls.comments.length, 0);
});
