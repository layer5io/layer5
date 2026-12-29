/* eslint-env node */

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  buildStatusActions,
  resolvePrNumber,
  runApproveRunsStep,
  runMarkReadyStep,
} = require("./copilot-pr-handler.cjs");

const repoRoot = path.resolve(__dirname, "..", "..");
const workflowPath = path.join(
  repoRoot,
  ".github",
  "workflows",
  "copilot-pr-handler.yml",
);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function extractWorkflowStep(workflowText, marker) {
  const lines = workflowText.split(/\r?\n/);
  const markerIndex = lines.findIndex((line) => line.includes(marker));
  assert.notEqual(
    markerIndex,
    -1,
    `Expected workflow step matching "${marker}"`,
  );

  let stepStart = markerIndex;
  while (stepStart >= 0 && !/^\s{6}-\s+name:/.test(lines[stepStart])) {
    stepStart -= 1;
  }
  assert.ok(stepStart >= 0, `Could not locate start of step for "${marker}"`);

  let stepEnd = markerIndex + 1;
  while (stepEnd < lines.length && !/^\s{6}-\s+name:/.test(lines[stepEnd])) {
    stepEnd += 1;
  }

  return lines.slice(stepStart, stepEnd);
}

function extractStepScript(workflowText, marker) {
  const stepLines = extractWorkflowStep(workflowText, marker);
  const scriptHeaderIndex = stepLines.findIndex((line) =>
    /^\s+script:\s*\|/.test(line),
  );
  assert.notEqual(
    scriptHeaderIndex,
    -1,
    `Expected "script: |" in step "${marker}"`,
  );

  const scriptHeaderIndent =
    stepLines[scriptHeaderIndex].match(/^(\s*)/)[1].length;
  const rawBodyLines = [];
  for (let i = scriptHeaderIndex + 1; i < stepLines.length; i += 1) {
    const line = stepLines[i];
    if (line.trim() === "") {
      rawBodyLines.push("");
      continue;
    }
    const lineIndent = line.match(/^(\s*)/)[1].length;
    if (lineIndent <= scriptHeaderIndent) {
      break;
    }
    rawBodyLines.push(line);
  }

  const nonEmptyIndents = rawBodyLines
    .filter((line) => line.trim() !== "")
    .map((line) => line.match(/^(\s*)/)[1].length);
  const baseIndent = Math.min(...nonEmptyIndents);

  return rawBodyLines
    .map((line) => (line.trim() === "" ? "" : line.slice(baseIndent)))
    .join("\n");
}

async function runWorkflowScript(script, { github, core, context, env = {} }) {
  const previousEnv = {};
  const nextEnv = {
    GITHUB_WORKSPACE: repoRoot,
    ...env,
  };

  for (const [key, value] of Object.entries(nextEnv)) {
    previousEnv[key] = Object.prototype.hasOwnProperty.call(process.env, key)
      ? process.env[key]
      : undefined;
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  try {
    const fn = new AsyncFunction(
      "require",
      "github",
      "core",
      "context",
      script,
    );
    await fn(require, github, core, context);
  } finally {
    for (const [key, prev] of Object.entries(previousEnv)) {
      if (prev === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = prev;
      }
    }
  }
}

describe("copilot-pr-handler PR number validation", () => {
  it("accepts positive integer numbers and strictly numeric strings", () => {
    assert.equal(resolvePrNumber({}, 8178), 8178);
    assert.equal(resolvePrNumber({}, "8178"), 8178);
    assert.equal(resolvePrNumber({}, " 8178 "), 8178);
    assert.equal(
      resolvePrNumber({ payload: { pull_request: { number: 42 } } }, "bad"),
      42,
    );
  });

  it("rejects malformed, zero, negative, or non-integer PR number inputs", () => {
    for (const invalid of [
      "123abc",
      "12.3",
      "0",
      "-5",
      "+5",
      "1e3",
      "0x10",
      "12 34",
      "",
      "   ",
      "99999999999999999999",
      0,
      -1,
      1.5,
      null,
      undefined,
      ["123"],
    ]) {
      assert.equal(
        resolvePrNumber({}, invalid),
        null,
        `Expected ${JSON.stringify(invalid)} to be rejected`,
      );
    }
  });

  it("skips GitHub API calls when manual dispatch PR number is malformed", async () => {
    let apiCalled = false;
    const logs = [];

    const mockCore = {
      setOutput: () => {},
      info: (msg) => logs.push(msg),
      warning: () => {},
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async () => {
            apiCalled = true;
            return { data: {} };
          },
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {},
    };

    await runMarkReadyStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
      prNumberInput: "123abc",
    });

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
      prNumberInput: "123abc",
    });

    assert.equal(apiCalled, false);
    assert.ok(
      logs.includes("No PR number available, skipping ready for review step"),
    );
    assert.ok(
      logs.includes("No head SHA available, skipping workflow approval step"),
    );
  });
});

