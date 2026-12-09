import React, { useState, useEffect } from "react";
import Card from "../../../components/Card";
import { Row, Col } from "../../../reusecore/Layout";
import Pagination from "./paginate";
import SearchBox from "../../../reusecore/Search";
import SortBox from "./sortbox";
import EmptyResources from "../Resources-error/emptyStateTemplate";
import { sortResources, paginateResources } from "../../../utils/resource-sort";

import { ResourcePageWrapper } from "./resourceGrid.style";

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "recent", label: "Recent" },
  { value: "oldest", label: "Oldest" },
  { value: "az", label: "A-Z" },
  { value: "za", label: "Z-A" },
];
const ResourceGrid = (props) => {
  const query = (props.searchQuery || "").trim();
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
    props.setCurrentPage(1);
  };
  const options = sortOptions.map((option) =>
    option.value === "relevance" ? { ...option, disabled: !hasQuery } : option,
  );

  // Get current posts
  const sortedData = sortResources(props.data, sortBy);
  const searchedResource = paginateResources(
    sortedData,
    props.currentPage,
    props.postsPerPage,
  );

  const paginate = (pageNumber) => {
    props.setCurrentPage(pageNumber);
    window.scrollTo({
      top: 200,
      left: 100,
      behavior: "smooth",
    });
  };

  return (
    <ResourcePageWrapper>
      <div className="resource-grid-wrapper">
        <div className="search">
          <div className="sort-by">
            <SortBox
              id="resource-sort"
              value={sortBy}
              onChange={handleSortByChange}
              options={options}
            />
          </div>
          <div className="searchBox">
            <SearchBox
              searchQuery={props.searchQuery}
              searchData={props.searchData}
              paginate={paginate}
              currentPage={props.currentPage}
              focusSearch={true}
              ariaLabel="Search resources"
              id="resource-search"
              name="resource-search"
            />
          </div>
        </div>
        <Row
          style={{
            flexWrap: "wrap",
          }}
        >
          {props.data.length < 1 && (
            <EmptyResources
              errorMessage={"No matching resources"}
              errorSubtitle={
                "Try removing one or more filters to broaden your results."
              }
            />
          )}

          {searchedResource.map(({ id, frontmatter, fields }) => {
            // Keep date out of Card props so the ISO sort timestamp is not rendered on cards
            const cardFrontmatter = { ...frontmatter };
            delete cardFrontmatter.date;
            return (
              <Col key={id} $xs={12} $sm={6} $xl={4}>
                <Card
                  frontmatter={cardFrontmatter}
                  fields={fields}
                  fitContainer={
                    cardFrontmatter.type === "Article" ||
                    cardFrontmatter.type === "Comparison"
                  }
                />
              </Col>
            );
          })}
        </Row>
      </div>
      {searchedResource.length > 0 && (
        <Pagination
          postsPerPage={props.postsPerPage}
          totalPosts={props.data.length}
          currentPage={props.currentPage}
          paginate={paginate}
        />
      )}
    </ResourcePageWrapper>
  );
};

export default ResourceGrid;
