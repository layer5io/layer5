/* eslint-env node */

/**
 * Resolves the pull request number from event payload or manual dispatch input.
 * @param {object} context - GitHub Actions script context.
 * @param {string|number|undefined} prNumberInput - Manual workflow_dispatch pr_number input.
 * @returns {number|null} Resolved PR number or null if unavailable.
 */
function resolvePrNumber(context, prNumberInput) {
  const payloadNumber = context?.payload?.pull_request?.number;
  if (Number.isSafeInteger(payloadNumber) && payloadNumber > 0) {
    return payloadNumber;
  }

  if (typeof prNumberInput === "number") {
    return Number.isSafeInteger(prNumberInput) && prNumberInput > 0
      ? prNumberInput
      : null;
  }

  if (typeof prNumberInput !== "string") {
    return null;
  }

  const trimmed = prNumberInput.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Builds the list of status action strings for the Copilot PR Handler comment.
 * @param {object} params
 * @param {string} [params.markedReadyRaw] - String output from mark_ready.outputs.marked_ready.
 * @param {string} [params.wasDraftRaw] - String output from mark_ready.outputs.was_draft.
 * @param {string} [params.approvedCountRaw] - String output from approve_runs.outputs.approved_count.
 * @param {string} [params.pendingCountRaw] - String output from approve_runs.outputs.pending_count.
 * @returns {string[]} Markdown bullet lines describing actions taken.
 */
function buildStatusActions({
  markedReadyRaw = "",
  wasDraftRaw = "",
  approvedCountRaw = "",
  pendingCountRaw = "",
} = {}) {
  const actions = [];

  // Readiness check
  if (markedReadyRaw === "true") {
    actions.push("- ✅ Marked as ready for review (converted from draft)");
  } else if (wasDraftRaw === "true" && markedReadyRaw !== "true") {
    actions.push("- ⚠️ Failed to mark PR as ready for review");
  } else if (wasDraftRaw === "false") {
    actions.push("- ℹ️ PR was already ready for review");
  } else {
    actions.push("- ⚠️ PR draft/readiness status could not be determined");
  }

  // Workflow approval check
  if (pendingCountRaw !== "" && approvedCountRaw !== "") {
    const pendingCount = parseInt(pendingCountRaw, 10);
    const approvedCount = parseInt(approvedCountRaw, 10);

    if (pendingCount === 0) {
      actions.push("- ℹ️ No pending workflow runs required approval");
    } else if (approvedCount === pendingCount) {
      actions.push(`- ✅ Approved ${approvedCount} pending workflow run(s)`);
    } else if (approvedCount > 0) {
      actions.push(`- ⚠️ Approved ${approvedCount} of ${pendingCount} pending workflow run(s)`);
    } else {
      actions.push(`- ⚠️ Failed to approve ${pendingCount} pending workflow run(s)`);
    }
  } else {
    actions.push("- ⚠️ Pending workflow runs status could not be determined");
  }

  return actions;
}

/**
 * Marks a draft pull request as ready for review and records step outputs.
 * @param {object} params
 * @param {object} params.github - Octokit client provided by actions/github-script.
 * @param {object} params.core - Core toolkit provided by actions/github-script.
 * @param {object} params.context - GitHub Actions context.
 * @param {string|number} [params.prNumberInput] - Optional workflow_dispatch pr_number input.
 */
async function runMarkReadyStep({ github, core, context, prNumberInput }) {
  const prNumber = resolvePrNumber(context, prNumberInput);

  if (!prNumber) {
    core.info("No PR number available, skipping ready for review step");
    return;
  }

  core.info(`Processing PR #${prNumber}`);

  try {
    // Get PR details to check if it's a draft
    const { data: pr } = await github.rest.pulls.get({
      owner: context.repo.owner,
      repo: context.repo.repo,
      pull_number: prNumber,
    });

    core.info(`PR #${prNumber} draft status: ${pr.draft}`);
    core.setOutput("was_draft", pr.draft ? "true" : "false");

    if (pr.draft) {
      core.info(`Marking PR #${prNumber} as ready for review...`);

      // Use GraphQL API to mark as ready for review
      // The REST API doesn't support this operation
      await github.graphql(
        `
        mutation($pullRequestId: ID!) {
          markPullRequestReadyForReview(input: {pullRequestId: $pullRequestId}) {
            pullRequest {
              isDraft
            }
          }
        }
      `,
        {
          pullRequestId: pr.node_id,
        },
      );

      core.info(`✅ PR #${prNumber} has been marked as ready for review`);
      core.setOutput("marked_ready", "true");
    } else {
      core.info(`PR #${prNumber} is already marked as ready for review`);
      core.setOutput("marked_ready", "false");
    }
  } catch (error) {
    core.warning(`Failed to mark PR as ready for review: ${error.message}`);
    core.setOutput("marked_ready", "false");
    // Don't fail the workflow, continue to next step
  }
}

/**
 * Approves pending workflow runs matching the PR head SHA and records step outputs.
 * @param {object} params
 * @param {object} params.github - Octokit client provided by actions/github-script.
 * @param {object} params.core - Core toolkit provided by actions/github-script.
 * @param {object} params.context - GitHub Actions context.
 * @param {string|number} [params.prNumberInput] - Optional workflow_dispatch pr_number input.
 */
async function runApproveRunsStep({ github, core, context, prNumberInput }) {
  const prNumber = resolvePrNumber(context, prNumberInput);
  let headSha = context?.payload?.pull_request?.head?.sha || null;

  // In manual runs (workflow_dispatch), context.payload.pull_request is undefined.
  // Fetch PR metadata using prNumber if head info is missing.
  if (!headSha && prNumber) {
    try {
      const { data: pr } = await github.rest.pulls.get({
        owner: context.repo.owner,
        repo: context.repo.repo,
        pull_number: prNumber,
      });
      headSha = headSha || pr.head?.sha || null;
    } catch (prError) {
      core.warning(`Failed to fetch PR details for #${prNumber}: ${prError.message}`);
    }
  }

  if (!headSha) {
    core.info("No head SHA available, skipping workflow approval step");
    return;
  }

  core.info(`Looking for pending workflow runs for PR #${prNumber || "N/A"}`);
  core.info(`Head SHA: ${headSha || "N/A"}`);

  try {
    // List workflow runs that are pending approval across all pages
    // These are runs with status 'action_required' (waiting for approval)
    const runs = await github.paginate(github.rest.actions.listWorkflowRunsForRepo, {
      owner: context.repo.owner,
      repo: context.repo.repo,
      status: "action_required",
      per_page: 100,
    });

    core.info(`Found ${runs.length} workflow run(s) awaiting approval across all pages`);

    // Filter runs strictly for this PR's head SHA within the same repository,
    // so a fork branch or external run is never approved.
    const expectedRepo = `${context.repo.owner}/${context.repo.repo}`;
    const pendingRuns = runs.filter((run) => {
      const isSameRepo = run.head_repository?.full_name === expectedRepo;
      const matchesSha = run.head_sha === headSha;
      return isSameRepo && matchesSha;
    });

    core.info(`Found ${pendingRuns.length} pending run(s) for this PR`);

    let approvedCount = 0;
    // Approve each pending run
    for (const run of pendingRuns) {
      core.info(`Approving workflow run: ${run.name} (ID: ${run.id})`);

      try {
        await github.rest.actions.approveWorkflowRun({
          owner: context.repo.owner,
          repo: context.repo.repo,
          run_id: run.id,
        });
        core.info(`✅ Approved workflow run: ${run.name} (ID: ${run.id})`);
        approvedCount++;
      } catch (approvalError) {
        core.warning(`Failed to approve run ${run.id}: ${approvalError.message}`);
      }
    }

    core.setOutput("pending_count", pendingRuns.length.toString());
    core.setOutput("approved_count", approvedCount.toString());

    if (pendingRuns.length === 0) {
      core.info("No pending workflow runs found for this PR");
    }
  } catch (error) {
    core.warning(`Failed to approve workflow runs: ${error.message}`);
    // Don't fail the workflow
  }
}

module.exports = {
  buildStatusActions,
  resolvePrNumber,
  runApproveRunsStep,
  runMarkReadyStep,
};