describe("copilot-pr-handler readiness comment logic", () => {
  it("reports successful conversion when marked_ready is true", () => {
    const actions = buildStatusActions({
      markedReadyRaw: "true",
      wasDraftRaw: "true",
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes(
        "- ✅ Marked as ready for review (converted from draft)",
      ),
      "Should include successful conversion message",
    );
  });

  it("reports failure when PR was draft but marked_ready is false (failed conversion branch)", () => {
    const actions = buildStatusActions({
      markedReadyRaw: "false",
      wasDraftRaw: "true",
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes("- ⚠️ Failed to mark PR as ready for review"),
      "Should report failed conversion when marked_ready is false",
    );
  });

  it("reports failure when PR was draft but marked_ready is unset/empty (failed conversion branch)", () => {
    const actions = buildStatusActions({
      markedReadyRaw: "",
      wasDraftRaw: "true",
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes("- ⚠️ Failed to mark PR as ready for review"),
      "Should report failed conversion when marked_ready is unset",
    );
  });

  it("reports PR was already ready when was_draft is false", () => {
    const actions = buildStatusActions({
      markedReadyRaw: "false",
      wasDraftRaw: "false",
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes("- ℹ️ PR was already ready for review"),
      "Should report PR was already ready",
    );
  });

  it("reports status undetermined when was_draft is empty", () => {
    const actions = buildStatusActions({
      markedReadyRaw: "",
      wasDraftRaw: "",
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes(
        "- ⚠️ PR draft/readiness status could not be determined",
      ),
      "Should report undetermined status",
    );
  });
});

describe("copilot-pr-handler mark_ready step execution", () => {
  it("marks a draft PR ready for review on manual dispatch", async () => {
    const outputs = {};
    let requestedPullNumber = null;
    let mutationVariables = null;

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: () => {},
      warning: () => {},
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async ({ pull_number }) => {
            requestedPullNumber = pull_number;
            return { data: { draft: true, node_id: "PR_manual_456" } };
          },
        },
      },
      graphql: async (_query, variables) => {
        mutationVariables = variables;
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {},
    };

    await runMarkReadyStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
      prNumberInput: "456",
    });

    assert.equal(requestedPullNumber, 456);
    assert.deepEqual(mutationVariables, { pullRequestId: "PR_manual_456" });
    assert.equal(outputs.was_draft, "true");
    assert.equal(outputs.marked_ready, "true");
  });

  it("sets was_draft=true and marked_ready=false when GraphQL conversion throws an error", async () => {
    const outputs = {};
    const warnings = [];
    const logs = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: (msg) => logs.push(msg),
      warning: (msg) => warnings.push(msg),
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async () => ({
            data: { draft: true, node_id: "PR_mock_123" },
          }),
        },
      },
      graphql: async () => {
        throw new Error("GraphQL mutation failed: Forbidden");
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: { pull_request: { number: 123 } },
    };

    await runMarkReadyStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
    });

    assert.equal(outputs.was_draft, "true");
    assert.equal(outputs.marked_ready, "false");
    assert.ok(
      warnings.some((w) => w.includes("GraphQL mutation failed: Forbidden")),
    );

    // Verify status action comment with these outputs
    const actions = buildStatusActions({
      wasDraftRaw: outputs.was_draft,
      markedReadyRaw: outputs.marked_ready,
      pendingCountRaw: "0",
      approvedCountRaw: "0",
    });

    assert.ok(
      actions.includes("- ⚠️ Failed to mark PR as ready for review"),
      "Comment actions should include failure warning",
    );
  });
});

