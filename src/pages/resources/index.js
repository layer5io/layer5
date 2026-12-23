import React, { useState, useEffect } from "react";
// Components
import SEO from "../../components/seo";

import { getFiltersFromSearch, buildSearch } from "../../utils/resources-url";
import ResourcesList from "../../sections/Resources/Resources-grid/ResourcesList";
import ResourcesNavigation from "../../sections/Resources/Resources-grid/filters";
import { options } from "../../sections/Resources/Resources-grid/options";
import ServiceMeshFocused from "../../sections/Home/Service-mesh-focussed";
import { Row, Col, Container } from "../../reusecore/Layout";
import PageHeader from "../../reusecore/PageHeader";
import RssFeedIcon from "../../assets/images/socialIcons/rss-sign.svg";

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "recent", label: "Recent" },
  { value: "oldest", label: "Oldest" },
  { value: "az", label: "A-Z" },
  { value: "za", label: "Z-A" },
];
const MembersPage = ({ location }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim();
  const hasQuery = Boolean(query);
  // A manual choice only lasts until the query changes. Otherwise fall back
  // to the default: search ranking while searching, newest first when not.
  const [choice, setChoice] = useState(null);
  useEffect(() => {
    setChoice(null);
  }, [query]);
  const sortBy =
    choice && choice.query === query
      ? choice.value
      : hasQuery
        ? "relevance"
        : "recent";
  const handleSortByChange = (value) => {
    setChoice({ value, query });
    setCurrentPage(1);
  };
  const availableSortOptions = sortOptions.map((option) =>
    option.value === "relevance" ? { ...option, disabled: !hasQuery } : option,
  );

  const [filter, setFilter] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [postsPerPage] = useState(12);
  useEffect(() => {
    const rawFilters = getFiltersFromSearch(location.search);
    const validValues = options.flatMap((o) => o.subdata.map((x) => x.value));
    const filters = [
      ...new Set(
        rawFilters
          .flatMap((f) => f.split(","))
          .map((f) => f.trim())
          .filter(Boolean)
          .filter((f) => validValues.includes(f)),
      ),
    ];
    setFilter(filters);
    setCurrentPage(1);
  }, [location.key, location.search]);
  const updateUrl = (filters) => {
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${buildSearch(window.location.search, { filters })}${window.location.hash}`,
    );
  };
  const handleChange = (e) => {
    const { value, checked } = e.target;
    const filters = checked
      ? [...new Set([...filter, value])]
      : filter.filter((f) => f !== value);
    setFilter(filters);
    setCurrentPage(1);
    updateUrl(filters);
  };
  const clear = () => {
    setFilter([]);
    setCurrentPage(1);
    updateUrl([]);
  };
  return (
    <>
      <PageHeader title="Cloud Native Resources" path="Resources" subtitle="Learn how to provision, secure, connect, and manage your applications on Kubernetes" img={RssFeedIcon} />
      {/* RSS feed disabled */}
      {/* feedlink="/resources/feed.xml" */}
      <Container>
        <Row style={{
          flexWrap: "wrap"
        }}
        >
          <Col $xs={12} $lg={3}>
            <ResourcesNavigation handleChange={handleChange} clear={clear} sortOptions={availableSortOptions} sortBy={sortBy} handleSortByChange={handleSortByChange} resources={filter} />
          </Col>
          <Col $xs={12} $lg={9}>
            <ResourcesList location={location} resource={filter} currentPage={currentPage} postsPerPage={postsPerPage} setCurrentPage={setCurrentPage} searchQuery={searchQuery} setSearchQuery={setSearchQuery} sortOptions={availableSortOptions} sortBy={sortBy} handleSortByChange={handleSortByChange} />
          </Col>
        </Row>
        <ServiceMeshFocused bookName={"service-mesh-patterns"} />
      </Container>

    </>
  );
};
export default MembersPage;
export const Head = () => {
  return <SEO title="Cloud Native Resources" description="Learn how to provision, secure, connect, and manage your applications with GitOps and DevOps techniques running in Kubernetes or Cloud. Site Reliability Engineering and Platform Engineering tips and tricks." canonical="https://layer5.io/resources" />;
};
