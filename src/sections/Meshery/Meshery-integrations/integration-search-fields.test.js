const test = require("node:test");
const assert = require("node:assert/strict");
const { Search } = require("js-search");
const { integrationTitleField, integrationDocumentId } = require("./integration-search-fields");

test("search returns both integrations when their titles match", () => {
  const title = "Google Cloud Platform";
  const slugs = ["/integrations/google-cloud-platform", "/integrations/k8s-config-connector"];
  const search = new Search(integrationDocumentId);
  search.addIndex(integrationTitleField);
  search.addDocuments(slugs.map((slug) => ({
    frontmatter: { title },
    fields: { slug },
  })));

  const results = search.search(title);
  assert.deepEqual(results.map(({ fields }) => fields.slug).sort(), slugs);
});