describe("copilot-pr-handler approve_runs step execution and comment logic", () => {
  it("leaves outputs unset when PR head lookup fails (undetermined status)", async () => {
    const outputs = {};
    const warnings = [];
    const logs = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: (msg) => logs.push(msg),
      warning: (msg) => warnings.push(msg),
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async () => {
            throw new Error("PR not found");
          },
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {},
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
      prNumberInput: "404",
    });

    assert.equal(outputs.pending_count, undefined);
    assert.equal(outputs.approved_count, undefined);

    const actions = buildStatusActions({
      markedReadyRaw: "false",
      wasDraftRaw: "false",
      pendingCountRaw: outputs.pending_count || "",
      approvedCountRaw: outputs.approved_count || "",
    });

    assert.ok(
      actions.includes(
        "- ⚠️ Pending workflow runs status could not be determined",
      ),
      "Should distinguish failed lookup from 0 pending approvals",
    );
  });

  it("leaves outputs unset when listWorkflowRunsForRepo fails (undetermined status)", async () => {
    const outputs = {};
    const warnings = [];
    const logs = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: (msg) => logs.push(msg),
      warning: (msg) => warnings.push(msg),
    };

    const mockGithub = {
      paginate: async () => {
        throw new Error("API rate limit exceeded");
      },
      rest: {
        actions: {
          listWorkflowRunsForRepo: {},
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {
        pull_request: { number: 101, head: { sha: "abc1234" } },
      },
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
    });

    assert.equal(outputs.pending_count, undefined);
    assert.equal(outputs.approved_count, undefined);

    const actions = buildStatusActions({
      markedReadyRaw: "false",
      wasDraftRaw: "false",
      pendingCountRaw: outputs.pending_count || "",
      approvedCountRaw: outputs.approved_count || "",
    });

    assert.ok(
      actions.includes(
        "- ⚠️ Pending workflow runs status could not be determined",
      ),
      "Should report undetermined when listing runs fails",
    );
  });

  it("sets counts to 0 and reports no pending workflow runs required approval when 0 runs match", async () => {
    const outputs = {};
    const logs = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: (msg) => logs.push(msg),
      warning: () => {},
    };

    const mockGithub = {
      paginate: async () => [
        {
          id: 1,
          head_sha: "other_sha",
          head_repository: { full_name: "layer5io/layer5" },
          name: "Build",
        },
      ],
      rest: {
        actions: {
          listWorkflowRunsForRepo: {},
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {
        pull_request: { number: 101, head: { sha: "my_sha_123" } },
      },
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
    });

    assert.equal(outputs.pending_count, "0");
    assert.equal(outputs.approved_count, "0");

    const actions = buildStatusActions({
      markedReadyRaw: "false",
      wasDraftRaw: "false",
      pendingCountRaw: outputs.pending_count,
      approvedCountRaw: outputs.approved_count,
    });

    assert.ok(
      actions.includes("- ℹ️ No pending workflow runs required approval"),
      "Should clearly state 0 pending runs when lookup succeeded with 0 runs",
    );
  });

  it("approves pending runs matching the head SHA and reports success", async () => {
    const outputs = {};
    const approvedIds = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: () => {},
      warning: () => {},
    };

    const mockGithub = {
      paginate: async () => [
        {
          id: 1001,
          head_sha: "my_sha_123",
          head_repository: { full_name: "layer5io/layer5" },
          name: "CI",
        },
        {
          id: 1002,
          head_sha: "other_sha",
          head_repository: { full_name: "layer5io/layer5" },
          name: "Lint",
        },
        {
          id: 1003,
          head_sha: "my_sha_123",
          head_repository: { full_name: "layer5io/layer5" },
          name: "E2E",
        },
      ],
      rest: {
        actions: {
          listWorkflowRunsForRepo: {},
          approveWorkflowRun: async ({ run_id }) => {
            approvedIds.push(run_id);
          },
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {
        pull_request: { number: 101, head: { sha: "my_sha_123" } },
      },
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
    });

    assert.deepEqual(approvedIds, [1001, 1003]);
    assert.equal(outputs.pending_count, "2");
    assert.equal(outputs.approved_count, "2");

    const actions = buildStatusActions({
      markedReadyRaw: "true",
      wasDraftRaw: "true",
      pendingCountRaw: outputs.pending_count,
      approvedCountRaw: outputs.approved_count,
    });

    assert.ok(
      actions.includes("- ✅ Approved 2 pending workflow run(s)"),
      "Should report 2 approved workflow runs",
    );
  });

  it("fetches PR head SHA and approves pending runs on manual dispatch", async () => {
    const outputs = {};
    const approvedIds = [];
    let requestedPullNumber = null;

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: () => {},
      warning: () => {},
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async ({ pull_number }) => {
            requestedPullNumber = pull_number;
            return { data: { head: { sha: "manual_sha_789" } } };
          },
        },
        actions: {
          listWorkflowRunsForRepo: {},
          approveWorkflowRun: async ({ run_id }) => {
            approvedIds.push(run_id);
          },
        },
      },
      paginate: async () => [
        {
          id: 2001,
          head_sha: "manual_sha_789",
          head_repository: { full_name: "layer5io/layer5" },
          name: "Checks",
        },
        {
          id: 2002,
          head_sha: "other_sha",
          head_repository: { full_name: "layer5io/layer5" },
          name: "Build",
        },
      ],
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {},
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
      prNumberInput: "789",
    });

    assert.equal(requestedPullNumber, 789);
    assert.deepEqual(approvedIds, [2001]);
    assert.equal(outputs.pending_count, "1");
    assert.equal(outputs.approved_count, "1");
  });

  it("ignores pending runs from fork repositories even when head SHA matches", async () => {
    const outputs = {};
    const approvedIds = [];

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: () => {},
      warning: () => {},
    };

    const mockGithub = {
      paginate: async () => [
        {
          id: 3001,
          head_sha: "shared_sha_999",
          head_repository: { full_name: "fork-user/layer5" },
          name: "CI",
        },
        {
          id: 3002,
          head_sha: "shared_sha_999",
          head_repository: { full_name: "layer5io/layer5" },
          name: "CI",
        },
      ],
      rest: {
        actions: {
          listWorkflowRunsForRepo: {},
          approveWorkflowRun: async ({ run_id }) => {
            approvedIds.push(run_id);
          },
        },
      },
    };

    const mockContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {
        pull_request: { number: 101, head: { sha: "shared_sha_999" } },
      },
    };

    await runApproveRunsStep({
      github: mockGithub,
      core: mockCore,
      context: mockContext,
    });

    assert.deepEqual(approvedIds, [3002]);
    assert.equal(outputs.pending_count, "1");
    assert.equal(outputs.approved_count, "1");
  });
});

