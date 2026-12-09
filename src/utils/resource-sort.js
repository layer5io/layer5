const getTime = (node) => {
  const t = new Date(node.fields?.dateForSort).getTime();
  return Number.isNaN(t) || t <= 0 ? null : t;
};

const getTitle = (node) => node.frontmatter?.title ?? "";

const sortByDate = (nodes, direction) =>
  nodes.slice().sort((a, b) => {
    const ta = getTime(a);
    const tb = getTime(b);
    if (ta === null && tb === null) return 0;
    if (ta === null) return 1;
    if (tb === null) return -1;
    return direction * (ta - tb);
  });

const sortByTitle = (nodes, direction) =>
  nodes
    .slice()
    .sort((a, b) => direction * getTitle(a).localeCompare(getTitle(b)));

// "relevance" keeps the incoming order, which is the js-search ranking
// produced upstream in useDataList while a search query is active.
const sortResources = (nodes, sortOption) => {
  switch (sortOption) {
    case "relevance":
      return nodes;
    case "oldest":
      return sortByDate(nodes, 1);
    case "az":
      return sortByTitle(nodes, 1);
    case "za":
      return sortByTitle(nodes, -1);
    case "recent":
    default:
      return sortByDate(nodes, -1);
  }
};

const paginateResources = (items, currentPage, postsPerPage) => {
  if (!(postsPerPage > 0)) return items;
  const last = currentPage * postsPerPage;
  return items.slice(last - postsPerPage, last);
};

module.exports = { getTime, sortResources, paginateResources };