describe("copilot-pr-handler workflow YAML wiring", () => {
  it("checks out only trusted .github/scripts without checking out PR head", () => {
    const workflowText = fs.readFileSync(workflowPath, "utf8");
    const checkoutLines = extractWorkflowStep(
      workflowText,
      "uses: actions/checkout@",
    );
    const checkoutBlock = checkoutLines.join("\n");

    assert.match(checkoutBlock, /persist-credentials:\s*false/);
    assert.match(checkoutBlock, /\.github\/scripts/);
    assert.doesNotMatch(checkoutBlock, /pull_request\.head/);
  });

  it("executes mark_ready, approve_runs, and status comment scripts from the workflow on manual dispatch", async () => {
    const workflowText = fs.readFileSync(workflowPath, "utf8");
    const markReadyStepText = extractWorkflowStep(
      workflowText,
      "id: mark_ready",
    ).join("\n");
    const approveRunsStepText = extractWorkflowStep(
      workflowText,
      "id: approve_runs",
    ).join("\n");
    const commentStepText = extractWorkflowStep(
      workflowText,
      "- name: 📢 Post Status Comment",
    ).join("\n");

    assert.match(
      markReadyStepText,
      /INPUT_PR_NUMBER:\s*\$\{\{\s*inputs\.pr_number\s*\}\}/,
    );
    assert.match(
      approveRunsStepText,
      /INPUT_PR_NUMBER:\s*\$\{\{\s*inputs\.pr_number\s*\}\}/,
    );
    assert.match(commentStepText, /JOB_STATUS:\s*\$\{\{\s*job\.status\s*\}\}/);
    assert.match(
      commentStepText,
      /MARKED_READY:\s*\$\{\{\s*steps\.mark_ready\.outputs\.marked_ready\s*\}\}/,
    );
    assert.match(
      commentStepText,
      /WAS_DRAFT:\s*\$\{\{\s*steps\.mark_ready\.outputs\.was_draft\s*\}\}/,
    );
    assert.match(
      commentStepText,
      /APPROVED_COUNT:\s*\$\{\{\s*steps\.approve_runs\.outputs\.approved_count\s*\}\}/,
    );
    assert.match(
      commentStepText,
      /PENDING_COUNT:\s*\$\{\{\s*steps\.approve_runs\.outputs\.pending_count\s*\}\}/,
    );

    const outputs = {};
    const approvedIds = [];
    let postedComment = null;

    const mockCore = {
      setOutput: (key, val) => {
        outputs[key] = val;
      },
      info: () => {},
      warning: () => {},
    };

    const mockGithub = {
      rest: {
        pulls: {
          get: async ({ pull_number }) => ({
            data: {
              number: pull_number,
              draft: true,
              node_id: "PR_yaml_321",
              head: { sha: "yaml_sha_321" },
            },
          }),
        },
        actions: {
          listWorkflowRunsForRepo: {},
          approveWorkflowRun: async ({ run_id }) => {
            approvedIds.push(run_id);
          },
        },
        issues: {
          createComment: async (params) => {
            postedComment = params;
          },
        },
      },
      graphql: async () => {},
      paginate: async () => [
        {
          id: 9001,
          head_sha: "yaml_sha_321",
          head_repository: { full_name: "layer5io/layer5" },
          name: "Checks",
        },
      ],
    };

    const manualContext = {
      repo: { owner: "layer5io", repo: "layer5" },
      payload: {},
    };

    await runWorkflowScript(extractStepScript(workflowText, "id: mark_ready"), {
      github: mockGithub,
      core: mockCore,
      context: manualContext,
      env: { INPUT_PR_NUMBER: "321" },
    });

    await runWorkflowScript(
      extractStepScript(workflowText, "id: approve_runs"),
      {
        github: mockGithub,
        core: mockCore,
        context: manualContext,
        env: { INPUT_PR_NUMBER: "321" },
      },
    );

    await runWorkflowScript(
      extractStepScript(workflowText, "- name: 📢 Post Status Comment"),
      {
        github: mockGithub,
        core: mockCore,
        context: manualContext,
        env: {
          INPUT_PR_NUMBER: "321",
          JOB_STATUS: "success",
          MARKED_READY: outputs.marked_ready,
          WAS_DRAFT: outputs.was_draft,
          APPROVED_COUNT: outputs.approved_count,
          PENDING_COUNT: outputs.pending_count,
        },
      },
    );

    assert.equal(outputs.was_draft, "true");
    assert.equal(outputs.marked_ready, "true");
    assert.deepEqual(approvedIds, [9001]);
    assert.equal(outputs.pending_count, "1");
    assert.equal(outputs.approved_count, "1");
    assert.equal(postedComment.issue_number, 321);
    assert.match(
      postedComment.body,
      /Marked as ready for review \(converted from draft\)/,
    );
    assert.match(postedComment.body, /Approved 1 pending workflow run\(s\)/);
  });
});
